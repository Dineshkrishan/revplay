from fastapi import APIRouter, Query
from typing import Optional
from database import get_database

router = APIRouter()

@router.get("/")
async def search_all(keyword: str = Query(..., min_length=1)):
    db = get_database()
    regex_query = {"$regex": keyword, "$options": "i"}
    
    # Search songs (title or genre)
    songs_cursor = db["songs"].find({
        "$or": [
            {"title": regex_query},
            {"genre": regex_query}
        ]
    }).limit(20)
    songs = await songs_cursor.to_list(length=20)
    
    # Populate artist_name for songs
    if songs:
        artist_ids = list(set([s.get("artist_id") for s in songs if s.get("artist_id")]))
        artists_cursor = db["users"].find({"_id": {"$in": artist_ids}})
        artists_list = await artists_cursor.to_list(length=len(artist_ids))
        artist_map = {a["_id"]: a["username"] for a in artists_list}
        for s in songs:
            s["artist_name"] = artist_map.get(s.get("artist_id"), "Unknown Artist")
            
    # Search artists (username)
    artists_cursor = db["users"].find({
        "role": "artist",
        "username": regex_query
    }).limit(10)
    artists = await artists_cursor.to_list(length=10)
    
    # Search albums (title)
    albums_cursor = db["albums"].find({
        "title": regex_query
    }).limit(10)
    albums = await albums_cursor.to_list(length=10)
    
    # Search playlists (name, must be public)
    playlists_cursor = db["playlists"].find({
        "is_public": True,
        "name": regex_query
    }).limit(10)
    playlists = await playlists_cursor.to_list(length=10)
    
    # Add genre mixes if they match the keyword
    genres = await db["songs"].distinct("genre")
    valid_genres = [g for g in genres if g and isinstance(g, str) and g.strip()]
    genre_mixes = []
    for g in valid_genres:
        if keyword.lower() in g.lower() or keyword.lower() in "mix":
            genre_mixes.append({
                "_id": f"genre_mix_{g}",
                "name": f"{g} Mix",
                "description": f"All your favorite {g} tracks",
                "owner_id": "system",
                "owner_name": "RevPlay",
                "is_public": True,
                "cover_url": f"/uploads/genres/{g}.jpg",
                "songs": []
            })
            
    # Combine genre mixes and user playlists
    playlists = genre_mixes + playlists
    
    return {
        "songs": songs,
        "artists": artists,
        "albums": albums,
        "playlists": playlists
    }
