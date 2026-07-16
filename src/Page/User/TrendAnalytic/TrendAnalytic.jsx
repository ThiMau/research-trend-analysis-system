import "./TrendAnalytic.css";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import userService from "../../../Services/userService";
import Filter from "../../../components/Filter/Filter";
import Chart from "../../../components/Chart/Chart";
import { BookOpen, TrendingUp, ChevronLeft, ChevronRight, Loader } from "lucide-react";

export default function TrendAnalytic() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("charts"); // "charts" or "directory"
  
  // Charts States
  const [filters, setFilters] = useState({});
  const [publicationTrend, setPublicationTrend] = useState([]);
  const [topKeywords, setTopKeywords] = useState([]);
  const [topJournals, setTopJournals] = useState([]);
  const [topicTrends, setTopicTrends] = useState([]);
  const [chartsLoading, setChartsLoading] = useState(true);
  const [chartsError, setChartsError] = useState("");

  // Directory (Journals & Trending Topics) States
  const [journals, setJournals] = useState([]);
  const [journalPage, setJournalPage] = useState(0);
  const [totalJournalPages, setTotalJournalPages] = useState(0);
  const [trendingTopics, setTrendingTopics] = useState([]);
  const [dirLoading, setDirLoading] = useState(false);
  const [dirError, setDirError] = useState("");

  useEffect(() => {
    if (activeTab === "charts") {
      loadCharts(filters);
    } else {
      loadDirectory();
    }
  }, [filters, activeTab, journalPage]);

  const loadCharts = async (filterData) => {
    try {
      setChartsLoading(true);
      setChartsError("");

      const params = {
        keyword: filterData.keyword || undefined,
        journal: filterData.journal || undefined,
        fromYear: filterData.fromYear || undefined,
        toYear: filterData.toYear || undefined,
        fieldId: filterData.fieldId || undefined,
        topicId: filterData.topicId || undefined,
        isOpenAccess: filterData.isOpenAccess === "" ? undefined : filterData.isOpenAccess
      };

      const [trendRes, keywordRes, journalRes, topicTrendsRes] = await Promise.all([
        userService.getPublicationTrend(params).catch(() => ({ result: [] })),
        userService.getTopKeywords().catch(() => ({ result: [] })),
        userService.getTopJournals(filterData.fieldId).catch(() => ({ result: [] })),
        userService.getTopicTrends().catch(() => ({ result: [] })),
      ]);

      setPublicationTrend(trendRes.result || []);
      setTopKeywords(keywordRes.result || []);
      setTopJournals(journalRes.result || []);
      setTopicTrends(topicTrendsRes.result || topicTrendsRes || []);
    } catch (err) {
      console.error(err);
      setChartsError("Unable to load chart data.");
    } finally {
      setChartsLoading(false);
    }
  };

  const loadDirectory = async () => {
    try {
      setDirLoading(true);
      setDirError("");

      const [journalsRes, trendingRes] = await Promise.all([
        userService.getJournals({ page: journalPage, size: 10 }).catch(err => {
          console.error("Failed to load journals:", err);
          return { result: { content: [], totalPages: 0 } };
        }),
        userService.getTrendingTopics().catch(err => {
          console.error("Failed to load trending topics:", err);
          return { result: [] };
        }),
      ]);

      const jData = journalsRes?.result || journalsRes;
      setJournals(jData?.content || []);
      setTotalJournalPages(jData?.totalPages || 0);

      setTrendingTopics(trendingRes?.result || trendingRes || []);
    } catch (err) {
      console.error(err);
      setDirError("Failed to load directory data.");
    } finally {
      setDirLoading(false);
    }
  };

  return (
    <div className="trend-page">
      <div className="trend-header">
        <h2>Trend Analytics</h2>
        <p>Analyze publication trends and browse research journals.</p>
      </div>

      <div className="trend-tabs">
        <button 
          className={`tab-btn ${activeTab === "charts" ? "active" : ""}`}
          onClick={() => setActiveTab("charts")}
        >
          <TrendingUp size={16} /> Charts & Trends
        </button>
        <button 
          className={`tab-btn ${activeTab === "directory" ? "active" : ""}`}
          onClick={() => setActiveTab("directory")}
        >
          <BookOpen size={16} /> Journals & Trending Topics
        </button>
      </div>

      {activeTab === "charts" ? (
        <>
          <Filter onChange={setFilters} />
          {chartsLoading && <div className="trend-loading"><Loader className="spin" /> Loading charts...</div>}
          {chartsError && <div className="trend-error">{chartsError}</div>}
          {!chartsLoading && !chartsError && (
            <>
              <Chart
                publicationTrend={publicationTrend}
                topKeywords={topKeywords}
                topJournals={topJournals}
              />
              
              <div className="topic-growth-section">
                <h3>Topic Growth & Velocity Trends</h3>
                <div className="topic-growth-grid">
                  {topicTrends.length === 0 ? (
                    <p className="no-data">No growth stats available.</p>
                  ) : (
                    topicTrends.map((topic) => (
                      <div 
                        key={topic.topicId} 
                        className="topic-growth-card"
                        onClick={() => navigate(`/topics/${topic.topicId}`)}
                      >
                        <div className="growth-header">
                          <h4>{topic.topicName}</h4>
                          <span className={`growth-indicator ${topic.trend === "UP" ? "up" : "down"}`}>
                            {topic.trend === "UP" ? "▲" : "▼"} {topic.trend || "STABLE"}
                          </span>
                        </div>
                        
                        <div className="growth-stats">
                          <div className="stat-item">
                            <span className="stat-val">{topic.currentPaperCount ?? topic.paperCount}</span>
                            <span className="stat-lbl">Current Papers</span>
                          </div>
                          <div className="stat-item">
                            <span className="stat-val">{topic.previousPaperCount ?? 0}</span>
                            <span className="stat-lbl">Previous Papers</span>
                          </div>
                          <div className="stat-item">
                            <span className={`stat-val rate ${topic.growthRate >= 0 ? "positive" : "negative"}`}>
                              {topic.growthRate >= 0 ? "+" : ""}{(topic.growthRate * 100).toFixed(1)}%
                            </span>
                            <span className="stat-lbl">Growth Rate</span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </>
      ) : (
        <div className="directory-container">
          {dirLoading && <div className="trend-loading"><Loader className="spin" /> Loading directory...</div>}
          {dirError && <div className="trend-error">{dirError}</div>}
          
          {!dirLoading && !dirError && (
            <div className="directory-layout">
              {/* Left Column: All Journals */}
              <div className="directory-column journals-list-col">
                <h3>All Journals</h3>
                <div className="journals-grid">
                  {journals.length === 0 ? (
                    <p className="no-data">No journals found.</p>
                  ) : (
                    journals.map((journal) => (
                      <div 
                        key={journal.journalId} 
                        className="journal-dir-card"
                        onClick={() => navigate(`/journals/${journal.journalId}`)}
                      >
                        <div className="j-avatar">
                          {journal.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="j-details">
                          <h4>{journal.name}</h4>
                          <span>Publisher: {journal.publisher || "N/A"}</span>
                          <span>ISSN: {journal.issn || "N/A"}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {totalJournalPages > 1 && (
                  <div className="dir-pagination">
                    <button 
                      disabled={journalPage === 0}
                      onClick={() => setJournalPage(p => p - 1)}
                    >
                      <ChevronLeft size={16} /> Previous
                    </button>
                    <span>Page {journalPage + 1} of {totalJournalPages}</span>
                    <button 
                      disabled={journalPage >= totalJournalPages - 1}
                      onClick={() => setJournalPage(p => p + 1)}
                    >
                      Next <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </div>

              {/* Right Column: Trending Topics */}
              <div className="directory-column trending-topics-col">
                <h3>Trending Topics</h3>
                <div className="trending-topics-list">
                  {trendingTopics.length === 0 ? (
                    <p className="no-data">No trending topics found.</p>
                  ) : (
                    trendingTopics.map((topic) => (
                      <div 
                        key={topic.topicId} 
                        className="trending-topic-card"
                        onClick={() => navigate(`/topics/${topic.topicId}`)}
                      >
                        <div className="topic-card-header">
                          <h4>{topic.topicName}</h4>
                          <span className="trend-badge">Trending</span>
                        </div>
                        <p>{topic.description || "Browse publications in this research topic."}</p>
                        <div className="topic-card-footer">
                          <span>Publications: {topic.paperCount ?? 0}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}