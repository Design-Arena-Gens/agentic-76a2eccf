from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from uuid import uuid4

app = FastAPI()

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

videos_db = {}
scheduled_videos_db = {}
analytics_db = {}

class Video(BaseModel):
    id: Optional[str] = None
    title: str
    description: str
    tags: List[str]
    thumbnail_url: Optional[str] = None
    video_url: Optional[str] = None
    status: str = "draft"
    created_at: Optional[str] = None

class ScheduledVideo(BaseModel):
    id: Optional[str] = None
    video_id: str
    scheduled_time: str
    status: str = "pending"
    created_at: Optional[str] = None

class Analytics(BaseModel):
    video_id: str
    views: int = 0
    likes: int = 0
    comments: int = 0
    watch_time: int = 0
    subscribers_gained: int = 0
    date: Optional[str] = None

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

@app.get("/api/videos")
async def get_videos():
    return {"videos": list(videos_db.values())}

@app.get("/api/videos/{video_id}")
async def get_video(video_id: str):
    if video_id not in videos_db:
        raise HTTPException(status_code=404, detail="Video not found")
    return videos_db[video_id]

@app.post("/api/videos")
async def create_video(video: Video):
    video_id = str(uuid4())
    video.id = video_id
    video.created_at = datetime.now().isoformat()
    videos_db[video_id] = video.dict()
    return videos_db[video_id]

@app.put("/api/videos/{video_id}")
async def update_video(video_id: str, video: Video):
    if video_id not in videos_db:
        raise HTTPException(status_code=404, detail="Video not found")
    video.id = video_id
    video.created_at = videos_db[video_id]["created_at"]
    videos_db[video_id] = video.dict()
    return videos_db[video_id]

@app.delete("/api/videos/{video_id}")
async def delete_video(video_id: str):
    if video_id not in videos_db:
        raise HTTPException(status_code=404, detail="Video not found")
    del videos_db[video_id]
    return {"message": "Video deleted successfully"}

@app.get("/api/scheduled")
async def get_scheduled_videos():
    return {"scheduled_videos": list(scheduled_videos_db.values())}

@app.post("/api/scheduled")
async def schedule_video(scheduled: ScheduledVideo):
    schedule_id = str(uuid4())
    scheduled.id = schedule_id
    scheduled.created_at = datetime.now().isoformat()
    scheduled_videos_db[schedule_id] = scheduled.dict()
    return scheduled_videos_db[schedule_id]

@app.put("/api/scheduled/{schedule_id}")
async def update_scheduled_video(schedule_id: str, scheduled: ScheduledVideo):
    if schedule_id not in scheduled_videos_db:
        raise HTTPException(status_code=404, detail="Scheduled video not found")
    scheduled.id = schedule_id
    scheduled.created_at = scheduled_videos_db[schedule_id]["created_at"]
    scheduled_videos_db[schedule_id] = scheduled.dict()
    return scheduled_videos_db[schedule_id]

@app.delete("/api/scheduled/{schedule_id}")
async def delete_scheduled_video(schedule_id: str):
    if schedule_id not in scheduled_videos_db:
        raise HTTPException(status_code=404, detail="Scheduled video not found")
    del scheduled_videos_db[schedule_id]
    return {"message": "Scheduled video deleted successfully"}

@app.get("/api/analytics")
async def get_all_analytics():
    return {"analytics": list(analytics_db.values())}

@app.get("/api/analytics/{video_id}")
async def get_video_analytics(video_id: str):
    video_analytics = [a for a in analytics_db.values() if a["video_id"] == video_id]
    return {"analytics": video_analytics}

@app.post("/api/analytics")
async def create_analytics(analytics: Analytics):
    analytics_id = str(uuid4())
    analytics_data = analytics.dict()
    analytics_data["id"] = analytics_id
    analytics_data["date"] = datetime.now().isoformat()
    analytics_db[analytics_id] = analytics_data
    return analytics_db[analytics_id]

@app.get("/api/dashboard/stats")
async def get_dashboard_stats():
    total_videos = len(videos_db)
    total_scheduled = len([s for s in scheduled_videos_db.values() if s["status"] == "pending"])
    total_views = sum(a["views"] for a in analytics_db.values())
    total_likes = sum(a["likes"] for a in analytics_db.values())
    
    return {
        "total_videos": total_videos,
        "total_scheduled": total_scheduled,
        "total_views": total_views,
        "total_likes": total_likes,
        "total_subscribers": sum(a["subscribers_gained"] for a in analytics_db.values())
    }
