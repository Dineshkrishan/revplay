import React, { useState, useEffect, useContext } from 'react';
import { Play, Heart } from 'lucide-react';
import api from '../api';
import { PlayerContext } from '../context/PlayerContext';

const LikedSongs = () => {
    const [songs, setSongs] = useState([]);
    const [loading, setLoading] = useState(true);
    const { playSong } = useContext(PlayerContext);

    useEffect(() => {
        const fetchFavorites = async () => {
            try {
                const res = await api.get('/users/favorites');
                setSongs(res.data);
            } catch (err) {
                console.error('Failed to load liked songs', err);
            } finally {
                setLoading(false);
            }
        };
        fetchFavorites();
    }, []);

    const unlike = async (songId) => {
        try {
            await api.delete(`/users/favorites/${songId}`);
            setSongs(prev => prev.filter(s => s._id !== songId));
        } catch (err) {
            console.error(err);
        }
    };

    const formatDuration = (secs) => {
        if (!secs) return '--:--';
        const m = Math.floor(secs / 60);
        const s = String(secs % 60).padStart(2, '0');
        return `${m}:${s}`;
    };

    if (loading) return <div className="p-8 text-text-subdued">Loading...</div>;

    return (
        <div className="flex flex-col gap-6 pb-32 p-6">
            {/* Header */}
            <div
                style={{
                    background: 'linear-gradient(180deg, #4b0082 0%, #1a1a1a 100%)',
                    borderRadius: '8px',
                    padding: '40px 32px 32px',
                    display: 'flex',
                    alignItems: 'flex-end',
                    gap: '24px',
                    minHeight: '220px',
                }}
            >
                <div
                    style={{
                        width: 140,
                        height: 140,
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, #450af5, #c4efd9)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
                        flexShrink: 0,
                    }}
                >
                    <Heart size={64} className="fill-white text-white" />
                </div>
                <div>
                    <p style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: '#fff', marginBottom: 8 }}>Playlist</p>
                    <h1 style={{ fontSize: 'clamp(32px, 6vw, 96px)', fontWeight: 900, color: '#fff', margin: '0 0 16px', lineHeight: 1.1, letterSpacing: '-2px' }}>Liked Songs</h1>
                    <p style={{ color: '#ffffffb3', fontSize: 14 }}>{songs.length} {songs.length === 1 ? 'song' : 'songs'}</p>
                </div>
            </div>

            {/* Action Row */}
            <div style={{ padding: '0 32px 24px' }}>
                <button
                    onClick={() => { if (songs.length > 0) playSong(songs[0], songs); }}
                    disabled={songs.length === 0}
                    style={{
                        width: 56, height: 56, borderRadius: '50%',
                        background: songs.length > 0 ? '#1ed760' : '#3a3a3a',
                        border: 'none', cursor: songs.length > 0 ? 'pointer' : 'default',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'transform 0.15s, background 0.15s',
                        boxShadow: '0 8px 16px rgba(0,0,0,0.3)',
                    }}
                    onMouseEnter={e => { if (songs.length > 0) e.currentTarget.style.transform = 'scale(1.06)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
                >
                    <Play size={26} fill={songs.length > 0 ? '#000' : '#666'} color={songs.length > 0 ? '#000' : '#666'} style={{ marginLeft: 3 }} />
                </button>
            </div>

            {/* Song list */}
            {songs.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#b3b3b3', padding: '48px 0' }}>
                    <Heart size={48} style={{ margin: '0 auto 16px', opacity: 0.4 }} />
                    <p style={{ fontSize: 20, fontWeight: 700, color: '#fff', marginBottom: 8 }}>Songs you like will appear here</p>
                    <p style={{ fontSize: 14 }}>Save songs by tapping the heart icon.</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '0 32px' }}>
                    {/* Column header */}
                    <div style={{ display: 'grid', gridTemplateColumns: '40px 1fr 120px 60px', gap: 16, padding: '0 16px 8px', borderBottom: '1px solid #ffffff1a', color: '#b3b3b3', fontSize: 12, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>
                        <span style={{ textAlign: 'right' }}>#</span>
                        <span>Title</span>
                        <span style={{ textAlign: 'right' }}>Duration</span>
                        <span />
                    </div>
                    {songs.map((song, idx) => (
                        <div
                            key={song._id}
                            className="group"
                            style={{ display: 'grid', gridTemplateColumns: '40px 1fr 120px 60px', gap: 16, padding: '10px 16px', borderRadius: 6, alignItems: 'center', cursor: 'pointer', transition: 'background 0.15s' }}
                            onMouseEnter={e => e.currentTarget.style.background = '#ffffff12'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                            onClick={() => playSong(song, songs)}
                        >
                            {/* Index / Play */}
                            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', width: 24, paddingRight: 8 }}>
                                <span className="group-hover:hidden" style={{ color: '#b3b3b3', fontSize: 14 }}>{idx + 1}</span>
                                <button
                                    className="hidden group-hover:flex"
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#fff', alignItems: 'center', justifyContent: 'center' }}
                                    onClick={e => { e.stopPropagation(); playSong(song, songs); }}
                                >
                                    <Play size={16} className="fill-current" />
                                </button>
                            </div>

                            {/* Title + artist */}
                            <div style={{ minWidth: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
                                {song.cover_image_url && (
                                    <img src={`${BACKEND}${song.cover_image_url}`} style={{ width: 40, height: 40, borderRadius: 4 }} alt="" />
                                )}
                                <div style={{ minWidth: 0 }}>
                                    <div style={{ color: '#fff', fontWeight: 600, fontSize: 15, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{song.title}</div>
                                    <div style={{ color: '#b3b3b3', fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{song.artist_name || 'Unknown artist'}</div>
                                </div>
                            </div>

                            {/* Duration */}
                            <div style={{ textAlign: 'right', color: '#b3b3b3', fontSize: 14 }}>{formatDuration(song.duration)}</div>

                            {/* Unlike button */}
                            <div style={{ display: 'flex', justifyContent: 'center' }}>
                                <button
                                    title="Remove from Liked Songs"
                                    onClick={e => { e.stopPropagation(); unlike(song._id); }}
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#1ed760', display: 'flex', alignItems: 'center', opacity: 0, transition: 'opacity 0.15s' }}
                                    onMouseEnter={e => e.currentTarget.style.opacity = 1}
                                    onMouseLeave={e => e.currentTarget.style.opacity = 0}
                                    className="group-hover:opacity-100"
                                >
                                    <Heart size={20} className="fill-current" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default LikedSongs;
