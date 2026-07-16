import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import userService from "../../../Services/userService";
import "./PaperDetail.css";
import SaveToFolder from "../../../components/Folder/SaveToFolder";
import bookmarkService from "../../../Services/bookmarkService";
import CitationGraph from "../../../components/CitationGraph/CitationGraph";

const PaperDetail = () => {
  const { paperId } = useParams();

  const [paper, setPaper] = useState(null);
  const [showFolder, setShowFolder] = useState(false);
  const [showCitationGraph, setShowCitationGraph] = useState(false);
  const [journalDetail, setJournalDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [allTopics, setAllTopics] = useState([]);
  
  // Premium States
  const [researchGuide, setResearchGuide] = useState(null);
  const [guideLoading, setGuideLoading] = useState(false);
  
  // Modals for Premium Previews
  const [showAuthorModal, setShowAuthorModal] = useState(false);
  const [showPaperModal, setShowPaperModal] = useState(false);
  const [previewAuthor, setPreviewAuthor] = useState(null); // author preview object
  const [previewPaper, setPreviewPaper] = useState(null);   // paper/journal preview object
  const [previewLoading, setPreviewLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.returnTo || '/search';

  const isPremium = localStorage.getItem("premium") === "true" || localStorage.getItem("role") === "PREMIUM";

  useEffect(() => {
    fetchPaper();
  }, [paperId]);

  useEffect(() => {
    fetchTopics();
  }, []);

  useEffect(() => {
    if (isPremium && paperId) {
      fetchResearchGuide();
    }
  }, [paperId, isPremium]);

  const fetchTopics = async () => {
    try {
      const res = await userService.getTopics({
        page: 0,
        size: 1000
      });
      setAllTopics(res.result?.content || res.result || []);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    if (paper?.journalId) {
      fetchJournal(paper.journalId);
    }
  }, [paper?.journalId]);

  const fetchPaper = async () => {
    try {
      setLoading(true);
      const res = await userService.getPaperDetail(paperId);
      const data = res?.result || res;
      setPaper(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load paper details. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchJournal = async (journalId) => {
    try {
      const res = await userService.getJournalById(journalId);
      const data = res?.result || res;
      setJournalDetail(data);
    } catch (err) {
      console.warn("Failed to fetch journal detail", err);
    }
  };

  const fetchResearchGuide = async () => {
    try {
      setGuideLoading(true);
      const res = await userService.getResearchGuide(paperId);
      setResearchGuide(res?.result || res);
    } catch (err) {
      console.error("Failed to load premium research guide", err);
    } finally {
      setGuideLoading(false);
    }
  };

  const handleAuthorPreview = async (authorId) => {
    setShowAuthorModal(true);
    setPreviewLoading(true);
    setPreviewAuthor(null);

    let detail = null;
    try {
      const detailRes = await userService.getAuthorDetail(authorId);
      detail = detailRes?.result || detailRes;
    } catch (err) {
      console.warn("Failed to fetch local author detail", err);
    }

    try {
      // Local ID is a number, OpenAlex ID is a string like "A50129..."
      // Only query getAuthorPreview if we have an ORCID or standard string ID
      const searchId = detail?.orcid || authorId;
      if (searchId && String(searchId).startsWith("A") || String(searchId).includes("orcid")) {
        const res = await userService.getAuthorPreview(searchId);
        setPreviewAuthor(res?.result || res);
      } else {
        throw new Error("No OpenAlex ID or ORCID found");
      }
    } catch (err) {
      console.warn("OpenAlex author preview not found, using local fallback", err);
      setPreviewAuthor({
        displayName: detail?.fullName || "Scholar Profile",
        orcid: detail?.orcid || "N/A",
        institutionName: detail?.affiliation || "N/A",
        worksCount: "Local Database Record",
        citedByCount: "N/A",
        researchTopics: []
      });
    } finally {
      setPreviewLoading(false);
    }
  };

  const handlePaperPreview = async () => {
    setShowPaperModal(true);
    setPreviewLoading(true);
    setPreviewPaper(null);

    try {
      if (paper?.openAlexId) {
        const cleanId = paper.openAlexId.replace(/.*\//, "");
        const res = await userService.getPaperPreview(cleanId);
        setPreviewPaper(res?.result || res);
      } else {
        throw new Error("No OpenAlex ID available");
      }
    } catch (err) {
      console.warn("Failed to load OpenAlex paper preview, using local fallback", err);
      setPreviewPaper({
        title: paper?.title || "Untitled Paper",
        journal: paper?.journalName || "N/A",
        openAccess: false,
        citationCount: paper?.citationCount || 0,
        publicationYear: paper?.publicationYear || "N/A",
        primaryTopic: "N/A",
        topics: paper?.topics || []
      });
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleTimelinePaperClick = async (timelinePaper) => {
    if (!timelinePaper) return;
    try {
      setLoading(true);
      // Search locally by title
      const res = await userService.getPapers({ keyword: timelinePaper.title });
      const papersList = res?.result?.content || res?.result || [];
      
      const matched = papersList.find(p => 
        p.title.toLowerCase() === timelinePaper.title.toLowerCase() ||
        (timelinePaper.doi && p.doi && p.doi.toLowerCase() === timelinePaper.doi.toLowerCase())
      );
      
      if (matched && matched.paperId) {
        navigate(`/papers/${matched.paperId}`);
      } else {
        // Fallback: open doi or openalex URL
        if (timelinePaper.doi) {
          window.open(`https://doi.org/${timelinePaper.doi}`, "_blank");
        } else if (timelinePaper.openAlexId) {
          const cleanId = timelinePaper.openAlexId.replace(/.*\//, "");
          window.open(`https://openalex.org/works/${cleanId}`, "_blank");
        } else {
          alert(`Paper "${timelinePaper.title}" is not available locally.`);
        }
      }
    } catch (err) {
      console.error(err);
      if (timelinePaper.doi) {
        window.open(`https://doi.org/${timelinePaper.doi}`, "_blank");
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return (
      <div className="error-page">
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={fetchPaper}>Retry</button>
      </div>
    );
  }

  if (!paper) {
    return <div>No Data</div>;
  }

  return (
    <div className="paper-detail-page">
      <div className="paper-main">
        <div className="breadcrumb" onClick={() => navigate(returnTo)} style={{ cursor: 'pointer' }}>← Back to Search</div>

        <span className="journal-tag">{paper.journalName}</span>

        <h1>{paper.title}</h1>

        <div className="authors">{paper.authors?.map((a) => a.fullName).join(", ")}</div>

        <div className="paper-info">Published: {paper.publicationYear}</div>

        <div className="action-buttons" style={{ display: 'flex', alignItems: 'center' }}>
          <button onClick={() => setShowFolder(true)}>
            Save to Folder
          </button>
          <button
            onClick={() =>
              navigate("/report", {
                state: { paper },
              })
            }
          >
            Report Paper
          </button>
          <button className="primary">View Full Paper</button>
          
          {isPremium && (
            <button
              onClick={() => setShowCitationGraph(true)}
              className="citation-graph-btn"
            >
              👑 Citation Knowledge Graph
            </button>
          )}
        </div>

        <h2>Abstract</h2>

        <p className="abstract">{paper.paperAbstract}</p>

        <div className="metadata">
          <h3>Keywords</h3>
          <div className="keyword-list">
            {paper.keywords?.map((keyword, index) => (
              <span key={index}>
                {keyword}
              </span>
            ))}
          </div>

          <h3 className="topic-title">
            Topics
          </h3>

          <div className="topic-list">
            {paper.topics?.map((topicName) => {
              const topic = allTopics.find(
                t => t.topicName === topicName
              );

              return (
                <span
                  key={topicName}
                  className="topic-tag"
                  onClick={() => {
                    if (topic) {
                      navigate(`/topics/${topic.topicId}`);
                    }
                  }}
                >
                  {topicName}
                </span>
              );
            })}
          </div>
        </div>

        {/* AI RESEARCH GUIDE (PREMIUM SECTION) */}
        {!isPremium ? (
          <div className="locked-feature-container">
            <div className="locked-icon-wrapper">👑</div>
            <h3>AI Research & Reading Guide</h3>
            <p>Upgrade to PREMIUM to unlock smart timelines, recommended reading orders, research ancestry maps, and expert citations insights!</p>
            <button className="premium-action-btn-orange" onClick={() => navigate("/premium")}>
              Unlock Premium Features Now
            </button>
          </div>
        ) : (
          <div className="premium-card-orange">
            <h3 className="premium-title-orange">
              <span>👑</span> AI Research & Reading Guide
            </h3>
            {guideLoading ? (
              <div style={{ color: '#64748b' }}>AI is calculating reading guide...</div>
            ) : researchGuide ? (
              <div className="guide-content">
                <p style={{ margin: '8px 0 16px 0', fontSize: '14px', color: '#475569' }}>
                  <strong>Core Research Area:</strong> {researchGuide.researchArea || "N/A"}
                </p>
                
                {researchGuide.readingPath && researchGuide.readingPath.length > 0 && (
                  <div style={{ marginTop: '16px' }}>
                    <h4 style={{ color: '#e65100', fontSize: '15px', margin: '0 0 12px 0' }}>💡 Recommended Reading Path</h4>
                    <div className="timeline-path">
                      {researchGuide.readingPath.map((step) => (
                        <div key={step.order} className="timeline-step">
                          <div className="timeline-dot"></div>
                          <div className="timeline-content">
                            <span className="timeline-meta">Step {step.order + 1}</span>
                            <h5 
                              onClick={() => handleTimelinePaperClick(step.paper)}
                              style={{ cursor: 'pointer', color: '#183b72', textDecoration: 'underline' }}
                            >
                              {step.paper?.title}
                            </h5>
                            <p><strong>Goal:</strong> {step.purpose}</p>
                            <p><strong>Reason:</strong> {step.reason}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ color: '#64748b', fontSize: '13px' }}>No research guide available for this paper.</div>
            )}
          </div>
        )}
      </div>

      <div className="paper-sidebar">
        {/* AUTHORS SUMMARY */}
        <div className="sidebar-card">
          <h3>Authors</h3>
          {paper.authors?.map((author) => (
            <div key={author.authorId} className="author-item" style={{ paddingBottom: '12px', marginBottom: '12px' }}>
              <h4 style={{ margin: '0 0 4px 0' }}>
                <Link to={`/authors/${author.authorId}`}>{author.fullName}</Link>
              </h4>
              <p style={{ margin: '0', fontSize: '13px', color: '#64748b' }}>{author.affiliation}</p>
              
              {isPremium && (
                <button 
                  className="premium-btn-orange-mini"
                  onClick={() => handleAuthorPreview(author.authorId)}
                >
                  <span>👑</span> AI Preview Profile
                </button>
              )}
            </div>
          ))}
        </div>

        {/* JOURNAL SUMMARY */}
        <div className="sidebar-card" style={{ position: 'relative' }}>
          <h3>Journal Information</h3>
          <p><strong>Name:</strong> {journalDetail?.name || paper.journalName}</p>
          <p><strong>ISSN:</strong> {journalDetail?.issn || "N/A"}</p>
          <p><strong>Publisher:</strong> {journalDetail?.publisher || "N/A"}</p>
          <p><strong>Citations:</strong> {paper.citationCount ?? "N/A"}</p>
          
          {paper.journalId && (
            <Link to={`/journals/${paper.journalId}`} style={{ display: 'block', marginTop: '8px' }}>
              View Journal
            </Link>
          )}

          {isPremium && (
            <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px dashed #ffe0b2' }}>
              <h4 style={{ color: '#ff6d00', display: 'flex', alignItems: 'center', gap: '6px', margin: '0 0 10px 0', fontSize: '14px' }}>
                <span>👑</span> Premium Insights
              </h4>
              <button 
                onClick={handlePaperPreview} 
                className="premium-action-btn-orange"
              >
                🔍 Analyze Impact & Cite Metrics
              </button>
            </div>
          )}
        </div>
      </div>

      {showFolder && (
        <SaveToFolder
          paperId={paperId}
          close={() => setShowFolder(false)}
        />
      )}
      {showCitationGraph && (
        <CitationGraph
          paperId={paperId}
          onClose={() => setShowCitationGraph(false)}
        />
      )}

      {/* AUTHOR PREVIEW MODAL */}
      {showAuthorModal && (
        <div className="premium-detail-modal-overlay" onClick={() => setShowAuthorModal(false)}>
          <div className="premium-detail-modal" onClick={(e) => e.stopPropagation()}>
            <div className="premium-modal-header">
              <h3>👑 Premium Author Insights</h3>
              <button className="premium-modal-close-btn" onClick={() => setShowAuthorModal(false)}>&times;</button>
            </div>
            <div className="premium-modal-body">
              {previewLoading ? (
                <div style={{ textAlign: 'center', padding: '30px' }}>
                  <div className="spinner" style={{ margin: '0 auto 12px auto' }}></div>
                  <p style={{ color: '#ff6d00', fontWeight: '600' }}>Loading scholar insights from OpenAlex...</p>
                </div>
              ) : previewAuthor ? (
                <div className="preview-grid">
                  <div className="preview-row">
                    <span className="preview-label">Scholar Name</span>
                    <span className="preview-value">{previewAuthor.displayName}</span>
                  </div>
                  {previewAuthor.orcid && previewAuthor.orcid !== "N/A" && (
                    <div className="preview-row">
                      <span className="preview-label">ORCID</span>
                      <span className="preview-value">{previewAuthor.orcid}</span>
                    </div>
                  )}
                  {previewAuthor.institutionName && previewAuthor.institutionName !== "N/A" && (
                    <div className="preview-row">
                      <span className="preview-label">Institution</span>
                      <span className="preview-value">{previewAuthor.institutionName} {previewAuthor.institutionCountryCode ? `(${previewAuthor.institutionCountryCode})` : ''}</span>
                    </div>
                  )}
                  <div className="preview-row">
                    <span className="preview-label">Total Works</span>
                    <span className="preview-value">{previewAuthor.worksCount || 0}</span>
                  </div>
                  <div className="preview-row">
                    <span className="preview-label">Total Citations</span>
                    <span className="preview-value">{previewAuthor.citedByCount || 0}</span>
                  </div>
                  {previewAuthor.researchTopics && previewAuthor.researchTopics.length > 0 && (
                    <div className="preview-topics-wrapper">
                      <label>Primary Research Topics</label>
                      <div className="preview-topic-tags">
                        {previewAuthor.researchTopics.map((topic, i) => (
                          <span key={i} className="preview-topic-tag">{topic}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ color: '#d84315', textAlign: 'center', padding: '20px 0' }}>
                  Failed to retrieve scholar details.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* JOURNAL / PAPER PREVIEW MODAL */}
      {showPaperModal && (
        <div className="premium-detail-modal-overlay" onClick={() => setShowPaperModal(false)}>
          <div className="premium-detail-modal" onClick={(e) => e.stopPropagation()}>
            <div className="premium-modal-header">
              <h3>👑 Premium Paper Insights</h3>
              <button className="premium-modal-close-btn" onClick={() => setShowPaperModal(false)}>&times;</button>
            </div>
            <div className="premium-modal-body">
              {previewLoading ? (
                <div style={{ textAlign: 'center', padding: '30px' }}>
                  <div className="spinner" style={{ margin: '0 auto 12px auto' }}></div>
                  <p style={{ color: '#ff6d00', fontWeight: '600' }}>Loading paper metrics from OpenAlex...</p>
                </div>
              ) : previewPaper ? (
                <div className="preview-grid">
                  <div className="preview-row">
                    <span className="preview-label">Paper Title</span>
                    <span className="preview-value" style={{ maxWidth: '70%', textAlign: 'right' }}>{previewPaper.title}</span>
                  </div>
                  <div className="preview-row">
                    <span className="preview-label">Journal Source</span>
                    <span className="preview-value">{previewPaper.journal || "N/A"}</span>
                  </div>
                  <div className="preview-row">
                    <span className="preview-label">Open Access</span>
                    <span className="preview-value" style={{ color: previewPaper.openAccess ? '#2e7d32' : '#d32f2f' }}>
                      {previewPaper.openAccess ? "Yes" : "No"}
                    </span>
                  </div>
                  <div className="preview-row">
                    <span className="preview-label">Global Citations</span>
                    <span className="preview-value">{previewPaper.citationCount || 0}</span>
                  </div>
                  <div className="preview-row">
                    <span className="preview-label">Publication Year</span>
                    <span className="preview-value">{previewPaper.publicationYear}</span>
                  </div>
                  {previewPaper.primaryTopic && previewPaper.primaryTopic !== "N/A" && (
                    <div className="preview-row">
                      <span className="preview-label">Primary Topic</span>
                      <span className="preview-value" style={{ color: '#e65100' }}>{previewPaper.primaryTopic}</span>
                    </div>
                  )}
                  {previewPaper.topics && previewPaper.topics.length > 0 && (
                    <div className="preview-topics-wrapper">
                      <label>Related Concepts & Topics</label>
                      <div className="preview-topic-tags">
                        {previewPaper.topics.map((topic, i) => (
                          <span key={i} className="preview-topic-tag">{topic}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ color: '#d84315', textAlign: 'center', padding: '20px 0' }}>
                  Failed to retrieve paper metrics.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaperDetail;