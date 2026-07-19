import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            padding: "40px 20px",
            textAlign: "center",
            background: "#fffbfb",
            border: "1px solid #fecaca",
            borderRadius: "12px",
            margin: "20px auto",
            maxWidth: "600px",
            boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)",
            boxSizing: "border-box"
          }}
        >
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "16px" }}>
            <AlertTriangle size={48} color="#dc2626" />
          </div>
          <h3 style={{ margin: "0 0 8px 0", color: "#991b1b", fontSize: "20px", fontWeight: "600" }}>
            Something went wrong
          </h3>
          <p style={{ margin: "0 0 24px 0", color: "#7f1d1d", fontSize: "14px", lineHeight: "1.5" }}>
            An error occurred while rendering this section. Don't worry, the rest of the application is still working fine.
          </p>
          <button
            onClick={this.handleReset}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              background: "#dc2626",
              color: "#fff",
              border: "none",
              padding: "10px 20px",
              borderRadius: "6px",
              fontSize: "14px",
              fontWeight: "500",
              cursor: "pointer",
              transition: "background 0.2s"
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = "#b91c1c")}
            onMouseOut={(e) => (e.currentTarget.style.background = "#dc2626")}
          >
            <RefreshCw size={16} />
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
