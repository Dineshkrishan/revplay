from fastapi import APIRouter, Depends, HTTPException, status, Form, UploadFile, File
import shutil
import os
from typing import List, Optional
from database import get_database
from models import SongCreate, SongInDB
from routes.auth import get_current_user
import uuid
from datetime import datetime

# mutagen for extracting embedded album art
try:
    from mutagen.mp3 import MP3
    from mutagen.id3 import ID3, APIC
    from mutagen.flac import FLAC
    MUTAGEN_AVAILABLE = True
except ImportError:
    MUTAGEN_AVAILABLE = False

def extract_cover_art(file_path: str, song_id: str) -> Optional[str]:
    """Extract embedded album art and save as JPEG. Returns /uploads/covers/<id>.jpg or None."""
    if not MUTAGEN_AVAILABLE:
        return None
    try:
        covers_dir = os.path.join("uploads", "covers")
        os.makedirs(covers_dir, exist_ok=True)
        cover_path = os.path.join(covers_dir, f"{song_id}.jpg")

        ext = file_path.lower().split(".")[-1]
        art_data = None

        if ext == "mp3":
            try:
                tags = ID3(file_path)
                for tag in tags.values():
                    if isinstance(tag, APIC):
                        art_data = tag.data
                        break
            except Exception:
                pass
        elif ext == "flac":
            try:
                audio = FLAC(file_path)
                if audio.pictures:
                    art_data = audio.pictures[0].data
            except Exception:
                pass

        if art_data:
            with open(cover_path, "wb") as f:
                f.write(art_data)
            return f"/uploads/covers/{song_id}.jpg"
    except Exception:
        pass
    return None

router = APIRouter()

@router.post("/", status_code=status.HTTP_201_CREATED)
async def upload_song(
    title: str = Form(...),
    artist_id: str = Form(...),
    genre: Optional[str] = Form("Pop"),
    duration: int = Form(...),
    album_id: Optional[str] = Form(None),
    playlist_id: Optional[str] = Form(None),
    file: UploadFile = File(None),
    current_user: dict = Depends(get_current_user)
):
    if current_user.get("role") != "artist":
        raise HTTPException(status_code=403, detail="Only artists can upload songs")
        
    db = get_database()
    song_id = str(uuid.uuid4())
    
    file_url = None
    cover_url = None
    if file:
        os.makedirs("uploads", exist_ok=True)
        filename = f"{song_id}_{file.filename}"
        file_path = os.path.join("uploads", filename)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        file_url = f"/uploads/{filename}"
        # Try to extract embedded album art
        cover_url = extract_cover_art(file_path, song_id)

    song_dict = {
        "_id": song_id,
        "title": title,
        "artist_id": current_user["_id"],
        "artist_name": current_user.get("username", "Unknown Artist"),
        "genre": genre,
        "duration": duration,
        "album_id": album_id,
        "release_date": datetime.utcnow(),
        "play_count": 0,
        "favorites_count": 0,
        "file_url": file_url,
        "cover_url": cover_url
    }
    
    await db["songs"].insert_one(song_dict)

    # Link to album
    if album_id:
        await db["albums"].update_one({"_id": album_id}, {"$addToSet": {"songs": song_id}})

    # Link to playlist
    if playlist_id:
        await db["playlists"].update_one({"_id": playlist_id}, {"$addToSet": {"songs": song_id}})

    return {"message": "Song uploaded successfully", "id": song_id}

@router.get("/")
async def get_songs(skip: int = 0, limit: int = 50, keyword: Optional[str] = None, artist_id: Optional[str] = None, album_id: Optional[str] = None):
    db = get_database()
    query = {}
    if keyword:
        query["title"] = {"$regex": keyword, "$options": "i"}
    if artist_id:
        query["artist_id"] = artist_id
    if album_id:
        query["album_id"] = album_id
    songs_cursor = db["songs"].find(query).skip(skip).limit(limit)
    songs = await songs_cursor.to_list(length=limit)
    return songs

@router.get("/{song_id}")
async def get_song(song_id: str):
    db = get_database()
    song = await db["songs"].find_one({"_id": song_id})
    if not song:
        raise HTTPException(status_code=404, detail="Song not found")
    return song

@router.post("/{song_id}/play")
async def play_song(song_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    song = await db["songs"].find_one({"_id": song_id})
    if not song:
        raise HTTPException(status_code=404, detail="Song not found")
        
    # Increment play count
    await db["songs"].update_one({"_id": song_id}, {"$inc": {"play_count": 1}})
    
    # Update user history/recently played
    user_id = current_user["_id"]
    await db["users"].update_one(
        {"_id": user_id},
        {
            "$addToSet": {"listening_history": song_id},
            "$push": {"recently_played": {
                "$each": [song_id],
                "$slice": -50 # Keep last 50
            }}
        }
    )
    return {"message": "Playing song...", "song": song}
