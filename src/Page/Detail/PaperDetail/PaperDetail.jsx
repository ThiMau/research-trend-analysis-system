import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import userService from "../../../Services/userService";
import "./PaperDetail.css";
import SaveToFolder from "../../../components/Folder/SaveToFolder";
import bookmarkService from "../../../Services/bookmarkService";
import CitationGraph from "../../../components/CitationGraph/CitationGraph";
import { 
  ArrowLeft, 
  FolderPlus, 
  AlertTriangle, 
  Share2, 
  BookOpen, 
  Lightbulb, 
  FileText, 
  Quote, 
  Calendar, 
  Bookmark, 
  User, 
  Globe 
} from "lucide-react";

const PaperDetail = () => {
  const { paperId } = useParams();

  const formatPercent = (val) => {
    if (val === undefined || val === null || isNaN(val)) return "0%";
    // If the backend returns a decimal (e.g., 0.85), convert to percentage
    // If it's already a full percentage (e.g., 85.0), just keep it as is
    if (val > 0 && val <= 1.0) {
      return `${Math.round(val * 100)}%`;
    }
    return `${Math.round(val)}%`;
  };

  const [paper, setPaper] = useState(null);
  const [showFolder, setShowFolder] = useState(false);
  const [showCitationGraph, setShowCitationGraph] = useState(false);
  const [journalDetail, setJournalDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [allTopics, setAllTopics] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  
  // Premium States
  const [researchGuide, setResearchGuide] = useState(null);
  const [guideLoading, setGuideLoading] = useState(false);
  const [references, setReferences] = useState([]);
  const [citedBy, setCitedBy] = useState([]);
  const [listsLoading, setListsLoading] = useState(false);
  
  // Modals for Premium Previews
  const [showAuthorModal, setShowAuthorModal] = useState(false);
  const [showPaperModal, setShowPaperModal] = useState(false);
  const [showRelationshipModal, setShowRelationshipModal] = useState(false);
  const [previewAuthor, setPreviewAuthor] = useState(null); // author preview object
  const [previewPaper, setPreviewPaper] = useState(null);   // paper/journal preview object
  const [relationshipData, setRelationshipData] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [relationLoading, setRelationLoading] = useState(false);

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
      fetchReferencesAndCitedBy();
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

  const fetchReferencesAndCitedBy = async () => {
    try {
      setListsLoading(true);
      const [refRes, citedRes] = await Promise.all([
        userService.getReferences(paperId).catch(err => { console.error(err); return { result: [] }; }),
        userService.getCitedBy(paperId).catch(err => { console.error(err); return { result: [] }; })
      ]);
      setReferences(refRes?.result || refRes || []);
      setCitedBy(citedRes?.result || citedRes || []);
    } catch (err) {
      console.error("Failed to load references/citedBy lists", err);
    } finally {
      setListsLoading(false);
    }
  };

  const handleCompareRelationship = async (referenceOpenAlexId) => {
    setShowRelationshipModal(true);
    setRelationLoading(true);
    setRelationshipData(null);
    try {
      const res = await userService.getRelationship(paperId, referenceOpenAlexId);
      setRelationshipData(res?.result || res);
    } catch (err) {
      console.error("Failed to fetch paper relationship details", err);
      setRelationshipData({
        error: true,
        message: "Failed to calculate academic relationship."
      });
    } finally {
      setRelationLoading(false);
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
        <div className="breadcrumb-link" onClick={() => navigate(returnTo)}>
          <ArrowLeft size={16} /> Back to Search
        </div>

        {paper.journalName && (
          <span className="journal-badge">{paper.journalName}</span>
        )}

        <h1>{paper.title}</h1>

        <div className="authors-list">
          {paper.authors && paper.authors.length > 0 ? (
            paper.authors.map((a) => a.fullName).join(", ")
          ) : (
            <span style={{ fontStyle: "italic", color: "#94a3b8" }}>No authors listed</span>
          )}
        </div>

        <div className="paper-meta-info">
          <div className="paper-meta-item">
            <Calendar size={15} />
            <span>Published: {paper.publicationYear}</span>
          </div>
        </div>

        <div className="action-buttons-group">
          <button className="btn-secondary" onClick={() => setShowFolder(true)}>
            <FolderPlus size={16} /> Save to Folder
          </button>
          <button
            className="btn-danger-outline"
            onClick={() =>
              navigate("/report", {
                state: { paper },
              })
            }
          >
            <AlertTriangle size={16} /> Report Paper
          </button>
          
          {isPremium && (
            <button
              onClick={() => setShowCitationGraph(true)}
              className="btn-premium-orange"
            >
              👑 Citation Knowledge Graph
            </button>
          )}
        </div>

        {/* Tab Headers */}
        <div className="paper-detail-tabs">
          <button 
            className={`paper-detail-tab-btn ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => setActiveTab("overview")}
          >
            <BookOpen size={16} /> Overview
          </button>
          <button 
            className={`paper-detail-tab-btn ${activeTab === "context" ? "active" : ""}`}
            onClick={() => setActiveTab("context")}
          >
            <Lightbulb size={16} /> Research Context
          </button>
          <button 
            className={`paper-detail-tab-btn ${activeTab === "references" ? "active" : ""}`}
            onClick={() => setActiveTab("references")}
          >
            <FileText size={16} /> References ({isPremium ? references.length : "?"})
          </button>
          <button 
            className={`paper-detail-tab-btn ${activeTab === "citedby" ? "active" : ""}`}
            onClick={() => setActiveTab("citedby")}
          >
            <Quote size={16} /> Cited By ({isPremium ? citedBy.length : "?"})
          </button>
        </div>

        {/* Tab Content: Overview */}
        {activeTab === "overview" && (
          <div className="tab-pane-content">
            <h2>Abstract</h2>
            <p className="abstract-text">{paper.paperAbstract}</p>

            <div className="metadata-section">
              <h3>Keywords</h3>
              <div className="tag-list">
                {paper.keywords && paper.keywords.length > 0 ? (
                  paper.keywords.map((keyword, index) => (
                    <span key={index} className="meta-keyword-tag">
                      {keyword}
                    </span>
                  ))
                ) : (
                  <span style={{ fontStyle: "italic", color: "#94a3b8", fontSize: "0.9rem" }}>No keywords listed</span>
                )}
              </div>

              <h3 className="section-spacer">
                Topics
              </h3>

              <div className="tag-list">
                {paper.topics && paper.topics.length > 0 ? (
                  paper.topics.map((topicName) => {
                    const topic = allTopics.find(
                      t => t.topicName === topicName
                    );

                    return (
                      <span
                        key={topicName}
                        className="meta-topic-tag"
                        onClick={() => {
                          if (topic) {
                            navigate(`/topics/${topic.topicId}`);
                          }
                        }}
                      >
                        {topicName}
                      </span>
                    );
                  })
                ) : (
                  <span style={{ fontStyle: "italic", color: "#94a3b8", fontSize: "0.9rem" }}>No topics listed</span>
                )}
              </div>

              {(paper.doi || paper.openAlexId) && (
                <div style={{ marginTop: '24px' }}>
                  <button 
                    className="premium-action-btn-orange"
                    style={{ width: 'auto', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                    onClick={() => {
                      if (paper.doi) {
                        window.open(`https://doi.org/${paper.doi}`, "_blank");
                      } else {
                        const cleanId = paper.openAlexId.replace(/.*\//, "");
                        window.open(`https://openalex.org/works/${cleanId}`, "_blank");
                      }
                    }}
                  >
                    <Globe size={15} /> Open Original Paper
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab Content: Research Context */}
        {activeTab === "context" && (
          <div className="tab-pane-content">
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
              <div className="premium-card-orange" style={{ marginTop: 0 }}>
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

                    {/* Key References */}
                    {researchGuide.keyReferences && researchGuide.keyReferences.length > 0 && (
                      <div style={{ marginTop: '20px', marginBottom: '20px' }}>
                        <h4 style={{ color: '#e65100', fontSize: '15px', margin: '0 0 12px 0' }}>🔑 Key References</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          {researchGuide.keyReferences.map((ref, idx) => (
                            <div key={ref.openAlexId || idx} style={{ padding: '12px', background: 'white', borderRadius: '8px', border: '1px solid #ffe0b2', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
                              <div style={{ flex: 1 }}>
                                <h5 style={{ margin: '0 0 4px 0', fontSize: '14px', color: '#1e293b' }}>{ref.title}</h5>
                                <p style={{ margin: '0', fontSize: '12px', color: '#64748b' }}>
                                  Year: {ref.publicationYear} • Citations: {ref.citedByCount}
                                </p>
                              </div>
                              <button 
                                className="premium-btn-orange-mini"
                                style={{ whiteSpace: 'nowrap', alignSelf: 'center' }}
                                onClick={() => handleTimelinePaperClick(ref)}
                              >
                                📖 View Details
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {/* Reading Path */}
                    {researchGuide.readingPath && researchGuide.readingPath.length > 0 && (
                      <div style={{ marginTop: '20px' }}>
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

                    {/* Influenced Studies */}
                    {researchGuide.influencedStudies && researchGuide.influencedStudies.length > 0 && (
                      <div style={{ marginTop: '24px' }}>
                        <h4 style={{ color: '#e65100', fontSize: '15px', margin: '0 0 12px 0' }}>📈 Influenced Studies</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          {researchGuide.influencedStudies.map((study, idx) => (
                            <div key={study.openAlexId || idx} style={{ padding: '12px', background: 'white', borderRadius: '8px', border: '1px solid #ffe0b2', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
                              <div style={{ flex: 1 }}>
                                <h5 style={{ margin: '0 0 4px 0', fontSize: '14px', color: '#1e293b' }}>{study.title}</h5>
                                <p style={{ margin: '0', fontSize: '12px', color: '#64748b' }}>
                                  Year: {study.publicationYear} • Citations: {study.citedByCount}
                                </p>
                              </div>
                              <button 
                                className="premium-btn-orange-mini"
                                style={{ whiteSpace: 'nowrap', alignSelf: 'center' }}
                                onClick={() => handleTimelinePaperClick(study)}
                              >
                                📖 View Details
                              </button>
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
        )}

        {/* Tab Content: References */}
        {activeTab === "references" && (
          <div className="tab-pane-content">
            {!isPremium ? (
              <div className="locked-feature-container">
                <div className="locked-icon-wrapper">👑</div>
                <h3>Academic References</h3>
                <p>Upgrade to PREMIUM to unlock references list and relationship comparisons!</p>
                <button className="premium-action-btn-orange" onClick={() => navigate("/premium")}>
                  Unlock Premium Features Now
                </button>
              </div>
            ) : (
              <div className="premium-card-orange" style={{ marginTop: 0 }}>
                <h3 className="premium-title-orange">
                  <span>📚</span> Academic References ({references.length})
                </h3>
                {listsLoading ? (
                  <div style={{ color: '#64748b' }}>Loading references...</div>
                ) : references.length === 0 ? (
                  <div style={{ color: '#64748b', fontSize: '13px' }}>No references recorded for this paper.</div>
                ) : (
                  <div className="references-list-wrapper" style={{ maxHeight: '500px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', paddingRight: '8px' }}>
                    {references.map((ref, idx) => (
                      <div key={ref.openAlexId || idx} className="reference-item-card">
                        <div className="reference-item-info">
                          <h5>{ref.title}</h5>
                          <p className="reference-item-meta">
                            Year: {ref.publicationYear} • Citations: {ref.citedByCount}
                          </p>
                        </div>
                        <button 
                          className="premium-btn-orange-mini"
                          onClick={() => handleCompareRelationship(ref.openAlexId.replace(/.*\//, ""))}
                        >
                          Compare Connection
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab Content: Cited By */}
        {activeTab === "citedby" && (
          <div className="tab-pane-content">
            {!isPremium ? (
              <div className="locked-feature-container">
                <div className="locked-icon-wrapper">👑</div>
                <h3>Cited By Publications</h3>
                <p>Upgrade to PREMIUM to unlock citation list and connection analysis!</p>
                <button className="premium-action-btn-orange" onClick={() => navigate("/premium")}>
                  Unlock Premium Features Now
                </button>
              </div>
            ) : (
              <div className="premium-card-orange" style={{ marginTop: 0 }}>
                <h3 className="premium-title-orange">
                  <span>📣</span> Cited By ({citedBy.length})
                </h3>
                {listsLoading ? (
                  <div style={{ color: '#64748b' }}>Loading citations...</div>
                ) : citedBy.length === 0 ? (
                  <div style={{ color: '#64748b', fontSize: '13px' }}>No citations recorded for this paper.</div>
                ) : (
                  <div className="references-list-wrapper" style={{ maxHeight: '500px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', paddingRight: '8px' }}>
                    {citedBy.map((cit, idx) => (
                      <div key={cit.openAlexId || idx} className="reference-item-card">
                        <div className="reference-item-info">
                          <h5>{cit.title}</h5>
                          <p className="reference-item-meta">
                            Year: {cit.publicationYear} • Citations: {cit.citedByCount}
                          </p>
                        </div>
                        <button 
                          className="premium-btn-orange-mini"
                          onClick={() => handleCompareRelationship(cit.openAlexId.replace(/.*\//, ""))}
                        >
                          Compare Connection
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="paper-sidebar">
        {/* AUTHORS SUMMARY */}
        <div className="sidebar-card">
          <h3>Authors</h3>
          {paper.authors && paper.authors.length > 0 ? (
            paper.authors.map((author) => (
              <div key={author.authorId} className="sidebar-author-item">
                <h4>
                  <Link to={`/authors/${author.authorId}`}>{author.fullName}</Link>
                </h4>
                <p>{author.affiliation || "No affiliation listed"}</p>
                
                {isPremium && (
                  <button 
                    className="premium-btn-orange-mini"
                    onClick={() => handleAuthorPreview(author.authorId)}
                  >
                    <span>👑</span> AI Preview Profile
                  </button>
                )}
              </div>
            ))
          ) : (
            <p style={{ color: "#64748b", fontSize: "0.9rem", fontStyle: "italic", margin: 0 }}>No authors listed</p>
          )}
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

      {/* RELATIONSHIP MODAL */}
      {showRelationshipModal && (
        <div className="premium-detail-modal-overlay" onClick={() => setShowRelationshipModal(false)}>
          <div className="premium-detail-modal" onClick={(e) => e.stopPropagation()}>
            <div className="premium-modal-header">
              <h3>👑 Academic Relationship Analysis</h3>
              <button className="premium-modal-close-btn" onClick={() => setShowRelationshipModal(false)}>&times;</button>
            </div>
            <div className="premium-modal-body">
              {relationLoading ? (
                <div style={{ textAlign: 'center', padding: '30px' }}>
                  <div className="spinner" style={{ margin: '0 auto 12px auto' }}></div>
                  <p style={{ color: '#ff6d00', fontWeight: '600' }}>Analyzing relationship strength...</p>
                </div>
              ) : relationshipData ? (
                relationshipData.error ? (
                  <div style={{ color: '#d84315', textAlign: 'center', padding: '20px 0' }}>
                    {relationshipData.message}
                  </div>
                ) : (
                  <div className="preview-grid">
                    <div className="preview-row" style={{ background: '#fff8f5', padding: '10px', borderRadius: '8px', border: '1px solid #ffe0b2' }}>
                      <span className="preview-label" style={{ color: '#e65100', fontWeight: '700' }}>Relationship Score</span>
                      <span className="preview-value" style={{ color: '#ff6d00', fontSize: '18px', fontWeight: '800' }}>
                        {formatPercent(relationshipData.score)}
                      </span>
                    </div>
                    <div className="preview-row">
                      <span className="preview-label">Relationship Class</span>
                      <span className="preview-value" style={{ textTransform: 'capitalize' }}>{relationshipData.relationship || "N/A"}</span>
                    </div>
                    <div className="preview-row">
                      <span className="preview-label">Relationship Role</span>
                      <span className="preview-value">{relationshipData.relationshipRole || "N/A"}</span>
                    </div>
                    <div style={{ margin: '8px 0', fontSize: '13px', color: '#475569', background: '#f8fafc', padding: '12px', borderRadius: '8px', borderLeft: '4px solid #ff9800' }}>
                      <strong>Description:</strong> {relationshipData.relationshipDescription || "No description available."}
                    </div>
                    
                    {relationshipData.similarity && (
                      <div style={{ marginTop: '10px' }}>
                        <label style={{ fontWeight: '600', color: '#374151', fontSize: '13px', display: 'block', marginBottom: '8px' }}>Similarity Breakdown</label>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                          <div style={{ padding: '6px 10px', background: '#fafafa', borderRadius: '6px', fontSize: '12px', display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: '#64748b' }}>Topics</span>
                            <span style={{ fontWeight: '600' }}>{formatPercent(relationshipData.similarity.topicSimilarity)}</span>
                          </div>
                          <div style={{ padding: '6px 10px', background: '#fafafa', borderRadius: '6px', fontSize: '12px', display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: '#64748b' }}>Concepts</span>
                            <span style={{ fontWeight: '600' }}>{formatPercent(relationshipData.similarity.conceptSimilarity)}</span>
                          </div>
                          <div style={{ padding: '6px 10px', background: '#fafafa', borderRadius: '6px', fontSize: '12px', display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: '#64748b' }}>Keywords</span>
                            <span style={{ fontWeight: '600' }}>{formatPercent(relationshipData.similarity.keywordSimilarity)}</span>
                          </div>
                          <div style={{ padding: '6px 10px', background: '#fafafa', borderRadius: '6px', fontSize: '12px', display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: '#64748b' }}>Authors</span>
                            <span style={{ fontWeight: '600' }}>{formatPercent(relationshipData.similarity.authorSimilarity)}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )
              ) : (
                <div style={{ color: '#d84315', textAlign: 'center', padding: '20px 0' }}>
                  No relationship details found.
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