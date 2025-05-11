import axios from 'axios';

// Use our server as a proxy to the WordPress API
const BASE_URL = '/api/blog';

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