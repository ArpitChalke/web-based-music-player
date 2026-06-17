import React, { useContext, useEffect, useRef} from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import DisplayHome from './DisplayHome'
import DisplayAlbum from './DisplayAlbum'
import { PlayerContext } from '../context/PlayerContext'

const Display = () => {

  const {albumsData} = useContext(PlayerContext);

  const displayRef = useRef();
  const location = useLocation();
  const isAlbum = location.pathname.includes("album");
  const albumId = isAlbum ? location.pathname.split('/').pop() : "";
  const selectedAlbum = albumsData.find((album) => String(album._id ?? album.id) === String(albumId));
  const bgColor = isAlbum ? selectedAlbum?.bgColor ?? selectedAlbum?.bgColour ?? "#121212" : "#121212";

  useEffect(()=>{
    if (!displayRef.current) return;

    if(isAlbum){
      displayRef.current.style.background = `linear-gradient(${bgColor}, #121212)`
    }
    else{
      displayRef.current.style.background = `#121212`
    }
  }, [bgColor, isAlbum])

  return (
    <div ref={displayRef} className="w-full m-2 px-6 pt-4 rounded bg-[#121212] text-white overflow-auto lg:w-[75%] lg:ml-0">
      <Routes>
        <Route path='/' element={<DisplayHome/>}></Route>
        <Route path='/album/:id' element={<DisplayAlbum />}/>
      </Routes>
    </div>
  )
}

export default Display
