import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, FileText, Loader2, AlertCircle, Calendar, MessageSquare, ArrowRight, CheckCircle2, X } from "lucide-react";
import premiumService from "../../../Services/premiumService";
import "./CompareFIle.css";

export default function Compare() {
  const navigate = useNavigate();

  const [file, setFile] = useState(() => {
    const savedFile = sessionStorage.getItem("compare_file");
    return savedFile ? JSON.parse(savedFile) : null;
  });
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPremiumPrompt, setShowPremiumPrompt] = useState(false);
  const [result, setResult] = useState(() => {
    const savedResult = sessionStorage.getItem("compare_result");
    return savedResult ? JSON.parse(savedResult) : null;
  });

  useEffect(() => {
    if (result) {
      sessionStorage.setItem("compare_result", JSON.stringify(result));
    } else {
      sessionStorage.removeItem("compare_result");
    }
  }, [result]);

  useEffect(() => {
    if (file) {
      // If it's a real File, serialize metadata. If it's already restored metadata, serialize as is.
      const metadata = file instanceof File ? { name: file.name, size: file.size } : file;
      sessionStorage.setItem("compare_file", JSON.stringify(metadata));
    } else {
      sessionStorage.removeItem("compare_file");
    }
  }, [file]);

  const handlePaperClick = (paperId) => {
    if (!paperId) return;
    navigate(`/papers/${encodeURIComponent(paperId)}`, { state: { returnTo: "/premium/compare" } });
  };


  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === "application/pdf") {
        setFile(droppedFile);
        setError("");
        setResult(null);
      } else {
        setError("Only PDF files are supported.");
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type === "application/pdf") {
        setFile(selectedFile);
        setError("");
        setResult(null);
      } else {
        setError("Only PDF files are supported.");
      }
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError("Please select a PDF file first.");
      return;
    }

    if (!(file instanceof File)) {
      setError("Please re-upload/select the PDF file again to re-analyze.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await premiumService.analyzeSimilarity(file);
      if (res.code === 200 || res.code === 0 || res.code === 1000) {
        setResult(res.result);
      } else {
        setError(res.message || "Something went wrong during analysis.");
      }
    } catch (err) {
      console.error(err);
      if (err.response?.data?.code === 4102) {
        setShowPremiumPrompt(true);
      } else {
        setError(err.response?.data?.message || "Failed to analyze similarity. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const formatPercentVal = (val) => {
    if (val === undefined || val === null || isNaN(val)) return 0;
    if (val > 0 && val <= 1.0) {
      return Math.round(val * 100);
    }
    return Math.round(val);
  };

  const getScoreColor = (score) => {
    const scoreVal = formatPercentVal(score);
    if (scoreVal >= 70) return "high-similarity";
    if (scoreVal >= 40) return "medium-similarity";
    return "low-similarity";
  };

  return (
    <div className="similarity-container">
      <div className="similarity-header">
        <h1 className="title-gradient">Premium Similarity Analysis</h1>
        <p className="subtitle">
          Upload your draft research paper (PDF) to check if there are similar research topics or publications in our database.
        </p>
      </div>

      <div className={`similarity-content-layout ${result ? "has-results" : "no-results"}`}>
        {/* Upload Card */}
        <div className="upload-section-card">
          <div
            className={`dropzone-container ${dragActive ? "drag-active" : ""} ${file ? "has-file" : ""}`}
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
          >
            <input
              type="file"
              id="pdf-upload-input"
              className="file-hidden-input"
              accept=".pdf"
              onChange={handleFileChange}
            />
            <label htmlFor="pdf-upload-input" className="dropzone-label">
              <div className="upload-icon-wrapper">
                {loading ? (
                  <Loader2 className="animate-spin text-primary" size={40} />
                ) : file ? (
                  <CheckCircle2 className="text-success" size={40} />
                ) : (
                  <Upload className="text-muted" size={40} />
                )}
              </div>
              
              {file ? (
                <div className="file-info-box" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                  <span className="file-name">{file.name}</span>
                  <span className="file-size">{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
                  <button
                    type="button"
                    className="remove-file-btn"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setFile(null);
                      setResult(null);
                      sessionStorage.removeItem("compare_file");
                      sessionStorage.removeItem("compare_result");
                    }}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                      background: "#ef4444",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "6px",
                      padding: "6px 12px",
                      fontSize: "12px",
                      fontWeight: "600",
                      cursor: "pointer",
                      transition: "background-color 0.2s",
                      marginTop: "4px"
                    }}
                  >
                    <X size={14} /> Remove File
                  </button>
                </div>
              ) : (
                <div className="upload-prompt">
                  <p className="main-prompt">Drag & drop your PDF file here</p>
                  <p className="sub-prompt">or click to browse from computer</p>
                </div>
              )}
            </label>
          </div>

          {error && (
            <div className="error-banner">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <button
            className={`analyze-action-btn ${loading ? "loading-state" : ""}`}
            onClick={handleAnalyze}
            disabled={loading || !file}
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                <span>Analyzing paper details...</span>
              </>
            ) : (
              <span>Start Similarity Analysis</span>
            )}
          </button>
        </div>

        {/* Results Card */}
        {result && (
          <div className="results-display-card fade-in">
            <div className="results-overview-header">
              <div className="overview-title-block">
                <span className="meta-badge">Original Title</span>
                <h2 className="original-paper-title">{result.uploadedFileName || result.originalTitle || file?.name}</h2>
              </div>
              <div className="matches-summary-badge">
                <span className="match-count">{result.totalMatches}</span>
                <span className="match-label">Similar Papers</span>
              </div>
            </div>

            <div className="similar-papers-list">
              {result.similarPapers && result.similarPapers.length > 0 ? (
                result.similarPapers.map((paper, index) => (
                  <div
                    className="paper-match-item"
                    key={paper.paperId || index}
                    onClick={() => handlePaperClick(paper.paperId || paper.id)}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="match-score-radial">
                      <div className={`score-badge ${getScoreColor(paper.similarityScore)}`}>
                        <span className="score-num">{formatPercentVal(paper.similarityScore)}%</span>
                        <span className="score-text">Match</span>
                      </div>
                    </div>

                    <div className="match-details-block">
                      <h3 className="match-paper-title">{paper.title}</h3>
                      
                      <div className="match-meta-row">
                        <div className="meta-item">
                          <Calendar size={14} />
                          <span>Year: {paper.publicationYear}</span>
                        </div>
                        <div className="meta-item">
                          <MessageSquare size={14} />
                          <span>Citations: {paper.citationCount}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-matches-found">
                  <CheckCircle2 size={48} className="text-success" />
                  <h3>Perfect Score!</h3>
                  <p>No similar research papers were found in our database.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {showPremiumPrompt && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(15, 23, 42, 0.75)",
          backdropFilter: "blur(4px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 9999,
          padding: "1rem",
        }}>
          <div style={{
            background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
            borderRadius: "1rem",
            padding: "2rem",
            maxWidth: "28rem",
            width: "100%",
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
            border: "1px solid rgba(226, 232, 240, 0.8)",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "1.25rem",
          }}>
            <div style={{
              fontSize: "3rem",
              background: "linear-gradient(to right, #eab308, #ca8a04)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              lineHeight: 1,
            }}>👑</div>
            <h3 style={{
              fontSize: "1.5rem",
              fontWeight: 700,
              color: "#0f172a",
              margin: 0,
            }}>Premium Feature Locked</h3>
            <p style={{
              fontSize: "0.95rem",
              color: "#475569",
              lineHeight: 1.6,
              margin: 0,
            }}>
              Similarity and duplication check requires a Premium subscription. Upgrade your account to search through millions of publications and check for overlap.
            </p>
            <div style={{
              display: "flex",
              gap: "0.75rem",
              width: "100%",
              marginTop: "0.5rem",
            }}>
              <button 
                onClick={() => navigate("/premium")}
                style={{
                  flex: 1,
                  padding: "0.75rem 1rem",
                  borderRadius: "0.5rem",
                  border: "none",
                  background: "linear-gradient(to right, #ca8a04, #eab308)",
                  color: "#ffffff",
                  fontWeight: 600,
                  cursor: "pointer",
                  boxShadow: "0 4px 6px -1px rgba(202, 138, 4, 0.3)",
                  transition: "opacity 0.2s",
                }}
                onMouseOver={(e) => e.currentTarget.style.opacity = 0.9}
                onMouseOut={(e) => e.currentTarget.style.opacity = 1}
              >
                Upgrade to Premium
              </button>
              <button 
                onClick={() => setShowPremiumPrompt(false)}
                style={{
                  flex: 1,
                  padding: "0.75rem 1rem",
                  borderRadius: "0.5rem",
                  border: "1px solid #cbd5e1",
                  background: "#ffffff",
                  color: "#475569",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "background 0.2s",
                }}
                onMouseOver={(e) => e.currentTarget.style.background = "#f1f5f9"}
                onMouseOut={(e) => e.currentTarget.style.background = "#ffffff"}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
