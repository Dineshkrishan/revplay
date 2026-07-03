from fastapi import APIRouter, Depends, HTTPException, status, Form, UploadFile, File
from typing import List, Optional
from database import get_database
from models import PlaylistCreate, PlaylistInDB, PlaylistUpdate
from routes.auth import get_current_user
import uuid, shutil, os, io
from PIL import Image

router = APIRouter()

@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_playlist(playlist: PlaylistCreate, current_user: dict = Depends(get_current_user)):
    db = get_database()
    playlist_dict = playlist.dict()
    playlist_dict["_id"] = str(uuid.uuid4())
    playlist_dict["owner_id"] = current_user["_id"]
    playlist_dict["songs"] = []
    
    await db["playlists"].insert_one(playlist_dict)
    return {"message": "Playlist created successfully", "id": playlist_dict["_id"]}

@router.get("/")
async def get_public_playlists(skip: int = 0, limit: int = 50, keyword: Optional[str] = None, owner_id: Optional[str] = None):
    db = get_database()
    query: dict = {"is_public": True}
    if keyword:
        query["name"] = {"$regex": keyword, "$options": "i"}
    if owner_id:
        query["owner_id"] = owner_id

    playlists_cursor = db["playlists"].find(query).skip(skip).limit(limit)
    playlists = await playlists_cursor.to_list(length=limit)
    for pl in playlists:
        if not pl.get("cover_url") and pl.get("cover_image_url"):
            pl["cover_url"] = pl["cover_image_url"]
    return playlists

@router.get("/me")
async def get_my_playlists(current_user: dict = Depends(get_current_user)):
    db = get_database()
    playlists_cursor = db["playlists"].find({"owner_id": current_user["_id"]})
    playlists = await playlists_cursor.to_list(length=100)
    for pl in playlists:
        if not pl.get("cover_url") and pl.get("cover_image_url"):
            pl["cover_url"] = pl["cover_image_url"]
    return playlists

@router.get("/genres")
async def get_genre_playlists():
    db = get_database()
    genres = await db["songs"].distinct("genre")
    valid_genres = [g for g in genres if g and isinstance(g, str) and g.strip()]
    
    genre_playlists = []
    for g in valid_genres:
        genre_playlists.append({
            "_id": f"genre_mix_{g}",
            "name": f"{g} Mix",
            "description": f"All your favorite {g} tracks",
            "owner_id": "system",
            "owner_name": "RevPlay",
            "is_public": True,
            "cover_url": f"/uploads/genres/{g}.jpg",
            "songs": []
        })
    return genre_playlists

@router.get("/{playlist_id}")
async def get_playlist(playlist_id: str):
    db = get_database()
    
    if playlist_id.startswith("genre_mix_"):
        genre = playlist_id[len("genre_mix_"):]
        songs_cursor = db["songs"].find({"genre": genre})
        songs = await songs_cursor.to_list(length=1000)
        
        artist_ids = list(set([s.get("artist_id") for s in songs if s.get("artist_id")]))
        artists_cursor = db["users"].find({"_id": {"$in": artist_ids}})
        artists = await artists_cursor.to_list(length=len(artist_ids))
        artist_map = {a["_id"]: a["username"] for a in artists}
        
        for s in songs:
            s["artist_name"] = artist_map.get(s.get("artist_id"), "Unknown Artist")
            
        return {
            "_id": playlist_id,
            "name": f"{genre} Mix",
            "description": f"All your favorite {genre} tracks",
            "owner_id": "system",
            "owner_name": "RevPlay",
            "is_public": True,
            "cover_url": f"/uploads/genres/{genre}.jpg",
            "songs": [s["_id"] for s in songs],
            "songs_data": songs
        }

    playlist = await db["playlists"].find_one({"_id": playlist_id})
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
        
    owner = await db["users"].find_one({"_id": playlist["owner_id"]})
    playlist["owner_name"] = owner["username"] if owner else "Unknown User"
    
    song_ids = playlist.get("songs", [])
    if song_ids:
        songs_cursor = db["songs"].find({"_id": {"$in": song_ids}})
        songs = await songs_cursor.to_list(length=len(song_ids))
        
        # Populate artist names for normal playlists too
        artist_ids = list(set([s.get("artist_id") for s in songs if s.get("artist_id")]))
        artists_cursor = db["users"].find({"_id": {"$in": artist_ids}})
        artists = await artists_cursor.to_list(length=len(artist_ids))
        artist_map = {a["_id"]: a["username"] for a in artists}
        for s in songs:
            s["artist_name"] = artist_map.get(s.get("artist_id"), "Unknown Artist")
            
        song_map = {s["_id"]: s for s in songs}
        playlist["songs_data"] = [song_map[sid] for sid in song_ids if sid in song_map]
    else:
        playlist["songs_data"] = []
    
    # Ensure frontend compatibility
    if not playlist.get("cover_url") and playlist.get("cover_image_url"):
        playlist["cover_url"] = playlist["cover_image_url"]
        
    return playlist

@router.delete("/{playlist_id}")
async def delete_playlist(playlist_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    playlist = await db["playlists"].find_one({"_id": playlist_id})
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
    if playlist["owner_id"] != current_user["_id"]:
        raise HTTPException(status_code=403, detail="Not authorized to delete this playlist")
        
    await db["playlists"].delete_one({"_id": playlist_id})
    return {"message": "Playlist deleted successfully"}

@router.post("/{playlist_id}/songs/{song_id}")
async def add_song_to_playlist(playlist_id: str, song_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    playlist = await db["playlists"].find_one({"_id": playlist_id})
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
    if playlist["owner_id"] != current_user["_id"]:
        raise HTTPException(status_code=403, detail="Not authorized to edit this playlist")
        
    # Verify song exists
    song = await db["songs"].find_one({"_id": song_id})
    if not song:
        raise HTTPException(status_code=404, detail="Song not found")
        
    await db["playlists"].update_one(
        {"_id": playlist_id},
        {"$addToSet": {"songs": song_id}}
    )
    return {"message": "Song added to playlist"}

@router.delete("/{playlist_id}/songs/{song_id}")
async def remove_song_from_playlist(playlist_id: str, song_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    playlist = await db["playlists"].find_one({"_id": playlist_id})
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
    if playlist["owner_id"] != current_user["_id"]:
        raise HTTPException(status_code=403, detail="Not authorized to edit this playlist")
        
    await db["playlists"].update_one(
        {"_id": playlist_id},
        {"$pull": {"songs": song_id}}
    )
    return {"message": "Song removed from playlist"}
@router.put("/{playlist_id}")
async def update_playlist(playlist_id: str, update: PlaylistUpdate, current_user: dict = Depends(get_current_user)):
    db = get_database()
    playlist = await db["playlists"].find_one({"_id": playlist_id})
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
    if playlist["owner_id"] != current_user["_id"]:
        raise HTTPException(status_code=403, detail="Not authorized to edit this playlist")
    
    update_data = {k: v for k, v in update.dict().items() if v is not None}
    if not update_data:
        return {"message": "No changes requested"}
        
    await db["playlists"].update_one({"_id": playlist_id}, {"$set": update_data})
    return {"message": "Playlist updated successfully"}

@router.post("/{playlist_id}/cover")
async def upload_playlist_cover(
    playlist_id: str,
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    playlist = await db["playlists"].find_one({"_id": playlist_id})
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
    if playlist["owner_id"] != current_user["_id"]:
        raise HTTPException(status_code=403, detail="Not authorized to edit this playlist")

    covers_dir = os.path.join("uploads", "covers")
    os.makedirs(covers_dir, exist_ok=True)
    
    ext = os.path.splitext(file.filename)[-1].lower() or ".jpg"
    filename = f"playlist_{playlist_id}{ext}"
    file_path = os.path.join(covers_dir, filename)
    
    # logo embedding
    try:
        # Load uploaded image
        contents = await file.read()
        img = Image.open(io.BytesIO(contents)).convert("RGBA")
        
        # Load logo
        logo_path = os.path.join("..", "frontend", "public", "logo.PNG")
        if os.path.exists(logo_path):
            logo = Image.open(logo_path).convert("RGBA")
            
            # Scale logo to be about 20% of the image width
            target_width = int(img.width * 0.2)
            ratio = target_width / float(logo.width)
            target_height = int(float(logo.height) * float(ratio))
            logo = logo.resize((target_width, target_height), Image.Resampling.LANCZOS)
            
            # Paste at top left (with margin)
            margin = 10
            img.paste(logo, (margin, margin), logo)
            
        # Convert back if needed (e.g. if saving as JPEG)
        if ext in ['.jpg', '.jpeg']:
            img = img.convert("RGB")
            
        img.save(file_path)
    except Exception as e:
        print(f"Image processing error: {e}")
        # Fallback to normal save if PIL fails
        await file.seek(0)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
    cover_url = f"/uploads/covers/{filename}"
    await db["playlists"].update_one({"_id": playlist_id}, {"$set": {"cover_image_url": cover_url}})
    
    return {"message": "Playlist cover updated", "cover_url": cover_url}

# ── Playlist Likes ─────────────────────────────────────────────────────────
@router.post("/{playlist_id}/like")
async def like_playlist(playlist_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    
    # Handle genre mix "playlists"
    if playlist_id.startswith("genre_mix_"):
        genre = playlist_id[len("genre_mix_"):]
        await db["users"].update_one(
            {"_id": current_user["_id"]},
            {"$addToSet": {"favorites_genre_mixes": genre}}
        )
        return {"message": "Genre mix added to library"}

    playlist = await db["playlists"].find_one({"_id": playlist_id})
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
    user_id = current_user["_id"]
    await db["users"].update_one({"_id": user_id}, {"$addToSet": {"saved_playlists": playlist_id}})
    return {"message": "Playlist added to library"}

@router.delete("/{playlist_id}/unlike")
async def unlike_playlist(playlist_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    
    if playlist_id.startswith("genre_mix_"):
        genre = playlist_id[len("genre_mix_"):]
        await db["users"].update_one(
            {"_id": current_user["_id"]},
            {"$pull": {"favorites_genre_mixes": genre}}
        )
        return {"message": "Genre mix removed from library"}

    user_id = current_user["_id"]
    await db["users"].update_one({"_id": user_id}, {"$pull": {"saved_playlists": playlist_id}})
    return {"message": "Playlist removed from library"}
