import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function LearnPage() {
  const [activeTab, setActiveTab] = useState("videos");
  const [selectedVideo, setSelectedVideo] = useState<any | null>(null);
  const [showPlayer, setShowPlayer] = useState(false);
  
  // Fetch videos
  const { data: videos, isLoading: isLoadingVideos } = useQuery({
    queryKey: ['/api/videos'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  
  // Fetch featured videos
  const { data: featuredVideos, isLoading: isLoadingFeatured } = useQuery({
    queryKey: ['/api/videos/featured'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  
  const handlePlayVideo = (video: any) => {
    setSelectedVideo(video);
    setShowPlayer(true);
  };
  
  // Group videos by category
  const getVideoCategoriesAndGroups = () => {
    if (!videos) return { categories: [], groupedVideos: {} };
    
    const categories = ["Growing", "Cooking", "Strains", "Health", "Culture"];
    
    // Simple grouping logic - in real app would use actual categories from API
    const groupedVideos: Record<string, any[]> = {};
    
    categories.forEach(category => {
      groupedVideos[category] = videos.filter((video: any, index: number) => 
        // Mock grouping based on index for demo
        (index % categories.length) === categories.indexOf(category)
      );
    });
    
    return { categories, groupedVideos };
  };
  
  const { categories, groupedVideos } = getVideoCategoriesAndGroups();
  
  return (
    <Layout activeTab="learn">
      <div className="pb-20">
        <div className="px-4 pt-4 pb-2">
          <h1 className="font-heading font-bold text-2xl mb-4">Learn & Discover</h1>
          
          <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="videos">Videos</TabsTrigger>
              <TabsTrigger value="articles">Articles</TabsTrigger>
            </TabsList>
            
            <TabsContent value="videos" className="mt-4">
              {/* Featured Video */}
              {isLoadingFeatured ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : (
                <>
                  {featuredVideos && featuredVideos.length > 0 && (
                    <div 
                      className="rounded-xl overflow-hidden relative mb-6"
                      onClick={() => handlePlayVideo(featuredVideos[0])}
                    >
                      <img 
                        src={featuredVideos[0].thumbnail} 
                        alt={featuredVideos[0].title} 
                        className="w-full h-48 object-cover" 
                      />
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <button className="bg-white/90 h-12 w-12 rounded-full flex items-center justify-center">
                          <span className="material-icons text-primary ml-1">play_arrow</span>
                        </button>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
                        <span className="bg-primary text-white text-xs px-2 py-0.5 rounded-full mb-1 inline-block">
                          FEATURED
                        </span>
                        <h3 className="text-white font-medium">{featuredVideos[0].title}</h3>
                        <p className="text-white/80 text-xs">
                          {Math.floor(featuredVideos[0].duration / 60)}:{(featuredVideos[0].duration % 60).toString().padStart(2, '0')} • {featuredVideos[0].views.toLocaleString()} views
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}
              
              {/* Video Categories */}
              {isLoadingVideos ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : (
                <>
                  {categories.map(category => (
                    <div key={category} className="mb-8">
                      <h2 className="font-heading font-bold text-lg mb-3">{category}</h2>
                      
                      <ScrollArea className="w-full pb-2">
                        <div className="flex space-x-4">
                          {groupedVideos[category]?.map((video: any) => (
                            <div
                              key={video.id}
                              className="w-60 flex-shrink-0 cursor-pointer"
                              onClick={() => handlePlayVideo(video)}
                            >
                              <div className="relative rounded-lg overflow-hidden">
                                <img 
                                  src={video.thumbnail} 
                                  alt={video.title} 
                                  className="w-full h-32 object-cover" 
                                />
                                <span className="absolute bottom-1 right-1 bg-black/70 text-white text-xs px-1 rounded">
                                  {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
                                </span>
                              </div>
                              <h3 className="font-medium text-sm mt-2 line-clamp-2">{video.title}</h3>
                              <div className="flex items-center mt-1">
                                <span className="text-xs text-muted-foreground">
                                  {video.views.toLocaleString()} views
                                </span>
                                <span className="mx-1 text-muted-foreground">•</span>
                                <span className="text-xs text-muted-foreground">
                                  {video.channel}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </div>
                  ))}
                </>
              )}
            </TabsContent>
            
            <TabsContent value="articles" className="mt-4">
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((article) => (
                  <Card key={article} className="overflow-hidden">
                    <CardContent className="p-0">
                      <div className="md:flex">
                        <img 
                          src={`https://picsum.photos/seed/${article + 10}/400/200`}
                          alt={`Article ${article}`}
                          className="w-full md:w-1/3 h-48 object-cover"
                        />
                        <div className="p-4">
                          <h3 className="font-medium mb-2">The Complete Guide to Cannabis Terpenes</h3>
                          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                            Learn about the aromatic compounds that give cannabis its distinctive smell and contribute to its effects.
                          </p>
                          <div className="flex items-center text-xs text-muted-foreground">
                            <span>5 min read</span>
                            <span className="mx-2">•</span>
                            <span>Cannabis Science</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
        
        {/* Educational Modules */}
        <div className="px-4 py-6 bg-neutral-100">
          <h2 className="font-heading font-bold text-lg mb-4">Educational Modules</h2>
          
          <div className="grid grid-cols-1 gap-4">
            {[
              { title: "Cannabis 101", icon: "school", color: "bg-primary" },
              { title: "Strains & Effects", icon: "spa", color: "bg-secondary" },
              { title: "Consumption Methods", icon: "hardware", color: "bg-accent" },
              { title: "Medicinal Benefits", icon: "medical_services", color: "bg-emerald-500" }
            ].map((module) => (
              <Card key={module.title} className="overflow-hidden cursor-pointer hover:shadow-md transition">
                <CardContent className="p-0">
                  <div className="flex items-center">
                    <div className={`${module.color} p-4 flex items-center justify-center h-full`}>
                      <span className="material-icons text-white text-2xl">{module.icon}</span>
                    </div>
                    <div className="p-4 flex-1">
                      <h3 className="font-medium">{module.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        Complete this course to earn loyalty points
                      </p>
                    </div>
                    <div className="pr-4">
                      <span className="material-icons text-muted-foreground">chevron_right</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
        
        {/* Community Forum */}
        <div className="px-4 py-6">
          <h2 className="font-heading font-bold text-lg mb-4">Community Q&A</h2>
          
          <div className="space-y-4">
            {[
              { question: "What strain is best for creativity?", answers: 12 },
              { question: "How do I tell if my cannabis is fresh?", answers: 8 },
              { question: "Best edible recipes for beginners?", answers: 15 }
            ].map((qa) => (
              <Card key={qa.question} className="overflow-hidden cursor-pointer hover:shadow-sm transition">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium mb-1">{qa.question}</h3>
                      <p className="text-xs text-muted-foreground">
                        {qa.answers} answers • Posted 2 days ago
                      </p>
                    </div>
                    <span className="material-icons text-primary">question_answer</span>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            <button className="w-full py-3 text-center border border-primary text-primary font-medium rounded-lg hover:bg-primary/5 transition">
              View All Questions
            </button>
          </div>
        </div>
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
                  {selectedVideo?.views?.toLocaleString()} views • Published {
                    selectedVideo?.publishedAt && new Date(selectedVideo.publishedAt).toLocaleDateString()
                  }
                </p>
              </div>
              <div className="flex space-x-2">
                <button className="flex items-center text-sm text-muted-foreground">
                  <span className="material-icons mr-1">thumb_up</span>
                  Like
                </button>
                <button className="flex items-center text-sm text-muted-foreground">
                  <span className="material-icons mr-1">share</span>
                  Share
                </button>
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
              
              <p className="text-sm mt-3">
                {selectedVideo?.description || "No description available."}
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
