import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Play, Clock, Shuffle, Heart } from 'lucide-react';
import api from '../api';
import { PlayerContext } from '../context/PlayerContext';
import { AuthContext } from '../context/AuthContext';

const BACKEND = 'http://localhost:8000';

function fmtDuration(secs) {
    if (!secs) return '--:--';
    return `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
}

const PlaylistProfile = () => {
    const { playlistId } = useParams();
    const { playSong } = useContext(PlayerContext);

    const [playlist, setPlaylist] = useState(null);
    const [songs, setSongs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [playingIdx, setPlayingIdx] = useState(null);
    const [isLiked, setIsLiked] = useState(false);
    const { user: currentUser } = useContext(AuthContext);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const res = await api.get(`/playlists/${playlistId}`);
                setPlaylist(res.data);
                setSongs(res.data.songs_data || []);

                if (currentUser) {
                    const meRes = await api.get('/auth/me');
                    if (playlistId.startswith("genre_mix_")) {
                        const genre = playlistId.substring("genre_mix_".length);
                        const favGen = meRes.data.favorites_genre_mixes || [];
                        setIsLiked(favGen.includes(genre));
                    } else {
                        const saved = meRes.data.saved_playlists || [];
                        setIsLiked(saved.includes(playlistId));
                    }
                }
            } catch (err) {
                console.error('Failed to load playlist', err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [playlistId]);

    if (loading) return <div style={{ padding: 32, color: '#b3b3b3' }}>Loading...</div>;
    if (!playlist) return <div style={{ padding: 32, color: '#f15e6c', fontWeight: 700 }}>Playlist not found.</div>;

    const toggleLike = async () => {
        if (!currentUser) return;
        try {
            if (isLiked) {
                await api.delete(`/playlists/${playlistId}/unlike`);
                setIsLiked(false);
            } else {
                await api.post(`/playlists/${playlistId}/like`);
                setIsLiked(true);
            }
        } catch (err) {
            console.error("Failed to toggle like", err);
        }
    };

    const playAll = () => {
        if (songs.length > 0) {
            playSong(songs[0], songs);
        }
    };

    const shuffleList = () => {
        if (songs.length === 0) return;
        const shuffled = [...songs].sort(() => Math.random() - 0.5);
        setSongs(shuffled);
    };

    const totalDuration = songs.reduce((acc, s) => acc + (s.duration || 0), 0);
    const hours = Math.floor(totalDuration / 3600);
    const minutes = Math.floor((totalDuration % 3600) / 60);
    const durationStr = hours > 0 ? `${hours} hr ${minutes} min` : `${minutes} min`;

    // Dynamic background
    const headerBg = 'linear-gradient(to bottom, #d90166, #5e022d)';

    return (
        <div style={{ paddingBottom: 80 }}>
            {/* ── Header ───────────────────────────────────────────── */}
            <div style={{
                background: headerBg,
                padding: '80px 32px 32px',
                display: 'flex', alignItems: 'flex-end', gap: 24,
            }}>
                {/* Cover Art */}
                <div style={{
                    width: 232, height: 232, flexShrink: 0,
                    boxShadow: '0 4px 60px rgba(0,0,0,0.5)',
                    background: playlist.cover_url
                        ? `url(${BACKEND}${playlist.cover_url}) center/cover`
                        : 'linear-gradient(135deg,#3d0a6e,#1a1a5e)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    {!playlist.cover_url && (
                        <svg width="64" height="64" viewBox="0 0 24 24" fill="rgba(255,255,255,0.4)">
                            <path d="M9 18V5l12-2v13M9 18c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zm12-2c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2z" />
                        </svg>
                    )}
                </div>

                {/* Info Text */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>Playlist</span>
                    <h1 style={{
                        fontSize: 'clamp(32px, 6vw, 96px)', fontWeight: 900, color: '#fff',
                        fontFamily: "'Gotham Black', sans-serif", letterSpacing: '-2px',
                        margin: '0 0 8px 0', lineHeight: 1,
                    }}>
                        {playlist.name}
                    </h1>
                    {playlist.description && (
                        <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>{playlist.description}</div>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, color: '#fff', fontWeight: 700, marginTop: 4 }}>
                        <Link to={`/artist/${playlist.owner_id}`} style={{ color: '#fff', textDecoration: 'none' }} className="hover:underline">
                            {playlist.owner_name}
                        </Link>
                        {songs.length > 0 && <span style={{ color: '#fff', fontWeight: 400 }}>• {songs.length} song{songs.length !== 1 ? 's' : ''}, {durationStr}</span>}
                    </div>
                </div>
            </div>

            {/* Gradient bleed into main content */}
            <div style={{
                background: 'linear-gradient(to bottom, rgba(94, 2, 45, 1) 0%, rgba(18, 18, 18, 1) 100%)',
                height: 232, position: 'absolute', left: 0, right: 0, zIndex: -1
            }} />

            {/* ── Action Row ──────────────────────────────────────── */}
            <div style={{ padding: '24px 32px', display: 'flex', alignItems: 'center', gap: 24 }}>
                <button
                    onClick={playAll}
                    disabled={songs.length === 0}
                    style={{
                        width: 56, height: 56, borderRadius: '50%',
                        background: songs.length > 0 ? '#1ed760' : '#3a3a3a',
                        border: 'none', cursor: songs.length > 0 ? 'pointer' : 'default',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'transform 0.15s, background 0.15s',
                        flexShrink: 0,
                    }}
                    title={songs.length > 0 ? "Play playlist" : "No tracks to play"}
                    onMouseEnter={e => { if (songs.length > 0) e.currentTarget.style.transform = 'scale(1.06)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
                >
                    <Play size={26} fill={songs.length > 0 ? '#000' : '#666'} color={songs.length > 0 ? '#000' : '#666'} style={{ marginLeft: 3 }} />
                </button>

                <button
                    onClick={shuffleList}
                    disabled={songs.length === 0}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        cursor: songs.length > 0 ? 'pointer' : 'default',
                        color: songs.length > 0 ? '#1ed760' : '#666',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'transform 0.15s, color 0.15s',
                    }}
                    title={songs.length > 0 ? "Shuffle playlist" : "No tracks to shuffle"}
                    onMouseEnter={e => { if (songs.length > 0) e.currentTarget.style.transform = 'scale(1.1)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
                >
                    <Shuffle size={28} />
                </button>

                {currentUser && (
                    <button
                        onClick={toggleLike}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            color: isLiked ? '#1ed760' : '#b3b3b3',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            transition: 'transform 0.15s, color 0.15s',
                        }}
                        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                    >
                        <Heart size={32} fill={isLiked ? '#1ed760' : 'none'} />
                    </button>
                )}
            </div>

            {/* ── Tracklist ───────────────────────────────────────── */}
            <div style={{ padding: '0 32px' }}>
                {songs.length === 0 ? (
                    <div style={{ color: '#b3b3b3', fontStyle: 'italic', padding: '16px 0' }}>No tracks in this playlist yet.</div>
                ) : (
                    <div>
                        {/* Table Header */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: '40px 1fr 60px',
                            gap: 16, padding: '0 16px 8px',
                            borderBottom: '1px solid rgba(255,255,255,0.1)', marginBottom: 16,
                            color: '#b3b3b3', fontSize: 13, fontWeight: 500, letterSpacing: 1
                        }}>
                            <div style={{ textAlign: 'right' }}>#</div>
                            <div>Title</div>
                            <div style={{ textAlign: 'right', display: 'flex', justifyContent: 'flex-end' }}><Clock size={16} /></div>
                        </div>

                        {/* Tracks */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            {songs.map((song, i) => (
                                <div
                                    key={`${song._id}-${i}`}
                                    onClick={() => { playSong(song, songs); setPlayingIdx(i); }}
                                    style={{
                                        display: 'grid',
                                        gridTemplateColumns: '40px 1fr 60px',
                                        alignItems: 'center', gap: 16,
                                        padding: '10px 16px', borderRadius: 4, cursor: 'pointer',
                                        background: playingIdx === i ? 'rgba(255,255,255,0.1)' : 'transparent',
                                        transition: 'background 0.15s',
                                    }}
                                    onMouseEnter={e => { if (playingIdx !== i) e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
                                    onMouseLeave={e => { if (playingIdx !== i) e.currentTarget.style.background = 'transparent'; }}
                                >
                                    <div style={{ color: playingIdx === i ? '#1ed760' : '#b3b3b3', fontSize: 15, textAlign: 'right' }}>
                                        {i + 1}
                                    </div>
                                    <div style={{ minWidth: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
                                        {/* Cover micro-thumbnail like spotify playlists */}
                                        <div style={{
                                            width: 40, height: 40, borderRadius: 4, flexShrink: 0,
                                            background: song.cover_url
                                                ? `url(${BACKEND}${song.cover_url}) center/cover`
                                                : 'linear-gradient(135deg,#282828,#404040)',
                                        }} />
                                        <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                                            <div style={{ color: playingIdx === i ? '#1ed760' : '#fff', fontWeight: 400, fontSize: 16, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {song.title}
                                            </div>
                                            <Link to={`/artist/${song.artist_id}`} onClick={e => e.stopPropagation()} style={{ color: '#b3b3b3', fontSize: 14, textDecoration: 'none' }} className="hover:underline hover:text-white">
                                                {song.artist_name || 'Unknown Artist'}
                                            </Link>
                                        </div>
                                    </div>
                                    <div style={{ color: '#b3b3b3', fontSize: 14, textAlign: 'right' }}>
                                        {fmtDuration(song.duration)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PlaylistProfile;
