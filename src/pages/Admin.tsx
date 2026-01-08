import { useEffect, useState, type ChangeEvent, type FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useUserData } from "../context/UserContext"
import { useSongData } from "../context/SongContext"
import axios from "axios"
import toast from "react-hot-toast"
import { MdDelete } from "react-icons/md"

const server = "http://15.207.109.28:7000"
const Admin = () => {
    const navigate = useNavigate()
    const {user} = useUserData()
    const {albums,songs,fetchAlbums,fetchSongs} = useSongData()

    // Separate states for Add Album form
    const [albumTitle, setAlbumTitle] = useState<string>("")
    const [albumDescription, setAlbumDescription] = useState<string>("")
    const [albumFile, setAlbumFile] = useState<File | null>(null)
    const [albumBtnLoading, setAlbumBtnLoading] = useState<boolean>(false)

    // Separate states for Add Song form
    const [songTitle, setSongTitle] = useState<string>("")
    const [songDescription, setSongDescription] = useState<string>("")
    const [album, setAlbum] = useState<string>("")
    const [songFile, setSongFile] = useState<File | null>(null)
    const [songBtnLoading, setSongBtnLoading] = useState<boolean>(false)

    // State for thumbnail uploads - store files by song ID
    const [thumbnailFiles, setThumbnailFiles] = useState<Record<string, File>>({})
    const [thumbnailLoading, setThumbnailLoading] = useState<string | null>(null)

    const albumFileChangeHandler = (e: ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0] || null;
        setAlbumFile(selectedFile)
    }

    const songFileChangeHandler = (e: ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0] || null;
        setSongFile(selectedFile)
    }

    const thumbnailFileChangeHandler = (e: ChangeEvent<HTMLInputElement>, songId: string) => {
        const selectedFile = e.target.files?.[0] || null;
        if (selectedFile) {
            setThumbnailFiles(prev => ({
                ...prev,
                [songId]: selectedFile
            }))
        }
    }

    const addAlbumHandler = async(e:FormEvent) => {
        e.preventDefault()
        if(!albumFile) return;

        const formData = new FormData()
        formData.append("title", albumTitle),
        formData.append("description", albumDescription)
        formData.append("file", albumFile)

        setAlbumBtnLoading(true) 

        try{
            const {data} = await axios.post(`${server}/api/v1/album/new`, 
                formData, {
                    headers : {
                        token : localStorage.getItem("token")
                    }
                }
            )
            toast.success(data.message)
            fetchAlbums()
            setAlbumBtnLoading(false)
            setAlbumTitle("")
            setAlbumDescription("")
            setAlbumFile(null)
        }catch(error : any) {
            toast.error(error?.response?.data?.message || "An error occured")
            setAlbumBtnLoading(false)
        }
    }

    
    const addSongHandler = async(e:FormEvent) => {
        e.preventDefault()
        if(!songFile) return;

        const formData = new FormData()
        formData.append("title", songTitle),
        formData.append("description", songDescription),
        formData.append("file", songFile),
        formData.append("album", album)

        setSongBtnLoading(true) 

        try{
            const {data} = await axios.post(`${server}/api/v1/song/new`, 
                formData, {
                    headers : {
                        token : localStorage.getItem("token")
                    }
                }
            )
            toast.success(data.message)
            fetchSongs()
            setSongBtnLoading(false)
            setSongTitle("")
            setSongDescription("")
            setSongFile(null)
            setAlbum("")
        }catch(error : any) {
            toast.error(error?.response?.data?.message || "An error occured")
            setSongBtnLoading(false)
        }
    }

    const addThumbnailHandler = async(id: string) => {
        const thumbnailFile = thumbnailFiles[id]
        if(!thumbnailFile) return;

        const formData = new FormData()
        formData.append("file", thumbnailFile)

        setThumbnailLoading(id)

        try{
            const {data} = await axios.post(`${server}/api/v1/song/${id}`, 
                formData, {
                    headers : {
                        token : localStorage.getItem("token")
                    }
                }
            )
            toast.success(data.message)
            fetchSongs()
            setThumbnailLoading(null)
            // Remove the file from state after successful upload
            setThumbnailFiles(prev => {
                const newFiles = {...prev}
                delete newFiles[id]
                return newFiles
            })
        }catch(error : any) {
            toast.error(error?.response?.data?.message || "An error occured")
            setThumbnailLoading(null)
        }
    }

    const deleteAlbum = async(id: string) => {
        if(confirm("Are you sure you want to delete this album")){
            setAlbumBtnLoading(true)
            try{
                const {data} = await axios.delete(`${server}/api/v1/album/${id}`,{
                    headers : {
                        token : localStorage.getItem("token")
                    }
                })
                toast.success(data.message)
                // Double fetch to ensure data is refreshed
                fetchSongs()
                fetchAlbums()
                setTimeout(() => {
                    fetchSongs()
                    fetchAlbums()
                }, 300)
                setAlbumBtnLoading(false)
            }catch(error : any) {
                toast.error(error.response?.data?.message || "An error occured")
                setAlbumBtnLoading(false)
            }
        }
    }

    const deleteSong = async(id: string) => {
        if(confirm("Are you sure you want to delete this song")){
            setSongBtnLoading(true)
            try{
                const {data} = await axios.delete(`${server}/api/v1/song/${id}`,{
                    headers : {
                        token : localStorage.getItem("token")
                    }
                })
                toast.success(data.message)
                // Double fetch to ensure data is refreshed, especially album-song relationships
                fetchSongs()
                fetchAlbums()
                setTimeout(() => {
                    fetchSongs()
                    fetchAlbums()
                }, 300)
                setSongBtnLoading(false)
            }catch(error : any) {
                toast.error(error.response?.data?.message || "An error occured")
                setSongBtnLoading(false)
            }
        }
    }

    useEffect(() => {
        if(user && user.role !== "admin") {
            navigate("/")
        }
    },[user,navigate])
    
    return (
        <div className="min-h-screen bg-[#212121] text-white p-8">
            <Link to={"/"} className="bg-green-500 text-white font-bold py-2 px-4 rounded-full">
             Go to home page
            </Link>
            
            {/* Add Album Form */}
            <h2 className="text-2xl font-bold mb-6 mt-6">Add Album</h2>
            <form className="bg-[#181818] p-6 rounded-lg shadow-lg flex flex-col items-center justify-center gap-4" onSubmit={addAlbumHandler}>
                <input type="text" placeholder="Title" className="auth-input" value={albumTitle} onChange={(e) => setAlbumTitle(e.target.value)} required/>
                <input type="text" placeholder="description" className="auth-input" value={albumDescription} onChange={(e) => setAlbumDescription(e.target.value)} required/>
                <input type="file" placeholder="Choose Thumbnail" onChange={albumFileChangeHandler} className="auth-input" accept="image/*" required />
                <button className="auth-btn" style={{width:"100px"}} disabled={albumBtnLoading}>
                    {albumBtnLoading ? "Please wait..." : "Add"}
                </button>
            </form>
            
            {/* Add Song Form */}
            <h2 className="text-2xl font-bold mb-6 mt-6">Add Songs</h2>
            <form className="bg-[#181818] p-6 rounded-lg shadow-lg flex flex-col items-center justify-center gap-4" onSubmit={addSongHandler}>
                <input type="text" placeholder="Title" className="auth-input" value={songTitle} onChange={(e) => setSongTitle(e.target.value)} required/>
                <input type="text" placeholder="description" className="auth-input" value={songDescription} onChange={(e) => setSongDescription(e.target.value)} required/>
                <select className="auth-input" value={album} onChange={(e) =>setAlbum(e.target.value)} required>
                    <option value="">Choose Album</option>
                    {albums?.map((e:any, i:number) => (
                        <option value={e.id} key={i}>{e.title}</option>
                    ))}
                </select>
                <input type="file" placeholder="Choose audio" onChange={songFileChangeHandler} className="auth-input" accept="audio/*" required />
                <button className="auth-btn" style={{width:"100px"}} disabled={songBtnLoading}>
                    {songBtnLoading ? "Please wait..." : "Add"}
                </button>
            </form>
            
            {/* Albums Section */}
            <div className="mt-8">
                {albums && albums.length > 0 && (
                    <h3 className="text-xl font-semibold mb-4">Added Albums</h3>
                )}
                <div className="flex justify-center md:justify-start gap-2 items-start flex-wrap">
                    {albums?.map((e, i) => (
                        <div className="bg-[#181818] p-4 rounded-lg shadow-md" key={i}>
                            <img src={e.thumbnail} className="mr-1 w-52 h-52" alt="" />
                            <h4 className="text-lg font-bold">{e.title.slice(0, 20)}...</h4>
                            <h4 className="text-lg font-bold">{e.description.slice(0, 20)}...</h4>
                            <button
                                disabled={albumBtnLoading}
                                className="px-3 py-1 bg-red-500 text-white rounded"
                                onClick={() => deleteAlbum(e.id)}
                            >
                                <MdDelete />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Songs Section */}
            <div className="mt-8">
                {songs && songs.length > 0 && (
                    <h3 className="text-xl font-semibold mb-4">Added Songs</h3>
                )}
                <div className="flex justify-center md:justify-start gap-2 items-start flex-wrap">
                    {songs?.map((e, i) => (
                        <div className="bg-[#181818] p-4 rounded-lg shadow-md" key={i}>
                            {e.thumbnail ? (
                                <img src={e.thumbnail} className="mr-1 w-52 h-52" alt="" />
                            ) : (
                                <div className="flex flex-col justify-center items-center gap-2 w-[250px]">
                                    <input 
                                        type="file" 
                                        onChange={(event) => thumbnailFileChangeHandler(event, e.id)} 
                                    />
                                    <button
                                        className="auth-btn"
                                        style={{ width: "200px" }}
                                        disabled={thumbnailLoading === e.id || !thumbnailFiles[e.id]}
                                        onClick={() => addThumbnailHandler(e.id)}
                                    >
                                        {thumbnailLoading === e.id ? "Please wait..." : "Add Thumbnail"}
                                    </button>
                                </div>
                            )}
                            <h4 className="text-lg font-bold">{e.title.slice(0, 20)}...</h4>
                            <h4 className="text-lg font-bold">{e.description.slice(0, 20)}...</h4>
                            <button
                                disabled={songBtnLoading}
                                className="px-3 py-1 bg-red-500 text-white rounded"
                                onClick={() => deleteSong(e.id)}
                            >
                                <MdDelete />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default Admin