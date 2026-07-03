# RevPlay - Music Streaming Platform

RevPlay is a comprehensive music streaming platform designed for both listeners and artists. It features a modern UI, real-time playback, and robust artist tools for content management.

## Features

### For Listeners
- **Music Discovery**: Explore genres, albums, and tracks.
- **Library Management**: Like songs, follow artists, and save albums/playlists.
- **Custom Playlists**: Create, edit, and organize your own private playlists with a built-in search for any track in the database.
- **Personalized Experience**: Dedicated "Private Playlists" and "Genre Mixes" in your library.

### For Artists
- **Artist Dashboard**: Comprehensive tools to manage your profile and content.
- **Release Management**: Upload singles or albums (MP3/FLAC supported).
- **Auto-Watermarking**: Automatic RevPlay logo embedding on all uploaded playlist covers.
- **Profile Customization**: Update bio, profile picture, and backdrop banners.
- **Pinned Tracks**: Feature up to 5 top tracks in a "Popular" section on your profile.

## Tech Stack

- **Frontend**: React.js, Vite, Lucide-React, Vanilla CSS.
- **Backend**: FastAPI (Python), MongoDB (Motor), Pillow (Image processing), Mutagen (Metadata extraction).
- **Database**: MongoDB.

## Installation

### Prerequisites
- Node.js (v16+)
- Python (v3.9+)
- MongoDB (Running locally or on Atlas)

### Backend Setup
1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On Unix:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install fastapi uvicorn motor pydantic pillow mutagen python-multipart
   ```
4. Create a `.env` file with your MongoDB connection string and JWT secret.
5. Start the server:
   ```bash
   uvicorn main:app --reload
   ```

### Frontend Setup
1. Navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Folder Structure
- `/frontend`: React application source code.
- `/backend`: FastAPI server and database logic.
- `/backend/uploads`: **(Excluded from Git)** Stores user-uploaded media (audio, covers, avatars).

## License
MIT

