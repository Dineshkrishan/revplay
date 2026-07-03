import React, { useState, useContext, useEffect, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';

const BACKEND = 'http://localhost:8000';

const GENRES = ['Alternative', 'Classical', 'Electronic', 'Hip-Hop', 'Jazz', 'Latin', 'Metal', 'Podcast', 'Pop', 'R&B', 'Rap', 'Rock'];

/* ── Tiny icon components ───────────────────────────────────────── */
const PencilIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
);
const TrashIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    </svg>
);
const UpIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" width="14" height="14"><path d="M18 15l-6-6-6 6"></path></svg>;
const DownIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" width="14" height="14"><path d="M6 9l6 6 6-6"></path></svg>;

/* ── Input helper ───────────────────────────────────────────────── */
const Field = ({ label, children }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <label style={{ fontSize: 13, fontWeight: 700, color: '#b3b3b3', textTransform: 'uppercase', letterSpacing: 1 }}>{label}</label>
        {children}
    </div>
);

const inp = {
    width: '100%', backgroundColor: '#242424', border: '1px solid #3a3a3a',
    borderRadius: 6, color: '#fff', fontSize: 15, padding: '12px 14px',
    outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit',
};
const sel = { ...inp, cursor: 'pointer' };

/* ── Main Component ─────────────────────────────────────────────── */
const ArtistDashboard = () => {
    const { user } = useContext(AuthContext);
    const avatarRef = useRef();
    const backdropRef = useRef();

    /* bio */
    const [bio, setBio] = useState(user?.bio || '');
    const [editingBio, setEditingBio] = useState(false);
    const [bioInput, setBioInput] = useState(user?.bio || '');
    const [bioSaving, setBioSaving] = useState(false);
    const [bioMsg, setBioMsg] = useState('');

    /* profile pic */
    const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || null);
    const [avatarUploading, setAvatarUploading] = useState(false);

    /* backdrop */
    const [backdropUrl, setBackdropUrl] = useState(user?.backdrop_url || null);
    const [backdropUploading, setBackdropUploading] = useState(false);

    /* monthly listeners */
    const [monthlyListeners, setMonthlyListeners] = useState(user?.monthly_listeners || '');
    const [listenersSaving, setListenersSaving] = useState(false);
    const [listenersMsg, setListenersMsg] = useState('');

    /* pinned songs */
    const [mySongs, setMySongs] = useState([]);
    const [pinnedIds, setPinnedIds] = useState(user?.pinned_songs || []);
    const [pinnedSaving, setPinnedSaving] = useState(false);
    const [pinnedMsg, setPinnedMsg] = useState('');

    /* upload tab */
    const [uploadTab, setUploadTab] = useState('album'); // 'album' | 'playlist'
    const [uploadStatus, setUploadStatus] = useState('');
    const [uploading, setUploading] = useState(false);

    /* album mode */
    const [albumMode, setAlbumMode] = useState('new'); // 'new' | 'existing'
    const [newAlbumTitle, setNewAlbumTitle] = useState('');
    const [newAlbumCover, setNewAlbumCover] = useState(null);
    const [existingAlbums, setExistingAlbums] = useState([]);
    const [selectedAlbumId, setSelectedAlbumId] = useState('');

    /* playlist mode */
    const [playlistMode, setPlaylistMode] = useState('new'); // 'new' | 'existing'
    const [newPlaylistName, setNewPlaylistName] = useState('');
    const [existingPlaylists, setExistingPlaylists] = useState([]);
    const [selectedPlaylistId, setSelectedPlaylistId] = useState('');

    /* edit playlist */
    const [editingPlaylistId, setEditingPlaylistId] = useState('');
    const [editPlaylistName, setEditPlaylistName] = useState('');
    const [editPlaylistSongs, setEditPlaylistSongs] = useState([]);
    const [editPlaylistStatus, setEditPlaylistStatus] = useState('');
    const [playlistUpdating, setPlaylistUpdating] = useState(false);
    const [plCoverFile, setPlCoverFile] = useState(null);
    const plCoverRef = useRef();

    /* shared song fields */
    const [songFiles, setSongFiles] = useState([]);
    const [genre, setGenre] = useState('Pop');

    useEffect(() => {
        if (user?.bio !== undefined) { setBio(user.bio || ''); setBioInput(user.bio || ''); }
        if (user?.avatar_url) setAvatarUrl(user.avatar_url);
        if (user?.backdrop_url) setBackdropUrl(user.backdrop_url);
        if (user?.monthly_listeners) setMonthlyListeners(user.monthly_listeners);
        if (user?.pinned_songs) setPinnedIds(user.pinned_songs);
    }, [user]);

    useEffect(() => {
        api.get('/albums').then(r => setExistingAlbums(r.data)).catch(() => { });
        api.get('/playlists/me').then(r => setExistingPlaylists(r.data)).catch(() => { });
        // Fetch this artist's own songs for the pinned picker
        if (user?.id || user?._id) {
            api.get(`/songs?artist_id=${user._id || user.id}`)
                .then(r => setMySongs(r.data))
                .catch(() => { });
        }
    }, []);

    if (!user || user.role !== 'artist') {
        return <div style={{ padding: 32, color: '#f15e6c', fontWeight: 700 }}>Unauthorized. Artists only.</div>;
    }

    /* ── Avatar upload ── */
    const handleAvatarChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setAvatarUploading(true);
        try {
            const fd = new FormData();
            fd.append('file', file);
            const res = await api.post('/users/me/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            setAvatarUrl(res.data.avatar_url);
        } catch (err) {
            alert(err.response?.data?.detail || 'Avatar upload failed');
        } finally {
            setAvatarUploading(false);
        }
    };

    /* ── Bio save ── */
    const handleSaveBio = async () => {
        setBioSaving(true); setBioMsg('');
        try {
            await api.put('/users/me', { bio: bioInput });
            setBio(bioInput); setEditingBio(false);
            setBioMsg('Bio updated!'); setTimeout(() => setBioMsg(''), 3000);
        } catch (err) { setBioMsg('Failed to save bio.'); }
        finally { setBioSaving(false); }
    };

    /* ── Backdrop upload ── */
    const handleBackdropChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setBackdropUploading(true);
        try {
            const fd = new FormData();
            fd.append('file', file);
            const res = await api.post('/users/me/backdrop', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            setBackdropUrl(res.data.backdrop_url);
        } catch (err) {
            alert(err.response?.data?.detail || 'Backdrop upload failed');
        } finally {
            setBackdropUploading(false);
        }
    };

    /* ── Listeners save ── */
    const handleSaveListeners = async () => {
        setListenersSaving(true); setListenersMsg('');
        try {
            const num = parseInt(monthlyListeners, 10);
            if (isNaN(num)) throw new Error('Invalid number');
            await api.put('/users/me', { monthly_listeners: num });
            setListenersMsg('Listeners updated!'); setTimeout(() => setListenersMsg(''), 3000);
        } catch (err) { setListenersMsg('Failed to save listeners.'); }
        finally { setListenersSaving(false); }
    };

    /* ── Pinned toggle & save ── */
    const togglePinned = (songId) => {
        if (pinnedIds.includes(songId)) {
            setPinnedIds(pinnedIds.filter(id => id !== songId));
        } else {
            if (pinnedIds.length >= 5) {
                alert('You can pin a maximum of 5 songs.');
                return;
            }
            setPinnedIds([...pinnedIds, songId]);
        }
    };

    const handleSavePinned = async () => {
        setPinnedSaving(true); setPinnedMsg('');
        try {
            await api.put('/users/me/pinned', { song_ids: pinnedIds });
            setPinnedMsg('Pinned songs updated!'); setTimeout(() => setPinnedMsg(''), 3000);
        } catch (err) { setPinnedMsg('Failed to save pinned songs.'); }
        finally { setPinnedSaving(false); }
    };

    /* ── Audio Duration Helper ── */
    const getAudioDuration = (file) => {
        return new Promise((resolve) => {
            const objectUrl = URL.createObjectURL(file);
            const audio = new Audio(objectUrl);
            audio.addEventListener('loadedmetadata', () => {
                URL.revokeObjectURL(objectUrl);
                resolve(Math.round(audio.duration));
            });
            audio.addEventListener('error', () => {
                URL.revokeObjectURL(objectUrl);
                resolve(0); // fallback if unreadable
            });
        });
    };

    /* ── Upload songs ── */
    const handleUpload = async (e) => {
        e.preventDefault();
        if (songFiles.length === 0) { setUploadStatus('Please select at least one audio file.'); return; }
        if (uploadTab === 'single' && songFiles.length > 1) {
            setUploadStatus('A Single can only have one audio file.'); return;
        }

        setUploading(true); setUploadStatus('');

        try {
            let targetAlbumId = null;

            if (uploadTab === 'album') {
                if (albumMode === 'new') {
                    if (!newAlbumTitle.trim()) { setUploadStatus('Please enter an album title.'); setUploading(false); return; }
                    const afd = new FormData();
                    afd.append('title', newAlbumTitle);
                    afd.append('album_type', 'album');
                    if (newAlbumCover) afd.append('cover', newAlbumCover);
                    const aRes = await api.post('/albums', afd, { headers: { 'Content-Type': 'multipart/form-data' } });
                    targetAlbumId = aRes.data.id;
                } else {
                    if (!selectedAlbumId) { setUploadStatus('Please select an album.'); setUploading(false); return; }
                    targetAlbumId = selectedAlbumId;
                }
            } else if (uploadTab === 'single') {
                if (!newAlbumTitle.trim()) { setUploadStatus('Please enter a Single title.'); setUploading(false); return; }
                const afd = new FormData();
                afd.append('title', newAlbumTitle);
                afd.append('album_type', 'single');
                if (newAlbumCover) afd.append('cover', newAlbumCover);
                const aRes = await api.post('/albums', afd, { headers: { 'Content-Type': 'multipart/form-data' } });
                targetAlbumId = aRes.data.id;
            }

            let success = 0;
            for (const file of Array.from(songFiles)) {
                // Read duration exactly
                const duration = await getAudioDuration(file);

                const fd = new FormData();
                const title = file.name.replace(/\.(mp3|flac)$/i, '');
                fd.append('title', title);
                fd.append('artist_id', user._id || user.id);
                fd.append('genre', genre);
                fd.append('duration', duration > 0 ? duration : 180);
                fd.append('file', file);
                if (targetAlbumId) fd.append('album_id', targetAlbumId);

                await api.post('/songs', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
                success++;
            }
            setUploadStatus(`✓ ${success} track${success > 1 ? 's' : ''} uploaded successfully!`);
            setSongFiles([]); setNewAlbumTitle(''); setNewAlbumCover(null);
            // Refresh lists
            api.get('/albums').then(r => setExistingAlbums(r.data)).catch(() => { });
        } catch (err) {
            setUploadStatus(err.response?.data?.detail || 'Upload failed.');
        } finally { setUploading(false); }
    };

    /* ── Create Playlist ── */
    const [playlistCreating, setPlaylistCreating] = useState(false);
    const [createPlaylistMsg, setCreatePlaylistMsg] = useState('');
    const [playlistSelectedSongs, setPlaylistSelectedSongs] = useState([]);
    const [playlistCover, setPlaylistCover] = useState(null);

    const togglePlaylistSong = (songId) => {
        if (playlistSelectedSongs.includes(songId)) {
            setPlaylistSelectedSongs(playlistSelectedSongs.filter(id => id !== songId));
        } else {
            setPlaylistSelectedSongs([...playlistSelectedSongs, songId]);
        }
    };

    const handleCreatePlaylist = async (e) => {
        e.preventDefault();
        if (!newPlaylistName.trim()) { setCreatePlaylistMsg('Playlist name is required.'); return; }
        setPlaylistCreating(true); setCreatePlaylistMsg('');

        try {
            // First create playlist natively
            const pRes = await api.post('/playlists', { name: newPlaylistName, description: '', is_public: true });
            const pId = pRes.data.id;

            // Link tracks
            for (const songId of playlistSelectedSongs) {
                await api.post(`/playlists/${pId}/songs/${songId}`);
            }

            setCreatePlaylistMsg(`✓ Playlist created successfully with ${playlistSelectedSongs.length} track(s)!`);
            setNewPlaylistName(''); setPlaylistCover(null); setPlaylistSelectedSongs([]);
            api.get('/playlists/me').then(r => setExistingPlaylists(r.data)).catch(() => { });
        } catch (err) {
            setCreatePlaylistMsg('Failed to create playlist.');
        } finally {
            setPlaylistCreating(false);
        }
    };

    /* ── Edit Playlist Logic ── */
    const handleSelectPlaylistToEdit = async (id) => {
        setEditingPlaylistId(id);
        setEditPlaylistStatus('');
        if (!id) {
            setEditPlaylistName('');
            setEditPlaylistSongs([]);
            return;
        }
        try {
            const res = await api.get(`/playlists/${id}`);
            setEditPlaylistName(res.data.name);
            setEditPlaylistSongs(res.data.songs_data || []);
        } catch (err) {
            setEditPlaylistStatus('Failed to load playlist details.');
        }
    };

    const moveSong = (idx, dir) => {
        const newSongs = [...editPlaylistSongs];
        const target = idx + dir;
        if (target < 0 || target >= newSongs.length) return;
        [newSongs[idx], newSongs[target]] = [newSongs[target], newSongs[idx]];
        setEditPlaylistSongs(newSongs);
    };
    const removeEditSong = (idx) => {
        setEditPlaylistSongs(editPlaylistSongs.filter((_, i) => i !== idx));
    };

    const handleUpdatePlaylist = async () => {
        if (!editingPlaylistId) return;
        setPlaylistUpdating(true); setEditPlaylistStatus('');
        try {
            // Update metadata and order
            await api.put(`/playlists/${editingPlaylistId}`, {
                name: editPlaylistName,
                songs: editPlaylistSongs.map(s => s._id)
            });

            // Update cover if selected
            if (plCoverFile) {
                const fd = new FormData();
                fd.append('file', plCoverFile);
                await api.post(`/playlists/${editingPlaylistId}/cover`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            }

            setEditPlaylistStatus('✓ Playlist updated successfully!');
            setTimeout(() => setEditPlaylistStatus(''), 3000);
            setPlCoverFile(null);
            api.get('/playlists/me').then(r => setExistingPlaylists(r.data)).catch(() => { });
        } catch (err) {
            setEditPlaylistStatus('Failed to update playlist.');
        } finally {
            setPlaylistUpdating(false);
        }
    };

    const handleDeletePlaylist = async () => {
        if (!editingPlaylistId) return;
        if (!window.confirm('Are you sure you want to completely delete this playlist? This action cannot be undone.')) return;

        setPlaylistUpdating(true);
        try {
            await api.delete(`/playlists/${editingPlaylistId}`);
            setEditPlaylistStatus('✓ Playlist deleted successfully.');
            setEditingPlaylistId('');
            setEditPlaylistName('');
            setEditPlaylistSongs([]);
            api.get('/playlists/me').then(r => setExistingPlaylists(r.data)).catch(() => { });
        } catch (err) {
            setEditPlaylistStatus('Failed to delete playlist.');
        } finally {
            setPlaylistUpdating(false);
        }
    };

    /* ── Styles ── */
    const tabBtn = (active) => ({
        flex: 1, padding: '10px 0', fontWeight: 700, fontSize: 14,
        background: active ? '#1ed760' : '#2a2a2a',
        color: active ? '#000' : '#b3b3b3',
        border: 'none', borderRadius: 8, cursor: 'pointer', transition: 'all 0.15s',
    });
    const modeBtn = (active) => ({
        padding: '7px 18px', fontWeight: 700, fontSize: 13, borderRadius: 9999,
        border: active ? '2px solid #1ed760' : '2px solid #3a3a3a',
        background: 'transparent', color: active ? '#1ed760' : '#b3b3b3',
        cursor: 'pointer', transition: 'all 0.15s',
    });

    return (
        <div style={{ maxWidth: 800, margin: '0 auto', padding: '0 24px 80px', display: 'flex', flexDirection: 'column', gap: 32 }}>

            {/* ── Header ── */}
            <header>
                <h1 style={{ fontSize: 40, fontWeight: 900, marginBottom: 4 }}>Artist Dashboard</h1>
                <p style={{ color: '#b3b3b3' }}>Welcome back, <strong style={{ color: '#fff' }}>{user.username}</strong></p>
            </header>

            {/* ── Profile Picture ── */}
            <section style={{ background: '#181818', borderRadius: 12, padding: 28, border: '1px solid #282828' }}>
                <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>Profile Picture</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                    <div
                        onClick={() => avatarRef.current?.click()}
                        style={{
                            width: 100, height: 100, borderRadius: '50%', flexShrink: 0,
                            background: avatarUrl
                                ? `url(${BACKEND}${avatarUrl}) center/cover`
                                : 'linear-gradient(135deg,#1ed760,#0a5c2a)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', border: '3px solid #282828',
                            transition: 'opacity 0.2s', position: 'relative', overflow: 'hidden',
                        }}
                        title="Click to change photo"
                    >
                        {!avatarUrl && (
                            <span style={{ fontSize: 36, fontWeight: 900, color: '#000' }}>
                                {user.username.charAt(0).toUpperCase()}
                            </span>
                        )}
                        <div style={{
                            position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            opacity: 0, transition: 'opacity 0.2s',
                        }} className="avatar-overlay">
                            <PencilIcon />
                        </div>
                    </div>
                    <div>
                        <button
                            onClick={() => avatarRef.current?.click()}
                            disabled={avatarUploading}
                            style={{ background: '#fff', color: '#000', border: 'none', borderRadius: 9999, padding: '10px 22px', fontWeight: 700, fontSize: 14, cursor: 'pointer', marginBottom: 8 }}
                        >
                            {avatarUploading ? 'Uploading...' : 'Upload Photo'}
                        </button>
                        <p style={{ color: '#b3b3b3', fontSize: 12 }}>JPG, PNG or WEBP recommended</p>
                    </div>
                    <input ref={avatarRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarChange} />
                </div>
                <style>{`.avatar-overlay { opacity: 0 !important; } div[title="Click to change photo"]:hover .avatar-overlay { opacity: 1 !important; }`}</style>
            </section>

            {/* ── Backdrop Picture ── */}
            <section style={{ background: '#181818', borderRadius: 12, padding: 28, border: '1px solid #282828' }}>
                <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>Artist Backdrop</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div
                        onClick={() => backdropRef.current?.click()}
                        style={{
                            width: '100%', height: 160, borderRadius: 8,
                            background: backdropUrl
                                ? `url(${BACKEND}${backdropUrl}) center/cover`
                                : 'linear-gradient(135deg,#3d0a6e,#1a1a5e)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', border: '3px solid #282828',
                            transition: 'opacity 0.2s', position: 'relative', overflow: 'hidden',
                        }}
                        title="Click to change backdrop"
                    >
                        {!backdropUrl && <span style={{ color: '#fff', fontWeight: 700, fontSize: 18 }}>Click to upload wide profile banner</span>}
                        <div style={{
                            position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            opacity: 0, transition: 'opacity 0.2s',
                        }} className="backdrop-overlay">
                            <PencilIcon />
                        </div>
                    </div>
                    <div>
                        <button
                            onClick={() => backdropRef.current?.click()}
                            disabled={backdropUploading}
                            style={{ background: '#fff', color: '#000', border: 'none', borderRadius: 9999, padding: '10px 22px', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
                        >
                            {backdropUploading ? 'Uploading...' : 'Upload Backdrop'}
                        </button>
                    </div>
                    <input ref={backdropRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleBackdropChange} />
                </div>
                <style>{`.backdrop-overlay { opacity: 0 !important; } div[title="Click to change backdrop"]:hover .backdrop-overlay { opacity: 1 !important; }`}</style>
            </section>

            {/* ── Monthly Listeners ── */}
            <section style={{ background: '#181818', borderRadius: 12, padding: 28, border: '1px solid #282828' }}>
                <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>Monthly Listeners</h2>
                {listenersMsg && (
                    <div style={{ marginBottom: 12, padding: '10px 14px', borderRadius: 6, fontSize: 13, fontWeight: 600, color: listenersMsg.includes('updated') ? '#1ed760' : '#f15e6c', backgroundColor: listenersMsg.includes('updated') ? 'rgba(30,215,96,0.08)' : 'rgba(241,94,108,0.08)', borderLeft: `4px solid ${listenersMsg.includes('updated') ? '#1ed760' : '#f15e6c'}` }}>
                        {listenersMsg}
                    </div>
                )}
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <input
                        type="number"
                        min="0"
                        style={{ ...inp, width: 200 }}
                        placeholder="e.g. 1000000"
                        value={monthlyListeners}
                        onChange={e => setMonthlyListeners(e.target.value)}
                    />
                    <button onClick={handleSaveListeners} disabled={listenersSaving} style={{ background: '#1ed760', color: '#000', border: 'none', borderRadius: 9999, padding: '10px 24px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
                        {listenersSaving ? 'Saving...' : 'Save'}
                    </button>
                </div>
            </section>

            {/* ── Pinned Songs ── */}
            <section style={{ background: '#181818', borderRadius: 12, padding: 28, border: '1px solid #282828' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                    <div>
                        <h2 style={{ fontSize: 20, fontWeight: 700 }}>Pin Top Songs ({pinnedIds.length}/5)</h2>
                        <p style={{ color: '#b3b3b3', fontSize: 13, marginTop: 4 }}>Select up to 5 songs to feature in your Popular section.</p>
                    </div>
                    <button onClick={handleSavePinned} disabled={pinnedSaving} style={{ background: '#1ed760', color: '#000', border: 'none', borderRadius: 9999, padding: '10px 24px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
                        {pinnedSaving ? 'Saving...' : 'Save Pinned'}
                    </button>
                </div>
                {pinnedMsg && (
                    <div style={{ marginBottom: 16, padding: '10px 14px', borderRadius: 6, fontSize: 13, fontWeight: 600, color: pinnedMsg.includes('updated') ? '#1ed760' : '#f15e6c', backgroundColor: pinnedMsg.includes('updated') ? 'rgba(30,215,96,0.08)' : 'rgba(241,94,108,0.08)', borderLeft: `4px solid ${pinnedMsg.includes('updated') ? '#1ed760' : '#f15e6c'}` }}>
                        {pinnedMsg}
                    </div>
                )}
                {mySongs.length === 0 ? (
                    <div style={{ color: '#b3b3b3', fontSize: 14, fontStyle: 'italic' }}>You haven't uploaded any songs yet.</div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 300, overflowY: 'auto', paddingRight: 8, scrollbarWidth: 'thin' }}>
                        {mySongs.map(song => {
                            const isPinned = pinnedIds.includes(song._id);
                            return (
                                <div key={song._id} onClick={() => togglePinned(song._id)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 6, background: isPinned ? 'rgba(30,215,96,0.1)' : '#242424', cursor: 'pointer', transition: 'background 0.15s' }}>
                                    <div style={{ width: 20, height: 20, borderRadius: 4, border: `2px solid ${isPinned ? '#1ed760' : '#727272'}`, background: isPinned ? '#1ed760' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        {isPinned && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="3"><polyline points="20 6 9 17 4 12" /></svg>}
                                    </div>
                                    <span style={{ color: isPinned ? '#1ed760' : '#fff', fontWeight: isPinned ? 700 : 500, fontSize: 15 }}>{song.title}</span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* ── Bio ── */}
            <section style={{ background: '#181818', borderRadius: 12, padding: 28, border: '1px solid #282828' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                    <h2 style={{ fontSize: 20, fontWeight: 700 }}>Artist Bio</h2>
                    {!editingBio && (
                        <button onClick={() => { setEditingBio(true); setBioMsg(''); }}
                            style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'transparent', border: '1px solid #727272', borderRadius: 9999, color: '#fff', fontSize: 13, fontWeight: 700, padding: '8px 16px', cursor: 'pointer' }}>
                            <PencilIcon /> Edit
                        </button>
                    )}
                </div>
                {bioMsg && (
                    <div style={{ marginBottom: 12, padding: '10px 14px', borderRadius: 6, fontSize: 13, fontWeight: 600, color: bioMsg.includes('updated') ? '#1ed760' : '#f15e6c', backgroundColor: bioMsg.includes('updated') ? 'rgba(30,215,96,0.08)' : 'rgba(241,94,108,0.08)', borderLeft: `4px solid ${bioMsg.includes('updated') ? '#1ed760' : '#f15e6c'}` }}>
                        {bioMsg}
                    </div>
                )}
                {editingBio ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <textarea value={bioInput} onChange={e => setBioInput(e.target.value)} rows={4} placeholder="Tell fans about yourself..." style={{ ...inp, resize: 'vertical', lineHeight: 1.6 }} autoFocus />
                        <div style={{ display: 'flex', gap: 10 }}>
                            <button onClick={handleSaveBio} disabled={bioSaving} style={{ background: '#1ed760', color: '#000', border: 'none', borderRadius: 9999, padding: '10px 24px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
                                {bioSaving ? 'Saving...' : 'Save Bio'}
                            </button>
                            <button onClick={() => { setBioInput(bio); setEditingBio(false); }} style={{ background: 'transparent', border: '1px solid #727272', borderRadius: 9999, color: '#fff', padding: '10px 20px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
                                Cancel
                            </button>
                        </div>
                    </div>
                ) : (
                    <div style={{ background: '#242424', borderRadius: 8, padding: 18, minHeight: 72 }}>
                        {bio ? <p style={{ color: '#fff', lineHeight: 1.7, fontSize: 15, whiteSpace: 'pre-wrap' }}>{bio}</p>
                            : <p style={{ color: '#b3b3b3', fontStyle: 'italic', fontSize: 14 }}>No bio yet. Click Edit to add one!</p>}
                    </div>
                )}
            </section>

            {/* ── Upload Release ── */}
            <section style={{ background: '#181818', borderRadius: 12, padding: 28, border: '1px solid #282828' }}>
                <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>Upload Release</h2>

                {/* Tab switcher */}
                <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
                    <button style={tabBtn(uploadTab === 'album')} onClick={() => setUploadTab('album')}>🎵 Add to Album</button>
                    <button style={tabBtn(uploadTab === 'single')} onClick={() => setUploadTab('single')}>💿 Add a Single</button>
                </div>

                <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

                    {/* ── Album tab ── */}
                    {uploadTab === 'album' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            <div style={{ display: 'flex', gap: 10 }}>
                                <button type="button" style={modeBtn(albumMode === 'new')} onClick={() => setAlbumMode('new')}>New Album</button>
                                <button type="button" style={modeBtn(albumMode === 'existing')} onClick={() => setAlbumMode('existing')}>Existing Album</button>
                            </div>
                            {albumMode === 'new' ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                                    <Field label="Album Title">
                                        <input style={inp} value={newAlbumTitle} onChange={e => setNewAlbumTitle(e.target.value)} placeholder="e.g. Midnight Sessions" />
                                    </Field>
                                    <Field label="Album Cover (optional)">
                                        <input type="file" accept="image/*" onChange={e => setNewAlbumCover(e.target.files[0])}
                                            style={{ ...inp, padding: '8px 12px' }}
                                            className="file:mr-3 file:py-1.5 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-primary file:text-black file:cursor-pointer" />
                                    </Field>
                                </div>
                            ) : (
                                <Field label="Select Album">
                                    <select style={sel} value={selectedAlbumId} onChange={e => setSelectedAlbumId(e.target.value)}>
                                        <option value="">Choose an album...</option>
                                        {existingAlbums.map(a => (
                                            <option key={a._id} value={a._id}>{a.title}</option>
                                        ))}
                                    </select>
                                </Field>
                            )}
                        </div>
                    )}

                    {/* ── Single tab ── */}
                    {uploadTab === 'single' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                                <Field label="Single Title">
                                    <input style={inp} value={newAlbumTitle} onChange={e => setNewAlbumTitle(e.target.value)} placeholder="e.g. Summer Breeze" />
                                </Field>
                                <Field label="Single Cover (optional)">
                                    <input type="file" accept="image/*" onChange={e => setNewAlbumCover(e.target.files[0])}
                                        style={{ ...inp, padding: '8px 12px' }}
                                        className="file:mr-3 file:py-1.5 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-primary file:text-black file:cursor-pointer" />
                                </Field>
                            </div>
                        </div>
                    )}

                    {/* ── Shared fields ── */}
                    <Field label="Genre">
                        <select style={sel} value={genre} onChange={e => setGenre(e.target.value)}>
                            {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
                        </select>
                    </Field>

                    <Field label={uploadTab === 'single' ? "Audio File (MP3 / FLAC) — only one selected file will be used" : "Audio Files (MP3 / FLAC) — multiple files supported"}>
                        <input
                            type="file" accept=".mp3,.flac" multiple={uploadTab !== 'single'} required
                            onChange={e => setSongFiles(e.target.files)}
                            style={{ ...inp, padding: '8px 12px' }}
                            className="file:mr-3 file:py-1.5 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-primary file:text-black file:cursor-pointer"
                        />
                        {songFiles.length > 0 && (
                            <p style={{ color: '#b3b3b3', fontSize: 12, marginTop: 4 }}>
                                {songFiles.length} file{songFiles.length > 1 ? 's' : ''} selected: {Array.from(songFiles).map(f => f.name).join(', ')}
                            </p>
                        )}
                    </Field>

                    {uploadStatus && (
                        <div style={{ padding: '12px 16px', borderRadius: 8, fontSize: 14, fontWeight: 600, background: uploadStatus.startsWith('✓') ? 'rgba(30,215,96,0.1)' : 'rgba(241,94,108,0.1)', color: uploadStatus.startsWith('✓') ? '#1ed760' : '#f15e6c', borderLeft: `4px solid ${uploadStatus.startsWith('✓') ? '#1ed760' : '#f15e6c'}` }}>
                            {uploadStatus}
                        </div>
                    )}

                    <button type="submit" disabled={uploading}
                        style={{ background: uploading ? '#3a3a3a' : '#1ed760', color: uploading ? '#b3b3b3' : '#000', border: 'none', borderRadius: 9999, padding: '14px 32px', fontSize: 16, fontWeight: 700, cursor: uploading ? 'not-allowed' : 'pointer', alignSelf: 'flex-start', transition: 'all 0.2s' }}>
                        {uploading ? 'Uploading...' : `Upload ${uploadTab === 'single' ? 'Single' : (songFiles.length > 1 ? `${songFiles.length} Tracks` : 'Track')}`}
                    </button>
                </form>
            </section>

            {/* ── Create Playlist ── */}
            <section style={{ background: '#181818', borderRadius: 12, padding: 28, border: '1px solid #282828' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                    <div>
                        <h2 style={{ fontSize: 20, fontWeight: 700 }}>Create Playlist</h2>
                        <p style={{ color: '#b3b3b3', fontSize: 13, marginTop: 4 }}>Select tracks to group into a new playlist.</p>
                    </div>
                    <button onClick={handleCreatePlaylist} disabled={playlistCreating} style={{ background: '#1ed760', color: '#000', border: 'none', borderRadius: 9999, padding: '10px 24px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
                        {playlistCreating ? 'Creating...' : 'Save Playlist'}
                    </button>
                </div>
                {createPlaylistMsg && (
                    <div style={{ marginBottom: 16, padding: '10px 14px', borderRadius: 6, fontSize: 13, fontWeight: 600, color: createPlaylistMsg.includes('✓') ? '#1ed760' : '#f15e6c', backgroundColor: createPlaylistMsg.includes('✓') ? 'rgba(30,215,96,0.08)' : 'rgba(241,94,108,0.08)', borderLeft: `4px solid ${createPlaylistMsg.includes('✓') ? '#1ed760' : '#f15e6c'}` }}>
                        {createPlaylistMsg}
                    </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <Field label="Playlist Name">
                        <input style={inp} value={newPlaylistName} onChange={e => setNewPlaylistName(e.target.value)} placeholder="e.g. Chill Vibes" />
                    </Field>

                    <Field label="Select Tracks">
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 300, overflowY: 'auto', paddingRight: 8, scrollbarWidth: 'thin', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: 12 }}>
                            {mySongs.length === 0 ? (
                                <div style={{ color: '#b3b3b3', fontSize: 14, fontStyle: 'italic' }}>You haven't uploaded any songs yet.</div>
                            ) : (
                                mySongs.map(song => {
                                    const isSelected = playlistSelectedSongs.includes(song._id);
                                    return (
                                        <div key={song._id} onClick={() => togglePlaylistSong(song._id)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 10px', borderRadius: 6, background: isSelected ? 'rgba(30,215,96,0.1)' : 'transparent', cursor: 'pointer', transition: 'background 0.15s' }}>
                                            <div style={{ width: 18, height: 18, borderRadius: 4, border: `2px solid ${isSelected ? '#1ed760' : '#727272'}`, background: isSelected ? '#1ed760' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                {isSelected && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="3"><polyline points="20 6 9 17 4 12" /></svg>}
                                            </div>
                                            <span style={{ color: isSelected ? '#1ed760' : '#fff', fontWeight: isSelected ? 600 : 400, fontSize: 14 }}>{song.title}</span>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </Field>
                </div>
            </section>
            {/* ── Edit Playlist ── */}
            <section style={{ background: '#181818', borderRadius: 12, padding: 28, border: '1px solid #282828' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                    <div>
                        <h2 style={{ fontSize: 20, fontWeight: 700 }}>Edit My Playlists</h2>
                        <p style={{ color: '#b3b3b3', fontSize: 13, marginTop: 4 }}>Manage songs, cover, and details of your artist playlists.</p>
                    </div>
                </div>

                <Field label="Select Playlist to Edit">
                    <select style={sel} value={editingPlaylistId} onChange={e => handleSelectPlaylistToEdit(e.target.value)}>
                        <option value="">Choose a playlist...</option>
                        {existingPlaylists.map(p => (
                            <option key={p._id} value={p._id}>{p.name}</option>
                        ))}
                    </select>
                </Field>

                {editingPlaylistId && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, marginTop: 24 }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 24 }}>
                            {/* Cover Edit */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                <label style={{ fontSize: 11, fontWeight: 700, color: '#b3b3b3', textTransform: 'uppercase' }}>Cover</label>
                                <div
                                    onClick={() => plCoverRef.current?.click()}
                                    style={{
                                        width: 120, height: 120, borderRadius: 8,
                                        background: plCoverFile
                                            ? `url(${URL.createObjectURL(plCoverFile)}) center/cover`
                                            : (existingPlaylists.find(p => p._id === editingPlaylistId)?.cover_url
                                                ? `url(${BACKEND}${existingPlaylists.find(p => p._id === editingPlaylistId).cover_url}) center/cover`
                                                : 'linear-gradient(135deg,#282828,#404040)'),
                                        cursor: 'pointer', border: '2px solid #333',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        position: 'relative', overflow: 'hidden'
                                    }}
                                >
                                    <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <PencilIcon />
                                    </div>
                                </div>
                                <input ref={plCoverRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => setPlCoverFile(e.target.files[0])} />
                            </div>

                            {/* Info Edit */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                <Field label="Playlist Name">
                                    <input style={inp} value={editPlaylistName} onChange={e => setEditPlaylistName(e.target.value)} />
                                </Field>
                            </div>
                        </div>

                        {/* Songs list with management */}
                        <div>
                            <label style={{ fontSize: 13, fontWeight: 700, color: '#b3b3b3', textTransform: 'uppercase', marginBottom: 10, display: 'block' }}>Manage Songs</label>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, background: '#121212', borderRadius: 8, padding: 8 }}>
                                {editPlaylistSongs.length === 0 ? (
                                    <p style={{ color: '#b3b3b3', fontSize: 13, padding: 12 }}>No songs in this playlist.</p>
                                ) : (
                                    editPlaylistSongs.map((song, idx) => (
                                        <div key={`${song._id}-${idx}`} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 12px', borderRadius: 4, background: '#181818' }}>
                                            <span style={{ color: '#b3b3b3', fontSize: 12, width: 20 }}>{idx + 1}</span>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ color: '#fff', fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{song.title}</div>
                                            </div>
                                            <div style={{ display: 'flex', gap: 6 }}>
                                                <button onClick={() => moveSong(idx, -1)} disabled={idx === 0} style={{ background: 'transparent', border: 'none', color: idx === 0 ? '#444' : '#b3b3b3', cursor: idx === 0 ? 'default' : 'pointer' }}><UpIcon /></button>
                                                <button onClick={() => moveSong(idx, 1)} disabled={idx === editPlaylistSongs.length - 1} style={{ background: 'transparent', border: 'none', color: idx === editPlaylistSongs.length - 1 ? '#444' : '#b3b3b3', cursor: idx === editPlaylistSongs.length - 1 ? 'default' : 'pointer' }}><DownIcon /></button>
                                                <button onClick={() => removeEditSong(idx)} style={{ background: 'transparent', border: 'none', color: '#f15e6c', cursor: 'pointer', marginLeft: 8 }}><TrashIcon /></button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Add songs picker */}
                        <div>
                            <label style={{ fontSize: 13, fontWeight: 700, color: '#b3b3b3', textTransform: 'uppercase', marginBottom: 10, display: 'block' }}>Add Tracks to Playlist</label>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 200, overflowY: 'auto', padding: 8, background: '#121212', borderRadius: 8, scrollbarWidth: 'thin' }}>
                                {mySongs.filter(s => !editPlaylistSongs.find(es => es._id === s._id)).length === 0 ? (
                                    <p style={{ color: '#b3b3b3', fontSize: 13, padding: 8 }}>All your songs are already in this playlist.</p>
                                ) : (
                                    mySongs.filter(s => !editPlaylistSongs.find(es => es._id === s._id)).map(song => (
                                        <div key={song._id} onClick={() => setEditPlaylistSongs([...editPlaylistSongs, song])} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 10px', borderRadius: 6, cursor: 'pointer', transition: 'background 0.15s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                            <div style={{ width: 18, height: 18, borderRadius: 4, border: '2px solid #727272', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <span style={{ color: '#1ed760', fontSize: 18, fontWeight: 900 }}>+</span>
                                            </div>
                                            <span style={{ color: '#fff', fontSize: 14 }}>{song.title}</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {editPlaylistStatus && (
                            <div style={{ padding: '10px 14px', borderRadius: 6, fontSize: 13, fontWeight: 600, color: editPlaylistStatus.includes('✓') ? '#1ed760' : '#f15e6c', background: editPlaylistStatus.includes('✓') ? 'rgba(30,215,96,0.08)' : 'rgba(241,94,108,0.08)' }}>
                                {editPlaylistStatus}
                            </div>
                        )}

                        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                            <button onClick={handleUpdatePlaylist} disabled={playlistUpdating} style={{ background: '#1ed760', color: '#000', border: 'none', borderRadius: 9999, padding: '12px 32px', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>
                                {playlistUpdating ? 'Updating...' : 'Save Changes'}
                            </button>
                            <button onClick={() => setEditingPlaylistId('')} style={{ background: 'transparent', border: '1px solid #727272', borderRadius: 9999, color: '#fff', padding: '12px 24px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
                                Cancel
                            </button>
                            <div style={{ flex: 1 }} />
                            <button onClick={handleDeletePlaylist} disabled={playlistUpdating} style={{ background: 'transparent', color: '#f15e6c', border: '1px solid #f15e6c', borderRadius: 9999, padding: '10px 20px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                                Delete Playlist
                            </button>
                        </div>
                    </div>
                )}
            </section>
        </div>
    );
};

export default ArtistDashboard;
