import React, { createContext, useState } from 'react';

export const PlayerContext = createContext();

export const PlayerProvider = ({ children }) => {
    const [currentSong, setCurrentSong] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);

    // Queue State
    const [queue, setQueue] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(-1);
    const [isShuffle, setIsShuffle] = useState(false);
    const [repeatMode, setRepeatMode] = useState('off'); // 'off', 'all', 'one'
    const [shuffledQueue, setShuffledQueue] = useState([]);

    // Actions
    const playSong = (song, newQueue = null) => {
        setCurrentSong(song);
        setIsPlaying(true);
        if (newQueue) {
            setQueue(newQueue);
            const idx = newQueue.findIndex(s => s._id === song._id);
            setCurrentIndex(idx);

            if (isShuffle) {
                const rest = newQueue.filter(s => s._id !== song._id);
                // quick shuffle
                for (let i = rest.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [rest[i], rest[j]] = [rest[j], rest[i]];
                }
                setShuffledQueue([song, ...rest]);
            }
        }
    };

    const toggleShuffle = () => {
        setIsShuffle(!isShuffle);
        if (!isShuffle && queue.length > 0 && currentSong) {
            const rest = queue.filter(s => s._id !== currentSong._id);
            for (let i = rest.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [rest[i], rest[j]] = [rest[j], rest[i]];
            }
            setShuffledQueue([currentSong, ...rest]);
        }
    };

    const toggleRepeat = () => {
        setRepeatMode(prev => {
            if (prev === 'off') return 'all';
            if (prev === 'all') return 'one';
            return 'off';
        });
    };

    const playNext = () => {
        const activeQueue = isShuffle ? shuffledQueue : queue;
        if (activeQueue.length === 0) return;

        let currentActiveIdx = activeQueue.findIndex(s => s._id === currentSong?._id);
        if (currentActiveIdx === -1) currentActiveIdx = 0;

        if (currentActiveIdx < activeQueue.length - 1) {
            const nextSong = activeQueue[currentActiveIdx + 1];
            setCurrentSong(nextSong);
            setCurrentIndex(queue.findIndex(s => s._id === nextSong._id));
        } else if (repeatMode === 'all') {
            const nextSong = activeQueue[0];
            setCurrentSong(nextSong);
            setCurrentIndex(queue.findIndex(s => s._id === nextSong._id));
        } else {
            // End of queue
            setIsPlaying(false);
        }
    };

    const playPrev = () => {
        const activeQueue = isShuffle ? shuffledQueue : queue;
        if (activeQueue.length === 0) return;

        let currentActiveIdx = activeQueue.findIndex(s => s._id === currentSong?._id);
        if (currentActiveIdx === -1) currentActiveIdx = 0;

        if (currentActiveIdx > 0) {
            const prevSong = activeQueue[currentActiveIdx - 1];
            setCurrentSong(prevSong);
            setCurrentIndex(queue.findIndex(s => s._id === prevSong._id));
        } else {
            // Restart current song (PlayerBar handles time logic, but here we just re-trigger if needed)
            const prevSong = activeQueue[0];
            setCurrentSong({ ...prevSong }); // hack to trigger effect if same song
        }
    };

    // Replace the provider line:
    return (
        <PlayerContext.Provider value={{
            currentSong, setCurrentSong,
            isPlaying, setIsPlaying,
            queue, setQueue,
            currentIndex, setCurrentIndex,
            isShuffle, toggleShuffle,
            repeatMode, toggleRepeat,
            playSong, playNext, playPrev
        }}>
            {children}
        </PlayerContext.Provider>
    );
};
