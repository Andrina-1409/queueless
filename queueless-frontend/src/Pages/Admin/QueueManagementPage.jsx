import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    getFullQueueForCounter,
    callNextToken,
    updateBookingStatus,
    getCounterAnalytics,
} from '../../api/adminApi.js';

const QueueManagementPage = () => {
    const [queue, setQueue] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [calling, setCalling] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);
    const [secondsAgo, setSecondsAgo] = useState(0);
    const [callResult, setCallResult] = useState(null);

    const { counterId } = useParams();
    const navigate = useNavigate();
    const intervalRef = useRef(null);
    const timerRef = useRef(null);

    useEffect(() => {
        fetchData();
        intervalRef.current = setInterval(fetchData, 20000);
        timerRef.current = setInterval(() => {
            setSecondsAgo(prev => prev + 1);
        }, 1000);
        return () => {
            clearInterval(intervalRef.current);
            clearInterval(timerRef.current);
        };
    }, [counterId]);

    const fetchData = async () => {
        try {
            const [queueData, analyticsData] = await Promise.all([
                getFullQueueForCounter(counterId),
                getCounterAnalytics(counterId),
            ]);
            if (Array.isArray(queueData)) setQueue(queueData);
            setAnalytics(analyticsData);
            setSecondsAgo(0);
            setError('');
        } catch (err) {
            setError('Failed to load queue data');
        } finally {
            setLoading(false);
        }
    };

    const handleCallNext = async () => {
        setCalling(true);
        setCallResult(null);
        try {
            const data = await callNextToken(counterId);
            setCallResult(data);
            await fetchData();
        } catch (err) {
            setError('Failed to call next token');
        } finally {
            setCalling(false);
        }
    };

    const handleUpdateStatus = async (bookingId, status) => {
        setUpdatingId(bookingId);
        try {
            await updateBookingStatus(bookingId, status);
            await fetchData();
        } catch (err) {
            setError('Failed to update status');
        } finally {
            setUpdatingId(null);
        }
    };

    const waitingCount = queue.filter(b => b.status === 'WAITING').length;

    return (
        <div style={{
            minHeight: '100vh',
            background: 'var(--bg)',
            padding: '2rem',
        }}>
            <div style={{ maxWidth: '900px', margin: '0 auto' }}>

                {/* Header */}
                <div style={{ marginBottom: '2rem' }}>
                    <button
                        onClick={() => navigate('/admin')}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--text-secondary)',
                            fontSize: '13px',
                            cursor: 'pointer',
                            marginBottom: '1rem',
                            padding: 0,
                        }}
                    >
                        ← Back to Dashboard
                    </button>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                    }}>
                        <div>
                            <h1 style={{
                                fontSize: '24px',
                                fontWeight: '700',
                                color: 'var(--text-primary)',
                                marginBottom: '4px',
                            }}>
                                {analytics?.counterName || 'Queue Management'}
                            </h1>
                            <p style={{
                                color: 'var(--text-secondary)',
                                fontSize: '13px',
                            }}>
                                Updated {secondsAgo}s ago
                            </p>
                        </div>
                        <button
                            onClick={fetchData}
                            style={{
                                background: 'transparent',
                                border: '0.5px solid var(--border)',
                                color: 'var(--text-secondary)',
                                borderRadius: '6px',
                                padding: '6px 14px',
                                fontSize: '13px',
                                cursor: 'pointer',
                            }}
                        >
                            ↻ Refresh
                        </button>
                    </div>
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
                        marginBottom: '1rem',
                    }}>
                        {error}
                    </div>
                )}

                {/* Stats row */}
                {analytics && (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                        gap: '1rem',
                        marginBottom: '2rem',
                    }}>
                        <MiniStat
                            label="Current Token"
                            value={`#${analytics.currentToken}`}
                            color="var(--accent)"
                        />
                        <MiniStat
                            label="Waiting"
                            value={analytics.currentlyWaiting}
                            color="var(--warning)"
                        />
                        <MiniStat
                            label="Served Today"
                            value={analytics.totalServedToday}
                            color="var(--success)"
                        />
                        <MiniStat
                            label="Avg Duration"
                            value={`${analytics.avgServiceDuration}m`}
                            color="var(--text-primary)"
                        />
                    </div>
                )}

                {/* Call next token */}
                <div style={{
                    background: 'var(--surface)',
                    border: '0.5px solid var(--border)',
                    borderRadius: '12px',
                    padding: '1.5rem',
                    marginBottom: '2rem',
                    textAlign: 'center',
                }}>
                    {callResult && callResult.calledToken && (
                        <div style={{
                            background: '#0a2a1a',
                            border: '0.5px solid var(--success)',
                            borderRadius: '8px',
                            padding: '10px 14px',
                            marginBottom: '1.25rem',
                            color: 'var(--success)',
                            fontSize: '14px',
                        }}>
                            ✅ Called Token #{callResult.calledToken} — {callResult.userName}
                        </div>
                    )}

                    {callResult && !callResult.calledToken && (
                        <div style={{
                            background: '#1a1a1a',
                            border: '0.5px solid var(--border)',
                            borderRadius: '8px',
                            padding: '10px 14px',
                            marginBottom: '1.25rem',
                            color: 'var(--text-secondary)',
                            fontSize: '14px',
                        }}>
                            {callResult.message}
                        </div>
                    )}

                    <button
                        onClick={handleCallNext}
                        disabled={calling || waitingCount === 0}
                        style={{
                            background: calling || waitingCount === 0
                                ? 'var(--border)' : 'var(--accent)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '10px',
                            padding: '14px 32px',
                            fontSize: '16px',
                            fontWeight: '700',
                            cursor: calling || waitingCount === 0
                                ? 'not-allowed' : 'pointer',
                        }}
                    >
                        {calling ? 'Calling...' : waitingCount === 0
                            ? 'No one waiting' : '📢 Call Next Token'}
                    </button>

                    {waitingCount > 0 && (
                        <p style={{
                            color: 'var(--text-secondary)',
                            fontSize: '12px',
                            marginTop: '10px',
                        }}>
                            Next up: Token #{queue.find(b => b.status === 'WAITING')?.tokenNumber}
                            {' '} — {queue.find(b => b.status === 'WAITING')?.userName}
                        </p>
                    )}
                </div>

                {/* Queue list */}
                <div>
                    <h3 style={{
                        color: 'var(--text-secondary)',
                        fontSize: '12px',
                        fontWeight: '500',
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        marginBottom: '1rem',
                    }}>
                        Queue ({queue.length})
                    </h3>

                    {loading && (
                        <div style={{
                            textAlign: 'center',
                            padding: '2rem',
                            color: 'var(--text-secondary)',
                        }}>
                            Loading queue...
                        </div>
                    )}

                    {!loading && queue.length === 0 && (
                        <div style={{
                            textAlign: 'center',
                            padding: '3rem',
                            color: 'var(--text-secondary)',
                            background: 'var(--surface)',
                            borderRadius: '12px',
                            border: '0.5px solid var(--border)',
                        }}>
                            <p style={{ fontSize: '36px', marginBottom: '0.75rem' }}>🎉</p>
                            <p style={{
                                fontSize: '15px',
                                color: 'var(--text-primary)',
                                marginBottom: '4px',
                            }}>
                                Queue is empty
                            </p>
                            <p style={{ fontSize: '13px' }}>No one is waiting right now</p>
                        </div>
                    )}

                    {!loading && queue.length > 0 && (
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.75rem',
                        }}>
                            {queue.map((booking, index) => (
                                <div
                                    key={booking.id}
                                    style={{
                                        background: 'var(--surface)',
                                        border: `0.5px solid ${
                                            booking.status === 'CALLED'
                                                ? 'var(--warning)'
                                                : index === 0
                                                    ? 'var(--accent)'
                                                    : 'var(--border)'
                                        }`,
                                        borderRadius: '10px',
                                        padding: '1rem 1.25rem',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        gap: '1rem',
                                    }}
                                >
                                    {/* Left */}
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '1rem',
                                    }}>
                                        <div style={{
                                            background: booking.status === 'CALLED'
                                                ? '#2a1f00'
                                                : index === 0
                                                    ? 'var(--accent-dark)'
                                                    : 'var(--bg)',
                                            borderRadius: '8px',
                                            padding: '6px 12px',
                                            textAlign: 'center',
                                            minWidth: '52px',
                                        }}>
                                            <p style={{
                                                color: booking.status === 'CALLED'
                                                    ? 'var(--warning)'
                                                    : index === 0
                                                        ? 'var(--accent)'
                                                        : 'var(--text-secondary)',
                                                fontSize: '18px',
                                                fontWeight: '700',
                                                lineHeight: 1,
                                            }}>
                                                #{booking.tokenNumber}
                                            </p>
                                        </div>
                                        <div>
                                            <p style={{
                                                color: 'var(--text-primary)',
                                                fontSize: '14px',
                                                fontWeight: '500',
                                                marginBottom: '2px',
                                            }}>
                                                {booking.userName}
                                            </p>
                                            <p style={{
                                                color: 'var(--text-secondary)',
                                                fontSize: '12px',
                                            }}>
                                                {booking.userEmail}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Right */}
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem',
                                        flexShrink: 0,
                                    }}>
                                        <span style={{
                                            background: booking.status === 'CALLED'
                                                ? '#2a1f00' : 'var(--bg)',
                                            color: booking.status === 'CALLED'
                                                ? 'var(--warning)' : 'var(--text-secondary)',
                                            fontSize: '11px',
                                            fontWeight: '600',
                                            padding: '3px 10px',
                                            borderRadius: '20px',
                                            marginRight: '4px',
                                        }}>
                                            {booking.status}
                                        </span>

                                        {booking.status === 'CALLED' && (
                                            <>
                                                <button
                                                    onClick={() => handleUpdateStatus(
                                                        booking.id, 'SERVED'
                                                    )}
                                                    disabled={updatingId === booking.id}
                                                    style={{
                                                        background: '#0a2a1a',
                                                        color: 'var(--success)',
                                                        border: '0.5px solid var(--success)',
                                                        borderRadius: '6px',
                                                        padding: '6px 12px',
                                                        fontSize: '12px',
                                                        fontWeight: '500',
                                                        cursor: 'pointer',
                                                    }}
                                                >
                                                    ✓ Served
                                                </button>
                                                <button
                                                    onClick={() => handleUpdateStatus(
                                                        booking.id, 'NO_SHOW'
                                                    )}
                                                    disabled={updatingId === booking.id}
                                                    style={{
                                                        background: '#1a1a1a',
                                                        color: 'var(--text-secondary)',
                                                        border: '0.5px solid var(--border)',
                                                        borderRadius: '6px',
                                                        padding: '6px 12px',
                                                        fontSize: '12px',
                                                        cursor: 'pointer',
                                                    }}
                                                >
                                                    No Show
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const MiniStat = ({ label, value, color }) => (
    <div style={{
        background: 'var(--surface)',
        border: '0.5px solid var(--border)',
        borderRadius: '10px',
        padding: '1rem',
        textAlign: 'center',
    }}>
        <p style={{
            color: color || 'var(--text-primary)',
            fontSize: '22px',
            fontWeight: '700',
            marginBottom: '4px',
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

export default QueueManagementPage;