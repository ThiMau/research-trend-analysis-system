import { Search, Crown, User, X } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./SearchBar.css";
import NotificationDropdown from "../NotificationDropdown/NotificationDropdown";
import userService from "../../Services/userService";
import axiosClient from "../../Api/axiosClient";

export default function SearchBar({ showInput = true }) {
  const [darkMode, setDarkMode] = useState(false);
  const [query, setQuery] = useState("");
  const [history, setHistory] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const searchContainerRef = useRef(null);

  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      try {
        const response = await axiosClient.get("/api/member/papers/filters/keywords", {
          params: { search: query.trim() }
        });
        setSuggestions(response.data?.result || []);
      } catch (err) {
        console.error("Failed to fetch search suggestions", err);
      }
    }, 250);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const keyword = params.get("keyword") || "";
    setQuery(keyword);
  }, [location.search]);

  const toggleTheme = () => {
    setDarkMode(!darkMode);
    document.body.classList.toggle("dark-mode");
  };

  const fetchHistory = async () => {
    try {
      const response = await userService.getSearchHistory();
      setHistory(response?.result || []);
    } catch (err) {
      console.error("Failed to fetch search history", err);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const performSearch = async (searchTerm = query) => {
    const trimmed = searchTerm.trim();
    if (trimmed) {
      try {
        await userService.saveSearchHistory(trimmed);
      } catch (err) {
        console.error("Failed to save search history", err);
      }
      navigate(`/search?keyword=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/search");
    }
    setShowDropdown(false);
  };

  const handleDeleteHistory = async (e, historyId) => {
    e.stopPropagation();
    try {
      await userService.deleteSearchHistory(historyId);
      // Refresh history list
      fetchHistory();
    } catch (err) {
      console.error("Failed to delete search history", err);
    }
  };

  const handleInputFocus = () => {
    fetchHistory();
    setShowDropdown(true);
  };

  return (
    <div className="searchbar-container">

      {showInput && (
        <div className="search-wrapper" ref={searchContainerRef}>
          <div className="search-input">
            <button type="button" className="search-icon" onClick={() => performSearch()}>
              <Search size={18} />
            </button>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={handleInputFocus}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  performSearch();
                }
              }}
              placeholder="Search publications, authors, or research topics..."
            />
          </div>

          {showDropdown && (
            <div className="search-history-dropdown">
              {!query.trim() && history.length > 0 && (
                <>
                  <div className="dropdown-title">Recent Searches</div>
                  <div className="history-list-container">
                    {history.map((item) => (
                      <div
                        key={item.historyId}
                        className="history-list-item"
                        style={{
                          display: "flex",
                          flexDirection: "row",
                          justifyContent: "space-between",
                          alignItems: "center",
                          width: "100%",
                          boxSizing: "border-box"
                        }}
                        onClick={() => {
                          setQuery(item.keyword);
                          performSearch(item.keyword);
                        }}
                      >
                        <span 
                          className="history-text"
                          style={{
                            flex: 1,
                            textAlign: "left",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis"
                          }}
                        >
                          {item.keyword}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {query.trim() && suggestions.length > 0 && (
                <>
                  <div className="dropdown-title">Suggestions</div>
                  <div className="history-list-container">
                    {suggestions.slice(0, 10).map((item, idx) => (
                      <div
                        key={idx}
                        className="history-list-item"
                        onClick={() => {
                          setQuery(item.label);
                          performSearch(item.label);
                        }}
                      >
                        <span className="history-text" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          🔍 {item.label}
                          <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'normal' }}>
                            ({item.count} papers)
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}

      <div className="searchbar-actions">

        {localStorage.getItem("premium") === "true" ? (
          <div
            className="offer premium-offer active-premium"
            onClick={() => navigate("/premium")}
          >
            <Crown size={16} className="premium-glow-icon" />
            <span className="premium-glow-text">PREMIUM MEMBER</span>
          </div>
        ) : (
          <div
            className="offer premium-offer"
            onClick={() => navigate("/premium")}
          >
            <Crown size={16} />
            <span>Premium</span>
          </div>
        )}

        <NotificationDropdown />

        <div className="profile-icon">

          <User
            size={18}
            className="icon-btn"
            onClick={() => navigate("/profile")}
          />

        </div>

      </div>
    </div>
  );
}