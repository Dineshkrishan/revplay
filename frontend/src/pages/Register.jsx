import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
    const { register, login } = useContext(AuthContext);
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        role: 'listener',
        bio: '',
        genre: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await register(formData);
            await login(formData.username, formData.password);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.detail || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const isArtist = formData.role === 'artist';

    return (
        <div style={styles.page}>
            <div style={styles.container}>
                {/* Logo */}
                <div style={styles.logoWrapper}>
                    <img src="/logo.PNG" alt="RevPlay" style={{ width: '160px', height: '160px', borderRadius: '50%', objectFit: 'cover' }} />
                </div>

                <h1 style={styles.heading}>Sign up to start listening or creating</h1>

                {error && <p style={styles.error}>{error}</p>}

                <form onSubmit={handleRegister} style={styles.form}>
                    {/* Username */}
                    <div style={styles.fieldGroup}>
                        <label style={styles.label}>What should we call you?</label>
                        <input
                            name="username"
                            type="text"
                            placeholder="Username"
                            value={formData.username}
                            onChange={handleChange}
                            required
                            style={styles.input}
                        />
                    </div>

                    {/* Email */}
                    <div style={styles.fieldGroup}>
                        <label style={styles.label}>What's your email?</label>
                        <input
                            name="email"
                            type="email"
                            placeholder="Email address"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            style={styles.input}
                        />
                    </div>

                    {/* Password */}
                    <div style={styles.fieldGroup}>
                        <label style={styles.label}>Create a password</label>
                        <input
                            name="password"
                            type="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            style={styles.input}
                        />
                    </div>

                    {/* Account Type */}
                    <div style={styles.fieldGroup}>
                        <label style={styles.label}>Account Type</label>
                        <select
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            style={styles.select}
                        >
                            <option value="listener">Listener – Discover Music</option>
                            <option value="artist">Artist – Upload Music</option>
                        </select>
                    </div>

                    {/* Artist-only Section */}
                    {isArtist && (
                        <div style={styles.artistSection}>
                            <div style={styles.artistSectionHeader}>
                                <span style={styles.artistSectionIcon}>🎤</span>
                                <h3 style={styles.artistSectionTitle}>Artist Profile</h3>
                            </div>
                            <p style={styles.artistSectionDesc}>
                                Tell your fans who you are. You can always edit this from your dashboard.
                            </p>

                            <div style={styles.fieldGroup}>
                                <label style={styles.label}>Artist Bio</label>
                                <textarea
                                    name="bio"
                                    value={formData.bio}
                                    onChange={handleChange}
                                    placeholder="Describe yourself, your music style, influences, and what makes you unique..."
                                    rows={4}
                                    style={styles.textarea}
                                />
                            </div>

                            <div style={styles.fieldGroup}>
                                <label style={styles.label}>Primary Genre</label>
                                <select
                                    name="genre"
                                    value={formData.genre}
                                    onChange={handleChange}
                                    style={styles.select}
                                >
                                    <option value="">Select your genre...</option>
                                    <option value="Alternative">Alternative</option>
                                    <option value="Classical">Classical</option>
                                    <option value="Electronic">Electronic</option>
                                    <option value="Hip-Hop">Hip-Hop</option>
                                    <option value="Jazz">Jazz</option>
                                    <option value="Latin">Latin</option>
                                    <option value="Metal">Metal</option>
                                    <option value="Podcast">Podcast</option>
                                    <option value="Pop">Pop</option>
                                    <option value="R&B">R&B</option>
                                    <option value="Rap">Rap</option>
                                    <option value="Rock">Rock</option>
                                </select>
                            </div>
                        </div>
                    )}

                    <button type="submit" style={styles.btnGreen} disabled={loading}>
                        {loading ? 'Creating Account...' : 'Sign Up'}
                    </button>
                </form>

                <p style={styles.loginText}>
                    Already have an account?{' '}
                    <Link to="/login" style={styles.loginLink}>Log in</Link>
                </p>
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
        alignItems: 'flex-start',
        justifyContent: 'center',
        fontFamily: "'Circular', 'Helvetica Neue', Helvetica, Arial, sans-serif",
        color: '#ffffff',
        padding: '48px 16px',
        boxSizing: 'border-box',
    },
    container: {
        width: '100%',
        maxWidth: '430px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0px',
    },
    logoWrapper: {
        marginBottom: '24px',
    },
    heading: {
        fontSize: '26px',
        fontWeight: 900,
        textAlign: 'center',
        marginBottom: '24px',
        letterSpacing: '-0.3px',
        lineHeight: 1.25,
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
        fontSize: '14px',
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
    },
    select: {
        width: '100%',
        backgroundColor: '#121212',
        border: '1px solid #727272',
        borderRadius: '4px',
        color: '#ffffff',
        fontSize: '15px',
        padding: '14px 16px',
        outline: 'none',
        boxSizing: 'border-box',
        cursor: 'pointer',
    },
    textarea: {
        width: '100%',
        backgroundColor: '#121212',
        border: '1px solid #727272',
        borderRadius: '4px',
        color: '#ffffff',
        fontSize: '15px',
        padding: '14px 16px',
        outline: 'none',
        boxSizing: 'border-box',
        resize: 'vertical',
        fontFamily: 'inherit',
        lineHeight: 1.5,
    },
    artistSection: {
        width: '100%',
        border: '1px solid #1ed760',
        borderRadius: '8px',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        backgroundColor: 'rgba(30,215,96,0.04)',
        boxSizing: 'border-box',
    },
    artistSectionHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
    },
    artistSectionIcon: {
        fontSize: '20px',
    },
    artistSectionTitle: {
        fontSize: '17px',
        fontWeight: 700,
        margin: 0,
        color: '#1ed760',
    },
    artistSectionDesc: {
        fontSize: '13px',
        color: '#b3b3b3',
        margin: '0',
        lineHeight: 1.5,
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
    },
    loginText: {
        color: '#b3b3b3',
        fontSize: '14px',
        textAlign: 'center',
        marginTop: '24px',
    },
    loginLink: {
        color: '#ffffff',
        textDecoration: 'underline',
        fontWeight: 700,
    },
    error: {
        color: '#f15e6c',
        fontSize: '14px',
        textAlign: 'center',
        marginBottom: '8px',
        width: '100%',
    },
};

export default Register;
