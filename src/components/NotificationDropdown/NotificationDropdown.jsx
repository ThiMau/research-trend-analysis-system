import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./NotificationDropdown.css";
import { Bell, X, Check, Trash } from "lucide-react";
import notificationService from "../../Services/notificationService";

const NotificationDropdown = () => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    try {
      const response = await notificationService.getNotifications();
      let rawList = [];
      if (response && response.result) {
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
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll notifications every 30 seconds to update the unread dot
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
      navigate(`/papers/${encodeURIComponent(item.relatedId)}`);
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
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    try {
      await notificationService.deleteNotification(id);
      setNotifications((prev) => prev.filter((notif) => notif.id !== id));
    } catch (error) {
      console.error("Error deleting notification:", error);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((notif) => ({ ...notif, read: true })));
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

  const unreadCount = notifications.filter((item) => !item.read).length;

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
                      <h5 style={{ fontWeight: item.read ? "500" : "700" }}>
                        {item.title || "Notification"}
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