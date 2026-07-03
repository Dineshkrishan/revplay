import React, { useState, useEffect, useContext } from 'react';
import { Search as SearchIcon, Play, Heart, Clock } from 'lucide-react';
import { PlayerContext } from '../context/PlayerContext';
import { Link } from 'react-router-dom';
import api from '../api';

const BACKEND = 'http://localhost:8000';

function fmtDuration(secs) {
    if (!secs) return '--:--';
    return `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
}

/* ── Same HScroll as Home.jsx ─────────────────────────────────────── */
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

/* ── Genre card — exactly like AlbumCard in Home.jsx ─────────────── */
const GenreCard = ({ genre, onPlay }) => (
    <div style={{ position: 'relative' }} className="group">
        <Link
            to={`/playlist/${genre._id}`}
            style={{ minWidth: 160, maxWidth: 160, flexShrink: 0, textDecoration: 'none', display: 'block' }}
        >
            <div style={{
                width: 160, height: 160, borderRadius: 8,
                background: genre.cover_url
                    ? `url(${BACKEND}${genre.cover_url}) center/cover`
                    : 'linear-gradient(135deg,#3d0a6e,#1a1a5e)',
                position: 'relative', marginBottom: 12, overflow: 'hidden',
                boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                transition: 'transform 0.2s',
            }} />
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {genre.name.replace(' Mix', '')}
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
        <Link
            to={`/album/${album._id}`}
            style={{ minWidth: 160, maxWidth: 160, flexShrink: 0, textDecoration: 'none', display: 'block' }}
        >
            <div style={{
                width: 160, height: 160, borderRadius: 8,
                background: album.cover_image_url
                    ? `url(${BACKEND}${album.cover_image_url}) center/cover`
                    : 'linear-gradient(135deg,#282828,#404040)',
                position: 'relative', marginBottom: 12, overflow: 'hidden',
                boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                transition: 'transform 0.2s',
            }} />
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
            <div style={{ color: '#b3b3b3', fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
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

/* ── Main Search Page ─────────────────────────────────────────────── */
const Search = () => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState({ songs: [], artists: [], albums: [], playlists: [] });
    const [loading, setLoading] = useState(false);
    const [favorites, setFavorites] = useState([]);
    const [genres, setGenres] = useState([]);
    const { playSong } = useContext(PlayerContext);
    const [playingIdx, setPlayingIdx] = useState(null);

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
            console.error("Failed to play search item", err);
        }
    };

    useEffect(() => {
        const loadInitialData = async () => {
            try {
                const favRes = await api.get('/users/favorites');
                setFavorites(favRes.data.map(s => s._id));
            } catch (err) { }
            try {
                const genresRes = await api.get('/playlists/genres');
                setGenres(genresRes.data);
            } catch (err) { }
        };
        loadInitialData();
    }, []);

    const toggleFavorite = async (songId) => {
        try {
            if (favorites.includes(songId)) {
                await api.delete(`/users/favorites/${songId}`);
                setFavorites(prev => prev.filter(id => id !== songId));
            } else {
                await api.post(`/users/favorites/${songId}`);
                setFavorites(prev => [...prev, songId]);
            }
        } catch (err) { console.error(err); }
    };

    useEffect(() => {
        const timer = setTimeout(async () => {
            if (query.trim()) {
                setLoading(true);
                try {
                    const res = await api.get(`/search?keyword=${encodeURIComponent(query)}`);
                    setResults({
                        songs: res.data.songs || [],
                        artists: res.data.artists || [],
                        albums: res.data.albums || [],
                        playlists: res.data.playlists || []
                    });
                } catch (err) {
                    console.error('Search failed', err);
                } finally {
                    setLoading(false);
                }
            } else {
                setResults({ songs: [], artists: [], albums: [], playlists: [] });
                setPlayingIdx(null);
            }
        }, 400);
        return () => clearTimeout(timer);
    }, [query]);

    const hasResults = results.songs.length > 0 || results.artists.length > 0 || results.albums.length > 0 || results.playlists.length > 0;

    return (
        <div style={{ padding: '0 24px 80px' }}>
            {/* Search Bar */}
            <div style={{
                padding: '24px 0',
                position: 'sticky',
                top: 0,
                zIndex: 10,
                display: 'flex',
                justifyContent: 'center',
            }}>
                <div style={{ position: 'relative', width: '100%', maxWidth: 480 }}>
                    <SearchIcon size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#b3b3b3', pointerEvents: 'none' }} />
                    <input
                        type="text"
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder="What do you want to listen to?"
                        style={{
                            width: '100%', background: '#242424', border: 'none', borderRadius: 24,
                            color: '#fff', fontSize: 14, fontWeight: 500,
                            padding: '12px 16px 12px 42px', outline: 'none',
                            boxSizing: 'border-box',
                        }}
                        onFocus={e => e.target.style.background = '#2a2a2a'}
                        onBlur={e => e.target.style.background = '#242424'}
                    />
                </div>
            </div>

            {/* Browse All (no query) */}
            {!query && (
                <section>
                    <h2 style={{ fontSize: 22, fontWeight: 900, marginBottom: 20, color: '#fff' }}>Browse all</h2>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
                        {genres.map(genre => (
                            <GenreCard key={genre._id} genre={genre} onPlay={() => handlePlayItem(genre, 'genre_mix')} />
                        ))}
                        {genres.length === 0 && (
                            <div style={{ color: '#b3b3b3' }}>No genres found.</div>
                        )}
                    </div>
                </section>
            )}

            {/* Searching spinner */}
            {query && loading && (
                <div style={{ color: '#b3b3b3', padding: '16px 0' }}>Searching...</div>
            )}

            {/* Results */}
            {query && !loading && (
                <>
                    {/* Songs — exactly like PlaylistProfile tracklist */}
                    {results.songs.length > 0 && (
                        <section style={{ marginBottom: 40 }}>
                            <h2 style={{ fontSize: 22, fontWeight: 900, marginBottom: 20, color: '#fff' }}>Songs</h2>

                            {/* Table header */}
                            <div style={{
                                display: 'grid', gridTemplateColumns: '40px 1fr 80px',
                                gap: 16, padding: '0 16px 8px',
                                borderBottom: '1px solid rgba(255,255,255,0.1)', marginBottom: 8,
                                color: '#b3b3b3', fontSize: 13, fontWeight: 500, letterSpacing: 1,
                                maxWidth: 800,
                            }}>
                                <div style={{ textAlign: 'right' }}>#</div>
                                <div>Title</div>
                                <div style={{ display: 'flex', justifyContent: 'flex-end' }}><Clock size={16} /></div>
                            </div>

                            {/* Rows */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 800 }}>
                                {results.songs.map((song, i) => (
                                    <div
                                        key={song._id}
                                        onClick={() => { playSong(song, results.songs); setPlayingIdx(i); }}
                                        style={{
                                            display: 'grid', gridTemplateColumns: '40px 1fr 80px',
                                            alignItems: 'center', gap: 16,
                                            padding: '10px 16px', borderRadius: 4, cursor: 'pointer',
                                            background: playingIdx === i ? 'rgba(255,255,255,0.1)' : 'transparent',
                                            transition: 'background 0.15s',
                                        }}
                                        onMouseEnter={e => { if (playingIdx !== i) e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
                                        onMouseLeave={e => { if (playingIdx !== i) e.currentTarget.style.background = 'transparent'; }}
                                        className="group"
                                    >
                                        {/* Track number / play icon */}
                                        <div style={{ color: playingIdx === i ? '#1ed760' : '#b3b3b3', fontSize: 15, textAlign: 'right' }}>
                                            <span className="group-hover:hidden block">{i + 1}</span>
                                            <span className="hidden group-hover:flex items-center justify-end">
                                                <Play size={15} fill="currentColor" />
                                            </span>
                                        </div>

                                        {/* Cover + title + artist */}
                                        <div style={{ minWidth: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
                                            <div style={{
                                                width: 40, height: 40, borderRadius: 4, flexShrink: 0,
                                                background: song.cover_url
                                                    ? `url(${BACKEND}${song.cover_url}) center/cover`
                                                    : 'linear-gradient(135deg,#282828,#404040)',
                                            }} />
                                            <div style={{ minWidth: 0 }}>
                                                <div style={{
                                                    color: playingIdx === i ? '#1ed760' : '#fff',
                                                    fontWeight: 400, fontSize: 16,
                                                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                                                }}>
                                                    {song.title}
                                                </div>
                                                <Link
                                                    to={`/artist/${song.artist_id}`}
                                                    onClick={e => e.stopPropagation()}
                                                    style={{ color: '#b3b3b3', fontSize: 14, textDecoration: 'none' }}
                                                    className="hover:underline hover:text-white"
                                                >
                                                    {song.artist_name || 'Unknown Artist'}
                                                </Link>
                                            </div>
                                        </div>

                                        {/* Heart + duration */}
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10, color: '#b3b3b3', fontSize: 14 }}>
                                            <button
                                                onClick={e => { e.stopPropagation(); toggleFavorite(song._id); }}
                                                className="opacity-0 group-hover:opacity-100 transition-opacity"
                                                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                                            >
                                                <Heart
                                                    size={16}
                                                    style={{
                                                        fill: favorites.includes(song._id) ? '#1ed760' : 'none',
                                                        color: favorites.includes(song._id) ? '#1ed760' : '#b3b3b3',
                                                    }}
                                                />
                                            </button>
                                            <span>{fmtDuration(song.duration)}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Artists */}
                    {results.artists.length > 0 && (
                        <HScroll title="Artists">
                            {results.artists.map(a => <ArtistCard key={a._id} artist={a} onPlay={() => handlePlayItem(a, 'artist')} />)}
                        </HScroll>
                    )}

                    {/* Albums */}
                    {results.albums.length > 0 && (
                        <HScroll title="Albums">
                            {results.albums.map(a => <AlbumCard key={a._id} album={a} onPlay={() => handlePlayItem(a, 'album')} />)}
                        </HScroll>
                    )}

                    {/* Playlists */}
                    {results.playlists.length > 0 && (
                        <HScroll title="Playlists">
                            {results.playlists.map(p => <PlaylistCard key={p._id} playlist={p} onPlay={() => handlePlayItem(p, 'playlist')} />)}
                        </HScroll>
                    )}

                    {/* No results */}
                    {!hasResults && (
                        <div style={{ textAlign: 'center', paddingTop: 80, color: '#b3b3b3' }}>
                            <h3 style={{ color: '#fff', fontSize: 20, fontWeight: 700, marginBottom: 8 }}>
                                No results found for "{query}"
                            </h3>
                            <p>Check your spelling or try different keywords.</p>
                        </div>
                    )}
                </>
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

export default Search;
