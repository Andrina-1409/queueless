import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllCounters, createCounter, deactivateCounter } from '../../api/counterApi.js';

const AdminDashboard = () => {
    const [counters, setCounters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        location: '',
        avgServiceDuration: '',
    });
    const [formError, setFormError] = useState('');
    const [creating, setCreating] = useState(false);
    const [deactivatingId, setDeactivatingId] = useState(null);

    const navigate = useNavigate();

    useEffect(() => {
        fetchCounters();
    }, []);

    const fetchCounters = async () => {
        try {
            const data = await getAllCounters();
            if (Array.isArray(data)) setCounters(data);
            else setError('Failed to load counters');
        } catch (err) {
            setError('Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setFormError('');

        if (!formData.name || !formData.location || !formData.avgServiceDuration) {
            setFormError('All fields are required');
            return;
        }

        if (formData.avgServiceDuration < 1 || formData.avgServiceDuration > 120) {
            setFormError('Duration must be between 1 and 120 minutes');
            return;
        }

        setCreating(true);
        try {
            const data = await createCounter({
                name: formData.name,
                location: formData.location,
                avgServiceDuration: parseInt(formData.avgServiceDuration),
            });
            if (data.id) {
                setCounters(prev => [...prev, data]);
                setShowForm(false);
                setFormData({ name: '', location: '', avgServiceDuration: '' });
            } else {
                setFormError(data.message || 'Failed to create counter');
            }
        } catch (err) {
            setFormError('Something went wrong');
        } finally {
            setCreating(false);
        }
    };

    const handleDeactivate = async (counterId) => {
        setDeactivatingId(counterId);
        try {
            await deactivateCounter(counterId);
            setCounters(prev => prev.map(c =>
                c.id === counterId ? { ...c, isActive: false } : c
            ));
        } catch (err) {
            setError('Failed to deactivate counter');
        } finally {
            setDeactivatingId(null);
        }
    };

    const activeCount = counters.filter(c => c.isActive).length;
    const inactiveCount = counters.filter(c => !c.isActive).length;

    return (
        <div style={{
            minHeight: '100vh',
            background: 'var(--bg)',
            padding: '2.5rem',
            backgroundImage: 'radial-gradient(ellipse at 80% 20%, rgba(216, 90, 48, 0.03) 0%, transparent 60%)',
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
                            Admin Dashboard
                        </h1>
                        <p style={{
                            color: 'var(--text-secondary)',
                            fontSize: '14px',
                        }}>
                            Manage counters and monitor queues
                        </p>
                    </div>
                    <button
                        onClick={() => setShowForm(!showForm)}
                        style={{
                            background: showForm ? 'transparent' : 'var(--accent)',
                            color: showForm ? 'var(--text-secondary)' : 'white',
                            border: showForm ? '0.5px solid var(--border)' : 'none',
                            borderRadius: '8px',
                            padding: '10px 18px',
                            fontSize: '14px',
                            fontWeight: '600',
                            cursor: 'pointer',
                        }}
                    >
                        {showForm ? 'Cancel' : '+ New Counter'}
                    </button>
                </div>

                {/* Stats row */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '1rem',
                    marginBottom: '2rem',
                }}>
                    <StatCard label="Total Counters" value={counters.length} color="var(--accent)" />
                    <StatCard label="Active" value={activeCount} color="var(--success)" />
                    <StatCard label="Inactive" value={inactiveCount} color="var(--text-secondary)" />
                </div>

                {/* Create counter form */}
                {showForm && (
                    <div style={{
                        background: 'var(--surface)',
                        border: '0.5px solid var(--accent)',
                        borderRadius: '12px',
                        padding: '1.5rem',
                        marginBottom: '2rem',
                    }}>
                        <h3 style={{
                            color: 'var(--text-primary)',
                            fontSize: '16px',
                            fontWeight: '600',
                            marginBottom: '1.25rem',
                        }}>
                            Create New Counter
                        </h3>

                        {formError && (
                            <div style={{
                                background: '#2a0a0a',
                                border: '0.5px solid var(--danger)',
                                borderRadius: '8px',
                                padding: '10px 14px',
                                color: 'var(--danger)',
                                fontSize: '13px',
                                marginBottom: '1rem',
                            }}>
                                {formError}
                            </div>
                        )}

                        <form onSubmit={handleCreate}>
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                gap: '1rem',
                                marginBottom: '1rem',
                            }}>
                                <FormField
                                    label="Counter Name"
                                    value={formData.name}
                                    onChange={v => setFormData(p => ({ ...p, name: v }))}
                                    placeholder="e.g. OPD Counter 1"
                                />
                                <FormField
                                    label="Location"
                                    value={formData.location}
                                    onChange={v => setFormData(p => ({ ...p, location: v }))}
                                    placeholder="e.g. Ground Floor"
                                />
                                <FormField
                                    label="Avg Duration (minutes)"
                                    value={formData.avgServiceDuration}
                                    onChange={v => setFormData(p => ({
                                        ...p, avgServiceDuration: v
                                    }))}
                                    placeholder="e.g. 5"
                                    type="number"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={creating}
                                style={{
                                    background: creating ? 'var(--border)' : 'var(--accent)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    padding: '10px 20px',
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    cursor: creating ? 'not-allowed' : 'pointer',
                                }}
                            >
                                {creating ? 'Creating...' : 'Create Counter'}
                            </button>
                        </form>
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

                {/* Loading */}
                {loading && (
                    <div style={{
                        textAlign: 'center',
                        padding: '3rem',
                        color: 'var(--text-secondary)',
                    }}>
                        Loading counters...
                    </div>
                )}

                {/* Empty state */}
                {!loading && counters.length === 0 && (
                    <div style={{
                        textAlign: 'center',
                        padding: '4rem',
                        color: 'var(--text-secondary)',
                        background: 'var(--surface)',
                        borderRadius: '12px',
                        border: '0.5px solid var(--border)',
                    }}>
                        <p style={{ fontSize: '48px', marginBottom: '1rem' }}>🏢</p>
                        <p style={{
                            fontSize: '16px',
                            color: 'var(--text-primary)',
                            marginBottom: '8px',
                        }}>
                            No counters yet
                        </p>
                        <p style={{ fontSize: '13px' }}>
                            Create your first counter to get started
                        </p>
                    </div>
                )}

                {/* Counters list */}
                {!loading && counters.length > 0 && (
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1rem',
                    }}>
                        {counters.map(counter => (
                            <div
                                key={counter.id}
                                style={{
                                    background: 'var(--surface)',
                                    border: `0.5px solid ${counter.isActive
                                        ? 'var(--border)' : '#1a1a1a'}`,
                                    borderRadius: '12px',
                                    padding: '1.25rem 1.5rem',
                                    opacity: counter.isActive ? 1 : 0.5,
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: '1rem',
                                    transition: 'border-color 0.2s',
                                }}
                                onMouseOver={e => {
                                    if (counter.isActive)
                                        e.currentTarget.style.borderColor = 'var(--border)';
                                }}
                            >
                                {/* Left */}
                                <div style={{ flex: 1 }}>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.75rem',
                                        marginBottom: '4px',
                                    }}>
                                        <h3 style={{
                                            color: 'var(--text-primary)',
                                            fontSize: '15px',
                                            fontWeight: '600',
                                        }}>
                                            {counter.name}
                                        </h3>
                                        <span style={{
                                            background: counter.isActive
                                                ? 'var(--accent-dark)' : '#1a1a1a',
                                            color: counter.isActive
                                                ? 'var(--accent-light)' : 'var(--text-secondary)',
                                            fontSize: '10px',
                                            fontWeight: '600',
                                            padding: '2px 8px',
                                            borderRadius: '20px',
                                        }}>
                                            {counter.isActive ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>
                                    <p style={{
                                        color: 'var(--text-secondary)',
                                        fontSize: '13px',
                                    }}>
                                        📍 {counter.location} · ~{counter.avgServiceDuration} min avg
                                    </p>
                                </div>

                                {/* Right */}
                                {counter.isActive && (
                                    <div style={{
                                        display: 'flex',
                                        gap: '0.75rem',
                                        flexShrink: 0,
                                    }}>
                                        <button
                                            onClick={() => navigate(`/admin/queue/${counter.id}`)}
                                            style={{
                                                background: 'var(--accent)',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '8px',
                                                padding: '8px 14px',
                                                fontSize: '13px',
                                                fontWeight: '600',
                                                cursor: 'pointer',
                                            }}
                                        >
                                            Manage Queue
                                        </button>
                                        <button
                                            onClick={() => navigate('/admin/analytics')}
                                            style={{
                                                background: 'transparent',
                                                color: 'var(--text-secondary)',
                                                border: '0.5px solid var(--border)',
                                                borderRadius: '8px',
                                                padding: '8px 14px',
                                                fontSize: '13px',
                                                cursor: 'pointer',
                                            }}
                                        >
                                            Analytics
                                        </button>
                                        <button
                                            onClick={() => handleDeactivate(counter.id)}
                                            disabled={deactivatingId === counter.id}
                                            style={{
                                                background: 'transparent',
                                                color: 'var(--danger)',
                                                border: '0.5px solid var(--danger)',
                                                borderRadius: '8px',
                                                padding: '8px 14px',
                                                fontSize: '13px',
                                                cursor: 'pointer',
                                            }}
                                        >
                                            {deactivatingId === counter.id
                                                ? 'Deactivating...' : 'Deactivate'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {/* Tip card */}
                <div style={{
                    marginTop: '2rem',
                    background: 'var(--surface)',
                    border: '0.5px solid var(--border)',
                    borderRadius: '12px',
                    padding: '1.25rem 1.5rem',
                    display: 'flex',
                    gap: '1rem',
                    alignItems: 'flex-start',
                }}>
                    <span style={{ fontSize: '20px' }}>💡</span>
                    <div>
                        <p style={{
                            color: 'var(--text-primary)',
                            fontSize: '14px',
                            fontWeight: '500',
                            marginBottom: '4px',
                        }}>
                            Getting started
                        </p>
                        <p style={{
                            color: 'var(--text-secondary)',
                            fontSize: '13px',
                            lineHeight: 1.6,
                        }}>
                            Create a counter, share the app with your users, and start
                            managing your queue in real time. Users can join from any device.
                        </p>
                    </div>
                </div>

            </div>
        </div>
    );
};

const StatCard = ({ label, value, color }) => (
    <div style={{
        background: 'var(--surface)',
        border: '0.5px solid var(--border)',
        borderRadius: '12px',
        padding: '1.25rem',
        textAlign: 'center',
    }}>
        <p style={{
            color: color || 'var(--accent)',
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

const FormField = ({ label, value, onChange, placeholder, type = 'text' }) => (
    <div>
        <label style={{
            display: 'block',
            color: 'var(--text-secondary)',
            fontSize: '13px',
            marginBottom: '6px',
        }}>
            {label}
        </label>
        <input
            type={type}
            value={value}
            onChange={e => onChange(e.target.value)}
            placeholder={placeholder}
            style={{
                width: '100%',
                background: 'var(--bg)',
                border: '0.5px solid var(--border)',
                borderRadius: '8px',
                padding: '10px 14px',
                color: 'var(--text-primary)',
                fontSize: '14px',
                outline: 'none',
            }}
            onFocus={e => e.target.style.borderColor = 'var(--accent)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'}
        />
    </div>
);

export default AdminDashboard;