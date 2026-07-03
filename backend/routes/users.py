from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from typing import List
from database import get_database
from routes.auth import get_current_user
from models import BioUpdate, ProfileUpdate, PinnedSongsUpdate
import shutil, os, uuid

router = APIRouter()

# ── Favorites ──────────────────────────────────────────────────────────────
@router.post("/favorites/{song_id}")
async def add_favorite(song_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    song = await db["songs"].find_one({"_id": song_id})
    if not song:
        raise HTTPException(status_code=404, detail="Song not found")
    user_id = current_user["_id"]
    await db["users"].update_one({"_id": user_id}, {"$addToSet": {"favorites": song_id}})
    await db["songs"].update_one({"_id": song_id}, {"$inc": {"favorites_count": 1}})
    return {"message": "Song added to favorites"}

@router.delete("/favorites/{song_id}")
async def remove_favorite(song_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = current_user["_id"]
    result = await db["users"].update_one({"_id": user_id}, {"$pull": {"favorites": song_id}})
    if result.modified_count > 0:
        await db["songs"].update_one({"_id": song_id}, {"$inc": {"favorites_count": -1}})
    return {"message": "Song removed from favorites"}

@router.get("/favorites")
async def get_favorites(current_user: dict = Depends(get_current_user)):
    db = get_database()
    user = await db["users"].find_one({"_id": current_user["_id"]})
    favorite_ids = user.get("favorites", [])
    songs_cursor = db["songs"].find({"_id": {"$in": favorite_ids}})
    songs = await songs_cursor.to_list(length=100)
    return songs

# ── History ────────────────────────────────────────────────────────────────
@router.get("/history")
async def get_listening_history(current_user: dict = Depends(get_current_user)):
    db = get_database()
    user = await db["users"].find_one({"_id": current_user["_id"]})
    history_ids = user.get("listening_history", [])
    songs_cursor = db["songs"].find({"_id": {"$in": history_ids}})
    songs = await songs_cursor.to_list(length=100)
    return songs

@router.get("/recently-played")
async def get_recently_played(current_user: dict = Depends(get_current_user)):
    db = get_database()
    user = await db["users"].find_one({"_id": current_user["_id"]})
    recent_ids = user.get("recently_played", [])
    songs_cursor = db["songs"].find({"_id": {"$in": recent_ids}})
    songs = await songs_cursor.to_list(length=50)
    return songs

# ── Profile update ─────────────────────────────────────────────────────────
@router.put("/me")
async def update_user_profile(profile_data: ProfileUpdate, current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = current_user["_id"]
    update_data = {}
    if profile_data.bio is not None:
        update_data["bio"] = profile_data.bio
    if profile_data.monthly_listeners is not None:
        update_data["monthly_listeners"] = profile_data.monthly_listeners
    if not update_data:
        return {"message": "No changes provided"}
    await db["users"].update_one({"_id": user_id}, {"$set": update_data})
    return {"message": "Profile updated successfully"}

# ── Avatar upload ──────────────────────────────────────────────────────────
@router.post("/me/avatar")
async def upload_avatar(file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):
    avatars_dir = os.path.join("uploads", "avatars")
    os.makedirs(avatars_dir, exist_ok=True)
    ext = os.path.splitext(file.filename)[-1].lower() or ".jpg"
    filename = f"{current_user['_id']}{ext}"
    file_path = os.path.join(avatars_dir, filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    avatar_url = f"/uploads/avatars/{filename}"
    db = get_database()
    await db["users"].update_one({"_id": current_user["_id"]}, {"$set": {"avatar_url": avatar_url}})
    return {"message": "Avatar uploaded", "avatar_url": avatar_url}

# ── Backdrop upload ────────────────────────────────────────────────────────
@router.post("/me/backdrop")
async def upload_backdrop(file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):
    """Upload a wide backdrop/banner image for the artist profile page."""
    backdrops_dir = os.path.join("uploads", "backdrops")
    os.makedirs(backdrops_dir, exist_ok=True)
    ext = os.path.splitext(file.filename)[-1].lower() or ".jpg"
    filename = f"{current_user['_id']}{ext}"
    file_path = os.path.join(backdrops_dir, filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    backdrop_url = f"/uploads/backdrops/{filename}"
    db = get_database()
    await db["users"].update_one({"_id": current_user["_id"]}, {"$set": {"backdrop_url": backdrop_url}})
    return {"message": "Backdrop uploaded", "backdrop_url": backdrop_url}

# ── Pinned songs ───────────────────────────────────────────────────────────
@router.put("/me/pinned")
async def update_pinned_songs(data: PinnedSongsUpdate, current_user: dict = Depends(get_current_user)):
    """Set pinned songs (max 5) for the artist's profile page."""
    if len(data.song_ids) > 5:
        raise HTTPException(status_code=400, detail="You can pin at most 5 songs.")
    db = get_database()
    await db["users"].update_one(
        {"_id": current_user["_id"]},
        {"$set": {"pinned_songs": data.song_ids[:5]}}
    )
    return {"message": "Pinned songs updated", "pinned_songs": data.song_ids[:5]}

# ── Public Artists List ────────────────────────────────────────────────────
@router.get("/artists")
async def get_artists():
    """Return all artist accounts (public info only)."""
    db = get_database()
    cursor = db["users"].find(
        {"role": "artist"},
        {"_id": 1, "username": 1, "bio": 1, "avatar_url": 1, "backdrop_url": 1, "monthly_listeners": 1, "genre": 1, "pinned_songs": 1}
    )
    artists = await cursor.to_list(length=100)
    return artists

# ── Single Artist Public Profile ───────────────────────────────────────────
@router.get("/artists/{artist_id}")
async def get_artist(artist_id: str):
    """Full public profile of a single artist."""
    db = get_database()
    artist = await db["users"].find_one(
        {"_id": artist_id, "role": "artist"},
        {"password_hash": 0, "favorites": 0, "recently_played": 0, "listening_history": 0}
    )
    if not artist:
        raise HTTPException(status_code=404, detail="Artist not found")
    # Resolve pinned songs to full song objects
    pinned_ids = artist.get("pinned_songs", [])
    if pinned_ids:
        songs_cursor = db["songs"].find({"_id": {"$in": pinned_ids}})
        pinned_songs = await songs_cursor.to_list(length=5)
        # Preserve the pinned order
        song_map = {s["_id"]: s for s in pinned_songs}
        artist["pinned_songs_data"] = [song_map[sid] for sid in pinned_ids if sid in song_map]
    else:
        artist["pinned_songs_data"] = []
    return artist
# ── Artist Following ──────────────────────────────────────────────────────
@router.post("/follow/{artist_id}")
async def follow_artist(artist_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    artist = await db["users"].find_one({"_id": artist_id, "role": "artist"})
    if not artist:
        raise HTTPException(status_code=404, detail="Artist not found")
    user_id = current_user["_id"]
    await db["users"].update_one({"_id": user_id}, {"$addToSet": {"followed_artists": artist_id}})
    return {"message": f"You are now following {artist['username']}"}

@router.post("/unfollow/{artist_id}")
async def unfollow_artist(artist_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = current_user["_id"]
    await db["users"].update_one({"_id": user_id}, {"$pull": {"followed_artists": artist_id}})
    return {"message": "Unfollowed artist"}

# ── Library ───────────────────────────────────────────────────────────────
@router.get("/library")
async def get_library(current_user: dict = Depends(get_current_user)):
    """Fetch structured library data for the redesigned library page."""
    db = get_database()
    user = await db["users"].find_one({"_id": current_user["_id"]})
    
    # 1. Artists
    artist_ids = user.get("followed_artists", [])
    artists = await db["users"].find({"_id": {"$in": artist_ids}}).to_list(length=100)
    for a in artists:
        a["id"] = a["_id"]
        a.pop("password_hash", None)

    # 2. Albums
    album_ids = user.get("saved_albums", [])
    albums = await db["albums"].find({"_id": {"$in": album_ids}}).to_list(length=100)
    for al in albums: al["id"] = al["_id"]

    # 3. Playlists (User followed/liked)
    playlist_ids = user.get("saved_playlists", [])
    playlists = await db["playlists"].find({"_id": {"$in": playlist_ids}}).to_list(length=100)
    for pl in playlists: pl["id"] = pl["_id"]

    # 4. Genre Mixes
    genre_names = user.get("favorites_genre_mixes", [])
    genre_mixes = []
    for g in genre_names:
        genre_mixes.append({
            "_id": f"genre_mix_{g}",
            "id": f"genre_mix_{g}",
            "name": f"{g} Mix",
            "description": f"All your favorite {g} tracks",
            "owner_name": "RevPlay",
            "cover_url": f"/uploads/genres/{g}.jpg"
        })

    return {
        "artists": artists,
        "albums": albums,
        "playlists": playlists,
        "genre_mixes": genre_mixes
    }
