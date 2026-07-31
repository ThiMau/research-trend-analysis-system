import React, { useState, useEffect } from "react";
import "./SyncManagement.css";
import adminService from "../../../Services/adminService";
import {
  RefreshCw,
  Search,
  Play,
  AlertOctagon,
  CheckCircle,
  XCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  Database,
  Mail,
  User,
  Plus,
  Layers,
  Trash2,
} from "lucide-react";

export default function SyncManagement() {
  const [logs, setLogs] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Trigger form state
  const [sourceId, setSourceId] = useState("1");
  const [query, setQuery] = useState("");
  const [timeRange, setTimeRange] = useState("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [schedulerEnabled, setSchedulerEnabled] = useState(true);
  const [togglingScheduler, setTogglingScheduler] = useState(false);
  const [triggering, setTriggering] = useState(false);
  const [triggeringAll, setTriggeringAll] = useState(false);
  const [seedStatus, setSeedStatus] = useState(null);
  const [seedingTopics, setSeedingTopics] = useState(false);

  // Notification state
  const [notification, setNotification] = useState(null);

  const fetchSchedulerStatus = async () => {
    try {
      const response = await adminService.getSchedulerStatus();
      if (response && response.code === 1000) {
        setSchedulerEnabled(response.result);
      }
    } catch (err) {
      console.error("Failed to fetch scheduler status:", err);
    }
  };

  const fetchSeedStatus = async () => {
    try {
      const response = await adminService.getTopicSeedStatus();
      if (response && response.code === 1000) {
        setSeedStatus(response.result);
      }
    } catch (err) {
      console.error("Failed to fetch seed status:", err);
    }
  };

  const handleSeedTopics = async () => {
    try {
      setSeedingTopics(true);
      const response = await adminService.seedOfficialTopics();
      if (response && response.code === 1000) {
        showNotification("Topic taxonomy seeding triggered in background!", "success");
        fetchSeedStatus();
      }
    } catch (err) {
      console.error(err);
      showNotification("Error seeding official topics.", "error");
    } finally {
      setSeedingTopics(false);
    }
  };

  const handleCancelSeed = async () => {
    try {
      setSeedingTopics(true);
      const response = await adminService.cancelSeedTopics();
      if (response && response.code === 1000) {
        showNotification("Topic taxonomy seeding cancellation requested!", "success");
        fetchSeedStatus();
      }
    } catch (err) {
      console.error(err);
      showNotification("Error cancelling topic seeding.", "error");
    } finally {
      setSeedingTopics(false);
    }
  };

  const handleToggleScheduler = async () => {
    try {
      setTogglingScheduler(true);
      const nextState = !schedulerEnabled;
      const response = await adminService.toggleScheduler(nextState);
      if (response && response.code === 1000) {
        setSchedulerEnabled(response.result);
        showNotification(`Background scheduler turned ${response.result ? "ON" : "OFF"} successfully!`, "success");
      }
    } catch (err) {
      console.error(err);
      showNotification("Error toggling background scheduler.", "error");
    } finally {
      setTogglingScheduler(false);
    }
  };

  const handleTriggerSyncAll = async () => {
    try {
      setTriggeringAll(true);
      const response = await adminService.triggerSyncAll(
        Number(sourceId),
        timeRange,
        fromDate || null,
        toDate || null
      );
      if (response.code === 1000 || response.code === 0) {
        showNotification(response.message || "All-data sync job triggered successfully!", "success");
        fetchLogs(0); // Refresh logs
      } else {
        showNotification(response.message || "Failed to trigger sync-all job.", "error");
      }
    } catch (err) {
      console.error(err);
      showNotification(err.response?.data?.message || "Error triggering all-data synchronization.", "error");
    } finally {
      setTriggeringAll(false);
    }
  };

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchLogs = async (page = 0) => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminService.getSyncLogs(page, pageSize);
      if (response && response.result) {
        setLogs(response.result.content || []);
        setTotalPages(response.result.totalPages || 0);
        setCurrentPage(response.result.number || 0);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to fetch synchronization logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs(0);
    fetchSchedulerStatus();
    fetchSeedStatus();
    const interval = setInterval(fetchSeedStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleTriggerSync = async (e) => {
    e.preventDefault();
    if (!query.trim()) {
      showNotification("Please enter a search query for OpenAlex.", "error");
      return;
    }

    try {
      setTriggering(true);
      const response = await adminService.triggerSync(
        Number(sourceId),
        query.trim(),
        timeRange,
        fromDate || null,
        toDate || null
      );
      if (response.code === 1000 || response.code === 0) {
        showNotification(response.message || "Sync job triggered successfully!", "success");
        setQuery(""); // Clear query input
        fetchLogs(0); // Refresh logs
      } else {
        showNotification(response.message || "Failed to trigger sync job.", "error");
      }
    } catch (err) {
      console.error(err);
      showNotification(err.response?.data?.message || "Error triggering synchronization.", "error");
    } finally {
      setTriggering(false);
    }
  };

  const handleRetryJob = async (jobId) => {
    try {
      setLoading(true);
      const response = await adminService.retrySyncJob(jobId);
      if (response.code === 1000 || response.code === 0) {
        showNotification("Sync job retry triggered successfully!", "success");
        fetchLogs(currentPage);
      } else {
        showNotification(response.message || "Failed to retry sync job.", "error");
      }
    } catch (err) {
      console.error(err);
      showNotification("Error retrying sync job.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelJob = async (jobId) => {
    try {
      setLoading(true);
      const response = await adminService.cancelSyncJob(jobId);
      if (response.code === 1000 || response.code === 0) {
        showNotification("Sync job stopped successfully!", "success");
        fetchLogs(currentPage);
      } else {
        showNotification(response.message || "Failed to stop sync job.", "error");
      }
    } catch (err) {
      console.error(err);
      showNotification("Error stopping sync job.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm(`Are you sure you want to delete Sync Job #${jobId}?`)) {
      return;
    }
    try {
      setLoading(true);
      const response = await adminService.deleteSyncJob(jobId);
      if (response.code === 1000 || response.code === 0) {
        showNotification("Sync job deleted successfully!", "success");
        fetchLogs(currentPage);
      } else {
        showNotification(response.message || "Failed to delete sync job.", "error");
      }
    } catch (err) {
      console.error(err);
      if (err.response?.data?.code === 2005) {
        showNotification("Stop the sync job before deleting it", "error");
      } else {
        showNotification(err.response?.data?.message || "Error deleting sync job.", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toUpperCase()) {
      case "COMPLETED":
      case "SUCCESS":
        return <CheckCircle size={14} className="status-icon success" />;
      case "RUNNING":
      case "PROCESSING":
        return <Clock size={14} className="status-icon running spinning" />;
      case "FAILED":
        return <XCircle size={14} className="status-icon failed" />;
      default:
        return <AlertOctagon size={14} className="status-icon" />;
    }
  };

  return (
    <div className="sync-management-container">
      {/* Header */}
      <div className="sync-management-header">
        <div className="header-text">
          <h1>Data Synchronization</h1>
          <p>Import and sync academic paper metadata from OpenAlex API based on topics and search terms.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <div className="scheduler-toggle-container">
            <span className="scheduler-label">Background Sync:</span>
            <label className="switch">
              <input
                type="checkbox"
                checked={schedulerEnabled}
                disabled={togglingScheduler}
                onChange={handleToggleScheduler}
              />
              <span className="slider"></span>
            </label>
          </div>
          {seedStatus && seedStatus.running ? (
            <button 
              className="refresh-btn seed-topics-btn" 
              onClick={handleCancelSeed} 
              disabled={seedingTopics}
              title="Cancel running topics seed"
              style={{ backgroundColor: '#ef4444', color: '#ffffff' }}
            >
              {seedingTopics ? (
                <RefreshCw size={18} className="spinning" />
              ) : (
                <XCircle size={18} />
              )} Cancel Seeding
            </button>
          ) : (
            <button 
              className="refresh-btn seed-topics-btn" 
              onClick={handleSeedTopics} 
              disabled={seedingTopics}
              title="Seed official OpenAlex topics taxonomy"
            >
              {seedingTopics ? (
                <RefreshCw size={18} className="spinning" />
              ) : (
                <Layers size={18} />
              )} Seed Official Topics
            </button>
          )}
          {seedStatus && (
            <span className="seed-status-text" style={{ fontSize: '13px', color: '#64748b', fontWeight: '500' }}>
              {seedStatus.topicCount || 0} topics, {seedStatus.fieldCount || 0} fields, {seedStatus.subfieldCount || 0} subfields {seedStatus.running ? "(in progress...)" : "(idle)"}
            </span>
          )}
          <button className="refresh-btn" onClick={() => fetchLogs(currentPage)} disabled={loading}>
            <RefreshCw size={18} className={loading ? "spinning" : ""} /> Refresh Logs
          </button>
        </div>
      </div>

      {/* Notifications Banner */}
      {notification && (
        <div className={`notification-banner ${notification.type}`}>
          {notification.type === "success" ? <CheckCircle size={18} /> : <AlertOctagon size={18} />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Main Content Layout */}
      <div className="sync-grid-layout">
        {/* Trigger Sync Panel */}
        <div className="sync-panel-card trigger-card">
          <div className="panel-header">
            <Database size={20} className="header-icon" />
            <h2>Trigger New Sync Job</h2>
          </div>
          <form onSubmit={handleTriggerSync} className="trigger-form">
            <div className="form-group">
              <label htmlFor="sourceId">Source Database</label>
              <select
                id="sourceId"
                value={sourceId}
                onChange={(e) => setSourceId(e.target.value)}
                className="form-select"
              >
                <option value="1">OpenAlex API (Default)</option>
                <option value="2">Other Source</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="query">OpenAlex Query (Topic or Concept) *</label>
              <div className="query-input-wrapper">
                <Search size={16} className="search-icon" />
                <input
                  type="text"
                  id="query"
                  placeholder="e.g. artificial intelligence, carbon footprint..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  disabled={triggering}
                  className="form-input"
                />
              </div>
              <p className="input-helper">
                This query will pull publications matching this term from the OpenAlex open database.
              </p>
            </div>

            <div className="form-group">
              <label htmlFor="timeRange">Time Range Filter</label>
              <select
                id="timeRange"
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="form-select"
              >
                <option value="ALL">All Time (Default)</option>
                <option value="DAY">Past Day</option>
                <option value="WEEK">Past Week</option>
                <option value="MONTH">Past Month</option>
              </select>
            </div>

            <div className="date-range-group">
              <div className="form-group">
                <label htmlFor="fromDate">From Date</label>
                <input
                  type="date"
                  id="fromDate"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="form-date-input"
                />
              </div>
              <div className="form-group">
                <label htmlFor="toDate">To Date</label>
                <input
                  type="date"
                  id="toDate"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="form-date-input"
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
              <button type="submit" className="submit-trigger-btn" style={{ flex: 1 }} disabled={triggering || triggeringAll}>
                {triggering ? (
                  <>
                    <RefreshCw size={16} className="spinning" />
                    <span>Triggering...</span>
                  </>
                ) : (
                  <>
                    <Play size={16} />
                    <span>Sync (Query)</span>
                  </>
                )}
              </button>
              
              <button 
                type="button" 
                className="submit-trigger-btn sync-all-btn" 
                style={{ flex: 1, backgroundColor: '#10b981' }} 
                onClick={handleTriggerSyncAll}
                disabled={triggering || triggeringAll}
              >
                {triggeringAll ? (
                  <>
                    <RefreshCw size={16} className="spinning" />
                    <span>Triggering All...</span>
                  </>
                ) : (
                  <>
                    <Database size={16} />
                    <span>Sync All (Range)</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Sync History Logs Panel */}
        <div className="sync-panel-card logs-card">
          <div className="panel-header">
            <RefreshCw size={20} className="header-icon" />
            <h2>Sync Activity Logs</h2>
          </div>

          <div className="table-card">
            {loading && logs.length === 0 ? (
              <div className="loading-wrapper">
                <div className="spinner"></div>
                <p>Fetching synchronization logs...</p>
              </div>
            ) : error ? (
              <div className="error-wrapper">
                <AlertOctagon size={48} color="#ef4444" />
                <p>{error}</p>
                <button className="retry-btn" onClick={() => fetchLogs(0)}>
                  Retry Load
                </button>
              </div>
            ) : logs.length === 0 ? (
              <div className="empty-wrapper">
                <Database size={48} className="empty-icon" />
                <p>No synchronization job history found.</p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="premium-table">
                  <thead>
                    <tr>
                      <th>Job ID</th>
                      <th>Source</th>
                      <th>Triggered By</th>
                      <th>Status</th>
                      <th>Added</th>
                      <th>Updated</th>
                      <th>Started At</th>
                      <th>Finished At</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((job) => {
                      const formatDate = (dateStr) => {
                        if (!dateStr) return "-";
                        return new Date(dateStr).toLocaleString("vi-VN", {
                          year: "numeric",
                          month: "2-digit",
                          day: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        });
                      };

                      const isFailed = job.status?.toUpperCase() === "FAILED";

                      return (
                        <tr key={job.syncJobId}>
                          <td><strong>#{job.syncJobId}</strong></td>
                          <td>
                            <span className="source-label">{job.sourceName || `Source #${job.sourceId}`}</span>
                          </td>
                          <td>
                            <div className="user-info-cell">
                              <Mail size={12} className="cell-icon" />
                              <span>{job.triggeredByEmail || "System"}</span>
                            </div>
                          </td>
                          <td>
                            <span className={`badge status-${job.status?.toLowerCase()}`}>
                              {getStatusIcon(job.status)}
                              <span>{job.status}</span>
                            </span>
                            {job.errorMessage && (
                              <div className="error-tooltip" title={job.errorMessage}>
                                <AlertOctagon size={12} className="error-icon" />
                                <span>Hover for error</span>
                              </div>
                            )}
                          </td>
                          <td className="count-col">{job.addedCount ?? 0}</td>
                          <td className="count-col">{job.updatedCount ?? 0}</td>
                          <td>{formatDate(job.startedAt)}</td>
                          <td>{formatDate(job.finishedAt)}</td>
                          <td>
                              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                {(job.status?.toUpperCase() === "RUNNING" || job.status?.toUpperCase() === "PROCESSING") ? (
                                  <button
                                    className="action-btn retry-btn-sm"
                                    style={{ color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.2)' }}
                                    onClick={() => handleCancelJob(job.syncJobId)}
                                    title="Stop running job"
                                  >
                                    <XCircle size={12} /> Stop
                                  </button>
                                ) : isFailed ? (
                                  <button
                                    className="action-btn retry-btn-sm"
                                    onClick={() => handleRetryJob(job.syncJobId)}
                                    title="Retry synchronization job"
                                  >
                                    <RefreshCw size={12} /> Retry
                                  </button>
                                ) : null}
                                <button
                                  className="action-btn retry-btn-sm"
                                  style={{ color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.1)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                  onClick={() => handleDeleteJob(job.syncJobId)}
                                  title="Delete sync job log"
                                >
                                  <Trash2 size={12} /> Delete
                                </button>
                              </div>
                           </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="pagination-bar">
                <button
                  className="page-nav-btn"
                  onClick={() => fetchLogs(currentPage - 1)}
                  disabled={currentPage === 0 || loading}
                >
                  <ChevronLeft size={16} /> Prev
                </button>
                <span className="page-indicator">
                  Page {currentPage + 1} of {totalPages}
                </span>
                <button
                  className="page-nav-btn"
                  onClick={() => fetchLogs(currentPage + 1)}
                  disabled={currentPage >= totalPages - 1 || loading}
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
