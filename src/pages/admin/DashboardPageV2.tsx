import React, { useEffect, useState } from 'react';
import './DashboardPageV2.css';

// 기존 DashboardPage의 데이터 구조
const statsData = {
    regular: { total: 152, scheduled: 32, processing: 45, completed: 75 },
    emergency: { total: 12, request: 2, processing: 5, completed: 5 }
};

const DashboardPageV2: React.FC = () => {
    const [theme, setTheme] = useState<'snow' | 'carbon'>('snow');
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        // 테마 초기화
        const savedTheme = localStorage.getItem('daynight-theme') as 'snow' | 'carbon' | null;
        if (savedTheme) {
            setTheme(savedTheme);
            if (savedTheme === 'carbon') {
                document.documentElement.classList.add('carbon');
            }
        }
    }, []);

    const handleThemeChange = (newTheme: 'snow' | 'carbon') => {
        setTheme(newTheme);
        localStorage.setItem('daynight-theme', newTheme);

        if (newTheme === 'carbon') {
            document.documentElement.classList.add('carbon');
        } else {
            document.documentElement.classList.remove('carbon');
        }
    };



    return (
        <div className="daynight-dashboard">
            {/* Mobile Menu Overlay */}
            <div
                className={`mobile-menu-overlay ${mobileMenuOpen ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
            />

            {/* Mobile Menu */}
            <div className={`mobile-menu ${mobileMenuOpen ? 'active' : ''}`}>
                <div className="mobile-menu-header">
                    <a href="/admin" className="logo">
                        <div className="logo-icon">
                            <svg viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                            </svg>
                        </div>
                        NANUM
                    </a>
                    <button className="mobile-menu-close" onClick={() => setMobileMenuOpen(false)}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                </div>
                <nav className="mobile-menu-nav">
                    <a href="/admin/dashboard" className="active">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="3" width="7" height="7" rx="1" />
                            <rect x="14" y="3" width="7" height="7" rx="1" />
                            <rect x="3" y="14" width="7" height="7" rx="1" />
                            <rect x="14" y="14" width="7" height="7" rx="1" />
                        </svg>
                        대시보드
                    </a>
                    <a href="/admin/services">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                        </svg>
                        서비스 관리
                    </a>
                    <a href="/admin/schedules">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                        스케줄 관리
                    </a>
                </nav>
                <div className="mobile-menu-footer">
                    <div className="theme-toggle">
                        <button
                            className={`theme-btn theme-btn-snow ${theme === 'snow' ? 'active' : ''}`}
                            onClick={() => handleThemeChange('snow')}
                            title="라이트 모드"
                        >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="5" />
                                <line x1="12" y1="1" x2="12" y2="3" />
                                <line x1="12" y1="21" x2="12" y2="23" />
                                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                                <line x1="1" y1="12" x2="3" y2="12" />
                                <line x1="21" y1="12" x2="23" y2="12" />
                                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                            </svg>
                        </button>
                        <button
                            className={`theme-btn theme-btn-carbon ${theme === 'carbon' ? 'active' : ''}`}
                            onClick={() => handleThemeChange('carbon')}
                            title="다크 모드"
                        >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            <div className="app-container">
                {/* Top Navigation */}
                <nav className="top-nav">
                    <div className="nav-container">
                        <div className="nav-left">
                            <a href="/admin" className="logo">
                                <div className="logo-icon">
                                    <svg viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                                    </svg>
                                </div>
                                NANUM
                            </a>
                            <div className="nav-menu">
                                <div className="nav-item">
                                    <a href="/admin/dashboard" className="nav-link active">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <rect x="3" y="3" width="7" height="7" rx="1" />
                                            <rect x="14" y="3" width="7" height="7" rx="1" />
                                            <rect x="3" y="14" width="7" height="7" rx="1" />
                                            <rect x="14" y="14" width="7" height="7" rx="1" />
                                        </svg>
                                        대시보드
                                    </a>
                                </div>
                                <div className="nav-item">
                                    <a href="/admin/services" className="nav-link">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                                        </svg>
                                        서비스 관리
                                    </a>
                                </div>
                                <div className="nav-item">
                                    <a href="/admin/schedules" className="nav-link">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                            <line x1="16" y1="2" x2="16" y2="6" />
                                            <line x1="8" y1="2" x2="8" y2="6" />
                                            <line x1="3" y1="10" x2="21" y2="10" />
                                        </svg>
                                        스케줄 관리
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </nav>

                {/* Main Content */}
                <main className="main-content">
                    {/* Page Header */}
                    <div className="page-header">
                        <h1 className="greeting">안녕하세요, 관리자님</h1>
                        <p className="greeting-sub">오늘의 서비스 현황을 확인하세요.</p>
                    </div>

                    {/* Stats Grid */}
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-label">1월 매출 현황</div>
                            <div className="stat-value">1.5억</div>
                            <div className="stat-change positive">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                                    <polyline points="17 6 23 6 23 12" />
                                </svg>
                                수금률 83.3%
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-label">정기 서비스</div>
                            <div className="stat-value">{statsData.regular.total}</div>
                            <div className="stat-change positive">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                                    <polyline points="17 6 23 6 23 12" />
                                </svg>
                                완료 {statsData.regular.completed}건
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-label">긴급 서비스</div>
                            <div className="stat-value">{statsData.emergency.total}</div>
                            <div className="stat-change positive">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                                    <polyline points="17 6 23 6 23 12" />
                                </svg>
                                완료 {statsData.emergency.completed}건
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-label">진행 중인 작업</div>
                            <div className="stat-value">{statsData.regular.processing + statsData.emergency.processing}</div>
                            <div className="stat-change">
                                정기 {statsData.regular.processing} / 긴급 {statsData.emergency.processing}
                            </div>
                        </div>
                    </div>

                    {/* Two Column Layout */}
                    <div className="two-col">
                        {/* Revenue Chart */}
                        <div className="card">
                            <div className="card-header">
                                <div>
                                    <h3 className="card-title">월간 서비스 추이</h3>
                                    <p className="card-subtitle">정기 vs 긴급 서비스 비교</p>
                                </div>
                                <div className="date-picker">
                                    <button className="date-btn">7D</button>
                                    <button className="date-btn active">30D</button>
                                    <button className="date-btn">90D</button>
                                    <button className="date-btn">12M</button>
                                </div>
                            </div>
                            <div className="chart-container">
                                <div className="chart-scroll">
                                    <div className="chart-scroll-inner">
                                        <div className="bar-chart">
                                            <div className="y-axis">
                                                <span className="y-axis-label">120</span>
                                                <span className="y-axis-label">100</span>
                                                <span className="y-axis-label">80</span>
                                                <span className="y-axis-label">60</span>
                                                <span className="y-axis-label">40</span>
                                                <span className="y-axis-label">0</span>
                                            </div>
                                            <div className="y-axis-lines">
                                                <div className="y-axis-line"></div>
                                                <div className="y-axis-line"></div>
                                                <div className="y-axis-line"></div>
                                                <div className="y-axis-line"></div>
                                                <div className="y-axis-line"></div>
                                                <div className="y-axis-line"></div>
                                            </div>
                                            {/* 월별 데이터 */}
                                            <div className="bar-group">
                                                <div className="bar-wrapper">
                                                    <div className="bar previous" style={{ height: '25px' }}></div>
                                                    <div className="bar current" style={{ height: '31px' }}></div>
                                                </div>
                                                <span className="bar-label">1일</span>
                                            </div>
                                            <div className="bar-group">
                                                <div className="bar-wrapper">
                                                    <div className="bar previous" style={{ height: '32px' }}></div>
                                                    <div className="bar current" style={{ height: '40px' }}></div>
                                                </div>
                                                <span className="bar-label">5일</span>
                                            </div>
                                            <div className="bar-group">
                                                <div className="bar-wrapper">
                                                    <div className="bar previous" style={{ height: '45px' }}></div>
                                                    <div className="bar current" style={{ height: '28px' }}></div>
                                                </div>
                                                <span className="bar-label">10일</span>
                                            </div>
                                            <div className="bar-group">
                                                <div className="bar-wrapper">
                                                    <div className="bar previous" style={{ height: '32px' }}></div>
                                                    <div className="bar current" style={{ height: '51px' }}></div>
                                                </div>
                                                <span className="bar-label">15일</span>
                                            </div>
                                            <div className="bar-group">
                                                <div className="bar-wrapper">
                                                    <div className="bar previous" style={{ height: '34px' }}></div>
                                                    <div className="bar current" style={{ height: '42px' }}></div>
                                                </div>
                                                <span className="bar-label">20일</span>
                                            </div>
                                            <div className="bar-group">
                                                <div className="bar-wrapper">
                                                    <div className="bar previous" style={{ height: '52px' }}></div>
                                                    <div className="bar current" style={{ height: '109px' }}></div>
                                                </div>
                                                <span className="bar-label">25일</span>
                                            </div>
                                            <div className="bar-group">
                                                <div className="bar-wrapper">
                                                    <div className="bar previous" style={{ height: '41px' }}></div>
                                                    <div className="bar current" style={{ height: '100px' }}></div>
                                                </div>
                                                <span className="bar-label">30일</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="chart-legend">
                                    <div className="legend-item">
                                        <span className="legend-dot current"></span>
                                        정기 서비스
                                    </div>
                                    <div className="legend-item">
                                        <span className="legend-dot previous"></span>
                                        긴급 서비스
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Activity Feed */}
                        <div className="card">
                            <div className="card-header">
                                <div>
                                    <h3 className="card-title">주요 접수 내역</h3>
                                    <p className="card-subtitle">최근 서비스 요청사항</p>
                                </div>
                                <button className="btn btn-ghost">전체보기</button>
                            </div>
                            <div className="card-scroll">
                                <div className="card-scroll-inner" style={{ minWidth: '360px' }}>
                                    <div className="activity-feed">
                                        <div className="activity-item">
                                            <div className="activity-icon blue">
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                                    <polyline points="14 2 14 8 20 8" />
                                                    <line x1="16" y1="13" x2="8" y2="13" />
                                                    <line x1="16" y1="17" x2="8" y2="17" />
                                                </svg>
                                            </div>
                                            <div className="activity-content">
                                                <p className="activity-text"><strong>정기 서비스</strong> 요청사항입니다. (1)</p>
                                                <span className="activity-time">2024-01-20</span>
                                            </div>
                                        </div>
                                        <div className="activity-item">
                                            <div className="activity-icon green">
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                                    <polyline points="22 4 12 14.01 9 11.01" />
                                                </svg>
                                            </div>
                                            <div className="activity-content">
                                                <p className="activity-text"><strong>정기 서비스</strong> 요청사항입니다. (2)</p>
                                                <span className="activity-time">2024-01-19</span>
                                            </div>
                                        </div>
                                        <div className="activity-item">
                                            <div className="activity-icon orange">
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                                                </svg>
                                            </div>
                                            <div className="activity-content">
                                                <p className="activity-text"><strong>긴급 서비스</strong> 요청사항입니다. (1)</p>
                                                <span className="activity-time">2024-01-18</span>
                                            </div>
                                        </div>
                                        <div className="activity-item">
                                            <div className="activity-icon blue">
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                                    <circle cx="8.5" cy="7" r="4" />
                                                    <line x1="20" y1="8" x2="20" y2="14" />
                                                    <line x1="23" y1="11" x2="17" y2="11" />
                                                </svg>
                                            </div>
                                            <div className="activity-content">
                                                <p className="activity-text"><strong>C/S 접수</strong> 요청사항입니다. (1)</p>
                                                <span className="activity-time">2024-01-17</span>
                                            </div>
                                        </div>
                                        <div className="activity-item">
                                            <div className="activity-icon green">
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <circle cx="12" cy="12" r="10" />
                                                    <polyline points="12 6 12 12 16 14" />
                                                </svg>
                                            </div>
                                            <div className="activity-content">
                                                <p className="activity-text"><strong>1:1 문의</strong> 요청사항입니다. (1)</p>
                                                <span className="activity-time">2024-01-16</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Worker Status Table */}
                    <div className="two-col" style={{ marginTop: '1.5rem' }}>
                        <div className="card">
                            <div className="card-header">
                                <div>
                                    <h3 className="card-title">지역별 작업자 현황</h3>
                                    <p className="card-subtitle">서비스 유형별 배치 인원</p>
                                </div>
                            </div>
                            <div className="card-scroll">
                                <div className="card-scroll-inner" style={{ minWidth: '400px' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <thead>
                                            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                                                <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: 600 }}>지역</th>
                                                <th style={{ padding: '0.75rem', textAlign: 'center', fontWeight: 600 }}>청소</th>
                                                <th style={{ padding: '0.75rem', textAlign: 'center', fontWeight: 600 }}>방역</th>
                                                <th style={{ padding: '0.75rem', textAlign: 'center', fontWeight: 600 }}>유지보수</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                                                <td style={{ padding: '0.75rem', fontWeight: 600 }}>서울 강남</td>
                                                <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                                                    <span style={{ padding: '0.25rem 0.5rem', background: '#3b82f6', color: 'white', borderRadius: '4px', fontSize: '0.875rem' }}>5</span>
                                                </td>
                                                <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                                                    <span style={{ padding: '0.25rem 0.5rem', background: '#10b981', color: 'white', borderRadius: '4px', fontSize: '0.875rem' }}>2</span>
                                                </td>
                                                <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                                                    <span style={{ padding: '0.25rem 0.5rem', background: '#f59e0b', color: 'white', borderRadius: '4px', fontSize: '0.875rem' }}>3</span>
                                                </td>
                                            </tr>
                                            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                                                <td style={{ padding: '0.75rem', fontWeight: 600 }}>서울 서초</td>
                                                <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                                                    <span style={{ padding: '0.25rem 0.5rem', background: '#3b82f6', color: 'white', borderRadius: '4px', fontSize: '0.875rem' }}>4</span>
                                                </td>
                                                <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                                                    <span style={{ padding: '0.25rem 0.5rem', background: '#10b981', color: 'white', borderRadius: '4px', fontSize: '0.875rem' }}>1</span>
                                                </td>
                                                <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                                                    <span style={{ padding: '0.25rem 0.5rem', background: '#f59e0b', color: 'white', borderRadius: '4px', fontSize: '0.875rem' }}>2</span>
                                                </td>
                                            </tr>
                                            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                                                <td style={{ padding: '0.75rem', fontWeight: 600 }}>경기 성남</td>
                                                <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                                                    <span style={{ padding: '0.25rem 0.5rem', background: '#3b82f6', color: 'white', borderRadius: '4px', fontSize: '0.875rem' }}>6</span>
                                                </td>
                                                <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                                                    <span style={{ padding: '0.25rem 0.5rem', background: '#10b981', color: 'white', borderRadius: '4px', fontSize: '0.875rem' }}>3</span>
                                                </td>
                                                <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                                                    <span style={{ padding: '0.25rem 0.5rem', background: '#f59e0b', color: 'white', borderRadius: '4px', fontSize: '0.875rem' }}>4</span>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td style={{ padding: '0.75rem', fontWeight: 600 }}>경기 수원</td>
                                                <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                                                    <span style={{ padding: '0.25rem 0.5rem', background: '#3b82f6', color: 'white', borderRadius: '4px', fontSize: '0.875rem' }}>3</span>
                                                </td>
                                                <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                                                    <span style={{ padding: '0.25rem 0.5rem', background: '#10b981', color: 'white', borderRadius: '4px', fontSize: '0.875rem' }}>2</span>
                                                </td>
                                                <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                                                    <span style={{ padding: '0.25rem 0.5rem', background: '#f59e0b', color: 'white', borderRadius: '4px', fontSize: '0.875rem' }}>2</span>
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* Performance Metrics */}
                        <div className="card">
                            <div className="card-header">
                                <div>
                                    <h3 className="card-title">서비스 성과 지표</h3>
                                    <p className="card-subtitle">주요 성과 지표</p>
                                </div>
                            </div>
                            <div className="card-scroll">
                                <div className="card-scroll-inner" style={{ minWidth: '400px' }}>
                                    <div style={{ padding: '0.5rem 0' }}>
                                        <div style={{ marginBottom: '1.5rem' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>고객 만족도</span>
                                                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--success)' }}>92%</span>
                                            </div>
                                            <div className="progress-bar">
                                                <div className="progress-fill success" style={{ width: '92%' }}></div>
                                            </div>
                                        </div>
                                        <div style={{ marginBottom: '1.5rem' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>응답 시간</span>
                                                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--accent)' }}>78%</span>
                                            </div>
                                            <div className="progress-bar">
                                                <div className="progress-fill accent" style={{ width: '78%' }}></div>
                                            </div>
                                        </div>
                                        <div style={{ marginBottom: '1.5rem' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>작업 완료율</span>
                                                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--success)' }}>85%</span>
                                            </div>
                                            <div className="progress-bar">
                                                <div className="progress-fill success" style={{ width: '85%' }}></div>
                                            </div>
                                        </div>
                                        <div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>시스템 가동률</span>
                                                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--success)' }}>99.9%</span>
                                            </div>
                                            <div className="progress-bar">
                                                <div className="progress-fill success" style={{ width: '99.9%' }}></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>

                {/* Footer */}
                <footer className="footer">
                    <p>&copy; 2026 Nanum Shopping Mall. All rights reserved.</p>
                </footer>
            </div>
        </div>
    );
};

export default DashboardPageV2;
