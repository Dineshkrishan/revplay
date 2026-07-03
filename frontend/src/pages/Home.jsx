import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import { PlayerContext } from '../context/PlayerContext';
import { Play } from 'lucide-react';

const BACKEND = 'http://localhost:8000';

function getGreeting() {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return 'Good Morning';
    if (h >= 12 && h < 17) return 'Good Afternoon';
    if (h >= 17 && h < 21) return 'Good Evening';
    return 'Good Night';
}

const HScroll = ({ title, children }) => (
    <section style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 22, fontWeight: 900, marginBottom: 20, color: '#fff' }}>{title}</h2>
        <div style={{
            display: 'flex', gap: 20, overflowX: 'auto', paddingBottom: 12,
            scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.2) transparent',
        }}>
            {children}
        </div>
    </section>
);

/* ── Card variants ───────────────────────────────────────────────── */

const PlaylistCard = ({ playlist, onPlay }) => (
    <div style={{ position: 'relative' }} className="group">
        <Link
            to={`/playlist/${playlist._id}`}
            style={{ minWidth: 160, maxWidth: 160, cursor: 'pointer', flexShrink: 0, textDecoration: 'none', display: 'block' }}
        >
            <div style={{
                width: 160, height: 160, borderRadius: 8,
                background: playlist.cover_url
                    ? `url(${BACKEND}${playlist.cover_url}) center/cover`
                    : 'linear-gradient(135deg,#3d0a6e,#1a1a5e)',
                position: 'relative', marginBottom: 12, overflow: 'hidden',
                boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                transition: 'transform 0.2s',
            }}>
                {!playlist.cover_url && (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="rgba(255,255,255,0.4)">
                            <path d="M9 18V5l12-2v13M9 18c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zm12-2c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2z" />
                        </svg>
                    </div>
                )}
            </div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {playlist.name}
            </div>
            <div style={{ color: '#b3b3b3', fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', lineHeight: 1.4 }}>
                {playlist.description || 'Playlist'}
            </div>
        </Link>
        <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onPlay(); }}
            style={{
                position: 'absolute', top: 108, right: 8, width: 44, height: 44,
                borderRadius: '50%', background: '#1ed760', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                opacity: 0, transform: 'translateY(8px)', transition: 'all 0.2s',
                boxShadow: '0 8px 16px rgba(0,0,0,0.4)', border: 'none', cursor: 'pointer'
            }} className="play-btn"
        >
            <Play size={20} style={{ color: '#000', marginLeft: 2 }} fill="#000" />
        </button>
    </div>
);

const ArtistCard = ({ artist, onPlay }) => {
    const initial = artist.username.charAt(0).toUpperCase();
    return (
        <div style={{ position: 'relative' }} className="group">
            <Link
                to={`/artist/${artist._id}`}
                style={{ minWidth: 140, maxWidth: 140, flexShrink: 0, textAlign: 'center', textDecoration: 'none', display: 'block' }}
            >
                <div style={{
                    width: 140, height: 140, borderRadius: '50%', marginBottom: 12, overflow: 'hidden',
                    background: artist.avatar_url
                        ? `url(${BACKEND}${artist.avatar_url}) center/cover`
                        : 'linear-gradient(135deg,#1ed760,#1a8a3e)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                    transition: 'transform 0.2s', margin: '0 auto 12px',
                }}>
                    {!artist.avatar_url && (
                        <span style={{ fontSize: 48, fontWeight: 900, color: '#000' }}>{initial}</span>
                    )}
                </div>
                <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginBottom: 2 }}>
                    {artist.username}
                </div>
                <div style={{ color: '#b3b3b3', fontSize: 12 }}>Artist</div>
            </Link>
            <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onPlay(); }}
                style={{
                    position: 'absolute', top: 88, right: 8, width: 44, height: 44,
                    borderRadius: '50%', background: '#1ed760', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    opacity: 0, transform: 'translateY(8px)', transition: 'all 0.2s',
                    boxShadow: '0 8px 16px rgba(0,0,0,0.4)', border: 'none', cursor: 'pointer'
                }} className="play-btn"
            >
                <Play size={20} style={{ color: '#000', marginLeft: 2 }} fill="#000" />
            </button>
        </div>
    );
};

const AlbumCard = ({ album, onPlay }) => (
    <div style={{ position: 'relative' }} className="group">
        <Link to={`/album/${album._id}`} style={{ minWidth: 160, maxWidth: 160, flexShrink: 0, textDecoration: 'none', display: 'block' }}>
            <div style={{
                width: 160, height: 160, borderRadius: 8,
                background: album.cover_image_url
                    ? `url(${BACKEND}${album.cover_image_url}) center/cover`
                    : 'linear-gradient(135deg,#282828,#404040)',
                position: 'relative', marginBottom: 12, overflow: 'hidden',
                boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                transition: 'transform 0.2s',
            }}>
                {!album.cover_image_url && (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="rgba(255,255,255,0.3)">
                            <path d="M12 2a10 10 0 100 20A10 10 0 0012 2zm0 14a4 4 0 110-8 4 4 0 010 8zm0-6a2 2 0 100 4 2 2 0 000-4z" />
                        </svg>
                    </div>
                )}
            </div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {album.title}
            </div>
            <div style={{ color: '#b3b3b3', fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {album.artist_name || 'Artist'}
            </div>
        </Link>
        <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onPlay(); }}
            style={{
                position: 'absolute', top: 108, right: 8, width: 44, height: 44,
                borderRadius: '50%', background: '#1ed760', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                opacity: 0, transform: 'translateY(8px)', transition: 'all 0.2s',
                boxShadow: '0 8px 16px rgba(0,0,0,0.4)', border: 'none', cursor: 'pointer'
            }} className="play-btn"
        >
            <Play size={20} style={{ color: '#000', marginLeft: 2 }} fill="#000" />
        </button>
    </div>
);

/* ── Main Component ──────────────────────────────────────────────── */

const Home = () => {
    const { user } = useContext(AuthContext);
    const { playSong } = useContext(PlayerContext);
    const [playlists, setPlaylists] = useState([]);
    const [genreMixes, setGenreMixes] = useState([]);
    const [artists, setArtists] = useState([]);
    const [albums, setAlbums] = useState([]);
    const [loading, setLoading] = useState(true);

    const handlePlayItem = async (item, type) => {
        try {
            let songsToPlay = [];
            if (type === 'playlist' || type === 'genre_mix') {
                const res = await api.get(`/playlists/${item._id || item.id}`);
                songsToPlay = res.data.songs_data || [];
            } else if (type === 'album') {
                const res = await api.get(`/songs?album_id=${item._id || item.id}`);
                songsToPlay = res.data || [];
            } else if (type === 'artist') {
                const res = await api.get(`/users/artists/${item._id || item.id}`);
                songsToPlay = res.data.pinned_songs_data || [];
            }

            if (songsToPlay.length > 0) {
                playSong(songsToPlay[0], songsToPlay);
            }
        } catch (err) {
            console.error("Failed to play home item", err);
        }
    };

    useEffect(() => {
        const load = async () => {
            try {
                const [plRes, genresRes, artRes, albRes] = await Promise.all([
                    api.get('/playlists'),
                    api.get('/playlists/genres'),
                    api.get('/users/artists'),
                    api.get('/albums'),
                ]);
                setPlaylists(plRes.data);
                setGenreMixes(genresRes.data);
                setArtists(artRes.data);
                setAlbums(albRes.data);
            } catch (err) {
                console.error('Home load error', err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    if (loading) return (
        <div style={{ padding: '24px', color: '#b3b3b3' }}>Loading...</div>
    );

    return (
        <div style={{ padding: '0 24px 80px' }}>
            {/* Greeting */}
            <h1 style={{
                fontSize: 48, fontWeight: 900, color: '#fff',
                marginBottom: 40, paddingTop: 8,
                fontFamily: "'Gotham Black', sans-serif",
                letterSpacing: '-1px',
            }}>
                {getGreeting()}{user ? `, ${user.username}` : ''}
            </h1>

            {/* Genre Mixes */}
            {genreMixes.length > 0 && (
                <HScroll title="Genre Mixes">
                    {genreMixes.map(mix => (
                        <PlaylistCard key={mix._id} playlist={mix} onPlay={() => handlePlayItem(mix, 'genre_mix')} />
                    ))}
                </HScroll>
            )}

            {/* Artist Playlists */}
            {playlists.length > 0 && (
                <HScroll title="Artist Playlists">
                    {playlists.map(pl => (
                        <PlaylistCard key={pl._id} playlist={pl} onPlay={() => handlePlayItem(pl, 'playlist')} />
                    ))}
                </HScroll>
            )}

            {/* Artists */}
            {artists.length > 0 && (
                <HScroll title="Artists">
                    {artists.map(a => (
                        <ArtistCard key={a._id} artist={a} onPlay={() => handlePlayItem(a, 'artist')} />
                    ))}
                </HScroll>
            )}

            {/* Albums */}
            {albums.filter(a => a.album_type !== 'single').length > 0 && (
                <HScroll title="Albums">
                    {albums.filter(a => a.album_type !== 'single').map(al => (
                        <AlbumCard key={al._id} album={al} onPlay={() => handlePlayItem(al, 'album')} />
                    ))}
                </HScroll>
            )}

            {/* Singles & EPs */}
            {albums.filter(a => a.album_type === 'single').length > 0 && (
                <HScroll title="Singles & EPs">
                    {albums.filter(a => a.album_type === 'single').map(al => (
                        <AlbumCard key={al._id} album={al} onPlay={() => handlePlayItem(al, 'album')} />
                    ))}
                </HScroll>
            )}

            {/* Empty state */}
            {playlists.length === 0 && genreMixes.length === 0 && artists.length === 0 && albums.length === 0 && (
                <div style={{ textAlign: 'center', color: '#b3b3b3', paddingTop: 80 }}>
                    <p style={{ fontSize: 18, marginBottom: 8 }}>Nothing here yet.</p>
                    <p style={{ fontSize: 14 }}>Artists can upload music from their dashboard.</p>
                </div>
            )}

            <style>{`
                .group:hover .play-btn {
                    opacity: 1 !important;
                    transform: translateY(0) !important;
                }
                .group:hover > div:first-child {
                    transform: scale(1.03);
                }
            `}</style>
        </div>
    );
};

export default Home;
