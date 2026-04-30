import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllCounters } from '../../api/counterApi.js';
import { getCounterAnalytics } from '../../api/adminApi.js';

const AnalyticsPage = () => {
    const [counters, setCounters] = useState([]);
    const [analytics, setAnalytics] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const navigate = useNavigate();

    useEffect(() => {
        fetchAllAnalytics();
    }, []);

    const fetchAllAnalytics = async () => {
        try {
            const counterData = await getAllCounters();
            if (!Array.isArray(counterData)) {
                setError('Failed to load counters');
                return;
            }
            setCounters(counterData);

            const analyticsPromises = counterData
                .filter(c => c.isActive)
                .map(c => getCounterAnalytics(c.id)
                    .then(data => ({ id: c.id, data }))
                    .catch(() => ({ id: c.id, data: null }))
                );

            const results = await Promise.all(analyticsPromises);
            const analyticsMap = {};
            results.forEach(({ id, data }) => {
                analyticsMap[id] = data;
            });
            setAnalytics(analyticsMap);
        } catch (err) {
            setError('Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    const totalServed = Object.values(analytics)
        .reduce((sum, a) => sum + (a?.totalServedToday || 0), 0);

    const totalWaiting = Object.values(analytics)
        .reduce((sum, a) => sum + (a?.currentlyWaiting || 0), 0);

    const activeCounters = counters.filter(c => c.isActive).length;

    return (
        <div style={{
            minHeight: '100vh',
            background: 'var(--bg)',
            padding: '2rem',
        }}>
            <div style={{ maxWidth: '1000px', margin: '0 auto' }}>

                {/* Header */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '2rem',
                }}>
                    <div>
                        <h1 style={{
                            fontSize: '26px',
                            fontWeight: '700',
                            color: 'var(--text-primary)',
                            marginBottom: '6px',
                        }}>
                            Analytics
                        </h1>
                        <p style={{
                            color: 'var(--text-secondary)',
                            fontSize: '14px',
                        }}>
                            Today's performance across all counters
                        </p>
                    </div>
                    <button
                        onClick={fetchAllAnalytics}
                        style={{
                            background: 'transparent',
                            border: '0.5px solid var(--border)',
                            color: 'var(--text-secondary)',
                            borderRadius: '6px',
                            padding: '8px 16px',
                            fontSize: '13px',
                            cursor: 'pointer',
                        }}
                    >
                        ↻ Refresh
                    </button>
                </div>

                {/* Error */}
                {error && (
                    <div style={{
                        background: '#2a0a0a',
                        border: '0.5px solid var(--danger)',
                        borderRadius: '8px',
                        padding: '10px 14px',
                        color: 'var(--danger)',
                        fontSize: '13px',
                        marginBottom: '1.5rem',
                    }}>
                        {error}
                    </div>
                )}

                {/* Summary cards */}
                {!loading && (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                        gap: '1rem',
                        marginBottom: '2.5rem',
                    }}>
                        <SummaryCard
                            label="Total Served Today"
                            value={totalServed}
                            color="var(--success)"
                            icon="✅"
                        />
                        <SummaryCard
                            label="Currently Waiting"
                            value={totalWaiting}
                            color="var(--warning)"
                            icon="⏳"
                        />
                        <SummaryCard
                            label="Active Counters"
                            value={activeCounters}
                            color="var(--accent)"
                            icon="🏢"
                        />
                        <SummaryCard
                            label="Total Counters"
                            value={counters.length}
                            color="var(--text-primary)"
                            icon="📊"
                        />
                    </div>
                )}

                {/* Loading */}
                {loading && (
                    <div style={{
                        textAlign: 'center',
                        padding: '3rem',
                        color: 'var(--text-secondary)',
                    }}>
                        Loading analytics...
                    </div>
                )}

                {/* Per counter breakdown */}
                {!loading && (
                    <div>
                        <h2 style={{
                            color: 'var(--text-secondary)',
                            fontSize: '12px',
                            fontWeight: '500',
                            textTransform: 'uppercase',
                            letterSpacing: '0.06em',
                            marginBottom: '1rem',
                        }}>
                            Per Counter Breakdown
                        </h2>

                        {counters.filter(c => c.isActive).length === 0 && (
                            <div style={{
                                textAlign: 'center',
                                padding: '3rem',
                                color: 'var(--text-secondary)',
                                background: 'var(--surface)',
                                borderRadius: '12px',
                                border: '0.5px solid var(--border)',
                            }}>
                                <p style={{ fontSize: '36px', marginBottom: '0.75rem' }}>
                                    📊
                                </p>
                                <p style={{
                                    fontSize: '15px',
                                    color: 'var(--text-primary)',
                                }}>
                                    No active counters
                                </p>
                            </div>
                        )}

                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1rem',
                        }}>
                            {counters
                                .filter(c => c.isActive)
                                .map(counter => {
                                    const a = analytics[counter.id];
                                    return (
                                        <div
                                            key={counter.id}
                                            style={{
                                                background: 'var(--surface)',
                                                border: '0.5px solid var(--border)',
                                                borderRadius: '12px',
                                                padding: '1.5rem',
                                            }}
                                        >
                                            {/* Counter header */}
                                            <div style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                marginBottom: '1.25rem',
                                            }}>
                                                <div>
                                                    <h3 style={{
                                                        color: 'var(--text-primary)',
                                                        fontSize: '15px',
                                                        fontWeight: '600',
                                                        marginBottom: '3px',
                                                    }}>
                                                        {counter.name}
                                                    </h3>
                                                    <p style={{
                                                        color: 'var(--text-secondary)',
                                                        fontSize: '13px',
                                                    }}>
                                                        📍 {counter.location}
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => navigate(
                                                        `/admin/queue/${counter.id}`
                                                    )}
                                                    style={{
                                                        background: 'transparent',
                                                        color: 'var(--accent-light)',
                                                        border: '0.5px solid var(--accent)',
                                                        borderRadius: '6px',
                                                        padding: '6px 12px',
                                                        fontSize: '12px',
                                                        cursor: 'pointer',
                                                    }}
                                                >
                                                    Manage →
                                                </button>
                                            </div>

                                            {/* Stats grid */}
                                            {a ? (
                                                <div style={{
                                                    display: 'grid',
                                                    gridTemplateColumns:
                                                        'repeat(auto-fit, minmax(120px, 1fr))',
                                                    gap: '0.75rem',
                                                }}>
                                                    <CounterStat
                                                        label="Current Token"
                                                        value={`#${a.currentToken}`}
                                                        color="var(--accent)"
                                                    />
                                                    <CounterStat
                                                        label="Served Today"
                                                        value={a.totalServedToday}
                                                        color="var(--success)"
                                                    />
                                                    <CounterStat
                                                        label="Waiting Now"
                                                        value={a.currentlyWaiting}
                                                        color="var(--warning)"
                                                    />
                                                    <CounterStat
                                                        label="Avg Duration"
                                                        value={`${a.avgServiceDuration}m`}
                                                        color="var(--text-primary)"
                                                    />
                                                </div>
                                            ) : (
                                                <p style={{
                                                    color: 'var(--text-secondary)',
                                                    fontSize: '13px',
                                                }}>
                                                    No data available
                                                </p>
                                            )}
                                        </div>
                                    );
                                })}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const SummaryCard = ({ label, value, color, icon }) => (
    <div style={{
        background: 'var(--surface)',
        border: '0.5px solid var(--border)',
        borderRadius: '12px',
        padding: '1.25rem',
        textAlign: 'center',
    }}>
        <p style={{ fontSize: '24px', marginBottom: '8px' }}>{icon}</p>
        <p style={{
            color: color,
            fontSize: '28px',
            fontWeight: '700',
            marginBottom: '4px',
        }}>
            {value}
        </p>
        <p style={{
            color: 'var(--text-secondary)',
            fontSize: '12px',
        }}>
            {label}
        </p>
    </div>
);

const CounterStat = ({ label, value, color }) => (
    <div style={{
        background: 'var(--bg)',
        borderRadius: '8px',
        padding: '0.75rem 1rem',
        textAlign: 'center',
    }}>
        <p style={{
            color: color || 'var(--text-primary)',
            fontSize: '18px',
            fontWeight: '700',
            marginBottom: '3px',
        }}>
            {value}
        </p>
        <p style={{
            color: 'var(--text-secondary)',
            fontSize: '11px',
        }}>
            {label}
        </p>
    </div>
);

export default AnalyticsPage;