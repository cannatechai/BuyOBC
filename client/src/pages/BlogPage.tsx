import { useState } from "react";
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

export default function BlogPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  
  // Fetch all blog posts
  const { data: blogPosts, isLoading } = useQuery<BlogPost[]>({
    queryKey: ['/api/blog/posts'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  
  // Fetch featured blog posts
  const { data: featuredPosts, isLoading: isLoadingFeatured } = useQuery<BlogPost[]>({
    queryKey: ['/api/blog/posts/featured'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Extract unique categories from blog posts
  const categories = blogPosts 
    ? Array.from(new Set(blogPosts.map(post => post.category)))
    : [];
  
  // Format date safely
  const formatDate = (dateString: string | Date | null) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  // Filter posts based on search query and category
  const filteredPosts = blogPosts
    ? blogPosts.filter(post => {
        const matchesSearch = searchQuery === "" 
          || post.title.toLowerCase().includes(searchQuery.toLowerCase())
          || post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesCategory = categoryFilter === "all" 
          || post.category === categoryFilter;
        
        return matchesSearch && matchesCategory;
      })
    : [];
  
  // Handle post click
  const handlePostClick = (slug: string) => {
    navigate(`/blog/${slug}`);
  };
  
  return (
    <div className="pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-primary/80 text-white">
        <div className="max-w-5xl mx-auto px-4 py-10">
          <h1 className="font-heading font-bold text-3xl mb-2">Our Blog</h1>
          <p className="text-white/90 max-w-lg">
            Stay informed with the latest cannabis news, resources, and guides
          </p>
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
                  onClick={() => handlePostClick(post.slug)}
                >
                  <img 
                    src={post.coverImage} 
                    alt={post.title}
                    className="h-48 w-full object-cover"
                  />
                  <CardContent className="p-4">
                    <Badge className="mb-2">{post.category}</Badge>
                    <h3 className="font-medium text-lg mb-2 line-clamp-2">{post.title}</h3>
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                      {post.excerpt}
                    </p>
                    <div className="flex items-center text-xs text-muted-foreground">
                      <span>{post.readTime} min read</span>
                      <span className="mx-2">•</span>
                      <span>{formatDate(post.publishedAt)}</span>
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
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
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
                onClick={() => handlePostClick(post.slug)}
              >
                <CardContent className="p-0">
                  <div className="md:flex">
                    <img 
                      src={post.coverImage}
                      alt={post.title}
                      className="w-full md:w-1/3 h-48 object-cover"
                    />
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <Badge>{post.category}</Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatDate(post.publishedAt)}
                        </span>
                      </div>
                      <h3 className="font-medium text-lg mb-2">{post.title}</h3>
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                        {post.excerpt}
                      </p>
                      <div className="flex items-center text-xs text-muted-foreground">
                        <span>{post.readTime} min read</span>
                        <span className="mx-2">•</span>
                        <span>By {post.author}</span>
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