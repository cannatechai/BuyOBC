import { useEffect } from 'react';
import { useParams, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getPostBySlug, formatWordPressDate, getCategoryById, WordPressPost } from '@/lib/wordpressClient';
import { ArrowLeft, Calendar, Clock, Share2 } from 'lucide-react';

export default function BlogPostPage() {
  const params = useParams<{ slug: string }>();
  const [, navigate] = useLocation();
  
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
        .then(() => alert('Link copied to clipboard!'))
        .catch((err) => console.error('Could not copy text: ', err));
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
            
            {/* Share and navigation */}
            <div className="flex justify-between items-center mt-8">
              <Button onClick={() => navigate('/blog')}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Blog
              </Button>
              <Button variant="outline" onClick={handleShare}>
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </Button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}