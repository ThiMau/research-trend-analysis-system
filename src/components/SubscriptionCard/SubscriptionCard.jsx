import "./SubscriptionCard.css";

export default function SubscriptionCard({ subscription }) {
  if (!subscription) {
    return (
      <div className="subscription-card free-tier">
        <div className="subscription-header">
          <h2>Free Account</h2>
        </div>
        <p className="no-sub-desc">
          You are currently using the Free tier. Upgrade to Premium to unlock full academic analytics, saved bookmarks, and custom reports!
        </p>
        <button
          className="upgrade-cta-btn"
          onClick={() => window.location.href = "/premium"}
        >
          Upgrade to Premium
        </button>
      </div>
    );
  }

  const { premium, packageName, startDate, endDate, status } = subscription;

  return (
    <div className="subscription-card">
      <div className="subscription-header">
        <h2>{premium ? "Premium Active" : "Free Account"}</h2>
      </div>

      <div className="subscription-item">
        <span>Package</span>
        <strong>{packageName || "-"}</strong>
      </div>

      <div className="subscription-item">
        <span>Start Date</span>
        <strong>
          {startDate ? new Date(startDate).toLocaleDateString() : "-"}
        </strong>
      </div>

      <div className="subscription-item">
        <span>End Date</span>
        <strong>
          {endDate ? new Date(endDate).toLocaleDateString() : "-"}
        </strong>
      </div>

      <div className="subscription-status">
        {status || "N/A"}
      </div>
    </div>
  );
}