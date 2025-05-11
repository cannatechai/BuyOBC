import axios from 'axios';

// Use our server as a proxy to the WordPress API
const BASE_URL = '/api/blog';

// Mock user ID for testing - in a real app this would come from authentication
export const MOCK_USER_ID = 1;

export interface WordPressPost {
  id: number;
  date: string;
  title: {
    rendered: string;
  };
  content: {
    rendered: string;
  };
  excerpt: {
    rendered: string;
  };
  slug: string;
  link: string;
  featured_media: number;
  _embedded?: {
    'wp:featuredmedia'?: Array<{
      source_url: string;
    }>;
  };
  categories: number[];
  tags: number[];
}

export interface WordPressCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  count: number;
}

export interface WordPressTag {
  id: number;
  name: string;
  slug: string;
  count: number;
}

export interface WordPressMedia {
  id: number;
  source_url: string;
  media_details: {
    width: number;
    height: number;
    sizes: {
      [key: string]: {
        source_url: string;
      };
    };
  };
}

export interface WordPressComment {
  id: number;
  userId: number;
  wpPostId: number;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface WordPressReadingHistory {
  id: number;
  userId: number;
  wpPostId: number;
  readAt: string;
}

export interface WordPressFavorite {
  id: number;
  userId: number;
  wpPostId: number;
  addedAt: string;
}

export interface WordPressCategoryPreference {
  id: number;
  userId: number;
  wpCategoryId: number;
  isPreferred: boolean;
  updatedAt: string;
}

/**
 * Get posts from the WordPress API
 * @param params Query parameters to filter posts
 */
export async function getPosts(params: {
  page?: number;
  per_page?: number;
  search?: string;
  categories?: number[];
  tags?: number[];
  slug?: string;
  include_featured_media?: boolean;
} = {}) {
  try {
    const { 
      page = 1, 
      per_page = 10, 
      search = '', 
      categories = [], 
      tags = [], 
      slug = '',
      include_featured_media = true
    } = params;
    
    let url = `${BASE_URL}/posts?page=${page}&per_page=${per_page}`;
    
    if (search) {
      url += `&search=${encodeURIComponent(search)}`;
    }
    
    if (categories.length > 0) {
      url += `&categories=${categories.join(',')}`;
    }
    
    if (tags.length > 0) {
      url += `&tags=${tags.join(',')}`;
    }
    
    if (slug) {
      url += `&slug=${encodeURIComponent(slug)}`;
    }
    
    // Include featured media in the response
    if (include_featured_media) {
      url += '&include_featured_media=true';
    }
    
    const response = await axios.get<WordPressPost[]>(url);
    return response.data;
  } catch (error) {
    console.error('Error fetching WordPress posts:', error);
    throw error;
  }
}

/**
 * Get a specific post by its slug
 * @param slug The post slug
 */
export async function getPostBySlug(slug: string) {
  try {
    const posts = await getPosts({ slug, per_page: 1 });
    return posts.length > 0 ? posts[0] : null;
  } catch (error) {
    console.error(`Error fetching post with slug "${slug}":`, error);
    throw error;
  }
}

/**
 * Get a specific post by its ID
 * @param id The post ID
 */
export async function getPostById(id: number) {
  try {
    const url = `${BASE_URL}/posts/${id}?include_featured_media=true`;
    const response = await axios.get<WordPressPost>(url);
    return response.data;
  } catch (error) {
    console.error(`Error fetching post with ID ${id}:`, error);
    throw error;
  }
}

/**
 * Get featured posts (this assumes you tag featured posts with a specific category or tag)
 * @param featuredCategoryId The category ID for featured posts
 * @param limit Number of featured posts to retrieve
 */
export async function getFeaturedPosts(featuredCategoryId: number, limit = 3) {
  try {
    return await getPosts({
      categories: [featuredCategoryId],
      per_page: limit,
      include_featured_media: true
    });
  } catch (error) {
    console.error('Error fetching featured posts:', error);
    throw error;
  }
}

/**
 * Get all categories
 */
export async function getCategories() {
  try {
    const url = `${BASE_URL}/categories?per_page=100`;
    const response = await axios.get<WordPressCategory[]>(url);
    return response.data;
  } catch (error) {
    console.error('Error fetching WordPress categories:', error);
    throw error;
  }
}

/**
 * Get a specific category by ID
 * @param id The category ID
 */
export async function getCategoryById(id: number) {
  try {
    const url = `${BASE_URL}/categories/${id}`;
    const response = await axios.get<WordPressCategory>(url);
    return response.data;
  } catch (error) {
    console.error(`Error fetching category with ID ${id}:`, error);
    throw error;
  }
}

/**
 * Get all tags
 */
export async function getTags() {
  try {
    const url = `${BASE_URL}/tags?per_page=100`;
    const response = await axios.get<WordPressTag[]>(url);
    return response.data;
  } catch (error) {
    console.error('Error fetching WordPress tags:', error);
    throw error;
  }
}

/**
 * Get media details by ID
 * @param id The media ID
 */
export async function getMediaById(id: number) {
  try {
    const url = `${BASE_URL}/media/${id}`;
    const response = await axios.get<WordPressMedia>(url);
    return response.data;
  } catch (error) {
    console.error(`Error fetching media with ID ${id}:`, error);
    throw error;
  }
}

/**
 * Format WordPress date to a human-readable format
 * @param date WordPress date string
 */
export function formatWordPressDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

/**
 * Sanitize WordPress content (removes WordPress-specific HTML)
 * @param content HTML content from WordPress
 */
export function sanitizeWordPressContent(content: string) {
  // Remove WordPress-specific classes and data attributes
  return content
    .replace(/class="[^"]*"/g, '')
    .replace(/data-[^=]*="[^"]*"/g, '');
}

/**
 * Extract a plain-text excerpt from WordPress content
 * @param content HTML content
 * @param maxLength Maximum length of the excerpt
 */
export function extractPlainTextExcerpt(content: string, maxLength = 150) {
  // Remove HTML tags
  const plainText = content.replace(/<[^>]*>/g, '');
  
  // Trim to max length
  if (plainText.length <= maxLength) {
    return plainText;
  }
  
  // Trim to last complete word
  return plainText.substring(0, maxLength).split(' ').slice(0, -1).join(' ') + '...';
}

/**
 * Get comments for a specific WordPress post
 * @param postId WordPress post ID
 */
export async function getCommentsForPost(postId: number): Promise<WordPressComment[]> {
  try {
    const url = `${BASE_URL}/posts/${postId}/comments`;
    const response = await axios.get<WordPressComment[]>(url);
    return response.data;
  } catch (error) {
    console.error(`Error fetching comments for post ${postId}:`, error);
    throw error;
  }
}

/**
 * Add a comment to a WordPress post
 * @param postId WordPress post ID
 * @param content Comment content
 * @param userId User ID (default to mock user if not provided)
 */
export async function addCommentToPost(
  postId: number,
  content: string,
  userId = MOCK_USER_ID
): Promise<WordPressComment> {
  try {
    const url = `${BASE_URL}/posts/${postId}/comments`;
    const response = await axios.post<WordPressComment>(url, {
      userId,
      content
    });
    return response.data;
  } catch (error) {
    console.error(`Error adding comment to post ${postId}:`, error);
    throw error;
  }
}

/**
 * Record a post as read in user's reading history
 * @param postId WordPress post ID
 * @param userId User ID (default to mock user if not provided)
 */
export async function recordPostRead(
  postId: number,
  userId = MOCK_USER_ID
): Promise<WordPressReadingHistory> {
  try {
    const url = `${BASE_URL}/reading-history`;
    const response = await axios.post<WordPressReadingHistory>(url, {
      userId,
      wpPostId: postId
    });
    return response.data;
  } catch (error) {
    console.error(`Error recording read for post ${postId}:`, error);
    throw error;
  }
}

/**
 * Get a user's reading history
 * @param userId User ID (default to mock user if not provided)
 */
export async function getUserReadingHistory(
  userId = MOCK_USER_ID
): Promise<WordPressReadingHistory[]> {
  try {
    const url = `${BASE_URL}/reading-history/${userId}`;
    const response = await axios.get<WordPressReadingHistory[]>(url);
    return response.data;
  } catch (error) {
    console.error(`Error fetching reading history for user ${userId}:`, error);
    throw error;
  }
}

/**
 * Add a post to user's favorites
 * @param postId WordPress post ID
 * @param userId User ID (default to mock user if not provided)
 */
export async function addPostToFavorites(
  postId: number,
  userId = MOCK_USER_ID
): Promise<WordPressFavorite> {
  try {
    const url = `${BASE_URL}/favorites`;
    const response = await axios.post<WordPressFavorite>(url, {
      userId,
      wpPostId: postId
    });
    return response.data;
  } catch (error) {
    console.error(`Error adding post ${postId} to favorites:`, error);
    throw error;
  }
}

/**
 * Remove a post from user's favorites
 * @param postId WordPress post ID
 * @param userId User ID (default to mock user if not provided)
 */
export async function removePostFromFavorites(
  postId: number,
  userId = MOCK_USER_ID
): Promise<boolean> {
  try {
    const url = `${BASE_URL}/favorites/${userId}/${postId}`;
    await axios.delete(url);
    return true;
  } catch (error) {
    console.error(`Error removing post ${postId} from favorites:`, error);
    throw error;
  }
}

/**
 * Get user's favorite posts
 * @param userId User ID (default to mock user if not provided)
 */
export async function getUserFavorites(
  userId = MOCK_USER_ID
): Promise<WordPressFavorite[]> {
  try {
    const url = `${BASE_URL}/favorites/${userId}`;
    const response = await axios.get<WordPressFavorite[]>(url);
    return response.data;
  } catch (error) {
    console.error(`Error fetching favorites for user ${userId}:`, error);
    throw error;
  }
}

/**
 * Set a user's category preference
 * @param categoryId WordPress category ID
 * @param isPreferred Whether the user prefers this category
 * @param userId User ID (default to mock user if not provided)
 */
export async function setCategoryPreference(
  categoryId: number,
  isPreferred: boolean,
  userId = MOCK_USER_ID
): Promise<WordPressCategoryPreference> {
  try {
    const url = `${BASE_URL}/category-preferences`;
    const response = await axios.post<WordPressCategoryPreference>(url, {
      userId,
      wpCategoryId: categoryId,
      isPreferred
    });
    return response.data;
  } catch (error) {
    console.error(`Error setting preference for category ${categoryId}:`, error);
    throw error;
  }
}

/**
 * Get user's category preferences
 * @param userId User ID (default to mock user if not provided)
 */
export async function getUserCategoryPreferences(
  userId = MOCK_USER_ID
): Promise<WordPressCategoryPreference[]> {
  try {
    const url = `${BASE_URL}/category-preferences/${userId}`;
    const response = await axios.get<WordPressCategoryPreference[]>(url);
    return response.data;
  } catch (error) {
    console.error(`Error fetching category preferences for user ${userId}:`, error);
    throw error;
  }
}