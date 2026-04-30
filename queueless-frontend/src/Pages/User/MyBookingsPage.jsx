import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyBookings, cancelBooking } from '../../api/bookingApi.js';

const STATUS_COLORS = {
    WAITING: 'var(--accent)',
    CALLED: 'var(--warning)',
    SERVED: 'var(--success)',
    NO_SHOW: 'var(--text-secondary)',
    CANCELLED: 'var(--danger)',
};

const STATUS_BG = {
    WAITING: 'var(--accent-dark)',
    CALLED: '#2a1f00',
    SERVED: '#0a2a1a',
    NO_SHOW: '#1a1a1a',
    CANCELLED: '#2a0a0a',
};

const MyBookingsPage = () => {
    const [bookings, setBookings] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [activeTab, setActiveTab] = useState('ALL');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [cancellingId, setCancellingId] = useState(null);
    const [confirmCancelId, setConfirmCancelId] = useState(null);

    const navigate = useNavigate();

    useEffect(() => {
        fetchBookings();
        const interval = setInterval(fetchBookings, 30000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        filterBookings(activeTab);
    }, [bookings, activeTab]);

    const fetchBookings = async () => {
        try {
            const data = await getMyBookings();
            if (Array.isArray(data)) {
                setBookings(data);
            } else {
                setError('Failed to load bookings');
            }
        } catch (err) {
            setError('Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    const filterBookings = (tab) => {
        if (tab === 'ALL') {
            setFiltered(bookings);
        } else if (tab === 'ACTIVE') {
            setFiltered(bookings.filter(b =>
                b.status === 'WAITING' || b.status === 'CALLED'
            ));
        } else if (tab === 'PAST') {
            setFiltered(bookings.filter(b =>
                b.status === 'SERVED' ||
                b.status === 'NO_SHOW' ||
                b.status === 'CANCELLED'
            ));
        }
    };

    const handleCancel = async (bookingId) => {
        setCancellingId(bookingId);
        try {
            const data = await cancelBooking(bookingId);
            if (data.status === 'CANCELLED') {
                setBookings(prev => prev.map(b =>
                    b.id === bookingId ? { ...b, status: 'CANCELLED' } : b
                ));
            } else {
                setError(data.message || 'Failed to cancel booking');
            }
        } catch (err) {
            setError('Something went wrong');
        } finally {
            setCancellingId(null);
        }
    };

    const tabs = ['ALL', 'ACTIVE', 'PAST'];

    return (
        <div style={{
            minHeight: '100vh',
            background: 'var(--bg)',
            padding: '2rem',
        }}>
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>

                {/* Header */}
                <div style={{ marginBottom: '2rem' }}>
                    <h1 style={{
                        fontSize: '26px',
                        fontWeight: '700',
                        color: 'var(--text-primary)',
                        marginBottom: '6px',
                    }}>
                        My Bookings
                    </h1>
                    <p style={{
                        color: 'var(--text-secondary)',
                        fontSize: '14px',
                    }}>
                        Track and manage your queue bookings
                    </p>
                </div>

                {/* Tabs */}
                <div style={{
                    display: 'flex',
                    gap: '4px',
                    marginBottom: '1.5rem',
                    background: 'var(--surface)',
                    padding: '4px',
                    borderRadius: '10px',
                    width: 'fit-content',
                }}>
                    {tabs.map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            style={{
                                padding: '7px 18px',
                                borderRadius: '7px',
                                border: 'none',
                                background: activeTab === tab
                                    ? 'var(--accent)' : 'transparent',
                                color: activeTab === tab
                                    ? 'white' : 'var(--text-secondary)',
                                fontSize: '13px',
                                fontWeight: activeTab === tab ? '600' : '400',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                            }}
                        >
                            {tab}
                        </button>
                    ))}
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

                {/* Loading */}
                {loading && (
                    <div style={{
                        textAlign: 'center',
                        padding: '3rem',
                        color: 'var(--text-secondary)',
                    }}>
                        Loading bookings...
                    </div>
                )}

                {/* Empty state */}
                {!loading && filtered.length === 0 && (
                    <div style={{
                        textAlign: 'center',
                        padding: '4rem 2rem',
                        color: 'var(--text-secondary)',
                    }}>
                        <p style={{ fontSize: '48px', marginBottom: '1rem' }}>📋</p>
                        <p style={{
                            fontSize: '16px',
                            marginBottom: '8px',
                            color: 'var(--text-primary)',
                        }}>
                            No bookings found
                        </p>
                        <p style={{ fontSize: '13px', marginBottom: '1.5rem' }}>
                            {activeTab === 'ACTIVE'
                                ? 'You have no active bookings'
                                : activeTab === 'PAST'
                                    ? 'No past bookings yet'
                                    : "You haven't made any bookings yet"}
                        </p>
                        <button
                            onClick={() => navigate('/book')}
                            style={{
                                background: 'var(--accent)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                padding: '10px 20px',
                                fontSize: '14px',
                                fontWeight: '600',
                                cursor: 'pointer',
                            }}
                        >
                            Book Now
                        </button>
                    </div>
                )}

                {/* Booking cards */}
                {!loading && filtered.length > 0 && (
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1rem',
                    }}>
                        {filtered.map(booking => (
                            <div
                                key={booking.id}
                                style={{
                                    background: 'var(--surface)',
                                    border: `0.5px solid ${booking.status === 'CALLED'
                                        ? 'var(--warning)' : 'var(--border)'}`,
                                    borderRadius: '12px',
                                    padding: '1.25rem 1.5rem',
                                    transition: 'border-color 0.2s',
                                }}
                            >
                                {/* Called alert */}
                                {booking.status === 'CALLED' && (
                                    <div style={{
                                        background: '#2a1f00',
                                        border: '0.5px solid var(--warning)',
                                        borderRadius: '8px',
                                        padding: '8px 12px',
                                        marginBottom: '1rem',
                                        color: 'var(--warning)',
                                        fontSize: '13px',
                                        fontWeight: '500',
                                    }}>
                                        🔔 Your turn is being called! Please proceed to the counter.
                                    </div>
                                )}

                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'flex-start',
                                    marginBottom: '0.75rem',
                                }}>
                                    {/* Left — token + counter */}
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '1rem',
                                    }}>
                                        <div style={{
                                            background: 'var(--bg)',
                                            borderRadius: '10px',
                                            padding: '8px 14px',
                                            textAlign: 'center',
                                            minWidth: '60px',
                                        }}>
                                            <p style={{
                                                color: 'var(--accent)',
                                                fontSize: '22px',
                                                fontWeight: '700',
                                                lineHeight: 1,
                                            }}>
                                                #{booking.tokenNumber}
                                            </p>
                                            <p style={{
                                                color: 'var(--text-secondary)',
                                                fontSize: '10px',
                                                marginTop: '2px',
                                            }}>
                                                token
                                            </p>
                                        </div>
                                        <div>
                                            <p style={{
                                                color: 'var(--text-primary)',
                                                fontSize: '15px',
                                                fontWeight: '600',
                                                marginBottom: '3px',
                                            }}>
                                                {booking.counterName}
                                            </p>
                                            <p style={{
                                                color: 'var(--text-secondary)',
                                                fontSize: '13px',
                                            }}>
                                                📍 {booking.counterLocation}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Right — status badge */}
                                    <span style={{
                                        background: STATUS_BG[booking.status],
                                        color: STATUS_COLORS[booking.status],
                                        fontSize: '11px',
                                        fontWeight: '600',
                                        padding: '4px 10px',
                                        borderRadius: '20px',
                                    }}>
                                        {booking.status}
                                    </span>
                                </div>

                                {/* Booked at */}
                                <p style={{
                                    color: 'var(--text-secondary)',
                                    fontSize: '12px',
                                    marginBottom: '1rem',
                                }}>
                                    Booked at {new Date(booking.bookedAt).toLocaleString()}
                                </p>

                                {/* Action buttons */}
                                {(booking.status === 'WAITING' ||
                                    booking.status === 'CALLED') && (
                                    <div style={{
                                        display: 'flex',
                                        gap: '0.75rem',
                                    }}>
                                        <button
                                            onClick={() => navigate(`/track/${booking.id}`)}
                                            style={{
                                                flex: 1,
                                                background: 'var(--accent)',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '8px',
                                                padding: '8px',
                                                fontSize: '13px',
                                                fontWeight: '600',
                                                cursor: 'pointer',
                                            }}
                                        >
                                            Track Position
                                        </button>
                                        {booking.status === 'WAITING' && (
                                            confirmCancelId === booking.id ? (
                                                <div style={{
                                                    flex: 1,
                                                    display: 'flex',
                                                    gap: '0.5rem',
                                                }}>
                                                    <button
                                                        onClick={() => {
                                                            setConfirmCancelId(null);
                                                            handleCancel(booking.id);
                                                        }}
                                                        disabled={cancellingId === booking.id}
                                                        style={{
                                                            flex: 1,
                                                            background: 'var(--danger)',
                                                            color: 'white',
                                                            border: 'none',
                                                            borderRadius: '8px',
                                                            padding: '8px',
                                                            fontSize: '13px',
                                                            fontWeight: '600',
                                                            cursor: 'pointer',
                                                        }}
                                                    >
                                                        {cancellingId === booking.id ? 'Cancelling...' : 'Yes, Cancel'}
                                                    </button>
                                                    <button
                                                        onClick={() => setConfirmCancelId(null)}
                                                        style={{
                                                            flex: 1,
                                                            background: 'transparent',
                                                            color: 'var(--text-secondary)',
                                                            border: '0.5px solid var(--border)',
                                                            borderRadius: '8px',
                                                            padding: '8px',
                                                            fontSize: '13px',
                                                            cursor: 'pointer',
                                                        }}
                                                    >
                                                        Keep
                                                    </button>
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => setConfirmCancelId(booking.id)}
                                                    style={{
                                                        flex: 1,
                                                        background: 'transparent',
                                                        color: 'var(--danger)',
                                                        border: '0.5px solid var(--danger)',
                                                        borderRadius: '8px',
                                                        padding: '8px',
                                                        fontSize: '13px',
                                                        fontWeight: '500',
                                                        cursor: 'pointer',
                                                    }}
                                                >
                                                    Cancel
                                                </button>
                                            )
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyBookingsPage;