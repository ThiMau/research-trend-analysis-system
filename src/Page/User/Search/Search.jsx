import React, { useEffect, useState, useCallback, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import Filter from "../../../components/Filter/Filter";
import "./Search.css";
import {
  Search,
  ChevronDown,
  X,
} from "lucide-react";
import axiosClient from "../../../Api/axiosClient";
import PublicationCard from "../../../components/PublicationCard/PublicationCard";
import userService from "../../../Services/userService";
import { SkeletonCard } from "../../../components/Skeleton/Skeleton";

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const initialKeyword = searchParams.get("keyword") || "";

  const [keyword, setKeyword] = useState(initialKeyword);
  const [papers, setPapers] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDirection, setSortDirection] = useState("desc");
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [searchAbstract, setSearchAbstract] = useState(false);
  const [filters, setFilters] = useState({
    field: "",
    year: "",
    topic: "",
    keyword: "",
    journal: "",
  });

  const [history, setHistory] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchContainerRef = useRef(null);

  const fetchHistory = async () => {
    try {
      const response = await userService.getSearchHistory();
      setHistory(response?.result || []);
    } catch (err) {
      console.error("Failed to fetch search history", err);
    }
  };

  useEffect(() => {
    if (!keyword.trim()) {
      setSuggestions([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      try {
        const response = await axiosClient.get("/api/member/papers/filters/keywords", {
          params: { search: keyword.trim() }
        });
        setSuggestions(response.data?.result || []);
      } catch (err) {
        console.error("Failed to fetch search suggestions", err);
      }
    }, 250);

    return () => clearTimeout(delayDebounceFn);
  }, [keyword]);

  const handleDeleteHistory = async (e, historyId) => {
    e.stopPropagation();
    try {
      await userService.deleteSearchHistory(historyId);
      fetchHistory();
    } catch (err) {
      console.error("Failed to delete search history", err);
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

  const triggerSearchSubmit = (searchTerm = keyword) => {
    const trimmed = searchTerm.trim();
    if (trimmed) {
      userService.saveSearchHistory(trimmed).catch(err => {
        console.error("Failed to save search history on search page", err);
      });
    }
    handleSearch(0, 10, trimmed);
  };

  const handleSearch = useCallback(async (page = 0, size = 10, searchTermParam) => {
    const searchTerm = searchTermParam !== undefined ? searchTermParam : keyword;
    setLoading(true);
    setError("");
    try {
      const trimmed = searchTerm.trim();
      // Giao dịch lưu lịch sử đã được tách riêng vào triggerSearchSubmit để chỉ gọi khi nhấn Enter/Click Search
      // Loại bỏ các param rỗng để tránh backend lỗi 500
      const rawParams = {
        fieldId: filters.fieldId,
        topicId: filters.topicId,
        journal: filters.journal,
        fromYear: filters.fromYear,
        toYear: filters.toYear,
        isOpenAccess: filters.isOpenAccess,
        keyword: searchTerm,
        searchAbstract,
        page,
        size,
        sortBy,
        direction: sortDirection,
      };

      const params = Object.fromEntries(
        Object.entries(rawParams).filter(
          ([, v]) => v !== "" && v !== null && v !== undefined
        )
      );

      const res = await axiosClient.get("/api/member/papers", { params });

      const result = res.data?.result;
      const list = result?.content || [];
      setPapers(list);
      setPage(result?.number || 0);
      setTotalPages(result?.totalPages || 0);
    } catch (err) {
      console.error(err);
      setError("Failed to load search results. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [keyword, filters, sortBy, sortDirection, searchAbstract]);



  // Search khi mở trang lần đầu hoặc khi URL search param thay đổi
  useEffect(() => {
    const currentKw = searchParams.get("keyword") || "";
    setKeyword(currentKw);
    handleSearch(0, 10, currentKw);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Search lại khi filter thay đổi (bỏ qua lần render đầu)
  const isFirstRender = React.useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    handleSearch(0, 10);
  }, [filters, searchAbstract, handleSearch]);

  useEffect(() => {
    if (!showSortDropdown) return;
    const handleOutsideClick = (e) => {
      if (!e.target.closest(".sort-container")) {
        setShowSortDropdown(false);
      }
    };
    document.addEventListener("click", handleOutsideClick);
    return () => document.removeEventListener("click", handleOutsideClick);
  }, [showSortDropdown]);

  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) {
      handleSearch(newPage);
    }
  };

  const renderPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    let start = Math.max(0, page - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages - 1, start + maxVisible - 1);

    if (end - start + 1 < maxVisible) {
      start = Math.max(0, end - maxVisible + 1);
    }

    if (start > 0) {
      pages.push(
        <button
          key={0}
          onClick={() => handlePageChange(0)}
          className={page === 0 ? "active" : ""}
        >
          1
        </button>
      );
      if (start > 1) {
        pages.push(<span key="ellipsis-start" className="pagination-ellipsis">...</span>);
      }
    }

    for (let i = start; i <= end; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={page === i ? "active" : ""}
        >
          {i + 1}
        </button>
      );
    }

    if (end < totalPages - 1) {
      if (end < totalPages - 2) {
        pages.push(<span key="ellipsis-end" className="pagination-ellipsis">...</span>);
      }
      pages.push(
        <button
          key={totalPages - 1}
          onClick={() => handlePageChange(totalPages - 1)}
          className={page === totalPages - 1 ? "active" : ""}
        >
          {totalPages}
        </button>
      );
    }

    return pages;
  };

  return (
    <div className="search-page">
      <div className="search-top-wrapper" style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "0.75rem" }}>
        <div className="search-top" style={{ marginBottom: 0, width: "100%" }}>
          <div className="search-wrapper-page" ref={searchContainerRef}>
            <div className="search-box">
              <Search size={18} />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onFocus={() => {
                  fetchHistory();
                  setShowDropdown(true);
                }}
                placeholder="Search publications by title, DOI, or keywords..."
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    triggerSearchSubmit();
                    setShowDropdown(false);
                  }
                }}
              />
            </div>

            {showDropdown && (
              <div className="search-history-dropdown-page">
                {!keyword.trim() && history.length > 0 && (
                  <>
                    <div className="dropdown-title-page">Recent Searches</div>
                    <div className="history-list-container-page">
                      {history.map((item) => (
                        <div
                          key={item.historyId}
                          className="history-list-item-page"
                          onClick={() => {
                            setKeyword(item.keyword);
                            handleSearch(0, 10, item.keyword);
                            setShowDropdown(false);
                          }}
                        >
                          <span className="history-text-page">{item.keyword}</span>
                          <button
                            type="button"
                            className="history-delete-btn-page"
                            onClick={(e) => handleDeleteHistory(e, item.historyId)}
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {keyword.trim() && suggestions.length > 0 && (
                  <>
                    <div className="dropdown-title-page">Suggestions</div>
                    <div className="history-list-container-page">
                      {suggestions.slice(0, 10).map((item, idx) => (
                        <div
                          key={idx}
                          className="history-list-item-page"
                          onClick={() => {
                            setKeyword(item.label);
                            handleSearch(0, 10, item.label);
                            setShowDropdown(false);
                          }}
                        >
                          <span className="history-text-page" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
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

          <button className="search-btn" onClick={() => {
            triggerSearchSubmit();
            setShowDropdown(false);
          }}>
            Search
          </button>
        </div>

        <div className="search-abstract-checkbox-container" style={{ display: "flex", alignItems: "center", gap: "0.5rem", paddingLeft: "0.5rem", fontSize: "0.875rem", color: "#475569", userSelect: "none" }}>
          <label style={{ display: "flex", alignItems: "center", gap: "0.375rem", cursor: "pointer" }}>
            <input 
              type="checkbox" 
              checked={searchAbstract} 
              onChange={(e) => setSearchAbstract(e.target.checked)}
              style={{ cursor: "pointer", width: "1rem", height: "1rem", accentColor: "#0f2f66" }}
            />
            <span>Search in abstract (takes slightly longer)</span>
          </label>
        </div>
      </div>

      <Filter
        onChange={(value) => {
          setFilters(value);
        }}
      />

      <div className="result-header">
        <h4>
          SHOWING {papers.length} RESULT{papers.length !== 1 ? "S" : ""}
        </h4>

        <div className="sort-container" style={{ position: "relative" }}>
          <div className="sort-box" onClick={() => setShowSortDropdown(!showSortDropdown)} style={{ cursor: "pointer" }}>
            Sort by: <strong>{
              sortBy === "title" 
                ? (sortDirection === "asc" ? "Title: A-Z" : "Title: Z-A")
                : sortBy === "publicationYear"
                ? (sortDirection === "desc" ? "Newest" : "Oldest")
                : (sortDirection === "desc" ? "Import: Newest" : "Import: Oldest")
            }</strong>
            <ChevronDown size={14} />
          </div>
          {showSortDropdown && (
            <div className="sort-dropdown-menu">
              <div 
                className={`sort-dropdown-item ${sortBy === "title" && sortDirection === "asc" ? "active" : ""}`}
                onClick={() => {
                  setSortBy("title");
                  setSortDirection("asc");
                  setShowSortDropdown(false);
                }}
              >
                Title: A-Z
              </div>
              <div 
                className={`sort-dropdown-item ${sortBy === "title" && sortDirection === "desc" ? "active" : ""}`}
                onClick={() => {
                  setSortBy("title");
                  setSortDirection("desc");
                  setShowSortDropdown(false);
                }}
              >
                Title: Z-A
              </div>
              <div 
                className={`sort-dropdown-item ${sortBy === "publicationYear" && sortDirection === "desc" ? "active" : ""}`}
                onClick={() => {
                  setSortBy("publicationYear");
                  setSortDirection("desc");
                  setShowSortDropdown(false);
                }}
              >
                Newest (Publication Year)
              </div>
              <div 
                className={`sort-dropdown-item ${sortBy === "publicationYear" && sortDirection === "asc" ? "active" : ""}`}
                onClick={() => {
                  setSortBy("publicationYear");
                  setSortDirection("asc");
                  setShowSortDropdown(false);
                }}
              >
                Oldest (Publication Year)
              </div>
              <div 
                className={`sort-dropdown-item ${sortBy === "createdAt" && sortDirection === "desc" ? "active" : ""}`}
                onClick={() => {
                  setSortBy("createdAt");
                  setSortDirection("desc");
                  setShowSortDropdown(false);
                }}
              >
                Import Date: Newest
              </div>
              <div 
                className={`sort-dropdown-item ${sortBy === "createdAt" && sortDirection === "asc" ? "active" : ""}`}
                onClick={() => {
                  setSortBy("createdAt");
                  setSortDirection("asc");
                  setShowSortDropdown(false);
                }}
              >
                Import Date: Oldest
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="paper-list">
        {loading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : (
          <>
            {error && <div className="error" style={{ color: "red" }}>{error}</div>}
            {papers.length === 0 && <div>No results. Try a different keyword.</div>}
            {papers.map((paper, index) => {
              const returnTo = `/search?keyword=${encodeURIComponent(keyword || '')}`;
              return <PublicationCard key={paper.paperId || index} paper={paper} returnTo={returnTo} />;
            })}
          </>
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button disabled={page === 0} onClick={() => handlePageChange(page - 1)}>
            Previous
          </button>
          {renderPageNumbers()}
          <button disabled={page === totalPages - 1} onClick={() => handlePageChange(page + 1)}>
            Next
          </button>
        </div>
      )}
    </div>
  );
}