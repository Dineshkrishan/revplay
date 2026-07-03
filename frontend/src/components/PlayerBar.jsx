import React, { useRef, useState, useEffect, useContext } from 'react';
import { Play, Pause, SkipBack, SkipForward, Repeat, Shuffle, Volume2, VolumeX, Heart, Music2 } from 'lucide-react';
import { PlayerContext } from '../context/PlayerContext';
import { AuthContext } from '../context/AuthContext';
import api from '../api';

const fmt = (s) => {
    if (!s || isNaN(s) || s < 0) return '0:00';
    return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;
};

const PlayerBar = () => {
    const {
        currentSong, isPlaying, setIsPlaying,
        isShuffle, toggleShuffle,
        repeatMode, toggleRepeat,
        playNext, playPrev
    } = useContext(PlayerContext);
    const { user } = useContext(AuthContext);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(1);
    const [isMuted, setIsMuted] = useState(false);
    const [favorites, setFavorites] = useState([]);
    const audioRef = useRef(null);
    const seekRef = useRef(null);
    const volRef = useRef(null);

    const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
    const volPct = isMuted ? 0 : volume * 100;
    const isFav = currentSong && favorites.includes(currentSong._id);

    const coverSrc = currentSong?.cover_url
        ? `http://localhost:8000${currentSong.cover_url}`
        : null;

    const artistLine = currentSong
        ? [currentSong.artist_name, currentSong.genre].filter(Boolean).join(' \u25CF ')
        : '';

    useEffect(() => {
        if (user) {
            api.get('/users/favorites').then(res => {
                setFavorites((res.data || []).map(s => s._id));
            }).catch(() => { });
        }
    }, [user]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio || !currentSong?.file_url) return;
        audio.src = `http://localhost:8000${currentSong.file_url}`;
        audio.load();
        audio.play().catch(e => console.warn('Autoplay blocked:', e));
        setIsPlaying(true);
        setCurrentTime(0);
        setDuration(0);
    }, [currentSong]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        if (isPlaying) audio.play().catch(() => { });
        else audio.pause();
    }, [isPlaying]);

    const togglePlay = () => { if (currentSong) setIsPlaying(p => !p); };

    const toggleFav = async () => {
        if (!currentSong || !user) return;
        const id = currentSong._id;
        try {
            if (favorites.includes(id)) {
                await api.delete(`/users/favorites/${id}`);
                setFavorites(p => p.filter(x => x !== id));
            } else {
                await api.post(`/users/favorites/${id}`);
                setFavorites(p => [...p, id]);
            }
        } catch { }
    };

    const handleSeek = (e) => {
        if (!audioRef.current || !duration) return;
        const rect = seekRef.current.getBoundingClientRect();
        const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        audioRef.current.currentTime = pct * duration;
    };

    const handleVol = (e) => {
        if (!audioRef.current) return;
        const rect = volRef.current.getBoundingClientRect();
        const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        audioRef.current.volume = pct;
        setVolume(pct);
        setIsMuted(pct === 0);
    };

    const toggleMute = () => {
        if (!audioRef.current) return;
        if (isMuted) {
            const v = volume > 0 ? volume : 0.7;
            audioRef.current.volume = v;
            setVolume(v);
            setIsMuted(false);
        } else {
            audioRef.current.volume = 0;
            setIsMuted(true);
        }
    };

    return (
        <footer className="player-bar" style={{
            display: 'grid',
            gridTemplateColumns: '30% 40% 30%',
            alignItems: 'center',
            padding: '0 16px',
            background: '#181818',
            borderTop: '1px solid #282828',
            height: '100%',
        }}>
            <audio
                ref={audioRef}
                onTimeUpdate={() => {
                    const a = audioRef.current;
                    if (a) { setCurrentTime(a.currentTime); setDuration(a.duration || 0); }
                }}
                onLoadedMetadata={() => {
                    const a = audioRef.current;
                    if (a) setDuration(a.duration || 0);
                }}
                onEnded={() => {
                    if (repeatMode === 'one') {
                        audioRef.current.currentTime = 0;
                        audioRef.current.play();
                    } else {
                        playNext();
                    }
                }}
            />

            {/* LEFT: Album art + song info + heart */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                {/* Album art */}
                <div style={{
                    width: 56, height: 56, flexShrink: 0, borderRadius: 4,
                    overflow: 'hidden', background: '#282828',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.5)',
                }}>
                    {coverSrc
                        ? <img src={coverSrc} alt="cover"
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={e => { e.currentTarget.style.display = 'none'; }} />
                        : <Music2 size={24} color="#535353" />
                    }
                </div>

                {/* Title + artist/genre */}
                <div style={{ minWidth: 0, flex: 1 }}>
                    {currentSong ? (
                        <>
                            <div style={{
                                color: '#fff', fontSize: 14, fontWeight: 600,
                                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                            }}>
                                {currentSong.title}
                            </div>
                            <div style={{
                                color: '#a7a7a7', fontSize: 11,
                                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                            }}>
                                {artistLine}
                            </div>
                        </>
                    ) : (
                        <div style={{ color: '#535353', fontSize: 12 }}>No song playing</div>
                    )}
                </div>

                {/* Heart / like */}
                <button onClick={toggleFav} style={{
                    background: 'none', border: 'none', cursor: 'pointer', padding: 4, flexShrink: 0,
                    color: isFav ? '#1ed760' : '#a7a7a7', transition: 'color .15s',
                }}
                    onMouseEnter={e => { if (!isFav) e.currentTarget.style.color = '#fff'; }}
                    onMouseLeave={e => { if (!isFav) e.currentTarget.style.color = '#a7a7a7'; }}>
                    <Heart size={16} fill={isFav ? 'currentColor' : 'none'} />
                </button>
            </div>

            {/* CENTER: Transport controls + seek bar */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <button onClick={toggleShuffle} className="btn-icon" style={{ opacity: isShuffle ? 1 : 0.5, color: isShuffle ? '#1ed760' : 'inherit' }}><Shuffle size={16} /></button>
                    <button onClick={playPrev} className="btn-icon" disabled={!currentSong} style={{ opacity: currentSong ? 1 : 0.5 }}><SkipBack size={18} fill="currentColor" stroke="none" /></button>
                    <button onClick={togglePlay} disabled={!currentSong} style={{
                        width: 32, height: 32, borderRadius: '50%', border: 'none',
                        cursor: currentSong ? 'pointer' : 'not-allowed',
                        background: currentSong ? '#fff' : '#333',
                        color: currentSong ? '#000' : '#555',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                        transition: 'transform .1s',
                    }}
                        onMouseEnter={e => { if (currentSong) e.currentTarget.style.transform = 'scale(1.06)'; }}
                        onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}>
                        {isPlaying
                            ? <Pause size={14} fill="currentColor" stroke="none" />
                            : <Play size={14} fill="currentColor" stroke="none" style={{ marginLeft: 2 }} />}
                    </button>
                    <button onClick={playNext} className="btn-icon" disabled={!currentSong} style={{ opacity: currentSong ? 1 : 0.5 }}><SkipForward size={18} fill="currentColor" stroke="none" /></button>
                    <button onClick={toggleRepeat} className="btn-icon" style={{
                        position: 'relative',
                        opacity: repeatMode !== 'off' ? 1 : 0.5,
                        color: repeatMode !== 'off' ? '#1ed760' : 'inherit'
                    }}>
                        <Repeat size={16} />
                        {repeatMode === 'one' && (
                            <span style={{
                                position: 'absolute',
                                top: -2,
                                right: -2,
                                fontSize: '8px',
                                fontWeight: 900,
                                background: '#1ed760',
                                color: '#000',
                                borderRadius: '50%',
                                width: '10px',
                                height: '10px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                zIndex: 1
                            }}>1</span>
                        )}
                        {repeatMode !== 'off' && (
                            <span style={{
                                position: 'absolute',
                                left: '50%',
                                bottom: -4,
                                transform: 'translateX(-50%)',
                                width: 4,
                                height: 4,
                                background: '#1ed760',
                                borderRadius: '50%'
                            }} />
                        )}
                    </button>
                </div>

                {/* Seek */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
                    <span style={{ color: '#a7a7a7', fontSize: 11, minWidth: 40, textAlign: 'right' }}>{fmt(currentTime)}</span>
                    <div ref={seekRef} onClick={handleSeek} className="seek-track" style={{
                        flex: 1, height: 4, background: '#4d4d4d', borderRadius: 2,
                        cursor: 'pointer', position: 'relative',
                    }}>
                        <div style={{
                            position: 'absolute', left: 0, top: 0, height: '100%', borderRadius: 2,
                            background: '#fff', width: `${progress}%`, transition: 'width .1s linear',
                            pointerEvents: 'none',
                        }} />
                        <div className="seek-thumb" style={{
                            position: 'absolute', top: '50%', transform: 'translate(-50%,-50%)',
                            width: 12, height: 12, borderRadius: '50%', background: '#fff',
                            left: `${progress}%`, opacity: 0, transition: 'opacity .1s', pointerEvents: 'none',
                        }} />
                    </div>
                    <span style={{ color: '#a7a7a7', fontSize: 11, minWidth: 40 }}>{fmt(duration)}</span>
                </div>
            </div>

            {/* RIGHT: Volume */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8 }}>
                <button onClick={toggleMute} className="btn-icon">
                    {isMuted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>
                <div ref={volRef} onClick={handleVol} className="seek-track" style={{
                    width: 93, height: 4, background: '#4d4d4d', borderRadius: 2,
                    cursor: 'pointer', position: 'relative',
                }}>
                    <div style={{
                        position: 'absolute', left: 0, top: 0, height: '100%', borderRadius: 2,
                        background: '#fff', width: `${volPct}%`,
                    }} />
                </div>
            </div>
        </footer>
    );
};

export default PlayerBar;