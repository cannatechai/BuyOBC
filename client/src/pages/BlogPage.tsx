import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { type BlogPost } from "@shared/schema";
import { 
  getPosts, 
  getCategories, 
  formatWordPressDate, 
  WordPressPost, 
  WordPressCategory,
  sanitizeWordPressContent, 
  extractPlainTextExcerpt 
} from "@/lib/wordpressClient";
import { 
  initializeNotifications,
  checkForNewPosts,
  areNotificationsEnabled,
  requestNotificationPermission
} from "@/lib/notificationService";

export default function BlogPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<number | "all">("all");
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  
  // Fetch WordPress posts
  const { data: wpPosts, isLoading, error } = useQuery<WordPressPost[]>({
    queryKey: ['wordpress', 'posts'],
    queryFn: () => getPosts({ per_page: 20, include_featured_media: true }),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  
  // Fetch WordPress categories
  const { data: wpCategories } = useQuery<WordPressCategory[]>({
    queryKey: ['wordpress', 'categories'],
    queryFn: () => getCategories(),
    staleTime: 60 * 60 * 1000, // 1 hour
  });
  
  // Featured posts (assuming the first 3 posts are featured)
  const featuredPosts = wpPosts ? wpPosts.slice(0, 3) : [];
  const isLoadingFeatured = isLoading;
  
  // Initialize notifications on page load - temporarily disabled
  useEffect(() => {
    // We'll implement notifications after fixing the core functionality
    setNotificationsEnabled(false);
    
    // const checkNotificationStatus = async () => {
    //   const enabled = await initializeNotifications();
    //   setNotificationsEnabled(enabled);
    //   
    //   if (enabled && wpPosts && wpPosts.length > 0) {
    //     // Check for new posts after fetching them
    //     checkForNewPosts(wpPosts);
    //   }
    // };
    // 
    // checkNotificationStatus();
  }, [wpPosts]);
  
  // Convert WordPress categories to a usable format for the UI
  const categories = wpCategories || [];
  
  // Format date using our helper
  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return formatWordPressDate(dateString);
  };

  // Filter posts based on search query and category
  const filteredPosts = wpPosts
    ? wpPosts.filter(post => {
        // Search in title and excerpt (removing HTML tags)
        const title = post.title.rendered.toLowerCase();
        const excerpt = extractPlainTextExcerpt(post.excerpt.rendered).toLowerCase();
        const searchLower = searchQuery.toLowerCase();
        
        const matchesSearch = searchQuery === "" 
          || title.includes(searchLower)
          || excerpt.includes(searchLower);
        
        // Filter by category - make sure we're comparing the right types
        const matchesCategory = categoryFilter === "all" 
          || (typeof categoryFilter === "number" && post.categories.includes(categoryFilter));
        
        return matchesSearch && matchesCategory;
      })
    : [];
  
  // Handle post click - navigate to our own blog post page
  const handlePostClick = (post: WordPressPost) => {
    navigate(`/blog/${post.slug}`);
  };
  
  // Handle notification subscription
  const handleNotificationToggle = async () => {
    if (notificationsEnabled) {
      toast({
        title: "Notifications are already enabled",
        description: "You'll receive updates when new blog posts are published."
      });
      return;
    }
    
    const granted = await requestNotificationPermission();
    setNotificationsEnabled(granted);
    
    if (granted) {
      toast({
        title: "Notifications enabled",
        description: "You'll now receive updates when new blog posts are published."
      });
    } else {
      toast({
        title: "Notifications blocked",
        description: "Please enable notifications in your browser settings.",
        variant: "destructive"
      });
    }
  };
  
  // Get the featured image URL from a post
  const getFeaturedImageUrl = (post: WordPressPost): string => {
    if (post._embedded && 
        post._embedded['wp:featuredmedia'] && 
        post._embedded['wp:featuredmedia'][0]) {
      return post._embedded['wp:featuredmedia'][0].source_url;
    }
    // Fallback to Oklahoma's Best logo
    return 'https://oklahomas.best/wp-content/uploads/2023/09/oklahomas-best-logo-1-1000x1000.jpg';
  };
  
  // Get category name by ID
  const getCategoryName = (categoryId: number): string => {
    const category = wpCategories?.find(cat => cat.id === categoryId);
    return category ? category.name : 'Uncategorized';
  };
  
  // Estimate read time (approximately 200 words per minute)
  const getReadTime = (content: string): number => {
    const wordCount = content.replace(/<[^>]*>/g, '').split(/\s+/).length;
    return Math.max(1, Math.ceil(wordCount / 200));
  };

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-yellow-500 text-white">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <h1 className="font-heading font-bold text-2xl mb-2">Oklahoma's Best Cannabis Blog</h1>
          <p className="text-white/90 max-w-lg text-sm">
            Stay informed with the latest cannabis news, resources, and guides
          </p>
          
          {/* Notification subscription button */}
          <Button 
            variant="outline" 
            size="sm"
            className="mt-3 bg-white/10 hover:bg-white/20 border-white/20 text-white"
            onClick={handleNotificationToggle}
          >
            {notificationsEnabled 
              ? "Notifications Enabled ✓" 
              : "Get Notified of New Posts"}
          </Button>
        </div>
      </div>
      
      {/* Featured Posts */}
      {isLoadingFeatured ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        featuredPosts && featuredPosts.length > 0 && (
          <div className="max-w-5xl mx-auto px-4 py-6">
            <h2 className="font-heading font-bold text-xl mb-4">Featured Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {featuredPosts.map((post) => (
                <Card 
                  key={post.id}
                  className="overflow-hidden cursor-pointer hover:shadow-md transition"
                  onClick={() => handlePostClick(post)}
                >
                  <img 
                    src={getFeaturedImageUrl(post)} 
                    alt={post.title.rendered}
                    className="h-48 w-full object-cover"
                  />
                  <CardContent className="p-4">
                    {post.categories && post.categories[0] && (
                      <Badge className="mb-2">{getCategoryName(post.categories[0])}</Badge>
                    )}
                    <h3 
                      className="font-medium text-lg mb-2 line-clamp-2"
                      dangerouslySetInnerHTML={{ __html: post.title.rendered }}
                    />
                    <div 
                      className="text-sm text-muted-foreground mb-3 line-clamp-2"
                      dangerouslySetInnerHTML={{ __html: post.excerpt.rendered }}
                    />
                    <div className="flex items-center text-xs text-muted-foreground">
                      <span>{getReadTime(post.content.rendered)} min read</span>
                      <span className="mx-2">•</span>
                      <span>{formatDate(post.date)}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )
      )}
      
      <Separator className="my-2" />
      
      {/* Search and Filter */}
      <div className="max-w-5xl mx-auto px-4 py-4">
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <div className="flex-1">
            <Input
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
            />
          </div>
          
          <div className="w-full md:w-40">
            <Select 
              value={categoryFilter.toString()} 
              onValueChange={(val) => setCategoryFilter(val === "all" ? "all" : parseInt(val))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id.toString()}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
      
      {/* Blog Post List */}
      <div className="max-w-5xl mx-auto px-4 py-4">
        <h2 className="font-heading font-bold text-xl mb-4">All Articles</h2>
        
        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : filteredPosts.length > 0 ? (
          <div className="grid grid-cols-1 gap-6">
            {filteredPosts.map((post) => (
              <Card 
                key={post.id}
                className="overflow-hidden cursor-pointer hover:shadow-md transition"
                onClick={() => handlePostClick(post)}
              >
                <CardContent className="p-0">
                  <div className="md:flex">
                    <img 
                      src={getFeaturedImageUrl(post)}
                      alt={post.title.rendered}
                      className="w-full md:w-1/3 h-48 object-cover"
                    />
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        {post.categories && post.categories[0] && (
                          <Badge>{getCategoryName(post.categories[0])}</Badge>
                        )}
                        <span className="text-xs text-muted-foreground">
                          {formatDate(post.date)}
                        </span>
                      </div>
                      <h3 
                        className="font-medium text-lg mb-2"
                        dangerouslySetInnerHTML={{ __html: post.title.rendered }}
                      />
                      <div 
                        className="text-sm text-muted-foreground mb-3 line-clamp-2"
                        dangerouslySetInnerHTML={{ __html: post.excerpt.rendered }}
                      />
                      <div className="flex items-center text-xs text-muted-foreground">
                        <span>{getReadTime(post.content.rendered)} min read</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-10">
            <p className="text-lg text-muted-foreground mb-4">No blog posts found</p>
            <p className="text-sm text-muted-foreground mb-6">
              Try adjusting your filters or search terms
            </p>
            <Button onClick={() => {
              setSearchQuery("");
              setCategoryFilter("all");
            }}>
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}