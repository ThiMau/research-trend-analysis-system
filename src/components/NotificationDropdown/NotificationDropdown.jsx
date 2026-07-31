import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./NotificationDropdown.css";
import { Bell, X, Check, Trash } from "lucide-react";
import notificationService from "../../Services/notificationService";

const NotificationDropdown = () => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    try {
      const response = await notificationService.getPagedNotifications(0, 10);
      let rawList = [];
      if (response && response.result && response.result.content) {
        rawList = response.result.content;
      } else if (response && response.result) {
        rawList = response.result;
      } else if (Array.isArray(response)) {
        rawList = response;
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
      console.error("Error fetching notifications:", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleToggle = () => {
    setOpen(!open);
    if (!open) {
      fetchNotifications();
    }
  };

  const handleItemClick = (item) => {
    if (!item.read) {
      const mockEvent = { stopPropagation: () => {} };
      handleMarkAsRead(item.id, mockEvent);
    }
    if (item.relatedId) {
      setOpen(false);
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

  const handleMarkAsRead = async (id, e) => {
    e.stopPropagation();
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

  const handleDelete = async (id, e) => {
    e.stopPropagation();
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
      setNotifications((prev) => prev.map((notif) => ({ ...notif, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  const handleViewAll = () => {
    setOpen(false);
    navigate("/notifications");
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

  return (
    <div className="message-box">
      {/* Bell Icon */}
      <button className="notification-btn" onClick={handleToggle}>
        <Bell size={18} />
        {unreadCount > 0 && <span className="notification-dot"></span>}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="notification-panel">
          <div className="notification-header">
            <h4>Notifications</h4>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#183b72",
                    fontSize: "12px",
                    cursor: "pointer",
                    textDecoration: "underline"
                  }}
                >
                  Mark all read
                </button>
              )}
              <button className="close-btn" onClick={() => setOpen(false)}>
                <X size={16} />
              </button>
            </div>
          </div>

          <div className="notification-list">
            {notifications.length === 0 ? (
              <div style={{ padding: "16px", textAlign: "center", color: "#888", fontSize: "14px" }}>
                No notifications
              </div>
            ) : (
              notifications.slice(0, 10).map((item) => (
                <div
                  key={item.id}
                  className="notification-item"
                  style={{
                    backgroundColor: item.read ? "transparent" : "#f1f5f9",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    cursor: item.relatedId ? "pointer" : "default"
                  }}
                  onClick={() => handleItemClick(item)}
                >
                  <div style={{ display: "flex", gap: "12px", flex: 1 }}>
                    <div className="notification-icon">
                      <Bell size={16} />
                    </div>
                    <div className="notification-content" style={{ flex: 1 }}>
                      <h5 style={{ fontWeight: item.read ? "500" : "700", display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                        {item.title || "Notification"}
                        {item.relatedCount > 1 && (
                          <span style={{ fontSize: "10px", backgroundColor: "#e2e8f0", padding: "2px 6px", borderRadius: "10px", fontWeight: "normal", color: "#475569" }}>
                            {item.relatedCount} papers
                          </span>
                        )}
                      </h5>
                      <p>{item.message || item.content || ""}</p>
                      <span>{formatTime(item.createdAt || item.time)}</span>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "6px", marginLeft: "8px" }} onClick={(e) => e.stopPropagation()}>
                    {!item.read && (
                      <button
                        title="Mark as read"
                        onClick={(e) => handleMarkAsRead(item.id, e)}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          color: "#10b981",
                          padding: "4px"
                        }}
                      >
                        <Check size={14} />
                      </button>
                    )}
                    <button
                      title="Delete"
                      onClick={(e) => handleDelete(item.id, e)}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "#ef4444",
                        padding: "4px"
                      }}
                    >
                      <Trash size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="notification-footer">
            <button onClick={handleViewAll}>View All</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;