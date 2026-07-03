import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Play, Clock, Heart } from 'lucide-react';
import api from '../api';
import { PlayerContext } from '../context/PlayerContext';
import { AuthContext } from '../context/AuthContext';

const BACKEND = 'http://localhost:8000';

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

const HScroll = ({ title, children, cta }) => (
    <section style={{ marginTop: 40, marginBottom: 40 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20 }}>
            <h2 style={{ fontSize: 22, fontWeight: 900, color: '#fff' }}>{title}</h2>
            {cta && <span style={{ color: '#b3b3b3', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>{cta}</span>}
        </div>
        <div style={{ display: 'flex', gap: 20, overflowX: 'auto', paddingBottom: 12, scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.2) transparent' }}>
            {children}
        </div>
    </section>
);

const AlbumProfile = () => {
    const { albumId } = useParams();
    const { playSong } = useContext(PlayerContext);

    const [album, setAlbum] = useState(null);
    const [artist, setArtist] = useState(null);
    const [songs, setSongs] = useState([]);
    const [moreAlbums, setMoreAlbums] = useState([]);
    const [loading, setLoading] = useState(true);
    const [playingIdx, setPlayingIdx] = useState(null);
    const [isLiked, setIsLiked] = useState(false);
    const { user: currentUser } = useContext(AuthContext);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                // 1. Get album details
                const albRes = await api.get(`/albums/${albumId}`);
                const albData = albRes.data;
                setAlbum(albData);

                // 2. Get tracks and artist info in parallel
                const [songsRes, artRes, moreRes] = await Promise.all([
                    api.get(`/songs?album_id=${albumId}`),
                    api.get(`/users/artists/${albData.artist_id}`).catch(() => ({ data: null })), // might not be an artist profile but fallback is ok
                    api.get(`/albums?artist_id=${albData.artist_id}`)
                ]);

                setSongs(songsRes.data);
                if (artRes.data) setArtist(artRes.data);

                // Filter out the current album from the "More by..." section
                setMoreAlbums(moreRes.data.filter(a => a._id !== albumId));

                if (currentUser) {
                    const meRes = await api.get('/auth/me');
                    const saved = meRes.data.saved_albums || [];
                    setIsLiked(saved.includes(albumId));
                }

            } catch (err) {
                console.error('Failed to load album profile', err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [albumId]);

    if (loading) return <div style={{ padding: 32, color: '#b3b3b3' }}>Loading...</div>;
    if (!album) return <div style={{ padding: 32, color: '#f15e6c', fontWeight: 700 }}>Album not found.</div>;

    const playAll = () => {
        if (songs.length > 0) {
            playSong(songs[0], songs);
        }
    };

    const toggleLike = async () => {
        if (!currentUser) return;
        try {
            if (isLiked) {
                await api.delete(`/albums/${albumId}/unlike`);
                setIsLiked(false);
            } else {
                await api.post(`/albums/${albumId}/like`);
                setIsLiked(true);
            }
        } catch (err) {
            console.error("Failed to toggle like", err);
        }
    };

    const releaseYear = album.release_date ? new Date(album.release_date).getFullYear() : '';
    const totalDuration = songs.reduce((acc, s) => acc + (s.duration || 0), 0);
    const hours = Math.floor(totalDuration / 3600);
    const minutes = Math.floor((totalDuration % 3600) / 60);
    const durationStr = hours > 0 ? `${hours} hr ${minutes} min` : `${minutes} min`;

    // Dynamic background based on cover presence (Spotify usually extracts dominant color, we use a fixed gradient)
    const headerBg = 'linear-gradient(to bottom, #722709, #311104)';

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
                    background: album.cover_image_url
                        ? `url(${BACKEND}${album.cover_image_url}) center/cover`
                        : 'linear-gradient(135deg,#282828,#404040)',
                }} />

                {/* Info Text */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>Album</span>
                    <h1 style={{
                        fontSize: 'clamp(32px, 6vw, 96px)', fontWeight: 900, color: '#fff',
                        fontFamily: "'Gotham Black', sans-serif", letterSpacing: '-2px',
                        margin: '0 0 8px 0', lineHeight: 1,
                    }}>
                        {album.title}
                    </h1>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, color: '#fff', fontWeight: 700 }}>
                        {artist && artist.avatar_url && (
                            <div style={{
                                width: 24, height: 24, borderRadius: '50%',
                                background: `url(${BACKEND}${artist.avatar_url}) center/cover`
                            }} />
                        )}
                        <Link to={`/artist/${album.artist_id}`} style={{ color: '#fff', textDecoration: 'none' }} className="hover:underline">
                            {album.artist_name}
                        </Link>
                        {releaseYear && <span style={{ color: '#fff', fontWeight: 400 }}>• {releaseYear}</span>}
                        {songs.length > 0 && <span style={{ color: '#fff', fontWeight: 400 }}>• {songs.length} song{songs.length !== 1 ? 's' : ''}, {durationStr}</span>}
                    </div>
                </div>
            </div>

            {/* Gradient bleed into main content */}
            <div style={{
                background: 'linear-gradient(to bottom, rgba(49, 17, 4, 1) 0%, rgba(18, 18, 18, 1) 100%)',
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
                    title={songs.length > 0 ? "Play album" : "No tracks to play"}
                    onMouseEnter={e => { if (songs.length > 0) e.currentTarget.style.transform = 'scale(1.06)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
                >
                    <Play size={26} fill={songs.length > 0 ? '#000' : '#666'} color={songs.length > 0 ? '#000' : '#666'} style={{ marginLeft: 3 }} />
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
                    <div style={{ color: '#b3b3b3', fontStyle: 'italic', padding: '16px 0' }}>No tracks in this album yet.</div>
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
                                    key={song._id}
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
                                    <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                                        <div style={{ color: playingIdx === i ? '#1ed760' : '#fff', fontWeight: 400, fontSize: 16, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {song.title}
                                        </div>
                                        {/* Show artist name underneath to match Spotify album view */}
                                        <Link to={`/artist/${album.artist_id}`} onClick={e => e.stopPropagation()} style={{ color: '#b3b3b3', fontSize: 14, textDecoration: 'none' }} className="hover:underline hover:text-white">
                                            {album.artist_name}
                                        </Link>
                                    </div>
                                    <div style={{ color: '#b3b3b3', fontSize: 14, textAlign: 'right' }}>
                                        {fmtDuration(song.duration)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ── More by {artist} ────────────────────────────── */}
                {moreAlbums.length > 0 && (
                    <HScroll title={`More by ${album.artist_name}`} cta="See discography">
                        {moreAlbums.map(al => (
                            <Link key={al._id} to={`/album/${al._id}`} style={{ minWidth: 160, maxWidth: 160, flexShrink: 0, textDecoration: 'none', display: 'block' }} className="group">
                                <div style={{
                                    width: 160, height: 160, borderRadius: 8, marginBottom: 12, overflow: 'hidden',
                                    background: al.cover_image_url
                                        ? `url(${BACKEND}${al.cover_image_url}) center/cover`
                                        : 'linear-gradient(135deg,#282828,#404040)',
                                    boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                                    transition: 'transform 0.2s', margin: '0 auto 12px'
                                }}></div>
                                <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {al.title}
                                </div>
                                <div style={{ color: '#b3b3b3', fontSize: 12 }}>
                                    {al.release_date ? new Date(al.release_date).getFullYear() : ''}
                                </div>
                            </Link>
                        ))}
                    </HScroll>
                )}
            </div>
        </div>
    );
};

export default AlbumProfile;
