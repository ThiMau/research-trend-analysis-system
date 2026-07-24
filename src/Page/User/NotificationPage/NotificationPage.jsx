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

  const handleItemClick = (item) => {
    if (!item.read) {
      handleMarkAsRead(item.id);
    }
    if (item.relatedId) {
      navigate(`/papers/${encodeURIComponent(item.relatedId)}`);
    }
  };

  const fetchNotifications = async () => {
    try {
      setLoading(true);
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
      console.error("Error loading notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id) => {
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

  const handleDelete = async (id) => {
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
      setNotifications((prev) =>
        prev.map((notif) => ({ ...notif, read: true }))
      );
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
    }
  };

  const handleDeleteAll = async () => {
    if (window.confirm("Are you sure you want to delete all notifications? This action cannot be undone.")) {
      try {
        await notificationService.deleteAllNotifications();
        setNotifications([]);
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
            <span className="badge">{notifications.length}</span>
          </button>
          <button
            className={`notification-tab-btn ${activeTab === "unread" ? "active" : ""}`}
            onClick={() => setActiveTab("unread")}
          >
            Unread
            <span className="badge">{unreadNotifications.length}</span>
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
                  <h4>{item.title || "Notification"}</h4>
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
        </div>
      )}
    </div>
  );
};

export default NotificationPage;
