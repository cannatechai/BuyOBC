import { useState } from "react";
import { Link, useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { type BlogPost, type BlogComment } from "@shared/schema";

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState("");
  
  // Fetch the blog post by slug
  const { data: post, isLoading: isLoadingPost, error } = useQuery<BlogPost>({
    queryKey: [`/api/blog/posts/${slug}`],
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!slug,
  });
  
  // Fetch comments for this post
  const { data: comments, isLoading: isLoadingComments } = useQuery<BlogComment[]>({
    queryKey: [`/api/blog/posts/${post?.id}/comments`],
    staleTime: 1 * 60 * 1000, // 1 minute
    enabled: !!post?.id,
  });
  
  // Create a mutation for adding a comment
  const addCommentMutation = useMutation({
    mutationFn: (content: string) => 
      apiRequest(`/api/blog/posts/${post?.id}/comments`, "POST", { content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/blog/posts/${post?.id}/comments`] });
      toast({
        title: "Comment Added",
        description: "Your comment has been published successfully!",
      });
      setCommentText("");
    },
    onError: (error) => {
      toast({
        title: "Failed to Add Comment",
        description: "There was an error adding your comment. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  // Handle adding a new comment
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to post a comment.",
        variant: "destructive",
      });
      return;
    }
    
    addCommentMutation.mutate(commentText);
  };
  
  // Generate initials for avatars
  const getInitials = (name: string) => {
    if (!name) return "?";
    return name.split(" ").map(n => n[0]).join("").toUpperCase();
  };
  
  // Format date to readable string
  const formatDate = (dateString: string | Date | null) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };
  
  // Handle navigation error
  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="font-heading font-bold text-2xl mb-4">Blog Post Not Found</h1>
        <p className="text-muted-foreground mb-6">
          The blog post you're looking for doesn't exist or has been removed.
        </p>
        <Button onClick={() => navigate("/blog")}>
          Back to Blog
        </Button>
      </div>
    );
  }
  
  return (
    <div className="pb-20">
      {isLoadingPost ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : post ? (
        <>
          {/* Hero Section */}
          <div className="bg-gradient-to-r from-primary to-primary/80 text-white">
            <div className="max-w-4xl mx-auto px-4 py-12">
              <div className="flex flex-col items-start mb-4">
                <Badge className="mb-4 bg-white text-primary hover:bg-white/90">
                  {post.category}
                </Badge>
                <h1 className="font-heading font-bold text-3xl md:text-4xl mb-4">
                  {post.title}
                </h1>
                <div className="flex items-center text-white/90 text-sm">
                  <span>{formatDate(post.publishedAt)}</span>
                  <span className="mx-2">•</span>
                  <span>{post.readTime} min read</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Main Content */}
          <div className="max-w-4xl mx-auto px-4 py-8">
            {/* Cover Image */}
            <div className="mb-8">
              <img
                src={post.coverImage}
                alt={post.title}
                className="w-full rounded-lg"
              />
            </div>
            
            {/* Author and Post Info */}
            <div className="flex items-center mb-8">
              <Avatar className="h-12 w-12 mr-4">
                <AvatarImage src="" />
                <AvatarFallback className="bg-primary text-white">
                  {getInitials(post.author)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{post.author}</p>
                <p className="text-sm text-muted-foreground">
                  Author
                </p>
              </div>
            </div>
            
            {/* Post Content */}
            <article className="prose prose-lg max-w-none mb-12">
              <p className="text-lg font-medium mb-6">
                {post.excerpt}
              </p>
              
              {/* Display post content as plain text */}
              {post.content.split('\n\n').map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </article>
            
            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="mb-8">
                <h3 className="text-sm font-medium mb-3">Related Topics</h3>
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag, index) => (
                    <Badge key={index} variant="outline">{tag}</Badge>
                  ))}
                </div>
              </div>
            )}
            
            <Separator className="my-8" />
            
            {/* Comments Section */}
            <div className="mb-8">
              <h2 className="font-heading font-bold text-xl mb-6">
                Comments {comments && comments.length > 0 && `(${comments.length})`}
              </h2>
              
              {/* Add Comment Form */}
              <Card className="mb-8">
                <CardContent className="p-6">
                  <form onSubmit={handleAddComment}>
                    <h3 className="font-medium mb-4">Leave a Comment</h3>
                    <Textarea
                      placeholder="Share your thoughts..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      className="mb-4"
                      rows={4}
                    />
                    <div className="flex justify-end">
                      <Button 
                        type="submit" 
                        disabled={addCommentMutation.isPending || !commentText.trim()}
                      >
                        {addCommentMutation.isPending ? "Posting..." : "Post Comment"}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
              
              {/* Comments List */}
              {isLoadingComments ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : comments && comments.length > 0 ? (
                <div className="space-y-6">
                  {comments.map((comment) => (
                    <div key={comment.id} className="flex">
                      <Avatar className="h-10 w-10 mr-4 flex-shrink-0">
                        <AvatarImage src="" />
                        <AvatarFallback className="bg-muted">
                          {/* In a real app, would need to fetch user info */}
                          {user && comment.userId === user.id ? 
                            getInitials(user.fullName) : "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="bg-muted p-4 rounded-lg mb-2">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium">
                              {user && comment.userId === user.id ? user.fullName : "User"}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {formatDate(comment.createdAt)}
                            </span>
                          </div>
                          <p className="text-sm">{comment.content}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-muted-foreground">No comments yet. Be the first to comment!</p>
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      )}
    </div>
  );
}