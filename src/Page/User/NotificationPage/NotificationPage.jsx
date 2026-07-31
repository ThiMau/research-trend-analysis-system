import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./NotificationPage.css";
import { Bell, Check, Trash, Eye, Trash2, MailOpen } from "lucide-react";
import notificationService from "../../../Services/notificationService";

const NotificationPage = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all"); // "all" or "unread"
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const handleItemClick = (item) => {
    if (!item.read) {
      handleMarkAsRead(item.id);
    }
    if (item.relatedId) {
      const id = encodeURIComponent(item.relatedId);
      switch (item.type) {
        case "NEW_PAPERS_IN_TOPIC":
        case "TOPIC_TREND":
          navigate(`/topics/${id}`);
          break;
        case "NEW_PAPERS_BY_AUTHOR":
          navigate(`/authors/${id}`);
          break;
        case "NEW_PAPERS_IN_JOURNAL":
          navigate(`/journals/${id}`);
          break;
        default:
          navigate(`/papers/${id}`);
          break;
      }
    }
  };

  const fetchNotifications = async (pageNumber = 0) => {
    try {
      setLoading(true);
      const response = await notificationService.getPagedNotifications(pageNumber, 10);
      let rawList = [];
      if (response && response.result) {
        rawList = response.result.content || [];
        setTotalPages(response.result.totalPages || 0);
        setTotalElements(response.result.totalElements || 0);
        setPage(response.result.number || 0);
      }
      const normalized = rawList.map(item => ({
        ...item,
        id: item.notificationId !== undefined ? item.notificationId : item.id,
        read: item.isRead !== undefined ? item.isRead : item.read
      }));
      setNotifications(normalized);

      const countRes = await notificationService.getUnreadCount();
      if (countRes && countRes.result !== undefined) {
        setUnreadCount(countRes.result);
      } else if (typeof countRes === 'number') {
        setUnreadCount(countRes);
      }
    } catch (error) {
      console.error("Error loading notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications(0);
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((notif) =>
          notif.id === id ? { ...notif, read: true } : notif
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await notificationService.deleteNotification(id);
      const isUnread = notifications.find(n => n.id === id && !n.read);
      setNotifications((prev) => prev.filter((notif) => notif.id !== id));
      if (isUnread) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error("Error deleting notification:", error);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) =>
        prev.map((notif) => ({ ...notif, read: true }))
      );
      setUnreadCount(0);
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
    }
  };

  const handleDeleteAll = async () => {
    if (window.confirm("Are you sure you want to delete all notifications? This action cannot be undone.")) {
      try {
        await notificationService.deleteAllNotifications();
        setNotifications([]);
        setUnreadCount(0);
      } catch (error) {
        console.error("Error deleting all notifications:", error);
      }
    }
  };

  // Helper to format notification time
  const formatTime = (timeStr) => {
    if (!timeStr) return "";
    try {
      const date = new Date(timeStr);
      if (isNaN(date.getTime())) return timeStr;
      return date.toLocaleDateString() + " " + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return timeStr;
    }
  };

  const unreadNotifications = notifications.filter((n) => !n.read);
  const displayNotifications = activeTab === "all" ? notifications : unreadNotifications;

  return (
    <div className="notification-page">
      <div className="notification-page-header">
        <div className="notification-header-info">
          <h2>Notifications</h2>
          <p>Stay updated with latest activities, followed topics, and research recommendations</p>
        </div>

        {notifications.length > 0 && (
          <div className="notification-actions-btn">
            {unreadNotifications.length > 0 && (
              <button className="btn-secondary" onClick={handleMarkAllRead}>
                <MailOpen size={16} />
                Mark all read
              </button>
            )}
            <button className="btn-danger-outline" onClick={handleDeleteAll}>
              <Trash2 size={16} />
              Delete all
            </button>
          </div>
        )}
      </div>

      <div className="notification-tabs-container">
        <div className="notification-tabs">
          <button
            className={`notification-tab-btn ${activeTab === "all" ? "active" : ""}`}
            onClick={() => setActiveTab("all")}
          >
            All
            <span className="badge">{totalElements}</span>
          </button>
          <button
            className={`notification-tab-btn ${activeTab === "unread" ? "active" : ""}`}
            onClick={() => setActiveTab("unread")}
          >
            Unread
            <span className="badge">{unreadCount}</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
          Loading notifications...
        </div>
      ) : displayNotifications.length === 0 ? (
        <div className="no-notifications">
          <div className="no-notifications-icon">
            <Bell size={32} />
          </div>
          <h3>No notifications</h3>
          <p>
            {activeTab === "all"
              ? "You do not have any notifications yet."
              : "You do not have any unread notifications."}
          </p>
        </div>
      ) : (
        <div className="notification-list-container">
          {displayNotifications.map((item) => (
            <div
              key={item.id}
              className={`notification-page-item ${!item.read ? "unread" : ""}`}
              onClick={() => handleItemClick(item)}
              style={{ cursor: item.relatedId ? "pointer" : "default" }}
            >
              <div className="notification-item-left">
                <div className="notification-item-icon">
                  <Bell size={20} />
                </div>
                <div className="notification-item-details">
                  <h4 style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                    {item.title || "Notification"}
                    {item.relatedCount > 1 && (
                      <span className="related-count-badge" style={{ fontSize: '11px', backgroundColor: '#e2e8f0', padding: '2px 8px', borderRadius: '10px', fontWeight: 'normal', color: '#475569' }}>
                        {item.relatedCount} papers
                      </span>
                    )}
                  </h4>
                  <p>{item.message || item.content || ""}</p>
                  <span className="time">{formatTime(item.createdAt || item.time)}</span>
                </div>
              </div>

              <div className="notification-item-right" onClick={(e) => e.stopPropagation()}>
                {!item.read && (
                  <button
                    className="icon-action-btn btn-read"
                    title="Mark as read"
                    onClick={() => handleMarkAsRead(item.id)}
                  >
                    <Check size={18} />
                  </button>
                )}
                <button
                  className="icon-action-btn btn-delete"
                  title="Delete notification"
                  onClick={() => handleDelete(item.id)}
                >
                  <Trash size={18} />
                </button>
              </div>
            </div>
          ))}
          {totalPages > 1 && (
            <div className="pagination" style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '24px' }}>
              <button 
                disabled={page === 0} 
                onClick={() => fetchNotifications(page - 1)}
                className="page-nav-btn"
                style={{ padding: '8px 16px', border: '1px solid #cbd5e1', borderRadius: '6px', background: '#ffffff', cursor: page === 0 ? 'not-allowed' : 'pointer' }}
              >
                Previous
              </button>
              <span className="page-indicator" style={{ display: 'flex', alignItems: 'center', color: '#64748b', fontSize: '14px' }}>
                Page {page + 1} of {totalPages}
              </span>
              <button 
                disabled={page === totalPages - 1} 
                onClick={() => fetchNotifications(page + 1)}
                className="page-nav-btn"
                style={{ padding: '8px 16px', border: '1px solid #cbd5e1', borderRadius: '6px', background: '#ffffff', cursor: page === totalPages - 1 ? 'not-allowed' : 'pointer' }}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationPage;
