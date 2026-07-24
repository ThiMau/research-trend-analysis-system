import React from "react";
import "./Skeleton.css";

export function SkeletonText({ lines = 3, widths = ["100%", "90%", "75%"] }) {
  return (
    <div className="skeleton-text-container">
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className="skeleton-text-line skeleton-shimmer"
          style={{ width: widths[idx] || "100%" }}
        />
      ))}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="skeleton-card-shimmer">
      <div className="skeleton-card-header">
        <div className="skeleton-shimmer" style={{ width: "80px", height: "20px", borderRadius: "4px" }} />
        <div className="skeleton-shimmer" style={{ width: "40px", height: "20px", borderRadius: "4px" }} />
      </div>
      <div className="skeleton-card-title skeleton-shimmer" />
      <div className="skeleton-card-excerpt">
        <SkeletonText lines={2} widths={["100%", "85%"]} />
      </div>
      <div className="skeleton-card-footer skeleton-shimmer" />
    </div>
  );
}

export function SkeletonStats() {
  return (
    <div className="skeleton-stat-shimmer">
      <div className="skeleton-stat-value skeleton-shimmer" />
      <div className="skeleton-stat-label skeleton-shimmer" />
    </div>
  );
}

export function SkeletonTopicRow() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '10px', borderRadius: '6px', border: '1px solid #eef3fb', background: '#fafbff' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="skeleton-shimmer" style={{ width: "120px", height: "16px", borderRadius: "4px" }} />
        <div className="skeleton-shimmer" style={{ width: "60px", height: "16px", borderRadius: "4px" }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="skeleton-shimmer" style={{ width: "80px", height: "12px", borderRadius: "4px" }} />
        <div className="skeleton-shimmer" style={{ width: "40px", height: "12px", borderRadius: "4px" }} />
      </div>
    </div>
  );
}
