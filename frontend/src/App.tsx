import { useState, useEffect } from 'react'
import { Video, Calendar, BarChart3, Plus, Clock, Eye, ThumbsUp, Users } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

interface VideoType {
  id: string
  title: string
  description: string
  tags: string[]
  thumbnail_url?: string
  video_url?: string
  status: string
  created_at: string
}

interface ScheduledVideoType {
  id: string
  video_id: string
  scheduled_time: string
  status: string
  created_at: string
}

interface DashboardStats {
  total_videos: number
  total_scheduled: number
  total_views: number
  total_likes: number
  total_subscribers: number
}

function App() {
  const [videos, setVideos] = useState<VideoType[]>([])
  const [scheduledVideos, setScheduledVideos] = useState<ScheduledVideoType[]>([])
  const [stats, setStats] = useState<DashboardStats>({
    total_videos: 0,
    total_scheduled: 0,
    total_views: 0,
    total_likes: 0,
    total_subscribers: 0
  })
  const [isVideoDialogOpen, setIsVideoDialogOpen] = useState(false)
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false)
  const [newVideo, setNewVideo] = useState({
    title: '',
    description: '',
    tags: '',
    thumbnail_url: '',
    video_url: '',
    status: 'draft'
  })
  const [newSchedule, setNewSchedule] = useState({
    video_id: '',
    scheduled_time: ''
  })

  useEffect(() => {
    fetchVideos()
    fetchScheduledVideos()
    fetchStats()
  }, [])

  const fetchVideos = async () => {
    try {
      const response = await fetch(`${API_URL}/api/videos`)
      const data = await response.json()
      setVideos(data.videos)
    } catch (error) {
      console.error('Error fetching videos:', error)
    }
  }

  const fetchScheduledVideos = async () => {
    try {
      const response = await fetch(`${API_URL}/api/scheduled`)
      const data = await response.json()
      setScheduledVideos(data.scheduled_videos)
    } catch (error) {
      console.error('Error fetching scheduled videos:', error)
    }
  }

  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_URL}/api/dashboard/stats`)
      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  const handleCreateVideo = async () => {
    try {
      const response = await fetch(`${API_URL}/api/videos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newVideo,
          tags: newVideo.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
        }),
      })
      if (response.ok) {
        setIsVideoDialogOpen(false)
        setNewVideo({
          title: '',
          description: '',
          tags: '',
          thumbnail_url: '',
          video_url: '',
          status: 'draft'
        })
        fetchVideos()
        fetchStats()
      }
    } catch (error) {
      console.error('Error creating video:', error)
    }
  }

  const handleScheduleVideo = async () => {
    try {
      const response = await fetch(`${API_URL}/api/scheduled`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newSchedule),
      })
      if (response.ok) {
        setIsScheduleDialogOpen(false)
        setNewSchedule({
          video_id: '',
          scheduled_time: ''
        })
        fetchScheduledVideos()
        fetchStats()
      }
    } catch (error) {
      console.error('Error scheduling video:', error)
    }
  }

  const handleDeleteVideo = async (videoId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/videos/${videoId}`, {
        method: 'DELETE',
      })
      if (response.ok) {
        fetchVideos()
        fetchStats()
      }
    } catch (error) {
      console.error('Error deleting video:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Video className="w-8 h-8 text-red-600" />
              <h1 className="text-2xl font-bold text-gray-900">YouTube Channel Automation</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Videos</CardTitle>
              <Video className="w-4 h-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total_videos}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Scheduled</CardTitle>
              <Clock className="w-4 h-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total_scheduled}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Views</CardTitle>
              <Eye className="w-4 h-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total_views.toLocaleString()}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Likes</CardTitle>
              <ThumbsUp className="w-4 h-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total_likes.toLocaleString()}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Subscribers</CardTitle>
              <Users className="w-4 h-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total_subscribers.toLocaleString()}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="videos" className="space-y-6">
          <TabsList>
            <TabsTrigger value="videos">Videos</TabsTrigger>
            <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="videos" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Video Management</h2>
              <Dialog open={isVideoDialogOpen} onOpenChange={setIsVideoDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Video
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Add New Video</DialogTitle>
                    <DialogDescription>
                      Create a new video entry for your YouTube channel
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="title">Title</Label>
                      <Input
                        id="title"
                        value={newVideo.title}
                        onChange={(e) => setNewVideo({ ...newVideo, title: e.target.value })}
                        placeholder="Enter video title"
                      />
                    </div>
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={newVideo.description}
                        onChange={(e) => setNewVideo({ ...newVideo, description: e.target.value })}
                        placeholder="Enter video description"
                      />
                    </div>
                    <div>
                      <Label htmlFor="tags">Tags (comma separated)</Label>
                      <Input
                        id="tags"
                        value={newVideo.tags}
                        onChange={(e) => setNewVideo({ ...newVideo, tags: e.target.value })}
                        placeholder="tutorial, youtube, automation"
                      />
                    </div>
                    <div>
                      <Label htmlFor="thumbnail">Thumbnail URL</Label>
                      <Input
                        id="thumbnail"
                        value={newVideo.thumbnail_url}
                        onChange={(e) => setNewVideo({ ...newVideo, thumbnail_url: e.target.value })}
                        placeholder="https://example.com/thumbnail.jpg"
                      />
                    </div>
                    <div>
                      <Label htmlFor="video_url">Video URL</Label>
                      <Input
                        id="video_url"
                        value={newVideo.video_url}
                        onChange={(e) => setNewVideo({ ...newVideo, video_url: e.target.value })}
                        placeholder="https://youtube.com/watch?v=..."
                      />
                    </div>
                    <Button onClick={handleCreateVideo} className="w-full">
                      Create Video
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {videos.map((video) => (
                <Card key={video.id}>
                  <CardHeader>
                    <CardTitle className="text-base">{video.title}</CardTitle>
                    <CardDescription className="line-clamp-2">{video.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-1">
                        {video.tags.map((tag, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex items-center justify-between">
                        <Badge variant={video.status === 'published' ? 'default' : 'outline'}>
                          {video.status}
                        </Badge>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteVideo(video.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="scheduled" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Scheduled Videos</h2>
              <Dialog open={isScheduleDialogOpen} onOpenChange={setIsScheduleDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Calendar className="w-4 h-4 mr-2" />
                    Schedule Video
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Schedule Video</DialogTitle>
                    <DialogDescription>
                      Schedule a video for automatic publishing
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="video_select">Select Video</Label>
                      <select
                        id="video_select"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                        value={newSchedule.video_id}
                        onChange={(e) => setNewSchedule({ ...newSchedule, video_id: e.target.value })}
                      >
                        <option value="">Select a video</option>
                        {videos.map((video) => (
                          <option key={video.id} value={video.id}>
                            {video.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="scheduled_time">Scheduled Time</Label>
                      <Input
                        id="scheduled_time"
                        type="datetime-local"
                        value={newSchedule.scheduled_time}
                        onChange={(e) => setNewSchedule({ ...newSchedule, scheduled_time: e.target.value })}
                      />
                    </div>
                    <Button onClick={handleScheduleVideo} className="w-full">
                      Schedule
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {scheduledVideos.map((scheduled) => {
                const video = videos.find(v => v.id === scheduled.video_id)
                return (
                  <Card key={scheduled.id}>
                    <CardHeader>
                      <CardTitle className="text-base">{video?.title || 'Unknown Video'}</CardTitle>
                      <CardDescription>
                        Scheduled for: {new Date(scheduled.scheduled_time).toLocaleString()}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Badge variant={scheduled.status === 'published' ? 'default' : 'outline'}>
                        {scheduled.status}
                      </Badge>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <h2 className="text-xl font-semibold">Analytics Dashboard</h2>
            <Card>
              <CardHeader>
                <CardTitle>Channel Performance</CardTitle>
                <CardDescription>Overview of your YouTube channel metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Eye className="w-5 h-5 text-blue-600" />
                      <span className="font-medium">Total Views</span>
                    </div>
                    <span className="text-2xl font-bold">{stats.total_views.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <ThumbsUp className="w-5 h-5 text-green-600" />
                      <span className="font-medium">Total Likes</span>
                    </div>
                    <span className="text-2xl font-bold">{stats.total_likes.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Users className="w-5 h-5 text-purple-600" />
                      <span className="font-medium">Subscribers Gained</span>
                    </div>
                    <span className="text-2xl font-bold">{stats.total_subscribers.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <BarChart3 className="w-5 h-5 text-orange-600" />
                      <span className="font-medium">Engagement Rate</span>
                    </div>
                    <span className="text-2xl font-bold">
                      {stats.total_views > 0 
                        ? ((stats.total_likes / stats.total_views) * 100).toFixed(2) 
                        : 0}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

export default App
