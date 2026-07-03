import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Play, Clock, Shuffle } from 'lucide-react';
import api from '../api';
import { PlayerContext } from '../context/PlayerContext';
import { AuthContext } from '../context/AuthContext';

const BACKEND = 'http://localhost:8000';

function fmtListeners(n) {
    if (!n) return null;
    return n.toLocaleString() + ' monthly listeners';
}

function fmtDuration(secs) {
    if (!secs) return '--:--';
    return `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
}

function fmtPlays(n) {
    if (!n && n !== 0) return '';
    if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + 'B';
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
    if (n >= 1_000) return n.toLocaleString();
    return String(n);
}

const HScroll = ({ title, children }) => (
    <section style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 22, fontWeight: 900, marginBottom: 20, color: '#fff' }}>{title}</h2>
        <div style={{ display: 'flex', gap: 20, overflowX: 'auto', paddingBottom: 12, scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.2) transparent' }}>
            {children}
        </div>
    </section>
);

const ArtistProfile = () => {
    const { artistId } = useParams();
    const { playSong } = useContext(PlayerContext);

    const [artist, setArtist] = useState(null);
    const [albums, setAlbums] = useState([]);
    const [playlists, setPlaylists] = useState([]);
    const [loading, setLoading] = useState(true);
    const [playingIdx, setPlayingIdx] = useState(null);
    const [isFollowing, setIsFollowing] = useState(false);
    const { user: currentUser } = useContext(AuthContext);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const [artRes, albRes, plRes] = await Promise.all([
                    api.get(`/users/artists/${artistId}`),
                    api.get(`/albums?artist_id=${artistId}`),  // filtered by artist
                    api.get(`/playlists?owner_id=${artistId}`),
                ]);
                setArtist(artRes.data);
                setAlbums(albRes.data);
                setPlaylists(plRes.data);

                if (currentUser) {
                    const meRes = await api.get('/auth/me');
                    const followed = meRes.data.followed_artists || [];
                    setIsFollowing(followed.includes(artistId));
                }
            } catch (err) {
                console.error('Failed to load artist profile', err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [artistId]);

    if (loading) return <div style={{ padding: 32, color: '#b3b3b3' }}>Loading...</div>;
    if (!artist) return <div style={{ padding: 32, color: '#f15e6c', fontWeight: 700 }}>Artist not found.</div>;

    const pinnedSongs = artist?.pinned_songs_data || [];

    const playAll = () => {
        if (pinnedSongs.length > 0) {
            playSong(pinnedSongs[0], pinnedSongs);
        }
    };

    const shuffleList = () => {
        if (!artist || pinnedSongs.length === 0) return;
        const shuffled = [...pinnedSongs].sort(() => Math.random() - 0.5);
        setArtist({ ...artist, pinned_songs_data: shuffled });
    };

    const toggleFollow = async () => {
        if (!currentUser) return;
        try {
            if (isFollowing) {
                await api.post(`/users/unfollow/${artistId}`);
                setIsFollowing(false);
            } else {
                await api.post(`/users/follow/${artistId}`);
                setIsFollowing(true);
            }
        } catch (err) {
            console.error("Failed to toggle follow", err);
        }
    };

    const backdropStyle = artist?.backdrop_url
        ? { backgroundImage: `url(${BACKEND}${artist.backdrop_url})`, backgroundSize: 'cover', backgroundPosition: 'center top' }
        : { background: 'linear-gradient(160deg, #1a0533 0%, #0a1a3e 60%, #121212 100%)' };

    return (
        <div style={{ paddingBottom: 80 }}>
            {/* ── Hero / Backdrop ──────────────────────────────────── */}
            <div style={{ ...backdropStyle, position: 'relative', height: 340, minHeight: 260 }}>
                {/* Dark gradient overlay */}
                <div style={{
                    position: 'absolute', inset: 0,
                    background: 'linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(18,18,18,0.7) 70%, #121212 100%)',
                }} />
                {/* Artist name + listeners */}
                <div style={{ position: 'absolute', bottom: 32, left: 32, right: 32 }}>
                    <h1 style={{
                        fontSize: 'clamp(48px, 8vw, 80px)', fontWeight: 900, color: '#fff',
                        fontFamily: "'Gotham Black', sans-serif", letterSpacing: '-2px',
                        margin: 0, lineHeight: 1, textShadow: '0 2px 20px rgba(0,0,0,0.7)',
                    }}>
                        {artist?.username || 'Artist'}
                    </h1>
                    {artist?.monthly_listeners && (
                        <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 16, marginTop: 8, fontWeight: 500 }}>
                            {fmtListeners(artist.monthly_listeners)}
                        </p>
                    )}
                </div>
            </div>

            {/* ── Action Row ──────────────────────────────────────── */}
            <div style={{ padding: '24px 32px 8px', display: 'flex', alignItems: 'center', gap: 20 }}>
                <button
                    onClick={playAll}
                    disabled={pinnedSongs.length === 0}
                    style={{
                        width: 56, height: 56, borderRadius: '50%',
                        background: pinnedSongs.length > 0 ? '#1ed760' : '#3a3a3a',
                        border: 'none', cursor: pinnedSongs.length > 0 ? 'pointer' : 'default',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'transform 0.15s, background 0.15s', boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
                        flexShrink: 0,
                    }}
                    title="Play top songs"
                    onMouseEnter={e => { if (pinnedSongs.length > 0) e.currentTarget.style.transform = 'scale(1.06)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
                >
                    <Play size={26} fill={pinnedSongs.length > 0 ? '#000' : '#666'} color={pinnedSongs.length > 0 ? '#000' : '#666'} style={{ marginLeft: 3 }} />
                </button>

                <button
                    onClick={shuffleList}
                    disabled={pinnedSongs.length === 0}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        cursor: pinnedSongs.length > 0 ? 'pointer' : 'default',
                        color: pinnedSongs.length > 0 ? '#1ed760' : '#666',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'transform 0.15s, color 0.15s',
                    }}
                    title={pinnedSongs.length > 0 ? "Shuffle top songs" : "No tracks to shuffle"}
                    onMouseEnter={e => { if (pinnedSongs.length > 0) e.currentTarget.style.transform = 'scale(1.1)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
                >
                    <Shuffle size={28} />
                </button>

                {currentUser && currentUser.id !== artistId && (
                    <button
                        onClick={toggleFollow}
                        style={{
                            padding: '6px 16px',
                            borderRadius: '500px',
                            border: isFollowing ? '1px solid #727272' : '1px solid #fff',
                            background: 'transparent',
                            color: '#fff',
                            fontSize: 14,
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '1px',
                            cursor: 'pointer',
                            marginLeft: 8,
                            transition: 'transform 0.15s, border-color 0.1s'
                        }}
                        onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.04)'; e.currentTarget.style.borderColor = '#fff'; }}
                        onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; if (isFollowing) e.currentTarget.style.borderColor = '#727272'; }}
                    >
                        {isFollowing ? 'Following' : 'Follow'}
                    </button>
                )}
            </div>

            <div style={{ padding: '0 32px' }}>

                {/* ── Popular (pinned songs) ───────────────────────── */}
                {pinnedSongs.length > 0 && (
                    <section style={{ marginBottom: 48 }}>
                        <h2 style={{ fontSize: 22, fontWeight: 900, marginBottom: 16, color: '#fff' }}>Popular</h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            {pinnedSongs.map((song, i) => (
                                <div
                                    key={song._id}
                                    onClick={() => { playSong(song, pinnedSongs); setPlayingIdx(i); }}
                                    style={{
                                        display: 'grid',
                                        gridTemplateColumns: '36px 48px 1fr 64px',
                                        alignItems: 'center', gap: 16,
                                        padding: '8px 12px', borderRadius: 6, cursor: 'pointer',
                                        background: playingIdx === i ? 'rgba(255,255,255,0.1)' : 'transparent',
                                        transition: 'background 0.15s',
                                    }}
                                    onMouseEnter={e => { if (playingIdx !== i) e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
                                    onMouseLeave={e => { if (playingIdx !== i) e.currentTarget.style.background = 'transparent'; }}
                                >
                                    {/* Index */}
                                    <span style={{ color: playingIdx === i ? '#1ed760' : '#b3b3b3', fontSize: 15, textAlign: 'right', fontWeight: playingIdx === i ? 700 : 400 }}>
                                        {i + 1}
                                    </span>
                                    {/* Cover */}
                                    <div style={{
                                        width: 48, height: 48, borderRadius: 4, flexShrink: 0,
                                        background: song.cover_url
                                            ? `url(${BACKEND}${song.cover_url}) center/cover`
                                            : 'linear-gradient(135deg,#282828,#404040)',
                                    }} />
                                    {/* Title */}
                                    <div style={{ minWidth: 0 }}>
                                        <div style={{ color: playingIdx === i ? '#1ed760' : '#fff', fontWeight: 600, fontSize: 15, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {song.title}
                                        </div>
                                    </div>
                                    {/* Duration */}
                                    <div style={{ color: '#b3b3b3', fontSize: 14, textAlign: 'right' }}>
                                        {fmtDuration(song.duration)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* ── Discography ─────────────────────────────────── */}
                {albums.length > 0 && (
                    <HScroll title="Discography">
                        {albums.map(al => (
                            <Link key={al._id} to={`/album/${al._id}`} style={{ minWidth: 160, maxWidth: 160, flexShrink: 0, textDecoration: 'none', display: 'block' }} className="group">
                                <div style={{
                                    width: 160, height: 160, borderRadius: 8, marginBottom: 12, overflow: 'hidden',
                                    background: al.cover_image_url
                                        ? `url(${BACKEND}${al.cover_image_url}) center/cover`
                                        : 'linear-gradient(135deg,#282828,#404040)',
                                    boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                                    transition: 'transform 0.2s', margin: '0 auto 12px'
                                }} />
                                <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {al.title}
                                </div>
                                <div style={{ color: '#b3b3b3', fontSize: 12 }}>
                                    {al.release_date ? new Date(al.release_date).getFullYear() : ''} • {al.album_type === 'single' ? 'Single' : 'Album'}
                                </div>
                            </Link>
                        ))}
                    </HScroll>
                )}

                {/* ── Play some {name} ─────────────────────────────── */}
                {playlists.length > 0 && (
                    <HScroll title={`Play some ${artist?.username || 'Artist'}`}>
                        {playlists.map(pl => (
                            <Link to={`/playlist/${pl._id}`} key={pl._id} style={{ minWidth: 160, maxWidth: 160, flexShrink: 0, textDecoration: 'none', display: 'block' }} className="group">
                                <div style={{
                                    width: 160, height: 160, borderRadius: 8, marginBottom: 12, overflow: 'hidden',
                                    background: pl.cover_url
                                        ? `url(${BACKEND}${pl.cover_url}) center/cover`
                                        : 'linear-gradient(135deg,#3d0a6e,#1a1a5e)',
                                    boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}>
                                    {!pl.cover_url && (
                                        <svg width="48" height="48" viewBox="0 0 24 24" fill="rgba(255,255,255,0.4)">
                                            <path d="M9 18V5l12-2v13M9 18c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zm12-2c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2z" />
                                        </svg>
                                    )}
                                </div>
                                <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {pl.name}
                                </div>
                                <div style={{ color: '#b3b3b3', fontSize: 12 }}>
                                    {pl.description || 'Playlist'}
                                </div>
                            </Link>
                        ))}
                    </HScroll>
                )}

                {/* Empty state */}
                {pinnedSongs.length === 0 && albums.length === 0 && playlists.length === 0 && (
                    <div style={{ textAlign: 'center', color: '#b3b3b3', padding: '64px 0' }}>
                        <p style={{ fontSize: 16 }}>This artist hasn't uploaded any music yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ArtistProfile;
