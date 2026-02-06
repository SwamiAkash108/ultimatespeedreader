import React, { useEffect, useState } from 'react';
import { getStats, getDailyStats, getDailyGoal, setDailyGoal, getStreak } from '../utils/storage';
import { formatTime, formatTimeCompact } from '../utils/time';

const Stats = ({ onClose }) => {
    const [stats, setStats] = useState(null);
    const [dailyStats, setDailyStats] = useState({ words: 0, time: 0 });
    const [goal, setGoal] = useState(5000);
    const [streak, setStreak] = useState(0);

    const loadStats = async () => {
        const data = await getStats();
        setStats(data);
        setDailyStats(getDailyStats(data.sessions));

        const g = await getDailyGoal();
        setGoal(g);

        const s = await getStreak();
        setStreak(s);
    };

    useEffect(() => {
        loadStats();
    }, []);

    const handleGoalChange = async (newGoal) => {
        const value = parseInt(newGoal) || 0;
        setGoal(value);
        await setDailyGoal(value);
    };

    if (!stats) return null;

    // Calculate weekly chart data
    const getWeeklyData = () => {
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            d.setHours(0, 0, 0, 0);
            days.push({
                timestamp: d.getTime(),
                label: d.toLocaleDateString('en-US', { weekday: 'short' }),
                words: 0
            });
        }

        stats.sessions.forEach(session => {
            const sessionDate = new Date(session.date);
            sessionDate.setHours(0, 0, 0, 0);
            const ts = sessionDate.getTime();
            const day = days.find(d => d.timestamp === ts);
            if (day) day.words += session.words;
        });

        return days;
    };

    const weeklyData = getWeeklyData();
    const maxWords = Math.max(...weeklyData.map(d => d.words), goal, 1);

    return (
        <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'var(--bg-color)',
            zIndex: 100,
            display: 'flex',
            flexDirection: 'column'
        }}>
            {/* Header */}
            <div style={{
                padding: '1rem',
                paddingTop: 'calc(env(safe-area-inset-top) + 1rem)',
                background: 'var(--surface-color)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Dashboard</h2>
                <button
                    onClick={onClose}
                    style={{
                        padding: '0.6rem 1.2rem',
                        background: 'var(--accent-color)',
                        color: 'white',
                        borderRadius: '20px',
                        fontSize: '0.9rem',
                        fontWeight: 'bold',
                        border: 'none',
                        cursor: 'pointer'
                    }}
                >
                    Done
                </button>
            </div>

            {/* Content */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', paddingBottom: '3rem' }}>

                {/* Streak Banner */}
                {streak > 0 && (
                    <div style={{
                        background: 'linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%)',
                        padding: '1.5rem',
                        borderRadius: '16px',
                        marginBottom: '1.5rem',
                        color: 'white',
                        textAlign: 'center',
                        boxShadow: '0 8px 20px rgba(255, 107, 107, 0.3)'
                    }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🔥</div>
                        <div style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>{streak} Day Streak!</div>
                        <div style={{ fontSize: '0.9rem', opacity: 0.9 }}>You're on fire! Keep it up.</div>
                    </div>
                )}

                {/* Daily Goal Config */}
                <div style={{
                    background: 'var(--surface-color)',
                    padding: '1.5rem',
                    borderRadius: '16px',
                    marginBottom: '1.5rem',
                }}>
                    <h3 style={{ fontSize: '1rem', marginBottom: '1rem', opacity: 0.8 }}>Daily Word Goal</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <input
                            type="range"
                            min="500"
                            max="20000"
                            step="500"
                            value={goal}
                            onChange={(e) => handleGoalChange(e.target.value)}
                            style={{ flex: 1, accentColor: 'var(--accent-color)' }}
                        />
                        <div style={{ minWidth: '80px', textAlign: 'right', fontWeight: 'bold' }}>
                            {goal.toLocaleString()}
                        </div>
                    </div>
                </div>

                {/* Hero Stats */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '1rem',
                    marginBottom: '1.5rem'
                }}>
                    <div style={{ background: 'var(--surface-color)', padding: '1.2rem', borderRadius: '16px', textAlign: 'center' }}>
                        <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--accent-color)' }}>{dailyStats.words.toLocaleString()}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Words Today</div>
                    </div>
                    <div style={{ background: 'var(--surface-color)', padding: '1.2rem', borderRadius: '16px', textAlign: 'center' }}>
                        <div style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>{formatTime(dailyStats.time)}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Time Today</div>
                    </div>
                </div>

                {/* Weekly Chart */}
                <div style={{
                    background: 'var(--surface-color)',
                    padding: '1.5rem',
                    borderRadius: '16px',
                    marginBottom: '1.5rem'
                }}>
                    <h3 style={{ fontSize: '1rem', marginBottom: '1.5rem', opacity: 0.8 }}>Last 7 Days</h3>
                    <div style={{
                        display: 'flex',
                        height: '150px',
                        alignItems: 'flex-end',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        paddingBottom: '1rem',
                        borderBottom: '1px solid rgba(255,255,255,0.05)'
                    }}>
                        {weeklyData.map((day, i) => (
                            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{
                                    width: '100%',
                                    background: day.words >= goal ? 'var(--accent-color)' : 'rgba(255,255,255,0.1)',
                                    height: `${(day.words / maxWords) * 100}%`,
                                    borderRadius: '4px',
                                    transition: 'height 0.5s',
                                    position: 'relative'
                                }}>
                                    {day.words > 0 && (
                                        <div style={{
                                            position: 'absolute',
                                            top: '-20px',
                                            left: '50%',
                                            transform: 'translateX(-50%)',
                                            fontSize: '0.6rem',
                                            opacity: 0.7
                                        }}>
                                            {day.words >= 1000 ? (day.words / 1000).toFixed(1) + 'k' : day.words}
                                        </div>
                                    )}
                                </div>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{day.label}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* All Time Totals */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '1rem',
                    marginBottom: '2rem'
                }}>
                    <div style={{ background: 'var(--surface-color)', padding: '1.2rem', borderRadius: '16px' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>TOTAL WORDS</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{stats.totalWordsRead.toLocaleString()}</div>
                    </div>
                    <div style={{ background: 'var(--surface-color)', padding: '1.2rem', borderRadius: '16px' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>TOTAL TIME</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{formatTime(stats.totalTimeSeconds)}</div>
                    </div>
                </div>

                {/* Recent Sessions */}
                <h3 style={{ fontSize: '1rem', marginBottom: '1rem', opacity: 0.8 }}>History</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                    {stats.sessions.slice(0, 5).map((session, i) => (
                        <div key={i} style={{
                            background: 'var(--surface-color)',
                            padding: '1rem',
                            borderRadius: '12px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <div>
                                <div style={{ fontSize: '0.9rem', marginBottom: '0.2rem' }}>
                                    {new Date(session.date).toLocaleDateString()}
                                </div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                    {formatTime(session.time)} • {session.wpm} WPM
                                </div>
                            </div>
                            <div style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--accent-color)' }}>
                                +{session.words}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Stats;
