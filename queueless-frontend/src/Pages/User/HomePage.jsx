import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getActiveCounters } from '../../api/counterApi.js';
import { useAuth } from '../../context/AuthContext.jsx';

const HomePage = () => {
    const [counters, setCounters] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const { user } = useAuth();
    const navigate = useNavigate();

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 17) return 'Good afternoon';
        return 'Good evening';
    };

    useEffect(() => {
        fetchCounters();
    }, []);

    useEffect(() => {
        if (search.trim() === '') {
            setFiltered(counters);
        } else {
            setFiltered(counters.filter(c =>
                c.name.toLowerCase().includes(search.toLowerCase()) ||
                c.location.toLowerCase().includes(search.toLowerCase())
            ));
        }
    }, [search, counters]);

    const fetchCounters = async () => {
        try {
            const data = await getActiveCounters();
            if (Array.isArray(data)) {
                setCounters(data);
                setFiltered(data);
            } else {
                setError('Failed to load counters');
            }
        } catch (err) {
            setError('Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'var(--bg)',
            padding: '2.5rem',
            backgroundImage: 'radial-gradient(ellipse at 20% 50%, rgba(216, 90, 48, 0.03) 0%, transparent 60%)',
        }}>
            <div style={{ maxWidth: '1100px', margin: '0 auto' }}>

                {/* Welcome section */}
                <div style={{ marginBottom: '2rem' }}>
                    <h1 style={{
                        fontSize: '26px',
                        fontWeight: '700',
                        color: 'var(--text-primary)',
                        marginBottom: '6px',
                    }}>
                        {getGreeting()},{' '}
                        <span style={{ color: 'var(--accent)' }}>
                            {user?.name || 'there'} 👋
                        </span>
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                        Book a slot at any active counter below
                    </p>
                </div>

                {/* Search bar */}
                <div style={{ marginBottom: '2rem' }}>
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search by counter name or location..."
                        style={{
                            width: '100%',
                            maxWidth: '420px',
                            background: 'var(--surface)',
                            border: '0.5px solid var(--border)',
                            borderRadius: '8px',
                            padding: '10px 16px',
                            color: 'var(--text-primary)',
                            fontSize: '14px',
                            outline: 'none',
                        }}
                        onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                        onBlur={e => e.target.style.borderColor = 'var(--border)'}
                    />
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

                {/* Loading skeletons */}
                {loading && (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                        gap: '1rem',
                    }}>
                        {[1, 2, 3].map(i => (
                            <div key={i} style={{
                                background: 'var(--surface)',
                                border: '0.5px solid var(--border)',
                                borderRadius: '12px',
                                padding: '1.5rem',
                                height: '200px',
                            }} />
                        ))}
                    </div>
                )}

                {/* Empty state */}
                {!loading && filtered.length === 0 && (
                    <div style={{
                        textAlign: 'center',
                        padding: '4rem 2rem',
                        color: 'var(--text-secondary)',
                    }}>
                        <p style={{ fontSize: '48px', marginBottom: '1rem' }}>🪑</p>
                        <p style={{
                            fontSize: '16px',
                            marginBottom: '8px',
                            color: 'var(--text-primary)',
                        }}>
                            {search ? 'No counters match your search' : 'No active counters right now'}
                        </p>
                        <p style={{ fontSize: '13px' }}>
                            {search ? 'Try a different search term' : 'Check back later'}
                        </p>
                    </div>
                )}

                {/* Counter cards grid */}
                {!loading && filtered.length > 0 && (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                        gap: '1rem',
                    }}>
                        {filtered.map(counter => (
                            <CounterCard
                                key={counter.id}
                                counter={counter}
                                onBook={() => navigate(`/book?counterId=${counter.id}`)}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const CounterCard = ({ counter, onBook }) => (
    <div
        style={{
            background: 'var(--surface)',
            border: '0.5px solid var(--border)',
            borderRadius: '12px',
            padding: '1.5rem',
            transition: 'border-color 0.2s',
        }}
        onMouseOver={e => e.currentTarget.style.borderColor = 'var(--accent)'}
        onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}
    >
        {/* Top row */}
        <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: '0.75rem',
        }}>
            <h3 style={{
                color: 'var(--text-primary)',
                fontSize: '16px',
                fontWeight: '600',
            }}>
                {counter.name}
            </h3>
            <span style={{
                background: 'var(--accent-dark)',
                color: 'var(--accent-light)',
                fontSize: '11px',
                fontWeight: '500',
                padding: '3px 10px',
                borderRadius: '20px',
            }}>
                Active
            </span>
        </div>

        {/* Location */}
        <p style={{
            color: 'var(--text-secondary)',
            fontSize: '13px',
            marginBottom: '1.25rem',
        }}>
            📍 {counter.location}
        </p>

        {/* Stats row */}
        <div style={{
            display: 'flex',
            gap: '0.75rem',
            marginBottom: '1.25rem',
        }}>
            <div style={{
                background: 'var(--bg)',
                borderRadius: '8px',
                padding: '10px 12px',
                flex: 1,
                textAlign: 'center',
            }}>
                <p style={{
                    color: 'var(--accent)',
                    fontSize: '18px',
                    fontWeight: '700',
                }}>
                    ~{counter.avgServiceDuration}m
                </p>
                <p style={{
                    color: 'var(--text-secondary)',
                    fontSize: '11px',
                    marginTop: '2px',
                }}>
                    avg per person
                </p>
            </div>
            <div style={{
                background: 'var(--bg)',
                borderRadius: '8px',
                padding: '10px 12px',
                flex: 1,
                textAlign: 'center',
            }}>
                <p style={{
                    color: 'var(--success)',
                    fontSize: '18px',
                    fontWeight: '700',
                }}>
                    Open
                </p>
                <p style={{
                    color: 'var(--text-secondary)',
                    fontSize: '11px',
                    marginTop: '2px',
                }}>
                    status
                </p>
            </div>
        </div>

        {/* Join button */}
        <button
            onClick={onBook}
            style={{
                width: '100%',
                background: 'var(--accent)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '10px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'opacity 0.2s',
            }}
            onMouseOver={e => e.target.style.opacity = '0.85'}
            onMouseOut={e => e.target.style.opacity = '1'}
        >
            Join Queue →
        </button>
    </div>
);

export default HomePage;