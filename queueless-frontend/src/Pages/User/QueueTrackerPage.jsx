import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getQueuePosition, getWaitTime, cancelBooking } from '../../api/bookingApi.js';

const QueueTrackerPage = () => {
    const [position, setPosition] = useState(null);
    const [waitTime, setWaitTime] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [secondsAgo, setSecondsAgo] = useState(0);
    const [confirmCancel, setConfirmCancel] = useState(false);
    const [cancelling, setCancelling] = useState(false);

    const { bookingId } = useParams();
    const navigate = useNavigate();
    const intervalRef = useRef(null);
    const timerRef = useRef(null);

    useEffect(() => {
        fetchData();
        intervalRef.current = setInterval(fetchData, 30000);
        timerRef.current = setInterval(() => {
            setSecondsAgo(prev => prev + 1);
        }, 1000);
        return () => {
            clearInterval(intervalRef.current);
            clearInterval(timerRef.current);
        };
    }, [bookingId]);

    const fetchData = async () => {
        try {
            const [posData, waitData] = await Promise.all([
                getQueuePosition(bookingId),
                getWaitTime(bookingId),
            ]);
            setPosition(posData);
            setWaitTime(waitData);
            setSecondsAgo(0);
            setError('');
        } catch (err) {
            setError('Failed to fetch queue data');
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async () => {
        setCancelling(true);
        try {
            const data = await cancelBooking(bookingId);
            if (data.status === 'CANCELLED') {
                navigate('/bookings');
            } else {
                setError(data.message || 'Failed to cancel');
            }
        } catch (err) {
            setError('Something went wrong');
        } finally {
            setCancelling(false);
            setConfirmCancel(false);
        }
    };

    const getProgressPercent = () => {
        if (!position) return 0;
        if (position.peopleAhead === 0) return 100;
        const total = position.tokenNumber;
        const served = total - position.peopleAhead - 1;
        return Math.min(Math.round((served / total) * 100), 95);
    };

    const isCalled = position?.status === 'CALLED';
    const isServed = position?.status === 'SERVED';
    const isCancelled = position?.status === 'CANCELLED';
    const isInactive = isServed || isCancelled;

    if (loading) {
        return (
            <div style={{
                minHeight: '100vh',
                background: 'var(--bg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-secondary)',
            }}>
                Loading queue data...
            </div>
        );
    }

    if (isInactive) {
        return (
            <div style={{
                minHeight: '100vh',
                background: 'var(--bg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1rem',
            }}>
                <div style={{
                    background: 'var(--surface)',
                    border: '0.5px solid var(--border)',
                    borderRadius: '16px',
                    padding: '2.5rem',
                    maxWidth: '420px',
                    width: '100%',
                    textAlign: 'center',
                }}>
                    <div style={{
                        width: '56px',
                        height: '56px',
                        background: isServed ? '#0a2a1a' : '#2a0a0a',
                        border: `1px solid ${isServed ? 'var(--success)' : 'var(--danger)'}`,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 1rem',
                        fontSize: '22px',
                    }}>
                        {isServed ? '✓' : '✕'}
                    </div>
                    <h2 style={{
                        color: isServed ? 'var(--success)' : 'var(--danger)',
                        fontSize: '20px',
                        fontWeight: '700',
                        marginBottom: '8px',
                    }}>
                        {isServed ? 'You have been served!' : 'Booking cancelled'}
                    </h2>
                    <p style={{
                        color: 'var(--text-secondary)',
                        fontSize: '14px',
                        marginBottom: '2rem',
                    }}>
                        This booking is no longer active
                    </p>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <button
                            onClick={() => navigate('/book')}
                            style={{
                                flex: 1,
                                background: 'var(--accent)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                padding: '10px',
                                fontSize: '14px',
                                fontWeight: '600',
                                cursor: 'pointer',
                            }}
                        >
                            Book Again
                        </button>
                        <button
                            onClick={() => navigate('/bookings')}
                            style={{
                                flex: 1,
                                background: 'transparent',
                                color: 'var(--text-secondary)',
                                border: '0.5px solid var(--border)',
                                borderRadius: '8px',
                                padding: '10px',
                                fontSize: '14px',
                                cursor: 'pointer',
                            }}
                        >
                            My Bookings
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div style={{
            minHeight: '100vh',
            background: 'var(--bg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
        }}>
            <div style={{ width: '100%', maxWidth: '480px' }}>

                {/* Back button */}
                <button
                    onClick={() => navigate('/bookings')}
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
                    ← Back to My Bookings
                </button>

                {/* Status bar */}
                <div style={{
                    background: 'var(--surface)',
                    border: '0.5px solid var(--border)',
                    borderRadius: '10px',
                    padding: '10px 16px',
                    marginBottom: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }}>
                    <span style={{
                        color: 'var(--text-secondary)',
                        fontSize: '13px',
                    }}>
                        Updated {secondsAgo}s ago
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{
                            background: 'var(--accent-dark)',
                            color: 'var(--accent-light)',
                            fontSize: '11px',
                            fontWeight: '500',
                            padding: '3px 10px',
                            borderRadius: '20px',
                        }}>
                            Live
                        </span>
                        <button
                            onClick={fetchData}
                            style={{
                                background: 'transparent',
                                border: '0.5px solid var(--border)',
                                color: 'var(--text-secondary)',
                                borderRadius: '6px',
                                padding: '3px 10px',
                                fontSize: '12px',
                                cursor: 'pointer',
                            }}
                        >
                            ↻
                        </button>
                    </div>
                </div>

                {/* Called alert */}
                {isCalled && (
                    <div style={{
                        background: '#2a1f00',
                        border: '1px solid var(--warning)',
                        borderRadius: '12px',
                        padding: '1.25rem',
                        marginBottom: '1rem',
                        textAlign: 'center',
                    }}>
                        <p style={{
                            color: 'var(--warning)',
                            fontSize: '18px',
                            fontWeight: '700',
                        }}>
                            🔔 It's your turn!
                        </p>
                        <p style={{
                            color: 'var(--warning)',
                            fontSize: '13px',
                            marginTop: '4px',
                            opacity: 0.8,
                        }}>
                            Please proceed to {position?.counterName}
                        </p>
                    </div>
                )}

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

                {/* Main tracker card */}
                <div style={{
                    background: 'var(--surface)',
                    border: `0.5px solid ${isCalled ? 'var(--warning)' : 'var(--border)'}`,
                    borderRadius: '16px',
                    padding: '2rem',
                    marginBottom: '1rem',
                }}>
                    {/* Counter info */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '1.5rem',
                    }}>
                        <div>
                            <p style={{
                                color: 'var(--text-primary)',
                                fontSize: '16px',
                                fontWeight: '600',
                            }}>
                                {position?.counterName}
                            </p>
                            <p style={{
                                color: 'var(--text-secondary)',
                                fontSize: '13px',
                            }}>
                                📍 {position?.counterLocation}
                            </p>
                        </div>
                        <div style={{
                            background: 'var(--bg)',
                            borderRadius: '10px',
                            padding: '8px 14px',
                            textAlign: 'center',
                        }}>
                            <p style={{
                                color: 'var(--accent)',
                                fontSize: '24px',
                                fontWeight: '700',
                                lineHeight: 1,
                            }}>
                                #{position?.tokenNumber}
                            </p>
                            <p style={{
                                color: 'var(--text-secondary)',
                                fontSize: '10px',
                                marginTop: '2px',
                            }}>
                                your token
                            </p>
                        </div>
                    </div>

                    {/* Progress bar */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <div style={{
                            background: 'var(--bg)',
                            borderRadius: '100px',
                            height: '8px',
                            overflow: 'hidden',
                        }}>
                            <div style={{
                                background: position?.peopleAhead === 0
                                    ? 'var(--success)' : 'var(--accent)',
                                height: '100%',
                                width: `${getProgressPercent()}%`,
                                borderRadius: '100px',
                                transition: 'width 0.5s ease',
                            }} />
                        </div>
                    </div>

                    {/* Stats */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '1rem',
                        marginBottom: '1rem',
                    }}>
                        <StatBox
                            label="People Ahead"
                            value={position?.peopleAhead === 0
                                ? "You're next!" : position?.peopleAhead}
                            valueColor={position?.peopleAhead === 0
                                ? 'var(--success)' : 'var(--text-primary)'}
                        />
                        <StatBox
                            label="Est. Wait Time"
                            value={waitTime?.estimatedWaitMinutes === 0
                                ? 'Any moment'
                                : `~${waitTime?.estimatedWaitMinutes} min`}
                            valueColor={waitTime?.estimatedWaitMinutes <= 5
                                ? 'var(--success)' : 'var(--text-primary)'}
                        />
                    </div>

                    {/* Message */}
                    <div style={{
                        background: 'var(--bg)',
                        borderRadius: '8px',
                        padding: '10px 14px',
                        textAlign: 'center',
                    }}>
                        <p style={{
                            color: 'var(--accent-light)',
                            fontSize: '13px',
                        }}>
                            {position?.message}
                        </p>
                    </div>
                </div>

                {/* Cancel button */}
                {position?.status === 'WAITING' && (
                    confirmCancel ? (
                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                            <button
                                onClick={handleCancel}
                                disabled={cancelling}
                                style={{
                                    flex: 1,
                                    background: 'var(--danger)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    padding: '10px',
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                }}
                            >
                                {cancelling ? 'Cancelling...' : 'Yes, Cancel'}
                            </button>
                            <button
                                onClick={() => setConfirmCancel(false)}
                                style={{
                                    flex: 1,
                                    background: 'transparent',
                                    color: 'var(--text-secondary)',
                                    border: '0.5px solid var(--border)',
                                    borderRadius: '8px',
                                    padding: '10px',
                                    fontSize: '14px',
                                    cursor: 'pointer',
                                }}
                            >
                                Keep
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={() => setConfirmCancel(true)}
                            style={{
                                width: '100%',
                                background: 'transparent',
                                color: 'var(--danger)',
                                border: '0.5px solid var(--danger)',
                                borderRadius: '8px',
                                padding: '10px',
                                fontSize: '14px',
                                fontWeight: '500',
                                cursor: 'pointer',
                            }}
                        >
                            Cancel Booking
                        </button>
                    )
                )}
            </div>
        </div>
    );
};

const StatBox = ({ label, value, valueColor }) => (
    <div style={{
        background: 'var(--bg)',
        borderRadius: '10px',
        padding: '1rem',
        textAlign: 'center',
    }}>
        <p style={{
            color: valueColor || 'var(--text-primary)',
            fontSize: '20px',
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

export default QueueTrackerPage;