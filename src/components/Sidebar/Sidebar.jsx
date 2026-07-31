import "./Sidebar.css";
import Logo from "../../Picture/Logo.png";
import {
  LayoutDashboard,
  Search,
  TrendingUp,
  Library,
  FileText,
  HelpCircle,
  Headset,
  LogOut,
  Users,
  Package,
  Database,
  BookOpen,
  GitCompare,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import authService from "../../Services/authService";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;
  
  const [role, setRole] = useState("USER");

  useEffect(() => {
    const savedRole = localStorage.getItem("role") || "USER";
    setRole(savedRole);
  }, []);

  const handleLogout = () => {
    authService.logout();
    window.location.replace("/login");
  };

  const isActive = (path) => currentPath === path;

  return (
    <div className="sidebar">

      <div className="logo-section-container">
        <div className="logo-brand-header">
          <img src={Logo} alt="Logo" className="sidebar-logo" />
          <div className="brand-title-container">
            <h2 className="brand-title">Scientific Journal Publication Trend Tracking System</h2>
            <span className={`role-badge ${role.toLowerCase()}`}>{role}</span>
          </div>
        </div>
      </div>

      <div className="menu">
        <div
          className={`menu-item ${isActive("/dashboard") ? "active" : ""}`}
          onClick={() => navigate("/dashboard")}
        >
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </div>

        <div
          className={`menu-item ${isActive("/search") ? "active" : ""}`}
          onClick={() => navigate("/search")}
        >
          <Search size={18} />
          <span>Search</span>
        </div>

        <div
          className={`menu-item ${isActive("/trend-analytic") ? "active" : ""}`}
          onClick={() => navigate("/trend-analytic")}
        >
          <TrendingUp size={18} />
          <span>Trend Analytics</span>
        </div>

        <div
          className={`menu-item ${isActive("/my-library") ? "active" : ""}`}
          onClick={() => navigate("/my-library")}
        >
          <Library size={18} />
          <span>My Library</span>
        </div>

        <div
          className={`menu-item ${isActive("/report") ? "active" : ""}`}
          onClick={() => navigate("/report")}
        >
          <FileText size={18} />
          <span>Report</span>
        </div>

        {(role === "PREMIUM" || role === "ADMIN") && (
          <div
            className={`menu-item ${isActive("/premium/compare") ? "active" : ""}`}
            onClick={() => navigate("/premium/compare")}
          >
            <GitCompare size={18} />
            <span>Compare File</span>
          </div>
        )}

        {role === "ADMIN" && (
          <>
            <div className="menu-divider" />
            <div
              className={`menu-item ${isActive("/admin/users") ? "active" : ""}`}
              onClick={() => navigate("/admin/users")}
            >
              <Users size={18} />
              <span>User Management</span>
            </div>
            <div
              className={`menu-item ${isActive("/admin/papers") ? "active" : ""}`}
              onClick={() => navigate("/admin/papers")}
            >
              <BookOpen size={18} />
              <span>Paper Management</span>
            </div>
            <div
              className={`menu-item ${isActive("/admin/premiums") ? "active" : ""}`}
              onClick={() => navigate("/admin/premiums")}
            >
              <Package size={18} />
              <span>Premium Management</span>
            </div>
            <div
              className={`menu-item ${isActive("/admin/reports") ? "active" : ""}`}
              onClick={() => navigate("/admin/reports")}
            >
              <FileText size={18} />
              <span>Report Management</span>
            </div>
            <div
              className={`menu-item ${isActive("/admin/sync") ? "active" : ""}`}
              onClick={() => navigate("/admin/sync")}
            >
              <Database size={18} />
              <span>Data Sync</span>
            </div>
          </>
        )}
      </div>

      <div className="bottom-menu">



        <div className="menu-item logout-item" onClick={handleLogout}>
          <LogOut size={18} />
          <span>Logout</span>
        </div>
      </div>
    </div>
  );
}