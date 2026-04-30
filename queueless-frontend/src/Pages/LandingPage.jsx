import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useEffect } from 'react';

const LandingPage = () => {
    const navigate = useNavigate();
    const { isLoggedIn, isAdmin } = useAuth();

    useEffect(() => {
        if (isLoggedIn()) {
            navigate(isAdmin() ? '/admin' : '/home');
        }
    }, []);

    return (
        <div style={{
            minHeight: '100vh',
            background: 'var(--bg)',
            fontFamily: "'Space Grotesk', sans-serif",
        }}>
            {/* Navbar */}
            <nav style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1.25rem 2.5rem',
                borderBottom: '0.5px solid var(--border)',
                position: 'sticky',
                top: 0,
                background: 'var(--bg)',
                zIndex: 100,
            }}>
                <h1 style={{
                    color: 'var(--accent)',
                    fontSize: '20px',
                    fontWeight: '700',
                    letterSpacing: '-0.5px',
                }}>
                    QueueLess
                </h1>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button
                        onClick={() => navigate('/login')}
                        style={{
                            background: 'transparent',
                            border: '0.5px solid var(--border)',
                            color: 'var(--text-secondary)',
                            borderRadius: '8px',
                            padding: '8px 18px',
                            fontSize: '14px',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                        }}
                        onMouseOver={e => {
                            e.target.style.borderColor = 'var(--accent)';
                            e.target.style.color = 'var(--accent)';
                        }}
                        onMouseOut={e => {
                            e.target.style.borderColor = 'var(--border)';
                            e.target.style.color = 'var(--text-secondary)';
                        }}
                    >
                        Login
                    </button>
                    <button
                        onClick={() => navigate('/register')}
                        style={{
                            background: 'var(--accent)',
                            border: 'none',
                            color: 'white',
                            borderRadius: '8px',
                            padding: '8px 18px',
                            fontSize: '14px',
                            fontWeight: '600',
                            cursor: 'pointer',
                        }}
                    >
                        Get Started
                    </button>
                </div>
            </nav>

            {/* Hero section */}
            <section style={{
                maxWidth: '900px',
                margin: '0 auto',
                padding:  '5rem 2rem 3rem',
                textAlign: 'center',
            }}>
                <div style={{
                    display: 'inline-block',
                    background: 'var(--accent-dark)',
                    color: 'var(--accent-light)',
                    fontSize: '12px',
                    fontWeight: '500',
                    padding: '4px 14px',
                    borderRadius: '20px',
                    marginBottom: '1.5rem',
                    letterSpacing: '0.05em',
                }}>
                    Smart Queue Management
                </div>

                <h1 style={{
                    fontSize: 'clamp(36px, 6vw, 64px)',
                    fontWeight: '700',
                    color: 'var(--text-primary)',
                    lineHeight: 1.1,
                    letterSpacing: '-1px',
                    marginBottom: '1.5rem',
                }}>
                    Skip the queue,{' '}
                    <span style={{ color: 'var(--accent)' }}>
                        not the appointment
                    </span>
                </h1>

                <p style={{
                    fontSize: '18px',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.7,
                    maxWidth: '560px',
                    margin: '0 auto 2.5rem',
                }}>
                    Book your slot remotely, track your position in real time,
                    and get notified when your turn approaches.
                </p>

                <div style={{
                    display: 'flex',
                    gap: '1rem',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                }}>
                    <button
                        onClick={() => navigate('/register')}
                        style={{
                            background: 'var(--accent)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '10px',
                            padding: '14px 32px',
                            fontSize: '16px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            letterSpacing: '-0.3px',
                        }}
                    >
                        Get Started — It's Free
                    </button>
                    <button
                        onClick={() => navigate('/login')}
                        style={{
                            background: 'transparent',
                            color: 'var(--text-secondary)',
                            border: '0.5px solid var(--border)',
                            borderRadius: '10px',
                            padding: '14px 32px',
                            fontSize: '16px',
                            cursor: 'pointer',
                        }}
                    >
                        Login →
                    </button>
                </div>
            </section>

            {/* Features section */}
            <section style={{
                maxWidth: '1000px',
                margin: '0 auto',
                padding: '2rem 2rem 4rem',
            }}>
                <p style={{
                    textAlign: 'center',
                    color: 'var(--text-secondary)',
                    fontSize: '12px',
                    fontWeight: '500',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    marginBottom: '3rem',
                }}>
                    Why QueueLess
                </p>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '1rem',
                }}>
                    <FeatureCard
                        icon="📱"
                        title="Book Remotely"
                        desc="Join any queue from your phone. No need to stand in line just to get a token."
                    />
                    <FeatureCard
                        icon="📍"
                        title="Track Live Position"
                        desc="See exactly how many people are ahead of you and get a real-time wait estimate."
                    />
                    <FeatureCard
                        icon="🔔"
                        title="Get Notified"
                        desc="Receive an email alert when your turn is approaching so you never miss it."
                    />
                    <FeatureCard
                        icon="⚡"
                        title="Instant Token"
                        desc="Select a counter and get your token number instantly — no forms, no friction."
                    />
                    <FeatureCard
                        icon="🧠"
                        title="Smart Prediction"
                        desc="Our wait-time engine factors in no-shows and service duration for accurate estimates."
                    />
                    <FeatureCard
                        icon="🏢"
                        title="Admin Control"
                        desc="Admins can manage counters, call tokens, and view live analytics — all in one place."
                    />
                </div>
            </section>

            {/* How it works */}
            <section style={{
                maxWidth: '800px',
                margin: '0 auto',
                padding: '4rem 2rem',
                textAlign: 'center',
            }}>
                <p style={{
                    color: 'var(--text-secondary)',
                    fontSize: '12px',
                    fontWeight: '500',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    marginBottom: '3rem',
                }}>
                    How it works
                </p>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '2rem',
                }}>
                    <StepCard
                        number="01"
                        title="Register"
                        desc="Create your account in under 30 seconds"
                    />
                    <StepCard
                        number="02"
                        title="Join a Queue"
                        desc="Pick a counter and get your token instantly"
                    />
                    <StepCard
                        number="03"
                        title="Track & Relax"
                        desc="Monitor your position and show up when it's time"
                    />
                </div>
            </section>

            {/* CTA section */}
            <section style={{
                maxWidth: '600px',
                margin: '0 auto',
                padding: '4rem 2rem 6rem',
                textAlign: 'center',
            }}>
                <div style={{
                    background: 'var(--surface)',
                    border: '0.5px solid var(--border)',
                    borderRadius: '20px',
                    padding: '3rem 2rem',
                }}>
                    <h2 style={{
                        color: 'var(--text-primary)',
                        fontSize: '28px',
                        fontWeight: '700',
                        letterSpacing: '-0.5px',
                        marginBottom: '0.75rem',
                    }}>
                        Ready to skip the queue?
                    </h2>
                    <p style={{
                        color: 'var(--text-secondary)',
                        fontSize: '15px',
                        marginBottom: '2rem',
                    }}>
                        Join QueueLess today — it's completely free.
                    </p>
                    <button
                        onClick={() => navigate('/register')}
                        style={{
                            background: 'var(--accent)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '10px',
                            padding: '14px 32px',
                            fontSize: '16px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            letterSpacing: '-0.3px',
                        }}
                    >
                        Create Free Account →
                    </button>
                </div>
            </section>

            {/* Footer */}
            <footer style={{
                borderTop: '0.5px solid var(--border)',
                padding: '1.5rem 2.5rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
            }}>
                <span style={{
                    color: 'var(--accent)',
                    fontWeight: '700',
                    fontSize: '16px',
                }}>
                    QueueLess
                </span>
                <span style={{
                    color: 'var(--text-secondary)',
                    fontSize: '13px',
                }}>
                    Built by Andrina · Chennai, India
                </span>
            </footer>
        </div>
    );
};

const FeatureCard = ({ icon, title, desc }) => (
    <div style={{
        background: 'var(--surface)',
        border: '0.5px solid var(--border)',
        borderRadius: '12px',
        padding: '1.5rem',
        transition: 'border-color 0.2s',
    }}
         onMouseOver={e => e.currentTarget.style.borderColor = 'var(--accent)'}
         onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}
    >
        <p style={{ fontSize: '28px', marginBottom: '0.75rem' }}>{icon}</p>
        <h3 style={{
            color: 'var(--text-primary)',
            fontSize: '15px',
            fontWeight: '600',
            marginBottom: '6px',
        }}>
            {title}
        </h3>
        <p style={{
            color: 'var(--text-secondary)',
            fontSize: '13px',
            lineHeight: 1.6,
        }}>
            {desc}
        </p>
    </div>
);

const StepCard = ({ number, title, desc }) => (
    <div>
        <p style={{
            color: 'var(--accent)',
            fontSize: '32px',
            fontWeight: '700',
            marginBottom: '0.75rem',
            letterSpacing: '-1px',
        }}>
            {number}
        </p>
        <h3 style={{
            color: 'var(--text-primary)',
            fontSize: '16px',
            fontWeight: '600',
            marginBottom: '6px',
        }}>
            {title}
        </h3>
        <p style={{
            color: 'var(--text-secondary)',
            fontSize: '13px',
            lineHeight: 1.6,
        }}>
            {desc}
        </p>
    </div>
);

export default LandingPage;