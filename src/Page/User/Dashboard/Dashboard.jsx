import './Dashboard.css';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import userService from '../../../Services/userService';
import premiumService from '../../../Services/premiumService';
import bookmarkService from '../../../Services/bookmarkService';
import Chart from '../../../components/Chart/Chart';
import { SkeletonCard, SkeletonStats, SkeletonTopicRow } from '../../../components/Skeleton/Skeleton';

function StatCard({ label, value }) {
	return (
		<div className="stat-card">
			<div className="stat-value-large">{value}</div>
			<div className="stat-label">{label}</div>
		</div>
	);
}

function PaperCard({ paper }) {
	const navigate = useNavigate();
	const paperId = paper?.paperId || paper?.id;

	return (
		<article
			className="paper-card"
			onClick={() => paperId && navigate(`/papers/${encodeURIComponent(paperId)}`)}
			style={{ cursor: paperId ? 'pointer' : 'default' }}
		>
			<div className="paper-header">
				<div className="paper-badge">{paper?.journalName || paper?.source || 'Source'}</div>
				<div className="paper-date">{paper?.publicationYear || paper?.publishedDate || 'N/A'}</div>
			</div>
			<h4 className="paper-title">{paper?.title || paper?.name || 'Untitled'}</h4>
			<p className="paper-excerpt">{paper?.paperAbstract || paper?.abstract || paper?.excerpt || 'No summary available.'}</p>
		</article>
	);
}

export default function Dashboard() {
	const navigate = useNavigate();
	const [user, setUser] = useState(null);

	const [totalPapers, setTotalPapers] = useState(0);

	const [followTopics, setFollowTopics] = useState([]);

	const [savedPapers, setSavedPapers] = useState(0);

	const [followAuthors, setFollowAuthors] = useState([]);

	const [followJournals, setFollowJournals] = useState([]);

	const [publicationTrends, setPublicationTrends] = useState([]);

	const [subscription, setSubscription] = useState(null);

	const [suggested, setSuggested] = useState([]);
	const [personalizedPapers, setPersonalizedPapers] = useState([]);
	const [topicTrends, setTopicTrends] = useState([]);

	const [loading, setLoading] = useState(true);

	const [error, setError] = useState("");

	const isUserPremium = (user?.premium === true) || (user?.role === "PREMIUM") || (subscription?.premium === true);

	useEffect(() => {

		const loadDashboard = async () => {

			try {

				setLoading(true);

				const [
					me,
					topics,
					authors,
					journals,
					trends,
					sub,
					suggestedRes,
					systemStatsRes,
					personalStatsRes,
					personalizedRes
				] = await Promise.all([
					userService.getMe().catch(err => { console.error("getMe failed", err); return null; }),
					userService.getFollowTopics().catch(err => { console.error("getFollowTopics failed", err); return { result: [] }; }),
					userService.getFollowAuthors().catch(err => { console.error("getFollowAuthors failed", err); return { result: [] }; }),
					userService.getFollowJournals().catch(err => { console.error("getFollowJournals failed", err); return { result: [] }; }),
					userService.getPublicationTrend().catch(err => { console.error("getPublicationTrend failed", err); return { result: [] }; }),
					premiumService.getCurrentSubscription().catch(err => {
						if (err.response?.status !== 404) {
							console.error("getCurrentSubscription failed", err);
						}
						return null;
					}),
					userService.getSearchSuggestions().catch(err => { console.error("getSearchSuggestions failed", err); return { result: [] }; }),
					userService.getSystemStats().catch(err => { console.error("getSystemStats failed", err); return { result: { totalPapers: 0 } }; }),
					userService.getPersonalStats().catch(err => { console.error("getPersonalStats failed", err); return { result: { bookmarks: 0 } }; }),
					userService.getPersonalizedDashboard().catch(err => { console.error("getPersonalizedDashboard failed", err); return { result: { recentPapers: [] } }; })
				]);

				const userData = me?.result || me || null;
				setUser(userData);

				const subData = sub?.result || null;
				setSubscription(subData);

				const isPremiumUser = (userData?.premium === true) || (userData?.role === "PREMIUM") || (subData?.premium === true);
				if (isPremiumUser) {
					localStorage.setItem("premium", "true");
					localStorage.setItem("role", "PREMIUM");
				} else {
					localStorage.setItem("premium", "false");
					if (userData?.role) {
						localStorage.setItem("role", userData.role);
					}
				}

				setFollowTopics(topics?.result || []);

				setFollowAuthors(authors?.result || []);

				setFollowJournals(journals?.result || []);

				setPublicationTrends(trends?.result || []);

				const suggestedList = suggestedRes?.result?.content || suggestedRes?.result || [];
				setSuggested(suggestedList);

				const totalDBPapers = systemStatsRes?.result?.totalPapers ?? systemStatsRes?.totalPapers ?? 0;
				setTotalPapers(totalDBPapers);

				const totalSaved = personalStatsRes?.result?.bookmarks ?? personalStatsRes?.bookmarks ?? 0;
				setSavedPapers(totalSaved);

				const personalizedList = personalizedRes?.result?.recentPapers || personalizedRes?.recentPapers || [];
				setPersonalizedPapers(personalizedList);

				if (isPremiumUser) {
					try {
						const trendsRes = await userService.getTopicTrends();
						const trendsList = trendsRes?.result || trendsRes || [];
						setTopicTrends(trendsList);
					} catch (trendErr) {
						console.error("Failed to load topic trends", trendErr);
					}
				}
			}
			catch (err) {

				console.error(err);
				setError("Failed to load dashboard data.");

			}
			finally {

				setLoading(false);

			}

		};

		loadDashboard();

	}, []);

	return (
		<div className="dashboard-root">
			<main className="dashboard-main">
				<header className="dashboard-header-top">
					<div className="welcome-section">
						<h1 className="welcome-title">Welcome {user?.fullName || user?.username || "User"}</h1>
						<p className="welcome-subtitle">Reviewing the latest trends in Neural Architecture Search and CRISPR editing.</p>
					</div>
				</header>

				<section className="stats-row">
					{loading ? (
						<>
							<SkeletonStats />
							<SkeletonStats />
							<SkeletonStats />
							<SkeletonStats />
						</>
					) : (
						<>
							<StatCard
								label="Total Publications"
								value={totalPapers}
							/>

							<StatCard
								label="Saved Publications"
								value={savedPapers}
							/>

							<StatCard
								label="Followed Topics"
								value={followTopics.length}
							/>

							<StatCard
								label="Followed Authors"
								value={followAuthors.length}
							/>
						</>
					)}
				</section>

				<section className="content-grid">
					<aside className="left-col">
						{/* Premium Subscription info at the top */}
						<div className="panel">
							<h3>Premium Subscription</h3>
							{subscription?.premium || isUserPremium ? (
								<div className="premium-info">
									<div className="premium-badge" style={{ marginBottom: '12px', display: 'inline-block' }}>
										PREMIUM ACTIVE
									</div>
									<table className="premium-table" style={{ width: '100%', borderCollapse: 'collapse', marginTop: '8px', fontSize: '13px' }}>
										<tbody>
											<tr style={{ borderBottom: '1px solid #eee' }}>
												<td style={{ padding: '8px 0', color: '#334155', fontWeight: '500' }}>Plan</td>
												<td style={{ padding: '8px 0', textAlign: 'right', fontWeight: 'bold', color: '#1e293b' }}>{subscription?.packageName || 'Premium Package'}</td>
											</tr>
											<tr style={{ borderBottom: '1px solid #eee' }}>
												<td style={{ padding: '8px 0', color: '#334155', fontWeight: '500' }}>Status</td>
												<td style={{ padding: '8px 0', textAlign: 'right', color: '#166534', fontWeight: 'bold' }}>{subscription?.status || 'ACTIVE'}</td>
											</tr>
											<tr style={{ borderBottom: '1px solid #eee' }}>
												<td style={{ padding: '8px 0', color: '#334155', fontWeight: '500' }}>Start Date</td>
												<td style={{ padding: '8px 0', textAlign: 'right', color: '#1e293b', fontWeight: '600' }}>
													{subscription?.startDate ? new Date(subscription.startDate).toLocaleDateString() : '-'}
												</td>
											</tr>
											<tr>
												<td style={{ padding: '8px 0', color: '#334155', fontWeight: '500' }}>Expiry Date</td>
												<td style={{ padding: '8px 0', textAlign: 'right', fontWeight: '700', color: '#1e293b' }}>
													{subscription?.endDate ? new Date(subscription.endDate).toLocaleDateString() : '-'}
												</td>
											</tr>
										</tbody>
									</table>
								</div>
							) : (
								<div className="premium-info">
									<p>
										Upgrade your account to unlock Premium features.
									</p>
									<button
										className="premium-btn"
										onClick={() => navigate("/premium")}
									>
										Upgrade
									</button>
								</div>
							)}
						</div>

						{/* Followed Topics */}
						<div className="panel">
							<div className="panel-title-row">
								<h3>Followed Topics</h3>
							</div>

							{loading ? (
								<div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
									<SkeletonTopicRow />
									<SkeletonTopicRow />
								</div>
							) : followTopics.length === 0 ? (
								<div className="empty-panel">
									No followed topics.
								</div>
							) : null}

							{!loading && (isUserPremium ? (
								<div className="premium-topics-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
									{followTopics.map((topic) => {
										// find matching trend in topicTrends
										const trendData = topicTrends.find(t => t.topicId === topic.topicId);
										return (
											<div
												key={topic.topicId}
												className="topic-trend-row"
												onClick={() => navigate(`/topics/${topic.topicId}`)}
												style={{ cursor: 'pointer', padding: '10px', borderRadius: '6px', border: '1px solid #eef3fb', display: 'flex', flexDirection: 'column', gap: '6px', background: '#fafbff', transition: 'all 0.2s' }}
											>
												<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
													<strong className="topic-trend-name" style={{ color: '#183b72', fontSize: '14px' }}>{topic.topicName}</strong>
													{trendData?.trend && (
														<span className={`trend-badge-label ${trendData.trend.toLowerCase()}`} style={{ fontSize: '10px', fontWeight: '700', padding: '2px 6px', borderRadius: '4px', textTransform: 'uppercase' }}>
															{trendData.trend}
														</span>
													)}
												</div>
												{trendData ? (
													<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: '#666' }}>
														<span>Papers: {trendData.paperCount || trendData.currentPaperCount || 0}</span>
														{trendData.growthRate !== null && trendData.growthRate !== undefined ? (
															<span style={{ fontWeight: '600', color: trendData.growthRate >= 0 ? '#2e7d32' : '#d32f2f' }}>
																{trendData.growthRate >= 0 ? '▲' : '▼'} {Math.abs(trendData.growthRate).toFixed(1)}%
															</span>
														) : (
															<span style={{ color: '#1a73e8', fontWeight: '500' }}>New</span>
														)}
													</div>
												) : (
													<span style={{ fontSize: '11px', color: '#999' }}>Loading trends...</span>
												)}
											</div>
										);
									})}
								</div>
							) : (
								<div className="topics-tags">
									{followTopics.map((topic) => (
										<button
											key={topic.topicId}
											className="topic-tag"
											onClick={() => navigate(`/topics/${topic.topicId}`)}
											style={{ cursor: 'pointer' }}
										>
											{topic.topicName}
										</button>
									))}
								</div>
							))}
						</div>

						{/* Followed Authors */}
						<div className="panel">
							<h3>Followed Authors</h3>
							<div className="history-items">
								{followAuthors.length === 0 && (
									<div className="empty-panel">
										No followed authors.
									</div>
								)}
								{followAuthors.map((author) => (
									<div
										key={author.authorId}
										className="history-item"
										onClick={() => navigate(`/authors/${author.authorId}`)}
										style={{ cursor: 'pointer' }}
									>
										<span>👤</span>
										<span className="history-name">
											{author.authorName}
										</span>
									</div>
								))}
							</div>
						</div>

						{/* Followed Journals */}
						<div className="panel">
							<h3>Followed Journals</h3>
							<div className="history-items">
								{followJournals.length === 0 && (
									<div className="empty-panel">
										No followed journals.
									</div>
								)}
								{followJournals.map((journal) => (
									<div
										key={journal.journalId}
										className="history-item"
										onClick={() => navigate(`/journals/${journal.journalId}`)}
										style={{ cursor: 'pointer' }}
									>
										<span>📚</span>
										<span className="history-name">
											{journal.journalName}
										</span>
									</div>
								))}
							</div>
						</div>
					</aside>

					<section className="right-col">
						<div className="panel suggested">
							<div className="panel-header">
								<h3>Suggested Papers</h3>
								<div className="sort">Sort by Relevance</div>
							</div>

							<div className="papers-list scrollable">
								{loading ? (
									<>
										<SkeletonCard />
										<SkeletonCard />
									</>
								) : (
									<>
										{error && <div className="error-message">{error}</div>}
										{!error && suggested.length === 0 && (
											<div>No suggested papers available.</div>
										)}
										{suggested.map((paper) => (
											<PaperCard key={paper.paperId || paper.id} paper={paper} />
										))}
									</>
								)}
							</div>
						</div>

						{((user?.role === "ADMIN") || isUserPremium) && (
							<div className="panel suggested" style={{ marginTop: '24px' }}>
								<div className="panel-header">
									<h3>Recommended for You (Personalized)</h3>
									<div className="sort">Based on Followed Topics</div>
								</div>

								<div className="papers-list scrollable">
									{loading ? (
										<>
											<SkeletonCard />
											<SkeletonCard />
										</>
									) : (
										<>
											{personalizedPapers.length === 0 && (
												<div>No personalized recommendations available. Try following some topics!</div>
											)}
											{personalizedPapers.map((paper) => (
												<PaperCard key={paper.paperId || paper.id} paper={paper} />
											))}
										</>
									)}
								</div>
							</div>
						)}

						<div className="view-more">View More Suggestions</div>
					</section>
				</section>
			</main>
		</div>
	);
}