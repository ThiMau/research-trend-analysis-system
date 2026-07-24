import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import userService from "../../Services/userService";
import "./CitationGraph.css";

const CitationGraph = ({ paperId, onClose }) => {
  const navigate = useNavigate();
  const [graphData, setGraphData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [navigationLoading, setNavigationLoading] = useState(false);

  // Preview tooltips state
  const [hoveredItem, setHoveredItem] = useState(null); // { type: 'author'|'paper', id: string, x: number, y: number }
  const [previewData, setPreviewData] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const hoverTimeout = useRef(null);

  // Relationship modal states
  const [showRelationshipModal, setShowRelationshipModal] = useState(false);
  const [relationshipData, setRelationshipData] = useState(null);
  const [relationLoading, setRelationLoading] = useState(false);

  useEffect(() => {
    fetchGraph();
    return () => {
      if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    };
  }, [paperId]);

  const fetchGraph = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await userService.getCitationGraph(paperId);
      if (res?.result) {
        setGraphData(res.result);
      } else {
        setGraphData(res);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to load citation knowledge graph. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleMouseEnter = (e, type, id) => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);

    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + window.scrollX + rect.width / 2;
    const y = rect.top + window.scrollY - 10;

    setHoveredItem({ type, id, x, y });
    setPreviewLoading(true);
    setPreviewData(null);

    hoverTimeout.current = setTimeout(async () => {
      try {
        let res;
        if (type === "author") {
          res = await userService.getAuthorPreview(id);
        } else {
          res = await userService.getPaperPreview(id);
        }
        setPreviewData(res?.result || res);
      } catch (err) {
        console.error("Failed to load preview details", err);
        setPreviewData({ error: true });
      } finally {
        setPreviewLoading(false);
      }
    }, 400); // Debounce API calls on fast hover
  };

  const handleMouseLeave = () => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    setHoveredItem(null);
    setPreviewData(null);
    setPreviewLoading(false);
  };

  // Node clicks
  const handleCenterClick = () => {
    if (graphData?.centerPaper?.paperId) {
      navigate(`/papers/${graphData.centerPaper.paperId}`);
      onClose();
    }
  };

  const handleAuthorClick = async (authorName, authorId) => {
    try {
      setNavigationLoading(true);
      // Search for local papers by this author
      const res = await userService.getPapers({ author: authorName });
      const papers = res?.result?.content || res?.result || [];
      
      // Look for a matching author in local papers
      let localAuthor = null;
      for (const p of papers) {
        if (p.authors) {
          const match = p.authors.find(a => a.fullName.toLowerCase() === authorName.toLowerCase());
          if (match) {
            localAuthor = match;
            break;
          }
        }
      }

      if (localAuthor && localAuthor.authorId) {
        navigate(`/authors/${localAuthor.authorId}`);
        onClose();
      } else {
        // Fallback: Open OpenAlex Profile in new tab
        const cleanId = authorId.replace(/.*\//, "");
        window.open(`https://openalex.org/authors/${cleanId}`, "_blank");
      }
    } catch (err) {
      console.error(err);
      const cleanId = authorId.replace(/.*\//, "");
      window.open(`https://openalex.org/authors/${cleanId}`, "_blank");
    } finally {
      setNavigationLoading(false);
    }
  };

  const handlePaperClick = async (title, doi, openAlexId) => {
    try {
      setNavigationLoading(true);
      // Search for local papers by title
      const res = await userService.getPapers({ keyword: title });
      const papers = res?.result?.content || res?.result || [];
      
      // Look for exact match by DOI or Title
      const matched = papers.find(p => 
        (doi && p.doi && p.doi.toLowerCase() === doi.toLowerCase()) ||
        p.title.toLowerCase() === title.toLowerCase()
      );

      if (matched && matched.paperId) {
        navigate(`/papers/${matched.paperId}`);
        onClose();
      } else {
        // Fallback: Open DOI or OpenAlex URL
        if (doi) {
          window.open(`https://doi.org/${doi}`, "_blank");
        } else {
          const cleanId = openAlexId.replace(/.*\//, "");
          window.open(`https://openalex.org/works/${cleanId}`, "_blank");
        }
      }
    } catch (err) {
      console.error(err);
      if (doi) {
        window.open(`https://doi.org/${doi}`, "_blank");
      } else {
        const cleanId = openAlexId.replace(/.*\//, "");
        window.open(`https://openalex.org/works/${cleanId}`, "_blank");
      }
    } finally {
      setNavigationLoading(false);
    }
  };

  const formatPercent = (val) => {
    if (val === undefined || val === null || isNaN(val)) return "0%";
    if (val > 0 && val <= 1.0) {
      return `${Math.round(val * 100)}%`;
    }
    return `${Math.round(val)}%`;
  };

  const handleEdgeClick = async (referenceOpenAlexId) => {
    if (!referenceOpenAlexId) return;
    const cleanRefId = referenceOpenAlexId.replace(/.*\//, "");
    setShowRelationshipModal(true);
    setRelationLoading(true);
    setRelationshipData(null);
    try {
      const res = await userService.getRelationship(paperId, cleanRefId);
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

  if (loading) {
    return (
      <div className="citation-graph-overlay">
        <div className="citation-graph-modal glass-panel">
          <div className="graph-header">
            <h2>Citation Knowledge Graph</h2>
            <button className="close-btn" onClick={onClose}>&times;</button>
          </div>
          <div className="graph-body-loading">
            <div className="spinner"></div>
            <p>Building citation knowledge graph...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="citation-graph-overlay">
        <div className="citation-graph-modal glass-panel">
          <div className="graph-header">
            <h2>Citation Knowledge Graph</h2>
            <button className="close-btn" onClick={onClose}>&times;</button>
          </div>
          <div className="graph-body-error">
            <p className="error-text">{error}</p>
            <button className="retry-btn" onClick={fetchGraph}>Retry</button>
          </div>
        </div>
      </div>
    );
  }

  const { centerPaper, authorGroups, totalReferences } = graphData || {};

  return (
    <div className="citation-graph-overlay">
      <div className="citation-graph-modal glass-panel">
        {navigationLoading && (
          <div className="navigation-loading-overlay">
            <div className="spinner"></div>
            <p>Locating details...</p>
          </div>
        )}
        <div className="graph-header">
          <div>
            <h2>Citation Knowledge Graph</h2>
            <span className="graph-subtitle">Total References: {totalReferences || 0}</span>
          </div>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <div className="graph-container">
          <div className="graph-tree">
            {/* Center Paper Node */}
            <div className="tree-level level-root">
              <div className="node-wrapper">
                <div 
                  className="graph-node node-center"
                  onClick={handleCenterClick}
                  title="Click to view details"
                >
                  <span className="node-badge">Center</span>
                  <h4 className="node-title">{centerPaper?.title}</h4>
                  <div className="node-meta">
                    <span>Year: {centerPaper?.publicationYear}</span>
                    <span>•</span>
                    <span>Citations: {centerPaper?.citationCount}</span>
                  </div>
                </div>
                {authorGroups && authorGroups.length > 0 && <div className="connector-vertical"></div>}
              </div>
            </div>

            {/* Author Groups & Papers */}
            {authorGroups && authorGroups.length > 0 && (
              <div className="tree-level level-branches">
                {authorGroups.map((group, gIdx) => (
                  <div key={group.authorId || gIdx} className="branch-column">
                    <div className="connector-horizontal-top"></div>
                    <div className="connector-vertical-sub"></div>
                    
                    {/* Author Node */}
                    <div className="node-wrapper">
                      <div 
                        className="graph-node node-author"
                        onMouseEnter={(e) => handleMouseEnter(e, "author", group.authorId)}
                        onMouseLeave={handleMouseLeave}
                        onClick={() => handleAuthorClick(group.authorName, group.authorId)}
                        title="Click to view details"
                      >
                        <span className="node-badge">Author</span>
                        <h4 className="node-title">{group.authorName}</h4>
                        <div className="node-meta">Works: {group.paperCount}</div>
                      </div>
                      {group.papers && group.papers.length > 0 && <div className="connector-vertical"></div>}
                    </div>

                    {/* Author's Papers */}
                    {group.papers && group.papers.length > 0 && (
                      <div className="sub-papers-level">
                        {group.papers.map((p, pIdx) => (
                          <div key={p.openAlexId || pIdx} className="sub-paper-wrapper">
                            <div 
                              className="connector-vertical-micro interactive-edge"
                              onClick={() => handleEdgeClick(p.openAlexId)}
                              title="Click edge to analyze relationship with center paper"
                            >
                              <span className="edge-link-icon">🔗</span>
                            </div>
                            <div 
                              className="graph-node node-paper"
                              onMouseEnter={(e) => handleMouseEnter(e, "paper", p.openAlexId)}
                              onMouseLeave={handleMouseLeave}
                              onClick={() => handlePaperClick(p.title, p.doi, p.openAlexId)}
                              title="Click to view details"
                            >
                              <h5 className="node-title">{p.title}</h5>
                              <div className="node-meta">
                                <span>{p.publicationYear}</span>
                                <span>•</span>
                                <span>Citations: {p.citedByCount}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Hover Floating Preview Tooltip */}
        {hoveredItem && (
          <div 
            className="graph-preview-tooltip"
            style={{ 
              left: `${hoveredItem.x}px`, 
              top: `${hoveredItem.y}px` 
            }}
          >
            {previewLoading && (
              <div className="tooltip-loading">
                <div className="tooltip-spinner"></div>
                <span>Loading preview details...</span>
              </div>
            )}

            {!previewLoading && previewData && !previewData.error && (
              <div className="tooltip-content animate-fade-in">
                {hoveredItem.type === "author" ? (
                  <>
                    <h4 className="tooltip-title">{previewData.displayName}</h4>
                    {previewData.orcid && (
                      <div className="tooltip-row">
                        <span className="tooltip-label">ORCID:</span>
                        <span className="tooltip-val">{previewData.orcid}</span>
                      </div>
                    )}
                    {previewData.institutionName && (
                      <div className="tooltip-row">
                        <span className="tooltip-label">Affiliation:</span>
                        <span className="tooltip-val">
                          {previewData.institutionName} ({previewData.institutionCountryCode})
                        </span>
                      </div>
                    )}
                    <div className="tooltip-grid">
                      <div>
                        <span className="tooltip-label">Works Count:</span>
                        <span className="tooltip-number">{previewData.worksCount}</span>
                      </div>
                      <div>
                        <span className="tooltip-label">Citations:</span>
                        <span className="tooltip-number">{previewData.citedByCount}</span>
                      </div>
                    </div>
                    {previewData.researchTopics && previewData.researchTopics.length > 0 && (
                      <div className="tooltip-topics">
                        <span className="tooltip-label">Topics:</span>
                        <div className="tooltip-tags">
                          {previewData.researchTopics.slice(0, 3).map((topic, i) => (
                            <span key={i} className="tooltip-tag">{topic}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <h4 className="tooltip-title">{previewData.title}</h4>
                    <p className="tooltip-abstract">
                      {previewData.paperAbstract 
                        ? (previewData.paperAbstract.length > 180 ? `${previewData.paperAbstract.slice(0, 180)}...` : previewData.paperAbstract)
                        : "No abstract available."}
                    </p>
                    <div className="tooltip-grid">
                      <div>
                        <span className="tooltip-label">Publication Year:</span>
                        <span className="tooltip-val">{previewData.publicationYear}</span>
                      </div>
                      <div>
                        <span className="tooltip-label">Citations:</span>
                        <span className="tooltip-val">{previewData.citedByCount}</span>
                      </div>
                    </div>
                    <div className="tooltip-row">
                      <span className="tooltip-label">Access Status:</span>
                      <span className={`open-access-badge ${previewData.openAccess ? "oa-yes" : "oa-no"}`}>
                        {previewData.openAccess ? "Open Access" : "Closed Access"}
                      </span>
                    </div>
                  </>
                )}
              </div>
            )}

            {!previewLoading && (!previewData || previewData.error) && (
              <div className="tooltip-error">Failed to load preview details</div>
            )}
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
                    <div className="preview-grid" style={{ color: '#1e293b' }}>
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
                      <div style={{ margin: '8px 0', fontSize: '13px', color: '#475569', background: '#f8fafc', padding: '12px', borderRadius: '8px', borderLeft: '4px solid #ff9800', textAlign: 'left' }}>
                        <strong>Description:</strong> {relationshipData.relationshipDescription || "No description available."}
                      </div>
                      
                      {relationshipData.similarity && (
                        <div style={{ marginTop: '10px', textAlign: 'left' }}>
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
    </div>
  );
};

export default CitationGraph;
