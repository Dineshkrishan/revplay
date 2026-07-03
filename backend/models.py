from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime

# --- PyObjectId Helper ---
# Not strictly necessary but typical for handling string conversion for BSON ObjectIds
# For simplicity and flexibility, we will just use strings to store IDs if we prefer.
# We'll use UUID strings or the string representation of Mongo ObjectIDs.

# --- USER MODELS ---
class UserBase(BaseModel):
    username: str
    email: EmailStr
    role: str = Field(..., description="Either 'listener' or 'artist'")
    bio: Optional[str] = None
    genre: Optional[str] = None
    avatar_url: Optional[str] = None
    backdrop_url: Optional[str] = None
    monthly_listeners: Optional[int] = None
    pinned_songs: Optional[List[str]] = []  # up to 5 song IDs
    social_links: Optional[List[str]] = []

class UserCreate(UserBase):
    password: str

class UserInDB(UserBase):
    id: str = Field(alias="_id")
    password_hash: str
    favorites: List[str] = [] # List of Song IDs
    followed_artists: List[str] = [] # List of User IDs
    saved_albums: List[str] = [] # List of Album IDs
    saved_playlists: List[str] = [] # List of Playlist IDs
    favorites_genre_mixes: List[str] = [] # List of Genre names
    recently_played: List[str] = [] # List of Song IDs
    listening_history: List[str] = []

class UserPublic(UserBase):
    id: str
    favorites: List[str] = []

class BioUpdate(BaseModel):
    bio: Optional[str] = None

class ProfileUpdate(BaseModel):
    bio: Optional[str] = None
    monthly_listeners: Optional[int] = None

class PinnedSongsUpdate(BaseModel):
    song_ids: List[str]  # max 5

# --- SONG MODELS ---
class SongBase(BaseModel):
    title: str
    artist_id: str
    album_id: Optional[str] = None
    genre: Optional[str] = None
    duration: int # in seconds
    file_url: Optional[str] = None # Simulating the stream URL

class SongInDB(SongBase):
    id: str = Field(alias="_id")
    release_date: datetime
    play_count: int = 0
    favorites_count: int = 0

class SongCreate(SongBase):
    release_date: Optional[datetime] = None

# --- ALBUM MODELS ---
class AlbumBase(BaseModel):
    title: str
    artist_id: str
    cover_image_url: Optional[str] = None

class AlbumCreate(AlbumBase):
    release_date: Optional[datetime] = None
    
class AlbumInDB(AlbumBase):
    id: str = Field(alias="_id")
    release_date: datetime
    songs: List[str] = [] # List of Song IDs

# --- PLAYLIST MODELS ---
class PlaylistBase(BaseModel):
    name: str
    description: Optional[str] = None
    is_public: bool = True

class PlaylistCreate(PlaylistBase):
    pass

class PlaylistInDB(PlaylistBase):
    id: str = Field(alias="_id")
    owner_id: str
    songs: List[str] = [] # List of Song IDs
    cover_image_url: Optional[str] = None

class PlaylistUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    is_public: Optional[bool] = None
    songs: Optional[List[str]] = None
    cover_image_url: Optional[str] = None
    
# --- AUTH MODELS ---
class Token(BaseModel):
    access_token: str
    token_type: str
