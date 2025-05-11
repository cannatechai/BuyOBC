import { useEffect, useState } from 'react';
import { useParams, useLocation } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { 
  getPostBySlug, 
  formatWordPressDate, 
  getCategoryById, 
  WordPressPost,
  getCommentsForPost,
  addCommentToPost,
  recordPostRead,
  addPostToFavorites,
  removePostFromFavorites,
  getUserFavorites,
  MOCK_USER_ID
} from '@/lib/wordpressClient';
import { ArrowLeft, Calendar, Clock, Share2, Heart, MessageSquare, Send } from 'lucide-react';

export default function BlogPostPage() {
  const params = useParams<{ slug: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState('');
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  
  // Fetch the post by slug
  const { data: post, isLoading, error } = useQuery<WordPressPost | null>({
    queryKey: ['wordpress', 'post', params.slug],
    queryFn: () => getPostBySlug(params.slug),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  
  // Fetch category details if we have a post
  const { data: category } = useQuery({
    queryKey: ['wordpress', 'category', post?.categories?.[0]],
    queryFn: () => post?.categories?.[0] ? getCategoryById(post.categories[0]) : null,
    enabled: !!post?.categories?.[0],
    staleTime: 60 * 60 * 1000, // 1 hour
  });
  
  // Fetch comments for this post
  const { data: comments = [], refetch: refetchComments } = useQuery({
    queryKey: ['wordpress', 'comments', post?.id],
    queryFn: () => post?.id ? getCommentsForPost(post.id) : [],
    enabled: !!post?.id,
    staleTime: 1 * 60 * 1000, // 1 minute
  });
  
  // Fetch user favorites to check if this post is favorited
  const { data: favorites = [] } = useQuery({
    queryKey: ['wordpress', 'favorites', MOCK_USER_ID],
    queryFn: () => getUserFavorites(),
    enabled: !!post?.id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  
  // Add comment mutation
  const addCommentMutation = useMutation({
    mutationFn: (content: string) => {
      if (!post?.id) throw new Error('Post ID is required');
      return addCommentToPost(post.id, content);
    },
    onSuccess: () => {
      toast({
        title: 'Comment Added',
        description: 'Your comment has been added to the post.',
      });
      setCommentText('');
      // Refetch comments to show the new one
      refetchComments();
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to add comment. Please try again.',
        variant: 'destructive',
      });
      console.error('Error adding comment:', error);
    },
  });
  
  // Add to favorites mutation
  const addToFavoritesMutation = useMutation({
    mutationFn: (postId: number) => addPostToFavorites(postId),
    onSuccess: () => {
      setIsFavorite(true);
      toast({
        title: 'Added to Favorites',
        description: 'This post has been added to your favorites.',
      });
      // Invalidate favorites query to refresh the list
      queryClient.invalidateQueries({ queryKey: ['wordpress', 'favorites', MOCK_USER_ID] });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to add to favorites. Please try again.',
        variant: 'destructive',
      });
      console.error('Error adding to favorites:', error);
    },
  });
  
  // Remove from favorites mutation
  const removeFromFavoritesMutation = useMutation({
    mutationFn: (postId: number) => removePostFromFavorites(postId),
    onSuccess: () => {
      setIsFavorite(false);
      toast({
        title: 'Removed from Favorites',
        description: 'This post has been removed from your favorites.',
      });
      // Invalidate favorites query to refresh the list
      queryClient.invalidateQueries({ queryKey: ['wordpress', 'favorites', MOCK_USER_ID] });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to remove from favorites. Please try again.',
        variant: 'destructive',
      });
      console.error('Error removing from favorites:', error);
    },
  });
  
  // Record this post as read when the user views it
  useEffect(() => {
    if (post?.id) {
      // Add to reading history
      recordPostRead(post.id).catch(error => {
        console.error('Error recording post read:', error);
      });
      
      // Check if post is in favorites
      const isInFavorites = favorites.some(fav => fav.wpPostId === post.id);
      setIsFavorite(isInFavorites);
    }
  }, [post?.id, favorites]);
  
  // Handle comment submission
  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (commentText.trim() && post?.id) {
      addCommentMutation.mutate(commentText);
    }
  };
  
  // Toggle favorite status
  const toggleFavorite = () => {
    if (!post?.id) return;
    
    if (isFavorite) {
      removeFromFavoritesMutation.mutate(post.id);
    } else {
      addToFavoritesMutation.mutate(post.id);
    }
  };
  
  // Get featured image URL
  const getFeaturedImageUrl = (post: WordPressPost): string => {
    if (post._embedded && 
        post._embedded['wp:featuredmedia'] && 
        post._embedded['wp:featuredmedia'][0]) {
      return post._embedded['wp:featuredmedia'][0].source_url;
    }
    // Fallback to Oklahoma's Best logo
    return 'https://oklahomas.best/wp-content/uploads/2023/09/oklahomas-best-logo-1-1000x1000.jpg';
  };
  
  // Estimate read time
  const getReadTime = (content: string): number => {
    const wordCount = content.replace(/<[^>]*>/g, '').split(/\s+/).length;
    return Math.max(1, Math.ceil(wordCount / 200));
  };
  
  // Share the post
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: post?.title.rendered || 'Oklahoma\'s Best Blog Post',
        url: window.location.href,
      }).catch((error) => console.log('Error sharing', error));
    } else {
      navigator.clipboard.writeText(window.location.href)
        .then(() => toast({
          title: 'Link Copied',
          description: 'Link has been copied to clipboard',
        }))
        .catch((err) => console.error('Could not copy text: ', err));
    }
  };
  
  // Format relative time for comments
  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) {
      return 'just now';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} day${days > 1 ? 's' : ''} ago`;
    }
  };
  
  // If post not found
  if (!isLoading && !post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold mb-4">Post Not Found</h1>
        <p className="mb-6">The blog post you are looking for could not be found.</p>
        <Button onClick={() => navigate('/blog')}>
          Back to Blog
        </Button>
      </div>
    );
  }
  
  return (
    <div className="pb-20">
      {isLoading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : post ? (
        <>
          {/* Hero section with featured image */}
          <div 
            className="w-full h-64 md:h-80 bg-cover bg-center relative"
            style={{ backgroundImage: `url(${getFeaturedImageUrl(post)})` }}
          >
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-end">
              <div className="max-w-4xl mx-auto px-4 py-8 w-full">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="bg-white/10 text-white border-white/20 hover:bg-white/20 mb-4"
                  onClick={() => navigate('/blog')}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Blog
                </Button>
                <h1 
                  className="text-3xl md:text-4xl font-bold text-white mb-2"
                  dangerouslySetInnerHTML={{ __html: post.title.rendered }}
                />
                <div className="flex items-center text-white/80 text-sm gap-4 flex-wrap">
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    {formatWordPressDate(post.date)}
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-1" />
                    {getReadTime(post.content.rendered)} min read
                  </div>
                  {category && (
                    <Badge className="bg-green-600 hover:bg-green-700">{category.name}</Badge>
                  )}
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-white hover:bg-white/20"
                    onClick={handleShare}
                  >
                    <Share2 className="h-4 w-4 mr-1" />
                    Share
                  </Button>
                </div>
              </div>
            </div>
          </div>
          
          {/* Post content */}
          <div className="max-w-3xl mx-auto px-4 py-8">
            <Card>
              <CardContent className="p-6 md:p-8">
                <div 
                  className="prose prose-lg max-w-none prose-headings:font-heading prose-headings:font-bold prose-a:text-green-600 prose-a:no-underline hover:prose-a:underline"
                  dangerouslySetInnerHTML={{ __html: post.content.rendered }}
                />
              </CardContent>
            </Card>
            
            {/* Favorite and share actions */}
            <div className="flex justify-between items-center mt-8">
              <div className="flex gap-4">
                <Button onClick={() => navigate('/blog')}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Blog
                </Button>
                <Button 
                  variant={isFavorite ? "default" : "outline"} 
                  onClick={toggleFavorite}
                  className={isFavorite ? "bg-pink-600 hover:bg-pink-700" : ""}
                >
                  <Heart 
                    className={`mr-2 h-4 w-4 ${isFavorite ? "fill-current" : ""}`} 
                  />
                  {isFavorite ? "Saved" : "Save"}
                </Button>
              </div>
              <Button variant="outline" onClick={handleShare}>
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </Button>
            </div>
            
            {/* Comments section */}
            <div className="mt-12">
              <Separator className="my-8" />
              <h2 className="text-2xl font-bold mb-6 flex items-center">
                <MessageSquare className="h-5 w-5 mr-2 text-green-600" />
                Comments {comments.length > 0 && `(${comments.length})`}
              </h2>
              
              {/* Comment form */}
              <form onSubmit={handleCommentSubmit} className="mb-8">
                <Textarea
                  placeholder="Share your thoughts..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="mb-4 min-h-[100px]"
                />
                <Button 
                  type="submit"
                  className="ml-auto flex items-center"
                  disabled={addCommentMutation.isPending || !commentText.trim()}
                >
                  {addCommentMutation.isPending ? (
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  ) : (
                    <Send className="mr-2 h-4 w-4" />
                  )}
                  Post Comment
                </Button>
              </form>
              
              {/* Comments list */}
              {comments.length > 0 ? (
                <div className="space-y-6">
                  {comments.map(comment => (
                    <Card key={comment.id} className="overflow-hidden">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-semibold">User #{comment.userId}</h4>
                          <span className="text-sm text-gray-500">{formatRelativeTime(comment.createdAt)}</span>
                        </div>
                        <p>{comment.content}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-30" />
                  <p>No comments yet. Be the first to share your thoughts!</p>
                </div>
              )}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}