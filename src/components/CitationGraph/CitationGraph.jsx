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
                            <div className="connector-vertical-micro"></div>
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
      </div>
    </div>
  );
};

export default CitationGraph;
