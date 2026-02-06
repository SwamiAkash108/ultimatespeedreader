import React, { useEffect, useState } from 'react';
import { getBooks, deleteBook, getStats, getDailyStats, getStreak, getDailyGoal } from '../utils/storage';
import FileUpload from './FileUpload';
import Stats from './Stats';
import { formatTime, formatTimeCompact } from '../utils/time';

const Library = ({ onBookSelect, onNewBook }) => {
    const [books, setBooks] = useState([]);
    const [showStats, setShowStats] = useState(false);
    const [stats, setStats] = useState(null);
    const [dailyStats, setDailyStats] = useState({ words: 0, time: 0 });
    const [streak, setStreak] = useState(0);
    const [dailyGoal, setDailyGoal] = useState(5000);
    const [showUrlModal, setShowUrlModal] = useState(false);
    const [importUrl, setImportUrl] = useState('');
    const [isImporting, setIsImporting] = useState(false);

    const loadData = async () => {
        const allBooks = await getBooks();
        setBooks(allBooks);
        const allStats = await getStats();
        setStats(allStats);
        setDailyStats(getDailyStats(allStats.sessions));

        const currentStreak = await getStreak();
        setStreak(currentStreak);

        const goal = await getDailyGoal();
        setDailyGoal(goal);
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleDelete = async (e, id) => {
        e.stopPropagation();
        if (confirm('Delete this book?')) {
            await deleteBook(id);
            loadData();
        }
    };

    const handleUrlImport = async () => {
        if (!importUrl) return;
        setIsImporting(true);
        try {
            const response = await fetch(importUrl);
            const html = await response.text();
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');
            const title = doc.title || 'Imported Web Article';
            const paragraphs = Array.from(doc.querySelectorAll('p, h1, h2, h3'))
                .map(p => p.innerText)
                .join('\n\n');

            if (paragraphs.length < 100) {
                throw new Error('Could not extract enough text.');
            }

            onNewBook(paragraphs, title, 'web');
            setShowUrlModal(false);
            setImportUrl('');
        } catch (error) {
            alert('CORS or Network error. Some sites block direct extraction.');
        } finally {
            setIsImporting(false);
        }
    };

    // Circular Progress Ring Component
    const ProgressRing = ({ size, progress, strokeWidth, color }) => {
        const radius = (size - strokeWidth) / 2;
        const circumference = radius * 2 * Math.PI;
        const offset = circumference - (progress / 100) * circumference;

        return (
            <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
                <circle
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    r={radius}
                    cx={size / 2}
                    cy={size / 2}
                />
                <circle
                    stroke={color}
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference}
                    style={{ strokeDashoffset: offset, transition: 'stroke-dashoffset 0.5s' }}
                    strokeLinecap="round"
                    fill="transparent"
                    r={radius}
                    cx={size / 2}
                    cy={size / 2}
                />
            </svg>
        );
    };

    return (
        <div style={{
            maxWidth: '1000px',
            width: '100%',
            margin: '0 auto',
            padding: '2rem',
            height: '100vh',
            overflowY: 'auto'
        }}>
            {showStats && <Stats onClose={() => setShowStats(false)} />}

            <header style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>Library</h1>
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                    {streak > 0 && (
                        <div style={{
                            background: 'rgba(255, 107, 107, 0.15)',
                            color: '#ff6b6b',
                            padding: '0.5rem 1rem',
                            borderRadius: '20px',
                            fontWeight: 'bold',
                            fontSize: '0.9rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            boxShadow: '0 4px 12px rgba(255, 107, 107, 0.1)'
                        }}>
                            🔥 {streak} Day Streak
                        </div>
                    )}
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                            onClick={() => setShowUrlModal(true)}
                            style={{
                                background: 'transparent',
                                border: '1px solid var(--accent-color)',
                                color: 'var(--accent-color)',
                                padding: '0.6rem 1rem',
                                borderRadius: '30px',
                                fontWeight: 'bold',
                                fontSize: '0.8rem',
                                cursor: 'pointer'
                            }}
                        >
                            🔗 URL
                        </button>
                        <FileUpload onFileLoaded={onNewBook} small />
                    </div>
                </div>
            </header>

            {books.length === 0 ? (
                <div className="flex-center" style={{ height: '50vh', flexDirection: 'column', opacity: 0.5 }}>
                    <p>No books yet.</p>
                    <p>Upload a PDF or EPUB to start reading.</p>
                </div>
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                    gap: '1.5rem',
                    paddingBottom: '120px' // Space for fixed footer
                }}>
                    {books.map(book => {
                        const progress = Math.round((book.progressIndex / book.totalWords) * 100) || 0;
                        return (
                            <div
                                key={book.id}
                                onClick={() => onBookSelect(book)}
                                style={{
                                    background: 'var(--surface-color)',
                                    padding: '1.5rem',
                                    borderRadius: '16px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '1rem',
                                    position: 'relative',
                                    transition: 'transform 0.2s, box-shadow 0.2s'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-4px)';
                                    e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.2)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'none';
                                    e.currentTarget.style.boxShadow = 'none';
                                }}
                            >
                                <div style={{ flex: 1 }}>
                                    <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                                        {book.title}
                                    </h3>
                                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                        {new Date(book.lastAccessed).toLocaleDateString()} • {formatTimeCompact((book.totalWords / 300) * 60)} read
                                    </p>
                                </div>

                                {/* Progress Bar */}
                                <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
                                    <div style={{ width: `${progress}%`, height: '100%', background: '#4caf50' }}></div>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                    <span>{progress}% Complete</span>
                                </div>

                                <button
                                    onClick={(e) => handleDelete(e, book.id)}
                                    style={{
                                        position: 'absolute',
                                        top: '1rem',
                                        right: '1rem',
                                        opacity: 0.3,
                                        padding: '4px'
                                    }}
                                    onMouseEnter={(e) => e.target.style.opacity = 1}
                                    onMouseLeave={(e) => e.target.style.opacity = 0.3}
                                >
                                    ✕
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Bottom Stats & Dashboard Button */}
            <div style={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                background: 'var(--surface-color)',
                borderTop: '1px solid rgba(255,255,255,0.1)',
                padding: '1rem 2rem',
                paddingBottom: 'calc(env(safe-area-inset-bottom) + 1rem)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxShadow: '0 -4px 20px rgba(0,0,0,0.3)',
                zIndex: 50
            }}>
                <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <ProgressRing
                            size={56}
                            progress={Math.min(100, (dailyStats.words / dailyGoal) * 100)}
                            strokeWidth={6}
                            color="var(--accent-color)"
                        />
                        <div style={{ position: 'absolute', fontSize: '0.7rem', fontWeight: 'bold' }}>
                            {Math.round((dailyStats.words / dailyGoal) * 100)}%
                        </div>
                    </div>

                    <div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Words Today</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                            {dailyStats.words.toLocaleString()} <span style={{ fontSize: '0.8rem', opacity: 0.5, fontWeight: 'normal' }}>/ {dailyGoal.toLocaleString()}</span>
                        </div>
                    </div>

                    <div className="landscape-hide">
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Time Today</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>
                            {formatTimeCompact(dailyStats.time)}
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button
                        onClick={() => setShowStats(true)}
                        style={{
                            background: 'var(--accent-color)',
                            color: 'white',
                            padding: '0.8rem 1.2rem',
                            borderRadius: '30px',
                            fontWeight: 'bold',
                            fontSize: '0.9rem',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                        }}
                    >
                        <span>STATS</span>
                        <span style={{ fontSize: '1.2rem' }}>📊</span>
                    </button>
                </div>
            </div>

            {/* URL Import Modal */}
            {showUrlModal && (
                <div style={{
                    position: 'fixed',
                    top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.8)',
                    zIndex: 200,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backdropFilter: 'blur(5px)'
                }}>
                    <div style={{
                        background: 'var(--surface-color)',
                        padding: '2rem',
                        borderRadius: '20px',
                        width: '90%',
                        maxWidth: '400px',
                        boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
                    }}>
                        <h3 style={{ marginBottom: '1.5rem' }}>Import from URL</h3>
                        <input
                            type="url"
                            placeholder="https://example.com/article"
                            value={importUrl}
                            onChange={(e) => setImportUrl(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '1rem',
                                borderRadius: '12px',
                                background: 'var(--bg-color)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                color: 'white',
                                marginBottom: '1.5rem'
                            }}
                        />
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                onClick={() => setShowUrlModal(false)}
                                style={{ flex: 1, padding: '0.8rem', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', color: 'white' }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleUrlImport}
                                disabled={isImporting || !importUrl}
                                style={{
                                    flex: 2,
                                    padding: '0.8rem',
                                    borderRadius: '12px',
                                    background: 'var(--accent-color)',
                                    color: 'white',
                                    fontWeight: 'bold',
                                    opacity: (isImporting || !importUrl) ? 0.5 : 1
                                }}
                            >
                                {isImporting ? 'Importing...' : 'Import'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Library;
