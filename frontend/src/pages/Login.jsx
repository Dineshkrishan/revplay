import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

// Simple SVG icons inline to avoid dependencies
const PhoneIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" width="20" height="20">
        <rect x="5" y="2" width="14" height="20" rx="2" ry="2" /><line x1="12" y1="18" x2="12.01" y2="18" />
    </svg>
);

const GoogleIcon = () => (
    <svg viewBox="0 0 24 24" width="20" height="20">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
);

const FacebookIcon = () => (
    <svg viewBox="0 0 24 24" fill="#1877F2" width="22" height="22">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
);

const AppleIcon = () => (
    <svg viewBox="0 0 24 24" fill="white" width="20" height="20">
        <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
    </svg>
);

const EyeIcon = ({ show }) => show ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
    </svg>
) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" />
    </svg>
);

const Login = () => {
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    // Step 1 = enter username/email, Step 2 = enter password
    const [step, setStep] = useState(1);
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleContinue = (e) => {
        e.preventDefault();
        if (!identifier.trim()) {
            setError('Please enter your email or username.');
            return;
        }
        setError('');
        setStep(2);
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await login(identifier, password);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.detail || 'Incorrect username or password.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.container}>
                {step === 1 ? (
                    <>
                        {/* Logo */}
                        <div style={styles.logo}>
                            <img src="/logo.PNG" alt="RevPlay" style={{ width: '160px', height: '160px', borderRadius: '50%', objectFit: 'cover' }} />
                        </div>

                        <h1 style={styles.heading}>Welcome back</h1>

                        {error && <p style={styles.error}>{error}</p>}

                        <form onSubmit={handleContinue} style={styles.form}>
                            <div style={styles.fieldGroup}>
                                <label style={styles.label}>Email or username</label>
                                <input
                                    type="text"
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                    placeholder="Email or username"
                                    style={styles.input}
                                    autoFocus
                                />
                            </div>
                            <button type="submit" style={styles.btnGreen}>
                                Continue
                            </button>
                        </form>

                        <p style={styles.signupText}>
                            Don't have an account?{' '}
                            <Link to="/register" style={styles.signupLink}>Sign up for RevPlay</Link>
                        </p>
                    </>
                ) : (
                    <>
                        {/* Back arrow */}
                        <button
                            onClick={() => { setStep(1); setError(''); }}
                            style={styles.backBtn}
                        >
                            ‹
                        </button>

                        <h2 style={styles.headingStep2}>Log in with a password</h2>

                        {error && <p style={styles.error}>{error}</p>}

                        <form onSubmit={handleLogin} style={styles.form}>
                            <div style={styles.fieldGroup}>
                                <label style={styles.label}>Email or username</label>
                                <input
                                    type="text"
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                    style={styles.input}
                                />
                            </div>
                            <div style={styles.fieldGroup}>
                                <label style={styles.label}>Password</label>
                                <div style={styles.passwordWrapper}>
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        style={{ ...styles.input, paddingRight: '48px' }}
                                        autoFocus
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        style={styles.eyeBtn}
                                    >
                                        <EyeIcon show={showPassword} />
                                    </button>
                                </div>
                            </div>

                            <button type="submit" style={styles.btnGreen} disabled={loading}>
                                {loading ? 'Logging in...' : 'Log in'}
                            </button>
                        </form>

                        <button style={styles.noPasswordBtn} disabled>
                            Log in without password
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

const styles = {
    page: {
        height: '100vh',
        overflowY: 'auto',
        backgroundColor: '#000000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Circular', 'Helvetica Neue', Helvetica, Arial, sans-serif",
        color: '#ffffff',
        padding: '24px 16px',
        boxSizing: 'border-box',
    },
    container: {
        width: '100%',
        maxWidth: '430px',
        padding: '0 32px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0px',
    },
    logo: {
        marginBottom: '28px',
        marginTop: '0px',
    },
    heading: {
        fontSize: '40px',
        fontWeight: 900,
        textAlign: 'center',
        marginBottom: '28px',
        letterSpacing: '-0.5px',
    },
    headingStep2: {
        fontSize: '28px',
        fontWeight: 700,
        textAlign: 'left',
        width: '100%',
        marginBottom: '20px',
    },
    backBtn: {
        background: 'none',
        border: 'none',
        color: 'white',
        fontSize: '28px',
        cursor: 'pointer',
        alignSelf: 'flex-start',
        marginBottom: '16px',
        padding: '0',
        lineHeight: 1,
        fontWeight: 300,
    },
    form: {
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
    },
    fieldGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
    },
    label: {
        fontSize: '13px',
        fontWeight: 700,
        color: '#ffffff',
    },
    input: {
        width: '100%',
        backgroundColor: '#121212',
        border: '1px solid #727272',
        borderRadius: '4px',
        color: '#ffffff',
        fontSize: '16px',
        padding: '14px 16px',
        outline: 'none',
        boxSizing: 'border-box',
        transition: 'border-color 0.2s',
    },
    passwordWrapper: {
        position: 'relative',
    },
    eyeBtn: {
        position: 'absolute',
        right: '14px',
        top: '50%',
        transform: 'translateY(-50%)',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        color: '#b3b3b3',
        display: 'flex',
        alignItems: 'center',
    },
    btnGreen: {
        width: '100%',
        backgroundColor: '#1ed760',
        color: '#000000',
        border: 'none',
        borderRadius: '9999px',
        padding: '15px 32px',
        fontSize: '16px',
        fontWeight: 700,
        cursor: 'pointer',
        letterSpacing: '0.5px',
        marginTop: '8px',
        transition: 'transform 0.1s, background-color 0.2s',
    },
    divider: {
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        margin: '24px 0',
    },
    dividerLine: {
        flex: 1,
        height: '1px',
        backgroundColor: '#292929',
    },
    dividerText: {
        color: '#ffffff',
        fontSize: '14px',
        fontWeight: 700,
        flexShrink: 0,
    },
    altButtons: {
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        marginBottom: '28px',
    },
    altBtn: {
        width: '100%',
        backgroundColor: 'transparent',
        border: '1px solid #727272',
        borderRadius: '9999px',
        color: '#ffffff',
        fontSize: '15px',
        fontWeight: 700,
        padding: '14px 20px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        position: 'relative',
        justifyContent: 'center',
        transition: 'border-color 0.2s',
    },
    signupText: {
        color: '#b3b3b3',
        fontSize: '14px',
        textAlign: 'center',
        marginTop: '40px',
    },
    signupLink: {
        color: '#ffffff',
        textDecoration: 'underline',
        fontWeight: 700,
    },
    noPasswordBtn: {
        marginTop: '20px',
        background: 'none',
        border: 'none',
        color: '#ffffff',
        fontSize: '15px',
        fontWeight: 700,
        cursor: 'pointer',
        textDecoration: 'underline',
    },
    error: {
        color: '#f15e6c',
        fontSize: '14px',
        textAlign: 'center',
        marginBottom: '8px',
        width: '100%',
    },
};

export default Login;
