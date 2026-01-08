import { useNavigate } from "react-router-dom"
import { useState } from "react"
import PlayListCard from "./PlayListCard"
import { useUserData } from "../context/UserContext"
import { useSongData } from "../context/SongContext"

const Sidebar = () => {
  const navigate = useNavigate()
  const { user } = useUserData()
  const { songs, albums, setSelectedSong, setIsPlaying } = useSongData()

  const [query, setQuery] = useState("")

  const filteredSongs = songs.filter(song =>
    song.title.toLowerCase().includes(query.toLowerCase())
  )

  const filteredAlbums = albums.filter(album =>
    album.title.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div className="w-[25%] h-full p-2 flex-col gap-2 text-white hidden lg:flex">

      {/* TOP NAV */}
      <div className="bg-[#121212] h-[15%] rounded flex flex-col justify-around">
        <div
          className="flex items-center gap-3 pl-8 cursor-pointer"
          onClick={() => navigate("/")}
        >
          <img src="/home.png" alt="" className="w-6" />
          <p className="font-bold">Home</p>
        </div>

        {/* SEARCH INPUT */}
        <div className="px-6">
  <div className="relative">
    <img
      src="/search.png"
      alt="search"
      className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 opacity-70"
    />

    <input
      type="text"
      placeholder="Search songs or albums"
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      className="w-full pl-10 pr-4 py-2 rounded bg-[#181818] text-white outline-none"
    />
  </div>
</div>

      </div>

      {/* LIBRARY */}
      <div className="bg-[#121212] h-[85%] rounded overflow-y-auto">
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/stack.png" className="w-8" alt="" />
            <p className="font-semibold">Your Library</p>
          </div>
          <div className="flex items-center gap-3">
            <img src="/arrow.png" className="w-8" alt="" />
            <img src="/plus.png" className="w-8" alt="" />
          </div>
        </div>

        {/* PLAYLIST CARD */}
        <div onClick={() => navigate("/playlist")}>
          <PlayListCard />
        </div>

        {/* SEARCH RESULTS */}
        {query && (
          <div className="px-4 mt-4">
            {/* SONG RESULTS */}
            <p className="text-sm text-gray-400 mb-2">Songs</p>
            {filteredSongs.length > 0 ? (
              filteredSongs.map(song => (
                <div
                  key={song.id}
                  className="cursor-pointer hover:bg-[#282828] p-2 rounded"
                  onClick={() => {
                    setSelectedSong(song.id)
                    setIsPlaying(true)
                  }}
                >
                  🎵 {song.title}
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500">No songs found</p>
            )}

            {/* ALBUM RESULTS */}
            <p className="text-sm text-gray-400 mt-4 mb-2">Albums</p>
            {filteredAlbums.length > 0 ? (
              filteredAlbums.map(album => (
                <div
                  key={album.id}
                  className="cursor-pointer hover:bg-[#282828] p-2 rounded"
                  onClick={() => navigate(`/album/${album.id}`)}
                >
                  💿 {album.title}
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500">No albums found</p>
            )}
          </div>
        )}

        {/* PODCAST SECTION */}
        {!query && (
          <div className="p-4 m-2 bg-[#121212] rounded font-semibold flex flex-col gap-1 mt-4">
            <h1>Let's find some podcasts to follow</h1>
            <p className="font-light">we'll keep you updated on new episodes</p>
            <button className="px-4 py-1.5 bg-white text-black text-[15px] rounded-full mt-4">
              Browse Podcasts
            </button>
          </div>
        )}

        {/* ADMIN DASHBOARD */}
        {user?.role === "admin" && (
          <div className="p-4 flex justify-center">
            <button
              className="px-4 py-1.5 bg-white text-black text-[15px] rounded-full cursor-pointer"
              onClick={() => navigate("/admin/dashboard")}
            >
              Admin Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Sidebar
