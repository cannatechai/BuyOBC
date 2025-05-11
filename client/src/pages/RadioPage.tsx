import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Layout from "@/components/Layout";
import MusicPlayer from "@/components/Consumer/MusicPlayer";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function RadioPage() {
  const [selectedChannel, setSelectedChannel] = useState<number | undefined>(undefined);
  
  // Fetch radio channels
  const { data: channels, isLoading: isLoadingChannels } = useQuery({
    queryKey: ['/api/radio/channels'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch currently playing track based on selected channel
  const { data: currentTrack, isLoading: isLoadingTrack } = useQuery({
    queryKey: ['/api/radio/current', selectedChannel],
    staleTime: 30 * 1000, // 30 seconds
    refetchInterval: 30 * 1000, // Refresh every 30 seconds to get the latest track
  });
  
  return (
    <Layout activeTab="radio">
      <div className="mb-20">
        {/* Full-size player at the top */}
        <MusicPlayer />
        
        <div className="px-4 py-6">
          <h2 className="font-heading font-bold text-xl mb-4">All Channels</h2>
          
          <div className="grid grid-cols-1 gap-4">
            {isLoadingChannels ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              (channels || []).map((channel: any) => (
                <Card 
                  key={channel.id}
                  className={`overflow-hidden cursor-pointer transition hover:shadow-md ${
                    selectedChannel === channel.id ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => setSelectedChannel(channel.id)}
                >
                  <CardContent className="p-0">
                    <div className="flex items-center">
                      <img 
                        src={channel.imageUrl} 
                        alt={channel.name} 
                        className="w-24 h-24 object-cover"
                      />
                      <div className="p-4 flex-1">
                        <h3 className="font-medium">{channel.name}</h3>
                        <p className="text-sm text-muted-foreground">{channel.description}</p>
                        
                        <div className="flex items-center mt-2">
                          <span className={`flex items-center justify-center h-6 w-6 rounded-full ${
                            selectedChannel === channel.id ? 'bg-primary text-white' : 'bg-neutral-200'
                          }`}>
                            <span className="material-icons text-sm">
                              {selectedChannel === channel.id ? 'pause' : 'play_arrow'}
                            </span>
                          </span>
                          <span className="text-xs ml-2 text-muted-foreground">
                            {selectedChannel === channel.id ? 'Now Playing' : 'Click to Play'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
        
        <div className="px-4 py-6 bg-neutral-100">
          <h2 className="font-heading font-bold text-xl mb-4">Featured Playlists</h2>
          
          <ScrollArea className="w-full pb-4">
            <div className="flex space-x-4">
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="w-40 flex-shrink-0">
                  <div className="bg-white rounded-lg overflow-hidden shadow-sm">
                    <img 
                      src={`https://picsum.photos/seed/${item}/200/200`}
                      alt={`Playlist ${item}`}
                      className="w-full h-40 object-cover"
                    />
                    <div className="p-3">
                      <h3 className="font-medium text-sm truncate">Curated Playlist {item}</h3>
                      <p className="text-xs text-muted-foreground">25 tracks</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
        
        <div className="px-4 py-6">
          <h2 className="font-heading font-bold text-xl mb-4">Mood Selection</h2>
          
          <div className="grid grid-cols-2 gap-3">
            {["Relaxed", "Energetic", "Creative", "Focus", "Chill", "Party"].map((mood) => (
              <Card key={mood} className="overflow-hidden cursor-pointer hover:bg-neutral-50 transition">
                <CardContent className="p-4 text-center">
                  <div className="mb-2">
                    <span className="material-icons text-3xl text-primary">
                      {mood === "Relaxed" && "self_improvement"}
                      {mood === "Energetic" && "bolt"}
                      {mood === "Creative" && "palette"}
                      {mood === "Focus" && "psychology"}
                      {mood === "Chill" && "ac_unit"}
                      {mood === "Party" && "celebration"}
                    </span>
                  </div>
                  <h3 className="font-medium">{mood}</h3>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
        
        <div className="px-4 py-6 bg-gradient-to-b from-primary to-accent text-white rounded-t-3xl mt-6">
          <h2 className="font-heading font-bold text-xl mb-4">About Our Radio</h2>
          
          <p className="mb-4">
            GreenWave Radio is curated to enhance your cannabis experience with carefully selected tracks that complement different strains and moods.
          </p>
          
          <p className="mb-4">
            Our playlists are designed by music therapists and cannabis experts to create the perfect atmosphere for your wellness journey.
          </p>
          
          <div className="mt-6 flex justify-center">
            <div className="flex space-x-4">
              <button className="flex flex-col items-center">
                <span className="material-icons bg-white/20 h-12 w-12 rounded-full flex items-center justify-center mb-2">
                  favorite
                </span>
                <span className="text-xs">Favorites</span>
              </button>
              
              <button className="flex flex-col items-center">
                <span className="material-icons bg-white/20 h-12 w-12 rounded-full flex items-center justify-center mb-2">
                  share
                </span>
                <span className="text-xs">Share</span>
              </button>
              
              <button className="flex flex-col items-center">
                <span className="material-icons bg-white/20 h-12 w-12 rounded-full flex items-center justify-center mb-2">
                  download
                </span>
                <span className="text-xs">Download</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
