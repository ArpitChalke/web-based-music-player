import { createContext, useEffect, useRef, useState } from "react";
import axios from 'axios'
import { albumsData as fallbackAlbumsData, songsData as fallbackSongsData } from "../assets/assets";

export const PlayerContext = createContext();

const PlayerContextProvider = (props) => {

    const audioRef = useRef();
    const seekBg = useRef();
    const seekBar = useRef();

    const url = 'https://web-based-music-player-backend.onrender.com';

    const [songsData, setSongsData] = useState([]);
    const [albumsData, setAlbumsData] = useState([]);
    const [track, setTrack] = useState(null);
    const [playStatus, setPlayStatus] = useState(false);
    const [time, setTime] = useState({
        currentTime: {
            second: 0,
            minute: 0
        },
        totalTime: {
            second: 0,
            minute: 0
        }
    })

    const play = () => {
        if (!audioRef.current) return;
        audioRef.current.play();
        setPlayStatus(true)
    }

    const pause = () => {
        if (!audioRef.current) return;
        audioRef.current.pause();
        setPlayStatus(false);
    }

    const playWithId = async (id) => {
        const selectedTrack = songsData.find((item) => String(item._id ?? item.id) === String(id));
        if (!selectedTrack || !audioRef.current) return;

        setTrack(selectedTrack);
        await audioRef.current.play();
        setPlayStatus(true);
    }

    const previous = async () => {
        if (!track || !audioRef.current) return;

        const currentIndex = songsData.findIndex((item) => String(item._id ?? item.id) === String(track._id ?? track.id));
        if (currentIndex <= 0) return;

        setTrack(songsData[currentIndex - 1]);
        await audioRef.current.play();
        setPlayStatus(true);
    }

    const next = async () => {
        if (!track || !audioRef.current) return;

        const currentIndex = songsData.findIndex((item) => String(item._id ?? item.id) === String(track._id ?? track.id));
        if (currentIndex === -1 || currentIndex >= songsData.length - 1) return;

        setTrack(songsData[currentIndex + 1]);
        await audioRef.current.play();
        setPlayStatus(true);
    }

    const seekSong = async (e) => {
        if (!audioRef.current || !seekBg.current) return;
        audioRef.current.currentTime = ((e.nativeEvent.offsetX / seekBg.current.offsetWidth) * audioRef.current.duration)
    }

    const getSongsData = async () => {
        try {
            const response = await axios.get(`${url}/api/song/list`);
            const fetchedSongs = response.data.songs ?? [];
            setSongsData(fetchedSongs);
            setTrack(fetchedSongs[0] ?? fallbackSongsData[0] ?? null);
        } catch (error) {
            setSongsData(fallbackSongsData);
            setTrack(fallbackSongsData[0] ?? null);
        }
    }

    const getAlbumsData = async () => {
        try {
            const response = await axios.get(`${url}/api/album/list`);
            setAlbumsData(response.data.albums ?? []);
        } catch (error) {
            setAlbumsData(fallbackAlbumsData);
        }
    }

    useEffect(() => {
        if (!audioRef.current) return;

        const audio = audioRef.current;
        const handleTimeUpdate = () => {
            if (!seekBar.current || !audio.duration) return;
            seekBar.current.style.width = (Math.floor(audio.currentTime / audio.duration * 100)) + "%";
            setTime({
                currentTime: {
                    second: Math.floor(audio.currentTime % 60),
                    minute: Math.floor(audio.currentTime / 60)
                },
                totalTime: {
                    second: Math.floor(audio.duration % 60),
                    minute: Math.floor(audio.duration / 60)
                }
            })
        };

        audio.addEventListener('timeupdate', handleTimeUpdate);
        return () => audio.removeEventListener('timeupdate', handleTimeUpdate);
    }, [track]);

    useEffect(() => {
        getSongsData();
        getAlbumsData();
    }, [])

    const contextValue = {
        audioRef,
        seekBar,
        seekBg,
        track, setTrack,
        playStatus, setPlayStatus,
        time, setTime,
        play, pause,
        playWithId,
        previous, next,
        seekSong,
        songsData, albumsData
    }

    return (
        <PlayerContext.Provider value={contextValue}>
            {props.children}
        </PlayerContext.Provider>
    )
}

export default PlayerContextProvider;
