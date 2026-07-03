from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
from database import connect_to_mongo, close_mongo_connection
from routes.auth import router as auth_router
from routes.users import router as users_router
from routes.songs import router as songs_router
from routes.albums import router as albums_router
from routes.playlists import router as playlists_router

app = FastAPI(
    title="RevPlay API",
    description="Backend API for the RevPlay music streaming application.",
    version="1.0.0"
)

# Configure CORS for React frontend (defaulting to localhost:5173 for Vite)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173", 
        "http://localhost:5174", 
        "http://localhost:5175", 
        "http://localhost:5176", 
        "http://localhost:5177",
        "http://localhost:5178",
        "http://localhost:5179",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:5175",
        "http://127.0.0.1:5176",
        "http://127.0.0.1:5177"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_db_client():
    await connect_to_mongo()

@app.on_event("shutdown")
async def shutdown_db_client():
    await close_mongo_connection()

@app.get("/", tags=["Root"])
async def root():
    return {"message": "Welcome to the RevPlay API. Go to /docs for Swagger UI."}

from routes.search import router as search_router

app.include_router(auth_router, prefix="/auth", tags=["Authentication"])
app.include_router(users_router, prefix="/users", tags=["Users & Interactions"])
app.include_router(songs_router, prefix="/songs", tags=["Songs"])
app.include_router(albums_router, prefix="/albums", tags=["Albums"])
app.include_router(playlists_router, prefix="/playlists", tags=["Playlists"])
app.include_router(search_router, prefix="/search", tags=["Search"])

# Serve uploaded audio files
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")


