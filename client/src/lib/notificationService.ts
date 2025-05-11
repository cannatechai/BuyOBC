import { WordPressPost } from './wordpressClient';

// Key for storing seen posts in localStorage
const SEEN_POSTS_KEY = 'ob_seen_blog_posts';
// Key for notification preferences
const NOTIFICATION_PREFS_KEY = 'ob_notification_preferences';

interface NotificationPreferences {
  enabled: boolean;
  categories: number[]; // Category IDs the user wants notifications for
}

/**
 * Request notification permission from the browser
 */
export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    console.warn('This browser does not support notifications');
    return false;
  }

  try {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  } catch (error) {
    console.error('Error requesting notification permission:', error);
    return false;
  }
}

/**
 * Check if notifications are supported and enabled
 */
export function areNotificationsEnabled(): boolean {
  if (!('Notification' in window)) {
    return false;
  }

  // Check user preferences
  const prefsString = localStorage.getItem(NOTIFICATION_PREFS_KEY);
  if (!prefsString) return false;

  try {
    const prefs = JSON.parse(prefsString) as NotificationPreferences;
    return prefs.enabled && Notification.permission === 'granted';
  } catch {
    return false;
  }
}

/**
 * Save notification preferences
 */
export function saveNotificationPreferences(preferences: NotificationPreferences): void {
  localStorage.setItem(NOTIFICATION_PREFS_KEY, JSON.stringify(preferences));
}

/**
 * Get notification preferences
 */
export function getNotificationPreferences(): NotificationPreferences {
  const prefsString = localStorage.getItem(NOTIFICATION_PREFS_KEY);
  if (!prefsString) {
    // Default preferences
    const defaultPrefs: NotificationPreferences = {
      enabled: false,
      categories: [],
    };
    return defaultPrefs;
  }

  try {
    return JSON.parse(prefsString) as NotificationPreferences;
  } catch {
    // If JSON parsing fails, return default
    return { enabled: false, categories: [] };
  }
}

/**
 * Store seen post IDs to prevent duplicate notifications
 */
export function markPostsAsSeen(postIds: number[]): void {
  const seenPostsString = localStorage.getItem(SEEN_POSTS_KEY);
  let seenPosts: number[] = [];

  try {
    if (seenPostsString) {
      seenPosts = JSON.parse(seenPostsString);
    }
  } catch {
    seenPosts = [];
  }

  // Add new post IDs and ensure uniqueness
  const combined = [...seenPosts, ...postIds];
  const updatedSeenPosts = combined.filter((id, index) => combined.indexOf(id) === index);
  
  // Store in localStorage
  localStorage.setItem(SEEN_POSTS_KEY, JSON.stringify(updatedSeenPosts));
}

/**
 * Check if a post has been seen
 */
export function hasPostBeenSeen(postId: number): boolean {
  const seenPostsString = localStorage.getItem(SEEN_POSTS_KEY);
  if (!seenPostsString) return false;

  try {
    const seenPosts = JSON.parse(seenPostsString) as number[];
    return seenPosts.includes(postId);
  } catch {
    return false;
  }
}

/**
 * Show a notification for a new blog post
 */
export function showPostNotification(post: WordPressPost): void {
  if (!areNotificationsEnabled()) {
    console.log('Notifications are not enabled');
    return;
  }

  // Get user preferences
  const prefs = getNotificationPreferences();
  
  // Check if the post category is in the user's preferred categories
  // If no categories are selected, notify for all posts
  if (prefs.categories.length > 0 && 
      !post.categories.some(catId => prefs.categories.includes(catId))) {
    return;
  }
  
  // Check if we've already notified about this post
  if (hasPostBeenSeen(post.id)) {
    return;
  }
  
  // Show notification
  try {
    const title = post.title.rendered || 'New Blog Post';
    // Strip HTML from excerpt
    let excerpt = post.excerpt.rendered.replace(/<[^>]*>/g, '');
    if (excerpt.length > 100) {
      excerpt = excerpt.substring(0, 97) + '...';
    }

    const notification = new Notification(title, {
      body: excerpt,
      icon: '/assets/logo.png', // Assuming you have a logo asset
      tag: `blog-post-${post.id}`,
      data: { postId: post.id, url: post.link }
    });

    // Handle notification click
    notification.onclick = function() {
      window.open(post.link, '_blank');
      notification.close();
    };

    // Mark as seen
    markPostsAsSeen([post.id]);
  } catch (error) {
    console.error('Error showing notification:', error);
  }
}

/**
 * Check for new blog posts and notify if needed
 * @param posts Recent posts from WordPress API
 * @param forceNotify If true, will notify even for seen posts (for testing)
 */
export function checkForNewPosts(posts: WordPressPost[], forceNotify = false): void {
  if (!areNotificationsEnabled() && !forceNotify) {
    return;
  }

  // Get local storage seen posts
  const seenPostsString = localStorage.getItem(SEEN_POSTS_KEY);
  let seenPosts: number[] = [];

  try {
    if (seenPostsString) {
      seenPosts = JSON.parse(seenPostsString);
    }
  } catch {
    seenPosts = [];
  }

  // Find new posts
  const newPosts = posts.filter(post => 
    forceNotify || !seenPosts.includes(post.id)
  );

  // Store new post IDs
  if (newPosts.length > 0) {
    const newPostIds = newPosts.map(post => post.id);
    
    // If not force notifying, update seen posts
    if (!forceNotify) {
      markPostsAsSeen(newPostIds);
    }
    
    // Show notifications
    newPosts.forEach(post => {
      showPostNotification(post);
    });
  }
}

/**
 * Initialize the notification system
 */
export async function initializeNotifications(): Promise<boolean> {
  // Check if notifications are supported
  if (!('Notification' in window)) {
    console.warn('This browser does not support notifications');
    return false;
  }

  // Check existing permission
  if (Notification.permission === 'granted') {
    return true;
  } else if (Notification.permission !== 'denied') {
    // Request permission
    return await requestNotificationPermission();
  }

  return false;
}