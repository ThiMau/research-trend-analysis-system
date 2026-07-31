import React, { useEffect, useState } from "react";
import userService from "../../../Services/userService";
import "./PaperController.css";
import { Plus, Edit2, Trash2, Search, X, Loader } from "lucide-react";

export default function PaperController() {
  const [papers, setPapers] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Options lists for form
  const [journals, setJournals] = useState([]);
  const [fields, setFields] = useState([]);
  const [topicsList, setTopicsList] = useState([]);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("create"); // "create" or "edit"
  const [selectedPaperId, setSelectedPaperId] = useState(null);

  // Form State
  const [form, setForm] = useState({
    title: "",
    paperAbstract: "",
    publicationYear: new Date().getFullYear(),
    doi: "",
    sourceUrl: "",
    citationCount: 0,
    isOpenAccess: true,
    visibilityStatus: "VISIBLE",
    journalId: "",
    fieldId: "",
    topicIds: [],
    authorIds: "", // Nhập chuỗi ID cách nhau bởi dấu phẩy
    keywords: "", // Nhập chuỗi từ khóa cách nhau bởi dấu phẩy
    publicationType: "JOURNAL_ARTICLE",
    apiSourceId: "",
  });

  useEffect(() => {
    fetchPapers();
    loadFormOptions();
  }, [currentPage, searchKeyword]);

  const fetchPapers = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await userService.getPapers({
        page: currentPage,
        size: pageSize,
        keyword: searchKeyword || undefined,
      });
      const data = res?.result || res;
      setPapers(data?.content || []);
      setTotalElements(data?.totalElements || 0);
      setTotalPages(data?.totalPages || 0);
    } catch (err) {
      console.error(err);
      setError("Failed to load papers list.");
    } finally {
      setLoading(false);
    }
  };

  const loadFormOptions = async () => {
    try {
      const [journalsRes, fieldsRes, topicsRes] = await Promise.all([
        userService.getJournals({ page: 0, size: 100 }),
        userService.getFields({ page: 0, size: 100 }),
        userService.getTopics({ page: 0, size: 100 }),
      ]);
      setJournals(journalsRes?.result?.content || journalsRes?.result || []);
      setFields(fieldsRes?.result?.content || fieldsRes?.result || []);
      setTopicsList(topicsRes?.result?.content || topicsRes?.result || []);
    } catch (err) {
      console.error("Failed to load form options", err);
    }
  };

  const handleDelete = async (paperId) => {
    if (!window.confirm("Are you sure you want to delete this paper?")) return;
    try {
      setLoading(true);
      await userService.deletePaper(paperId);
      setSuccessMsg("Paper deleted successfully.");
      fetchPapers();
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error(err);
      setError("Failed to delete paper.");
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setModalMode("create");
    setSelectedPaperId(null);
    setForm({
      title: "",
      paperAbstract: "",
      publicationYear: new Date().getFullYear(),
      doi: "",
      sourceUrl: "",
      citationCount: 0,
      isOpenAccess: true,
      visibilityStatus: "VISIBLE",
      journalId: journals[0]?.journalId || "",
      fieldId: fields[0]?.fieldId || "",
      topicIds: [],
      authorIds: "",
      keywords: "",
      publicationType: "JOURNAL_ARTICLE",
      apiSourceId: "",
    });
    setShowModal(true);
  };

  const openEditModal = (paper) => {
    setModalMode("edit");
    setSelectedPaperId(paper.paperId);
    setForm({
      title: paper.title || "",
      paperAbstract: paper.paperAbstract || "",
      publicationYear: paper.publicationYear || new Date().getFullYear(),
      doi: paper.doi || "",
      sourceUrl: paper.sourceUrl || "",
      citationCount: paper.citationCount || 0,
      isOpenAccess: paper.isOpenAccess ?? true,
      visibilityStatus: paper.visibilityStatus || "VISIBLE",
      journalId: paper.journalId || "",
      fieldId: paper.fieldId || "",
      topicIds: paper.topics
        ? paper.topics.map(pt => (typeof pt === "object" && pt !== null ? pt.topicId : topicsList.find(t => t.topicName === pt)?.topicId)).filter(Boolean)
        : [],
      authorIds: paper.authors ? paper.authors.map(a => a.authorId).join(", ") : "",
      keywords: paper.keywords ? paper.keywords.join(", ") : "",
      publicationType: paper.publicationType || "JOURNAL_ARTICLE",
      apiSourceId: paper.apiSourceId || "",
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      alert("Please enter title");
      return;
    }

    const payload = {
      ...form,
      journalId: form.journalId ? Number(form.journalId) : null,
      fieldId: form.fieldId ? Number(form.fieldId) : null,
      apiSourceId: form.apiSourceId ? Number(form.apiSourceId) : null,
      authorIds: form.authorIds ? form.authorIds.split(",").map(id => Number(id.trim())).filter(id => !isNaN(id)) : [],
      keywords: form.keywords ? form.keywords.split(",").map(k => k.trim()).filter(Boolean) : [],
      topicIds: form.topicIds.map(Number),
    };

    try {
      setLoading(true);
      setError("");
      if (modalMode === "create") {
        await userService.createPaper(payload);
        setSuccessMsg("Paper created successfully.");
      } else {
        await userService.updatePaper(selectedPaperId, payload);
        setSuccessMsg("Paper updated successfully.");
      }
      setShowModal(false);
      fetchPapers();
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to save paper.");
    } finally {
      setLoading(false);
    }
  };

  const handleTopicChange = (topicId) => {
    const numericId = Number(topicId);
    setForm(prev => {
      const exists = prev.topicIds.includes(numericId);
      const newIds = exists 
        ? prev.topicIds.filter(id => id !== numericId)
        : [...prev.topicIds, numericId];
      return { ...prev, topicIds: newIds };
    });
  };

  return (
    <div className="paper-controller-page">
      <div className="page-header">
        <div>
          <h2>Paper Management</h2>
          <p>Create, update, and delete scientific publications in the system</p>
        </div>
        <button className="add-btn" onClick={openCreateModal}>
          <Plus size={18} /> Add Publication
        </button>
      </div>

      <div className="filter-search-row">
        <div className="search-bar-admin">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search papers by Title, DOI, or Paper ID..."
            value={searchKeyword}
            onChange={(e) => {
              setSearchKeyword(e.target.value);
              setCurrentPage(0);
            }}
          />
        </div>
      </div>

      {successMsg && <div className="success-toast">{successMsg}</div>}
      {error && <div className="error-toast">{error}</div>}

      <div className="table-container">
        {loading && <div className="table-loading"><Loader className="spin" /> Loading papers...</div>}
        
        <table className="admin-table">
          <thead>
            <tr>
              <th>TITLE</th>
              <th>JOURNAL</th>
              <th>YEAR</th>
              <th>CITATIONS</th>
              <th>VISIBILITY</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {papers.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-row">No publications found.</td>
              </tr>
            ) : (
              papers.map((paper) => (
                <tr key={paper.paperId}>
                  <td className="paper-title-cell">
                    <span className="title-text">{paper.title}</span>
                    <span className="doi-text">DOI: {paper.doi || "N/A"}</span>
                  </td>
                  <td>{paper.journalName || "N/A"}</td>
                  <td>{paper.publicationYear}</td>
                  <td>{paper.citationCount ?? 0}</td>
                  <td>
                    <span className={`status-badge ${paper.visibilityStatus === "VISIBLE" ? "visible" : "hidden"}`}>
                      {paper.visibilityStatus || "VISIBLE"}
                    </span>
                  </td>
                  <td className="actions-cell">
                    <button className="action-btn edit" onClick={() => openEditModal(paper)}>
                      <Edit2 size={16} />
                    </button>
                    <button className="action-btn delete" onClick={() => handleDelete(paper.paperId)}>
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="admin-pagination">
          <button 
            disabled={currentPage === 0} 
            onClick={() => setCurrentPage(p => p - 1)}
          >
            Previous
          </button>
          <span>Page {currentPage + 1} of {totalPages}</span>
          <button 
            disabled={currentPage >= totalPages - 1} 
            onClick={() => setCurrentPage(p => p + 1)}
          >
            Next
          </button>
        </div>
      )}

      {/* Modal Form */}
      {showModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <div className="modal-header">
              <h3>{modalMode === "create" ? "Add New Publication" : "Edit Publication"}</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group full-width">
                <label>Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  placeholder="Enter publication title..."
                  required
                />
              </div>

              <div className="form-group full-width">
                <label>Abstract</label>
                <textarea
                  value={form.paperAbstract}
                  onChange={e => setForm({ ...form, paperAbstract: e.target.value })}
                  placeholder="Enter publication abstract..."
                  rows={4}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Publication Year</label>
                  <input
                    type="number"
                    value={form.publicationYear}
                    onChange={e => setForm({ ...form, publicationYear: Number(e.target.value) })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Citation Count</label>
                  <input
                    type="number"
                    value={form.citationCount}
                    onChange={e => setForm({ ...form, citationCount: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>DOI</label>
                  <input
                    type="text"
                    value={form.doi}
                    onChange={e => setForm({ ...form, doi: e.target.value })}
                    placeholder="e.g. 10.1002/advs.2023023"
                  />
                </div>
                <div className="form-group">
                  <label>Source URL</label>
                  <input
                    type="url"
                    value={form.sourceUrl}
                    onChange={e => setForm({ ...form, sourceUrl: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Journal</label>
                  <select
                    value={form.journalId}
                    onChange={e => setForm({ ...form, journalId: e.target.value })}
                  >
                    <option value="">Select Journal...</option>
                    {journals.map(j => (
                      <option key={j.journalId} value={j.journalId}>{j.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Research Field</label>
                  <select
                    value={form.fieldId}
                    onChange={e => setForm({ ...form, fieldId: e.target.value })}
                  >
                    <option value="">Select Field...</option>
                    {fields.map(f => (
                      <option key={f.fieldId} value={f.fieldId}>{f.fieldName}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Author IDs (comma-separated)</label>
                  <input
                    type="text"
                    value={form.authorIds}
                    onChange={e => setForm({ ...form, authorIds: e.target.value })}
                    placeholder="e.g. 1, 2, 5"
                  />
                </div>
                <div className="form-group">
                  <label>Keywords (comma-separated)</label>
                  <input
                    type="text"
                    value={form.keywords}
                    onChange={e => setForm({ ...form, keywords: e.target.value })}
                    placeholder="e.g. AI, Deep Learning, Medical"
                  />
                </div>
              </div>

              <div className="form-group full-width">
                <label>Topics</label>
                <div className="topics-checkbox-grid">
                  {topicsList.map(t => (
                    <label key={t.topicId} className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={form.topicIds.includes(t.topicId)}
                        onChange={() => handleTopicChange(t.topicId)}
                      />
                      <span>{t.topicName}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Publication Type *</label>
                  <select
                    value={form.publicationType}
                    onChange={e => setForm({ ...form, publicationType: e.target.value })}
                    required
                  >
                    <option value="JOURNAL_ARTICLE">Journal Article</option>
                    <option value="CONFERENCE_PAPER">Conference Paper</option>
                    <option value="PREPRINT">Preprint</option>
                    <option value="BOOK_CHAPTER">Book Chapter</option>
                    <option value="REPOSITORY_ITEM">Repository Item</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>API Source</label>
                  <select
                    value={form.apiSourceId}
                    onChange={e => setForm({ ...form, apiSourceId: e.target.value })}
                  >
                    <option value="">None / Manual</option>
                    <option value="1">OpenAlex API</option>
                    <option value="2">Other Source</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={form.isOpenAccess}
                      onChange={e => setForm({ ...form, isOpenAccess: e.target.checked })}
                    />
                    <span>Is Open Access</span>
                  </label>
                </div>
                <div className="form-group">
                  <label>Visibility</label>
                  <select
                    value={form.visibilityStatus}
                    onChange={e => setForm({ ...form, visibilityStatus: e.target.value })}
                  >
                    <option value="VISIBLE">VISIBLE</option>
                    <option value="HIDDEN">HIDDEN</option>
                  </select>
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? "Saving..." : "Save Publication"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
