import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose
} from "@/components/ui/dialog";

interface Video {
  id: number;
  title: string;
  duration: string;
  thumbnail: string;
  views: string;
  date: string;
  channel: string;
  videoUrl: string;
}

export default function VideoContentSection() {
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [showPlayer, setShowPlayer] = useState(false);
  
  // Fetch video content
  const { data: videoContent, isLoading } = useQuery({
    queryKey: ['/api/videos/featured'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  
  // Placeholder videos
  const placeholderVideos: Video[] = [
    {
      id: 1,
      title: "Complete Grow Guide: From Seed to Harvest",
      duration: "12:45",
      thumbnail: "https://images.unsplash.com/photo-1620294217153-c9efbd192ac6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=450",
      views: "24K",
      date: "2 weeks ago",
      channel: "GreenWave Experts",
      videoUrl: "https://www.example.com/videos/grow-guide"
    },
    {
      id: 2,
      title: "Top 5 Strains for Creativity and Focus",
      duration: "4:32",
      thumbnail: "https://pixabay.com/get/g25789486436985bd920e445b9c8cc5220ae81cbbea76f7225f2ea765353239aef5afd2540215ebec1e7dfab8aab737d339fbf64a5192948e0b2e42f9cc3ad6eb_1280.jpg",
      views: "18K",
      date: "2 weeks ago",
      channel: "GreenWave Experts",
      videoUrl: "https://www.example.com/videos/creative-strains"
    },
    {
      id: 3,
      title: "Cooking with Cannabis: Easy Butter Recipe",
      duration: "8:15",
      thumbnail: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?ixlib=rb-4.0.3&auto=format&fit=crop&w=180&h=120",
      views: "32K",
      date: "1 month ago",
      channel: "Chef Mary Jane",
      videoUrl: "https://www.example.com/videos/cannabis-butter"
    }
  ];
  
  const videos = videoContent || placeholderVideos;
  const mainVideo = videos[0];
  const additionalVideos = videos.slice(1);
  
  const handlePlayVideo = (video: Video) => {
    setSelectedVideo(video);
    setShowPlayer(true);
  };
  
  return (
    <section className="px-4 pb-8">
      <h2 className="font-heading font-bold text-xl mb-4">Featured Videos</h2>
      
      {/* Main Video */}
      <div 
        className="rounded-xl overflow-hidden relative mb-6"
        onClick={() => handlePlayVideo(mainVideo)}
      >
        <img 
          src={mainVideo.thumbnail} 
          alt={mainVideo.title} 
          className="w-full h-48 object-cover" 
        />
        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
          <button className="bg-white/90 h-12 w-12 rounded-full flex items-center justify-center">
            <span className="material-icons text-primary ml-1">play_arrow</span>
          </button>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
          <h3 className="text-white font-medium">{mainVideo.title}</h3>
          <p className="text-white/80 text-xs">{mainVideo.duration} • {mainVideo.views} views</p>
        </div>
      </div>
      
      {/* Video List */}
      <div className="space-y-4">
        {additionalVideos.map((video) => (
          <div 
            key={video.id} 
            className="flex items-start space-x-3"
            onClick={() => handlePlayVideo(video)}
          >
            <div className="relative flex-shrink-0">
              <img 
                src={video.thumbnail} 
                alt={video.title} 
                className="w-28 h-20 object-cover rounded-lg" 
              />
              <span className="absolute bottom-1 right-1 bg-black/70 text-white text-xs px-1 rounded">
                {video.duration}
              </span>
            </div>
            <div>
              <h3 className="text-sm font-medium line-clamp-2">{video.title}</h3>
              <p className="text-xs text-neutral-dark/70 mt-1">{video.views} views • {video.date}</p>
              <div className="flex items-center mt-1">
                <span className="material-icons text-xs text-neutral-dark/50 mr-1">account_circle</span>
                <span className="text-xs text-neutral-dark/70">{video.channel}</span>
              </div>
            </div>
          </div>
        ))}
        
        <Button 
          variant="outline"
          className="w-full py-2.5 text-sm text-primary font-medium border border-primary rounded-lg hover:bg-primary/5"
        >
          View All Videos
        </Button>
      </div>
      
      {/* Video Player Dialog */}
      <Dialog open={showPlayer} onOpenChange={setShowPlayer}>
        <DialogContent className="max-w-2xl p-0 overflow-hidden">
          <DialogHeader className="p-4">
            <DialogTitle className="pr-8">{selectedVideo?.title}</DialogTitle>
            <DialogClose className="absolute top-4 right-4" />
          </DialogHeader>
          
          <div className="aspect-video bg-black">
            {/* In a real implementation, this would be a video player component */}
            <div className="w-full h-full flex items-center justify-center bg-neutral-900">
              <div className="text-center">
                <span className="material-icons text-white text-6xl mb-4">play_circle</span>
                <p className="text-white">Video would play here</p>
                <p className="text-white/60 text-sm mt-2">{selectedVideo?.title}</p>
              </div>
            </div>
          </div>
          
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-medium">{selectedVideo?.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {selectedVideo?.views} views • {selectedVideo?.date}
                </p>
              </div>
              <div className="flex space-x-2">
                <Button variant="ghost" size="icon">
                  <span className="material-icons">thumb_up</span>
                </Button>
                <Button variant="ghost" size="icon">
                  <span className="material-icons">share</span>
                </Button>
              </div>
            </div>
            
            <div className="pt-4 border-t">
              <div className="flex items-center mb-3">
                <div className="w-10 h-10 rounded-full bg-neutral-200 mr-3 flex items-center justify-center">
                  <span className="material-icons">account_circle</span>
                </div>
                <div>
                  <p className="font-medium">{selectedVideo?.channel}</p>
                  <p className="text-sm text-muted-foreground">Cannabis Education</p>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
