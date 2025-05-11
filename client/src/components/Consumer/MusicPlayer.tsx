import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Track {
  id: number;
  title: string;
  artist: string;
  duration: number;
  currentTime?: number;
  imageUrl: string;
  audioUrl: string;
}

interface Channel {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
}

export default function MusicPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(80);
  const [showFullPlayer, setShowFullPlayer] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState("0:00");
  const [duration, setDuration] = useState("0:00");
  const audioRef = useRef<HTMLAudioElement>(null);
  const progressIntervalRef = useRef<number>();
  
  // Fetch music data
  const { data: musicData } = useQuery({
    queryKey: ['/api/radio/current'],
    staleTime: 30 * 1000, // 30 seconds
  });
  
  // Fetch channels
  const { data: channels } = useQuery({
    queryKey: ['/api/radio/channels'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  
  // Placeholder current track
  const placeholderTrack: Track = {
    id: 1,
    title: "Sunset Chillout",
    artist: "DJ Emerald",
    duration: 45 * 60, // 45 minutes
    imageUrl: "https://pixabay.com/get/gb00f12e021d51af4b5ae01a711b4cd512146e37cb3670fc1de4d7eb6eaf8bb00128e2905ae73e843c79056867536f09f33ccd7670c46b94e5dfda6c0f1c3057f_1280.jpg",
    audioUrl: "https://stream.example.com/radio/channel1" // Placeholder
  };
  
  // Placeholder channels
  const placeholderChannels: Channel[] = [
    {
      id: 1,
      name: "Chill Beats",
      description: "Lo-fi vibes",
      imageUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?ixlib=rb-4.0.3&auto=format&fit=crop&w=130&h=130"
    },
    {
      id: 2,
      name: "Mood Boost",
      description: "Upbeat tracks",
      imageUrl: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?ixlib=rb-4.0.3&auto=format&fit=crop&w=130&h=130"
    },
    {
      id: 3,
      name: "Deep Relax",
      description: "Ambient sounds",
      imageUrl: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=130&h=130"
    }
  ];
  
  const currentTrack = musicData?.currentTrack || placeholderTrack;
  const displayChannels = channels || placeholderChannels;
  
  const listeners = 843; // Placeholder for live listeners count
  
  useEffect(() => {
    // Setup audio player when track changes
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
      if (isPlaying) {
        audioRef.current.play().catch(error => {
          console.error("Audio playback error:", error);
        });
      }
    }
    
    return () => {
      if (progressIntervalRef.current) {
        window.clearInterval(progressIntervalRef.current);
      }
    };
  }, [currentTrack, volume]);
  
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(error => {
          console.error("Audio playback error:", error);
        });
        
        // Update progress
        progressIntervalRef.current = window.setInterval(() => {
          if (audioRef.current) {
            const currentSeconds = Math.floor(audioRef.current.currentTime);
            const durationSeconds = Math.floor(audioRef.current.duration) || currentTrack.duration;
            
            // Format time display
            setCurrentTime(formatTime(currentSeconds));
            setDuration(formatTime(durationSeconds));
            
            // Update progress percentage
            setProgress((currentSeconds / durationSeconds) * 100);
          }
        }, 1000);
      } else {
        audioRef.current.pause();
        if (progressIntervalRef.current) {
          window.clearInterval(progressIntervalRef.current);
        }
      }
    }
    
    return () => {
      if (progressIntervalRef.current) {
        window.clearInterval(progressIntervalRef.current);
      }
    };
  }, [isPlaying, currentTrack.duration]);
  
  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };
  
  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };
  
  const handleVolumeChange = (newVolume: number[]) => {
    const vol = newVolume[0];
    setVolume(vol);
    if (audioRef.current) {
      audioRef.current.volume = vol / 100;
    }
  };
  
  return (
    <>
      <section className="music-player-gradient px-4 py-6 text-white">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="font-heading font-bold text-xl">GreenWave Radio</h2>
            <p className="text-white/80 text-sm">Vibes to enhance your experience</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="bg-white/20 hover:bg-white/30 rounded-full"
            onClick={() => setShowFullPlayer(true)}
          >
            <span className="material-icons">fullscreen</span>
          </Button>
        </div>
        
        {/* Hidden audio element */}
        <audio 
          ref={audioRef} 
          src={currentTrack.audioUrl}
          loop={false}
          preload="auto"
        />
        
        {/* Player UI */}
        <div className="bg-black/20 rounded-xl p-4 mb-4">
          <div className="flex items-center mb-4">
            <img 
              src={currentTrack.imageUrl} 
              alt="Now playing visualizer" 
              className="w-16 h-16 rounded-lg mr-3 object-cover" 
            />
            <div>
              <h3 className="font-medium text-base">{currentTrack.title}</h3>
              <p className="text-white/70 text-sm">{currentTrack.artist}</p>
              <div className="flex items-center mt-1">
                <span className="bg-secondary text-neutral-darker text-xs px-1.5 py-0.5 rounded">LIVE</span>
                <span className="text-white/60 text-xs ml-2">{listeners} listening</span>
              </div>
            </div>
          </div>
          
          {/* Player Controls */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-white/70">{currentTime}</span>
              <span className="text-xs text-white/70">{duration}</span>
            </div>
            <div className="relative h-1.5 bg-white/20 rounded-full mb-4">
              <div 
                className="absolute left-0 top-0 bottom-0 bg-secondary rounded-full"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <div className="flex justify-between items-center">
              <button 
                className="text-white/70 hover:text-white transition"
                onClick={() => {/* Handle previous */}}
              >
                <span className="material-icons">skip_previous</span>
              </button>
              <button 
                className="bg-white h-12 w-12 rounded-full flex items-center justify-center"
                onClick={togglePlayPause}
              >
                <span className="material-icons text-primary ml-1">
                  {isPlaying ? "pause" : "play_arrow"}
                </span>
              </button>
              <button 
                className="text-white/70 hover:text-white transition"
                onClick={() => {/* Handle next */}}
              >
                <span className="material-icons">skip_next</span>
              </button>
              <button 
                className="text-white/70 hover:text-white transition"
                onClick={() => {/* Toggle volume control */}}
              >
                <span className="material-icons">volume_up</span>
              </button>
            </div>
          </div>
        </div>
        
        {/* Playlist Highlights */}
        <h3 className="font-medium mb-2">Popular Channels</h3>
        <div className="flex space-x-3 overflow-x-auto scrollbar-hide pb-2">
          {displayChannels.map((channel) => (
            <div key={channel.id} className="flex-shrink-0 w-32 text-center">
              <img 
                src={channel.imageUrl} 
                alt={channel.name} 
                className="w-full h-32 object-cover rounded-lg mb-1" 
              />
              <p className="text-sm font-medium">{channel.name}</p>
              <p className="text-xs text-white/70">{channel.description}</p>
            </div>
          ))}
        </div>
      </section>
      
      {/* Full Screen Player Modal */}
      <Dialog open={showFullPlayer} onOpenChange={setShowFullPlayer}>
        <DialogContent className="max-w-md w-full p-0 overflow-hidden bg-gradient-to-b from-accent to-primary">
          <DialogHeader className="p-6 pt-8">
            <DialogTitle className="text-white text-xl">Now Playing</DialogTitle>
          </DialogHeader>
          <div className="px-6 pb-8">
            <div className="w-full flex justify-center mb-8">
              <img 
                src={currentTrack.imageUrl} 
                alt={currentTrack.title} 
                className="w-64 h-64 rounded-lg object-cover" 
              />
            </div>
            
            <div className="mb-6 text-center">
              <h2 className="text-white text-xl font-bold mb-1">{currentTrack.title}</h2>
              <p className="text-white/80">{currentTrack.artist}</p>
            </div>
            
            <div className="mb-8">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-white/70">{currentTime}</span>
                <span className="text-sm text-white/70">{duration}</span>
              </div>
              <div className="relative h-1.5 bg-white/20 rounded-full mb-6">
                <div 
                  className="absolute left-0 top-0 bottom-0 bg-secondary rounded-full"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              
              <div className="flex justify-center items-center space-x-8">
                <Button variant="ghost" size="icon" className="text-white/80 hover:text-white">
                  <span className="material-icons text-2xl">shuffle</span>
                </Button>
                <Button variant="ghost" size="icon" className="text-white/80 hover:text-white">
                  <span className="material-icons text-2xl">skip_previous</span>
                </Button>
                <Button 
                  className="bg-white h-16 w-16 rounded-full flex items-center justify-center hover:bg-white/90"
                  onClick={togglePlayPause}
                >
                  <span className="material-icons text-primary text-3xl ml-1">
                    {isPlaying ? "pause" : "play_arrow"}
                  </span>
                </Button>
                <Button variant="ghost" size="icon" className="text-white/80 hover:text-white">
                  <span className="material-icons text-2xl">skip_next</span>
                </Button>
                <Button variant="ghost" size="icon" className="text-white/80 hover:text-white">
                  <span className="material-icons text-2xl">repeat</span>
                </Button>
              </div>
            </div>
            
            <div>
              <div className="flex items-center mb-2">
                <span className="material-icons text-white/80 mr-2">volume_up</span>
                <Slider
                  value={[volume]}
                  min={0}
                  max={100}
                  step={1}
                  onValueChange={handleVolumeChange}
                  className="flex-1"
                />
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
