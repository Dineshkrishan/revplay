from fastapi import APIRouter, Depends, HTTPException, status, Form, UploadFile, File
from typing import List, Optional
from database import get_database
from routes.auth import get_current_user
import uuid, shutil, os
from datetime import datetime

router = APIRouter()

@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_album(
    title: str = Form(...),
    album_type: str = Form("album"),
    cover: UploadFile = File(None),
    current_user: dict = Depends(get_current_user)
):
    if current_user.get("role") != "artist":
        raise HTTPException(status_code=403, detail="Only artists can create albums")

    db = get_database()
    album_id = str(uuid.uuid4())

    cover_url = None
    if cover and cover.filename:
        covers_dir = os.path.join("uploads", "covers")
        os.makedirs(covers_dir, exist_ok=True)
        ext = os.path.splitext(cover.filename)[-1].lower() or ".jpg"
        filename = f"album_{album_id}{ext}"
        file_path = os.path.join(covers_dir, filename)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(cover.file, buffer)
        cover_url = f"/uploads/covers/{filename}"

    album_dict = {
        "_id": album_id,
        "title": title,
        "artist_id": current_user["_id"],
        "artist_name": current_user.get("username", "Unknown"),
        "album_type": album_type,
        "cover_image_url": cover_url,
        "release_date": datetime.utcnow(),
        "songs": [],
    }
    await db["albums"].insert_one(album_dict)
    return {"message": "Album created successfully", "id": album_id, "cover_url": cover_url}

@router.get("/")
async def get_albums(skip: int = 0, limit: int = 50, keyword: Optional[str] = None, artist_id: Optional[str] = None):
    db = get_database()
    query = {}
    if keyword:
        query["title"] = {"$regex": keyword, "$options": "i"}
    if artist_id:
        query["artist_id"] = artist_id
    albums_cursor = db["albums"].find(query).skip(skip).limit(limit)
    albums = await albums_cursor.to_list(length=limit)
    return albums

@router.get("/{album_id}")
async def get_album(album_id: str):
    db = get_database()
    album = await db["albums"].find_one({"_id": album_id})
    if not album:
        raise HTTPException(status_code=404, detail="Album not found")
    return album
# ── Album Likes ────────────────────────────────────────────────────────────
@router.post("/{album_id}/like")
async def like_album(album_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    album = await db["albums"].find_one({"_id": album_id})
    if not album:
        raise HTTPException(status_code=404, detail="Album not found")
    user_id = current_user["_id"]
    await db["users"].update_one({"_id": user_id}, {"$addToSet": {"saved_albums": album_id}})
    return {"message": "Album added to library"}

@router.delete("/{album_id}/unlike")
async def unlike_album(album_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = current_user["_id"]
    await db["users"].update_one({"_id": user_id}, {"$pull": {"saved_albums": album_id}})
    return {"message": "Album removed from library"}
