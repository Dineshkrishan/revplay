import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { Music, ListMusic, Play, Heart, Mic2, Plus, Search as SearchIcon, X, ChevronUp, ChevronDown, Trash2, Pencil } from 'lucide-react';
import { PlayerContext } from '../context/PlayerContext';
import { Link } from 'react-router-dom';

const BACKEND = 'http://localhost:8000';

const HScroll = ({ title, children }) => (
    <section style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 22, fontWeight: 900, marginBottom: 20, color: '#fff' }}>{title}</h2>
        <div style={{
            display: 'flex',
            gap: 20,
            overflowX: 'auto',
            paddingBottom: 12,
            scrollbarWidth: 'thin',
            scrollbarColor: 'rgba(255,255,255,0.2) transparent'
        }}>
            {children}
        </div>
    </section>
);

const LibraryItem = ({ id, type, title, subtitle, cover }) => {
    const isArtist = type === 'artist';
    const linkPath = isArtist ? `/artist/${id}` : type === 'album' ? `/album/${id}` : `/playlist/${id}`;

    return (
        <div className="group relative" style={{ minWidth: 160, maxWidth: 160, flexShrink: 0 }}>
            <Link to={linkPath} style={{ textDecoration: 'none', display: 'block' }}>
                <div style={{
                    width: 160, height: 160,
                    borderRadius: isArtist ? '50%' : 8,
                    marginBottom: 12,
                    overflow: 'hidden',
                    background: cover
                        ? `url(${BACKEND}${cover}) center/cover`
                        : 'linear-gradient(135deg,#282828,#404040)',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                    position: 'relative',
                    transition: 'transform 0.2s'
                }}>
                    {!cover && (
                        <div className="flex items-center justify-center h-full text-[#727272]">
                            {isArtist ? <Mic2 size={48} /> : <Music size={48} />}
                        </div>
                    )}
                </div>
                <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {title}
                </div>
                <div style={{ color: '#b3b3b3', fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {subtitle}
                </div>
            </Link>
        </div>
    );
};

const Library = () => {
    const { user } = useContext(AuthContext);
    const [libraryData, setLibraryData] = useState({
        artists: [],
        albums: [],
        playlists: [],
        genre_mixes: []
    });
    const [loading, setLoading] = useState(true);
    const [favorites, setFavorites] = useState([]);
    const [myPlaylists, setMyPlaylists] = useState([]);
    const [allSongs, setAllSongs] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');

    // Playlist Manager States
    const [showManager, setShowManager] = useState(false);
    const [managerMode, setManagerMode] = useState('new'); // 'new' | 'edit'

    // Create State
    const [newPlaylistName, setNewPlaylistName] = useState('');
    const [playlistSelectedSongs, setPlaylistSelectedSongs] = useState([]);
    const [playlistCreating, setPlaylistCreating] = useState(false);
    const [createPlaylistMsg, setCreatePlaylistMsg] = useState('');

    // Edit State
    const [editingPlaylistId, setEditingPlaylistId] = useState('');
    const [editPlaylistName, setEditPlaylistName] = useState('');
    const [editPlaylistSongs, setEditPlaylistSongs] = useState([]);
    const [editPlaylistStatus, setEditPlaylistStatus] = useState('');
    const [playlistUpdating, setPlaylistUpdating] = useState(false);
    const [plCoverFile, setPlCoverFile] = useState(null);
    const plCoverRef = React.useRef();

    const fetchMyPlaylists = async () => {
        try {
            const res = await api.get('/playlists/me');
            setMyPlaylists(res.data);
        } catch (err) { console.error("Failed to load my playlists", err); }
    };

    const fetchAllSongs = async () => {
        try {
            const res = await api.get('/songs?limit=1000');
            setAllSongs(res.data);
        } catch (err) { console.error("Failed to load songs", err); }
    };

    useEffect(() => {
        const fetchLibrary = async () => {
            if (!user) {
                setLoading(false);
                return;
            }
            try {
                const [libRes, favRes] = await Promise.all([
                    api.get('/users/library'),
                    api.get('/users/favorites'),
                    fetchMyPlaylists(),
                    fetchAllSongs()
                ]);
                setLibraryData(libRes.data);
                setFavorites(favRes.data);
            } catch (err) {
                console.error("Failed to load library", err);
            } finally {
                setLoading(false);
            }
        };
        fetchLibrary();
    }, [user]);

    const handleCreatePlaylist = async (e) => {
        e.preventDefault();
        if (!newPlaylistName.trim()) { setCreatePlaylistMsg('Playlist name is required.'); return; }
        setPlaylistCreating(true); setCreatePlaylistMsg('');

        try {
            const pRes = await api.post('/playlists', { name: newPlaylistName, description: '', is_public: false });
            const pId = pRes.data.id;

            for (const songId of playlistSelectedSongs) {
                await api.post(`/playlists/${pId}/songs/${songId}`);
            }

            setCreatePlaylistMsg(`✓ Playlist created successfully!`);
            setNewPlaylistName(''); setPlaylistSelectedSongs([]);
            fetchMyPlaylists();
            setTimeout(() => { setCreatePlaylistMsg(''); setShowManager(false); }, 2000);
        } catch (err) {
            setCreatePlaylistMsg('Failed to create playlist.');
        } finally {
            setPlaylistCreating(false);
        }
    };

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

    const handleUpdatePlaylist = async () => {
        if (!editingPlaylistId) return;
        setPlaylistUpdating(true); setEditPlaylistStatus('');
        try {
            await api.put(`/playlists/${editingPlaylistId}`, {
                name: editPlaylistName,
                songs: editPlaylistSongs.map(s => s._id)
            });

            if (plCoverFile) {
                const fd = new FormData();
                fd.append('file', plCoverFile);
                await api.post(`/playlists/${editingPlaylistId}/cover`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            }

            setEditPlaylistStatus('✓ Playlist updated successfully!');
            fetchMyPlaylists();
            setTimeout(() => { setEditPlaylistStatus(''); setPlCoverFile(null); }, 3000);
        } catch (err) {
            setEditPlaylistStatus('Failed to update playlist.');
        } finally {
            setPlaylistUpdating(false);
        }
    };

    const handleDeletePlaylist = async () => {
        if (!editingPlaylistId) return;
        if (!window.confirm('Are you sure you want to delete this playlist?')) return;
        setPlaylistUpdating(true);
        try {
            await api.delete(`/playlists/${editingPlaylistId}`);
            setEditPlaylistStatus('✓ Playlist deleted.');
            setEditingPlaylistId('');
            setEditPlaylistName('');
            setEditPlaylistSongs([]);
            fetchMyPlaylists();
        } catch (err) {
            setEditPlaylistStatus('Failed to delete playlist.');
        } finally {
            setPlaylistUpdating(false);
        }
    };

    const filteredSongs = allSongs.filter(s =>
        s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.artist_name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (!user) {
        return (
            <div className="flex flex-col items-center justify-center h-full gap-6 text-center">
                <h1 className="text-3xl font-bold">Enjoy Your Library</h1>
                <p className="text-text-subdued max-w-sm">Log in to see saved songs, artists, and playlists in Your Library.</p>
                <Link to="/login" className="btn-primary">Log in</Link>
            </div>
        );
    }

    if (loading) return <div className="p-8 text-text-subdued">Loading...</div>;

    const hasData = libraryData.artists.length > 0 ||
        libraryData.albums.length > 0 ||
        libraryData.playlists.length > 0 ||
        libraryData.genre_mixes.length > 0 ||
        favorites.length > 0;

    const albums = libraryData.albums.filter(a => a.album_type !== 'single');
    const singles = libraryData.albums.filter(a => a.album_type === 'single');

    return (
        <div style={{ padding: '0 32px 100px', paddingTop: 24 }}>
            <header style={{ marginBottom: 32, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h1 className="text-3xl font-bold" style={{ margin: 0 }}>Your Library</h1>
                <button
                    onClick={() => { setShowManager(!showManager); setManagerMode('new'); }}
                    className="btn-primary"
                    style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 24px', fontSize: 14 }}
                >
                    <Plus size={18} />
                    {showManager ? 'Close Manager' : 'Create a Playlist'}
                </button>
            </header>

            {showManager && (
                <div style={{ background: '#181818', borderRadius: 12, padding: 32, marginBottom: 40, border: '1px solid #282828' }}>
                    <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
                        <button
                            onClick={() => setManagerMode('new')}
                            style={{
                                padding: '8px 24px', borderRadius: 999, fontWeight: 700, fontSize: 14,
                                background: managerMode === 'new' ? '#fff' : 'transparent',
                                color: managerMode === 'new' ? '#000' : '#fff',
                                border: managerMode === 'new' ? 'none' : '1px solid #727272'
                            }}
                        >
                            Create New
                        </button>
                        <button
                            onClick={() => setManagerMode('edit')}
                            style={{
                                padding: '8px 24px', borderRadius: 999, fontWeight: 700, fontSize: 14,
                                background: managerMode === 'edit' ? '#fff' : 'transparent',
                                color: managerMode === 'edit' ? '#000' : '#fff',
                                border: managerMode === 'edit' ? 'none' : '1px solid #727272'
                            }}
                        >
                            Edit My Playlists
                        </button>
                    </div>

                    {managerMode === 'new' ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                            <div style={{ maxWidth: 400 }}>
                                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#b3b3b3', marginBottom: 8, textTransform: 'uppercase' }}>Playlist Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g. My Awesome Mix"
                                    value={newPlaylistName}
                                    onChange={e => setNewPlaylistName(e.target.value)}
                                    style={{ width: '100%', padding: '12px 16px', borderRadius: 8, background: '#242424', color: '#fff', border: '1px solid #333' }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#b3b3b3', marginBottom: 8, textTransform: 'uppercase' }}>Select Tracks</label>
                                <div style={{ position: 'relative', marginBottom: 12 }}>
                                    <SearchIcon size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#b3b3b3' }} />
                                    <input
                                        type="text"
                                        placeholder="Search songs or artists..."
                                        value={searchQuery}
                                        onChange={e => setSearchQuery(e.target.value)}
                                        style={{ width: '100%', padding: '12px 16px 12px 44px', borderRadius: 8, background: '#242424', color: '#fff', border: '1px solid #333' }}
                                    />
                                </div>

                                <div style={{ maxHeight: 300, overflowY: 'auto', border: '1px solid #282828', borderRadius: 8, background: '#121212', padding: 8 }}>
                                    {filteredSongs.length === 0 ? (
                                        <p style={{ color: '#b3b3b3', padding: 12, fontSize: 14 }}>No songs found.</p>
                                    ) : (
                                        filteredSongs.map(song => {
                                            const isSelected = playlistSelectedSongs.includes(song._id);
                                            return (
                                                <div
                                                    key={song._id}
                                                    onClick={() => {
                                                        if (isSelected) setPlaylistSelectedSongs(playlistSelectedSongs.filter(id => id !== song._id));
                                                        else setPlaylistSelectedSongs([...playlistSelectedSongs, song._id]);
                                                    }}
                                                    style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 12px', borderRadius: 6, cursor: 'pointer', background: isSelected ? 'rgba(30,215,96,0.1)' : 'transparent', transition: 'background 0.2s' }}
                                                >
                                                    <div style={{ width: 18, height: 18, borderRadius: 4, border: `2px solid ${isSelected ? '#1ed760' : '#727272'}`, background: isSelected ? '#1ed760' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        {isSelected && <Music size={12} color="#000" />}
                                                    </div>
                                                    <div>
                                                        <div style={{ color: isSelected ? '#1ed760' : '#fff', fontWeight: 600, fontSize: 13 }}>{song.title}</div>
                                                        <div style={{ color: '#b3b3b3', fontSize: 12 }}>{song.artist_name}</div>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>

                            {createPlaylistMsg && (
                                <div style={{ color: createPlaylistMsg.includes('✓') ? '#1ed760' : '#f15e6c', fontSize: 14, fontWeight: 600 }}>{createPlaylistMsg}</div>
                            )}

                            <button
                                onClick={handleCreatePlaylist}
                                disabled={playlistCreating}
                                className="btn-primary"
                                style={{ alignSelf: 'flex-start' }}
                            >
                                {playlistCreating ? 'Creating...' : 'Create Playlist'}
                            </button>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                            <div style={{ maxWidth: 400 }}>
                                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#b3b3b3', marginBottom: 8, textTransform: 'uppercase' }}>Select Playlist to Edit</label>
                                <select
                                    value={editingPlaylistId}
                                    onChange={e => handleSelectPlaylistToEdit(e.target.value)}
                                    style={{ width: '100%', padding: '12px 16px', borderRadius: 8, background: '#242424', color: '#fff', border: '1px solid #333' }}
                                >
                                    <option value="">Choose a playlist...</option>
                                    {myPlaylists.map(p => (
                                        <option key={p._id} value={p._id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>

                            {editingPlaylistId && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                                    <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
                                        <div style={{ width: 120, height: 120, borderRadius: 8, position: 'relative', background: plCoverFile ? `url(${URL.createObjectURL(plCoverFile)}) center/cover` : (myPlaylists.find(p => p._id === editingPlaylistId)?.cover_url ? `url(${BACKEND}${myPlaylists.find(p => p._id === editingPlaylistId).cover_url}) center/cover` : '#242424'), border: '1px solid #333', cursor: 'pointer' }} onClick={() => plCoverRef.current?.click()}>
                                            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 }}>
                                                <Pencil size={18} color="#fff" />
                                            </div>
                                            <input ref={plCoverRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => setPlCoverFile(e.target.files[0])} />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#b3b3b3', marginBottom: 8, textTransform: 'uppercase' }}>Playlist Name</label>
                                            <input
                                                type="text"
                                                value={editPlaylistName}
                                                onChange={e => setEditPlaylistName(e.target.value)}
                                                style={{ width: '100%', padding: '12px 16px', borderRadius: 8, background: '#242424', color: '#fff', border: '1px solid #333' }}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#b3b3b3', marginBottom: 8, textTransform: 'uppercase' }}>Manage Songs</label>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, background: '#121212', borderRadius: 8, padding: 8 }}>
                                            {editPlaylistSongs.map((song, idx) => (
                                                <div key={`${song._id}-${idx}`} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 12px', borderRadius: 4, background: '#181818' }}>
                                                    <span style={{ color: '#b3b3b3', fontSize: 12, width: 20 }}>{idx + 1}</span>
                                                    <div style={{ flex: 1, minWidth: 0 }}>
                                                        <div style={{ color: '#fff', fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{song.title}</div>
                                                        <div style={{ color: '#b3b3b3', fontSize: 12 }}>{song.artist_name}</div>
                                                    </div>
                                                    <div style={{ display: 'flex', gap: 6 }}>
                                                        <button onClick={() => {
                                                            const newS = [...editPlaylistSongs];
                                                            if (idx > 0) { [newS[idx], newS[idx - 1]] = [newS[idx - 1], newS[idx]]; setEditPlaylistSongs(newS); }
                                                        }} style={{ color: '#b3b3b3' }}><ChevronUp size={16} /></button>
                                                        <button onClick={() => {
                                                            const newS = [...editPlaylistSongs];
                                                            if (idx < newS.length - 1) { [newS[idx], newS[idx + 1]] = [newS[idx + 1], newS[idx]]; setEditPlaylistSongs(newS); }
                                                        }} style={{ color: '#b3b3b3' }}><ChevronDown size={16} /></button>
                                                        <button onClick={() => setEditPlaylistSongs(editPlaylistSongs.filter((_, i) => i !== idx))} style={{ color: '#f15e6c' }}><Trash2 size={16} /></button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {editPlaylistStatus && (
                                        <div style={{ color: editPlaylistStatus.includes('✓') ? '#1ed760' : '#f15e6c', fontSize: 14, fontWeight: 600 }}>{editPlaylistStatus}</div>
                                    )}

                                    <div style={{ display: 'flex', gap: 12 }}>
                                        <button onClick={handleUpdatePlaylist} disabled={playlistUpdating} className="btn-primary">
                                            {playlistUpdating ? 'Updating...' : 'Save Changes'}
                                        </button>
                                        <button onClick={handleDeletePlaylist} disabled={playlistUpdating} style={{ background: 'transparent', color: '#f15e6c', border: '1px solid #f15e6c', borderRadius: 999, padding: '10px 24px', fontWeight: 700, fontSize: 14 }}>
                                            Delete Playlist
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            {!hasData && myPlaylists.length === 0 ? (
                <div style={{ padding: '64px 0', textAlign: 'center' }}>
                    <p style={{ color: '#b3b3b3', fontSize: 18, marginBottom: 24 }}>Your library is currently empty.</p>
                    <Link to="/search" className="btn-primary" style={{ display: 'inline-block' }}>Explore Music</Link>
                </div>
            ) : (
                <>
                    {/* Private Playlists Section (Owned by user) */}
                    {myPlaylists.length > 0 && (
                        <HScroll title="Private Playlists">
                            {myPlaylists.map(pl => (
                                <LibraryItem
                                    key={pl._id}
                                    id={pl._id}
                                    type="playlist"
                                    title={pl.name}
                                    subtitle={`By ${user.username}`}
                                    cover={pl.cover_url}
                                />
                            ))}
                        </HScroll>
                    )}

                    {libraryData.genre_mixes.length > 0 && (
                        <HScroll title="Genre Mixes">
                            {libraryData.genre_mixes.map(g => (
                                <LibraryItem
                                    key={g.id}
                                    id={g.id}
                                    type="genre_mix"
                                    title={g.name}
                                    subtitle={g.owner_name}
                                    cover={g.cover_url}
                                />
                            ))}
                        </HScroll>
                    )}

                    {libraryData.playlists.length > 0 && (
                        <HScroll title="Playlists">
                            {libraryData.playlists.map(pl => (
                                <LibraryItem
                                    key={pl.id}
                                    id={pl.id}
                                    type="playlist"
                                    title={pl.name}
                                    subtitle={`By ${pl.owner_name || 'User'}`}
                                    cover={pl.cover_url}
                                />
                            ))}
                        </HScroll>
                    )}

                    {libraryData.artists.length > 0 && (
                        <HScroll title="Artists">
                            {libraryData.artists.map(art => (
                                <LibraryItem
                                    key={art.id}
                                    id={art.id}
                                    type="artist"
                                    title={art.username}
                                    subtitle="Artist"
                                    cover={art.avatar_url}
                                />
                            ))}
                        </HScroll>
                    )}

                    {albums.length > 0 && (
                        <HScroll title="Albums">
                            {albums.map(al => (
                                <LibraryItem
                                    key={al.id}
                                    id={al.id}
                                    type="album"
                                    title={al.title}
                                    subtitle={al.artist_name}
                                    cover={al.cover_image_url}
                                />
                            ))}
                        </HScroll>
                    )}

                    {singles.length > 0 && (
                        <HScroll title="Singles">
                            {singles.map(al => (
                                <LibraryItem
                                    key={al.id}
                                    id={al.id}
                                    type="album"
                                    title={al.title}
                                    subtitle={al.artist_name}
                                    cover={al.cover_image_url}
                                />
                            ))}
                        </HScroll>
                    )}
                </>
            )}
        </div>
    );
};

export default Library;
