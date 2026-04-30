import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getActiveCounters } from '../../api/counterApi.js';
import { createBooking } from '../../api/bookingApi.js';

const BookingPage = () => {
    const [counters, setCounters] = useState([]);
    const [selectedCounter, setSelectedCounter] = useState('');
    const [loading, setLoading] = useState(false);
    const [fetchingCounters, setFetchingCounters] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(null);

    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    useEffect(() => {
        fetchCounters();
    }, []);

    useEffect(() => {
        const counterId = searchParams.get('counterId');
        if (counterId) setSelectedCounter(counterId);
    }, [searchParams, counters]);

    const fetchCounters = async () => {
        try {
            const data = await getActiveCounters();
            if (Array.isArray(data)) setCounters(data);
        } catch (err) {
            setError('Failed to load counters');
        } finally {
            setFetchingCounters(false);
        }
    };

    const selectedCounterData = counters.find(
        c => c.id === parseInt(selectedCounter)
    );

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!selectedCounter) {
            setError('Please select a counter');
            return;
        }

        setLoading(true);
        try {
            const data = await createBooking(parseInt(selectedCounter));
            if (data.id) {
                setSuccess(data);
            } else {
                setError(data.message || 'Booking failed. Please try again.');
            }
        } catch (err) {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Success state
    if (success) {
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
                    border: '0.5px solid var(--success)',
                    borderRadius: '16px',
                    padding: '2.5rem',
                    width: '100%',
                    maxWidth: '420px',
                    textAlign: 'center',
                }}>
                    <div style={{
                        width: '56px',
                        height: '56px',
                        background: '#0a2a1a',
                        border: '1px solid var(--success)',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 1rem',
                        fontSize: '24px',
                    }}>
                        ✓
                    </div>

                    <h2 style={{
                        color: 'var(--success)',
                        fontSize: '20px',
                        fontWeight: '700',
                        marginBottom: '8px',
                    }}>
                        You're in the queue!
                    </h2>

                    <p style={{
                        color: 'var(--text-secondary)',
                        fontSize: '14px',
                        marginBottom: '2rem',
                    }}>
                        A confirmation email has been sent to you
                    </p>

                    {/* Token number */}
                    <div style={{
                        background: 'var(--bg)',
                        borderRadius: '12px',
                        padding: '1.5rem',
                        marginBottom: '2rem',
                    }}>
                        <p style={{
                            color: 'var(--text-secondary)',
                            fontSize: '12px',
                            marginBottom: '4px',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                        }}>
                            Your Token
                        </p>
                        <p style={{
                            color: 'var(--accent)',
                            fontSize: '52px',
                            fontWeight: '700',
                            lineHeight: 1,
                            marginBottom: '8px',
                        }}>
                            #{success.tokenNumber}
                        </p>
                        <p style={{
                            color: 'var(--text-primary)',
                            fontSize: '14px',
                            fontWeight: '500',
                        }}>
                            {success.counterName}
                        </p>
                        <p style={{
                            color: 'var(--text-secondary)',
                            fontSize: '13px',
                        }}>
                            {success.counterLocation}
                        </p>
                    </div>

                    {/* Action buttons */}
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <button
                            onClick={() => navigate(`/track/${success.id}`)}
                            style={{
                                flex: 1,
                                background: 'var(--accent)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                padding: '12px',
                                fontSize: '14px',
                                fontWeight: '600',
                                cursor: 'pointer',
                            }}
                        >
                            Track Position
                        </button>
                        <button
                            onClick={() => navigate('/bookings')}
                            style={{
                                flex: 1,
                                background: 'transparent',
                                color: 'var(--text-secondary)',
                                border: '0.5px solid var(--border)',
                                borderRadius: '8px',
                                padding: '12px',
                                fontSize: '14px',
                                fontWeight: '500',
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
            <div style={{
                background: 'var(--surface)',
                border: '0.5px solid var(--border)',
                borderRadius: '16px',
                padding: '2.5rem',
                width: '100%',
                maxWidth: '480px',
            }}>
                {/* Header */}
                <div style={{ marginBottom: '2rem' }}>
                    <button
                        onClick={() => navigate('/home')}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--text-secondary)',
                            fontSize: '13px',
                            cursor: 'pointer',
                            padding: '0',
                            marginBottom: '1rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                        }}
                    >
                        ← Back to Home
                    </button>
                    <h2 style={{
                        color: 'var(--text-primary)',
                        fontSize: '22px',
                        fontWeight: '700',
                        marginBottom: '6px',
                    }}>
                        Join a Queue
                    </h2>
                    <p style={{
                        color: 'var(--text-secondary)',
                        fontSize: '14px',
                    }}>
                        Select a counter and get your token instantly
                    </p>
                </div>

                {/* Error */}
                {error && (
                    <div style={{
                        background: '#2a0a0a',
                        border: '0.5px solid var(--danger)',
                        borderRadius: '8px',
                        padding: '10px 14px',
                        marginBottom: '1.5rem',
                        color: 'var(--danger)',
                        fontSize: '13px',
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {/* Counter selector */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{
                            display: 'block',
                            color: 'var(--text-secondary)',
                            fontSize: '13px',
                            marginBottom: '6px',
                        }}>
                            Select Counter
                        </label>
                        <select
                            value={selectedCounter}
                            onChange={e => setSelectedCounter(e.target.value)}
                            disabled={fetchingCounters}
                            style={{
                                width: '100%',
                                background: 'var(--bg)',
                                border: '0.5px solid var(--border)',
                                borderRadius: '8px',
                                padding: '10px 14px',
                                color: selectedCounter ? 'var(--text-primary)' : 'var(--text-secondary)',
                                fontSize: '14px',
                                outline: 'none',
                                cursor: 'pointer',
                            }}
                        >
                            <option value="">
                                {fetchingCounters ? 'Loading counters...' : 'Choose a counter'}
                            </option>
                            {counters.map(counter => (
                                <option key={counter.id} value={counter.id}>
                                    {counter.name} — {counter.location}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Live info panel */}
                    {selectedCounterData && (
                        <div style={{
                            background: 'var(--bg)',
                            border: '0.5px solid var(--border)',
                            borderRadius: '12px',
                            padding: '1.25rem',
                            marginBottom: '1.5rem',
                        }}>
                            <p style={{
                                color: 'var(--text-secondary)',
                                fontSize: '11px',
                                textTransform: 'uppercase',
                                letterSpacing: '0.05em',
                                marginBottom: '1rem',
                            }}>
                                Counter Info
                            </p>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                gap: '1rem',
                            }}>
                                <InfoStat
                                    label="Avg per person"
                                    value={`~${selectedCounterData.avgServiceDuration}m`}
                                />
                                <InfoStat
                                    label="Location"
                                    value={selectedCounterData.location}
                                />
                                <InfoStat
                                    label="Status"
                                    value="Active"
                                    valueColor="var(--success)"
                                />
                            </div>
                            <p style={{
                                color: 'var(--text-secondary)',
                                fontSize: '12px',
                                marginTop: '1rem',
                                paddingTop: '1rem',
                                borderTop: '0.5px solid var(--border)',
                            }}>
                                📧 You'll receive a confirmation email after joining
                            </p>
                        </div>
                    )}

                    {/* Submit button */}
                    <button
                        type="submit"
                        disabled={loading || !selectedCounter}
                        style={{
                            width: '100%',
                            background: loading || !selectedCounter
                                ? 'var(--border)' : 'var(--accent)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '12px',
                            fontSize: '15px',
                            fontWeight: '600',
                            cursor: loading || !selectedCounter
                                ? 'not-allowed' : 'pointer',
                            transition: 'background 0.2s',
                        }}
                    >
                        {loading ? 'Joining...' : 'Join Queue →'}
                    </button>
                </form>
            </div>
        </div>
    );
};

const InfoStat = ({ label, value, valueColor }) => (
    <div style={{ textAlign: 'center', flex: 1 }}>
        <p style={{
            color: valueColor || 'var(--text-primary)',
            fontSize: '15px',
            fontWeight: '600',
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

export default BookingPage;