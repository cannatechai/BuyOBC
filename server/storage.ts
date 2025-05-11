import {
  users, User, InsertUser,
  products, Product, InsertProduct,
  categories, Category, InsertCategory,
  orders, Order, InsertOrder,
  orderItems, OrderItem, InsertOrderItem,
  loyalty, Loyalty, InsertLoyalty,
  loyaltyTiers, LoyaltyTier, InsertLoyaltyTier,
  loyaltyRewards, LoyaltyReward, InsertLoyaltyReward,
  userRewards, UserReward, InsertUserReward,
  radioChannels, RadioChannel, InsertRadioChannel,
  tracks, Track, InsertTrack,
  videos, Video, InsertVideo,
  notifications, Notification, InsertNotification,
  analytics, Analytics, InsertAnalytics,
  inventoryAlerts, InventoryAlert, InsertInventoryAlert,
  blogPosts, BlogPost, InsertBlogPost,
  blogComments, BlogComment, InsertBlogComment,
  wpComments, wpReadingHistory, wpFavorites, wpCategoryPreferences
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, like, sql } from "drizzle-orm";

// Types for WordPress integration
export interface WpCommentType {
  id: number;
  userId: number;
  wpPostId: number;
  content: string;
  createdAt: Date;
  updatedAt?: Date;
  user?: User;
}

export interface WpReadingHistoryType {
  id: number;
  userId: number;
  wpPostId: number;
  readAt: Date;
  user?: User;
}

export interface WpFavoriteType {
  id: number;
  userId: number;
  wpPostId: number;
  addedAt: Date;
  user?: User;
}

export interface WpCategoryPreferenceType {
  id: number;
  userId: number;
  wpCategoryId: number;
  isPreferred: boolean;
  updatedAt: Date;
  user?: User;
}

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<InsertUser>): Promise<User | undefined>;
  
  // WordPress Integration Methods
  getWpComments?(wpPostId: number): Promise<WpCommentType[]>;
  createWpComment?(comment: { userId: number, wpPostId: number, content: string }): Promise<WpCommentType>;
  updateWpComment?(id: number, comment: { content: string }): Promise<WpCommentType | undefined>;
  deleteWpComment?(id: number): Promise<boolean>;
  
  getWpReadingHistory?(userId: number): Promise<WpReadingHistoryType[]>;
  addWpReadingHistoryEntry?(entry: { userId: number, wpPostId: number }): Promise<WpReadingHistoryType>;
  
  getWpFavorites?(userId: number): Promise<WpFavoriteType[]>;
  addWpFavorite?(favorite: { userId: number, wpPostId: number }): Promise<WpFavoriteType>;
  removeWpFavorite?(userId: number, wpPostId: number): Promise<boolean>;
  
  getWpCategoryPreferences?(userId: number): Promise<WpCategoryPreferenceType[]>;
  updateWpCategoryPreference?(preference: { userId: number, wpCategoryId: number, isPreferred: boolean }): Promise<WpCategoryPreferenceType>;

  // Products
  getProduct(id: number): Promise<Product | undefined>;
  getProducts(filters?: { category?: string, featured?: boolean, supplierId?: number }): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: number): Promise<boolean>;
  getPersonalizedRecommendations(userId: number, limit?: number): Promise<Product[]>;

  // Categories
  getCategories(): Promise<Category[]>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;

  // Orders
  getOrder(id: number): Promise<Order | undefined>;
  getOrdersByUser(userId: number): Promise<Order[]>;
  getOrdersBySupplier(supplierId: number): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: number, status: string): Promise<Order | undefined>;

  // Order Items
  getOrderItems(orderId: number): Promise<OrderItem[]>;
  createOrderItem(orderItem: InsertOrderItem): Promise<OrderItem>;

  // Loyalty
  getUserLoyalty(userId: number): Promise<Loyalty | undefined>;
  createUserLoyalty(loyalty: InsertLoyalty): Promise<Loyalty>;
  updateUserLoyalty(userId: number, points: number): Promise<Loyalty | undefined>;
  updateUserLifetimePoints(userId: number, points: number): Promise<Loyalty | undefined>;
  updateUserTier(userId: number, tier: string): Promise<Loyalty | undefined>;
  
  // Loyalty Tiers
  getLoyaltyTiers(): Promise<LoyaltyTier[]>;
  getLoyaltyTier(id: number): Promise<LoyaltyTier | undefined>;
  getLoyaltyTierByName(name: string): Promise<LoyaltyTier | undefined>;
  createLoyaltyTier(tier: InsertLoyaltyTier): Promise<LoyaltyTier>;
  updateLoyaltyTier(id: number, tier: Partial<InsertLoyaltyTier>): Promise<LoyaltyTier | undefined>;

  // Loyalty Rewards
  getLoyaltyRewards(): Promise<LoyaltyReward[]>;
  getLoyaltyRewardsByTier(tier: string): Promise<LoyaltyReward[]>;
  getLoyaltyReward(id: number): Promise<LoyaltyReward | undefined>;
  createLoyaltyReward(reward: InsertLoyaltyReward): Promise<LoyaltyReward>;

  // User Rewards
  getUserRewards(userId: number): Promise<UserReward[]>;
  redeemUserReward(userId: number, rewardId: number): Promise<UserReward | undefined>;
  createUserReward(userReward: InsertUserReward): Promise<UserReward>;

  // Radio Channels
  getRadioChannels(): Promise<RadioChannel[]>;
  getRadioChannel(id: number): Promise<RadioChannel | undefined>;
  createRadioChannel(channel: InsertRadioChannel): Promise<RadioChannel>;

  // Tracks
  getTracks(channelId?: number): Promise<Track[]>;
  getTrack(id: number): Promise<Track | undefined>;
  createTrack(track: InsertTrack): Promise<Track>;

  // Videos
  getVideos(filters?: { featured?: boolean }): Promise<Video[]>;
  getVideo(id: number): Promise<Video | undefined>;
  createVideo(video: InsertVideo): Promise<Video>;
  updateVideoViews(id: number): Promise<Video | undefined>;

  // Notifications
  getUserNotifications(userId: number): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: number): Promise<Notification | undefined>;
  markAllNotificationsAsRead(userId: number): Promise<boolean>;

  // Analytics
  getAnalytics(supplierId: number, date: Date): Promise<Analytics | undefined>;
  createAnalytics(analytics: InsertAnalytics): Promise<Analytics>;
  updateAnalytics(id: number, data: Partial<InsertAnalytics>): Promise<Analytics | undefined>;

  // Inventory Alerts
  getInventoryAlerts(supplierId: number): Promise<InventoryAlert[]>;
  createInventoryAlert(alert: InsertInventoryAlert): Promise<InventoryAlert>;
  resolveInventoryAlert(id: number): Promise<InventoryAlert | undefined>;
  
  // Blog Posts
  getBlogPost(id: number): Promise<BlogPost | undefined>;
  getBlogPostBySlug(slug: string): Promise<BlogPost | undefined>;
  getBlogPosts(filters?: { category?: string, featured?: boolean, authorId?: number }): Promise<BlogPost[]>;
  createBlogPost(post: InsertBlogPost): Promise<BlogPost>;
  updateBlogPost(id: number, post: Partial<InsertBlogPost>): Promise<BlogPost | undefined>;
  deleteBlogPost(id: number): Promise<boolean>;
  
  // Blog Comments
  getBlogComments(blogPostId: number): Promise<BlogComment[]>;
  createBlogComment(comment: InsertBlogComment): Promise<BlogComment>;
  deleteBlogComment(id: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private products: Map<number, Product>;
  private categories: Map<number, Category>;
  private orders: Map<number, Order>;
  private orderItems: Map<number, OrderItem>;
  private loyalties: Map<number, Loyalty>;
  private loyaltyRewards: Map<number, LoyaltyReward>;
  private loyaltyTiers: Map<number, LoyaltyTier>;
  private userRewards: Map<number, UserReward>;
  private radioChannels: Map<number, RadioChannel>;
  private tracks: Map<number, Track>;
  private videos: Map<number, Video>;
  private notifications: Map<number, Notification>;
  private analyticsData: Map<number, Analytics>;
  private inventoryAlerts: Map<number, InventoryAlert>;
  private blogPosts: Map<number, BlogPost>;
  private blogComments: Map<number, BlogComment>;

  private currentId: {
    users: number;
    products: number;
    categories: number;
    orders: number;
    orderItems: number;
    loyalties: number;
    loyaltyRewards: number;
    loyaltyTiers: number;
    userRewards: number;
    radioChannels: number;
    tracks: number;
    videos: number;
    notifications: number;
    analytics: number;
    inventoryAlerts: number;
    blogPosts: number;
    blogComments: number;
  };

  constructor() {
    // Initialize maps
    this.users = new Map();
    this.products = new Map();
    this.categories = new Map();
    this.orders = new Map();
    this.orderItems = new Map();
    this.loyalties = new Map();
    this.loyaltyRewards = new Map();
    this.loyaltyTiers = new Map();
    this.userRewards = new Map();
    this.radioChannels = new Map();
    this.tracks = new Map();
    this.videos = new Map();
    this.notifications = new Map();
    this.analyticsData = new Map();
    this.inventoryAlerts = new Map();
    this.blogPosts = new Map();
    this.blogComments = new Map();

    // Initialize IDs
    this.currentId = {
      users: 1,
      products: 1,
      categories: 1,
      orders: 1,
      orderItems: 1,
      loyalties: 1,
      loyaltyRewards: 1,
      loyaltyTiers: 1,
      userRewards: 1,
      radioChannels: 1,
      tracks: 1,
      videos: 1,
      notifications: 1,
      analyticsData: 1,
      inventoryAlerts: 1,
      blogPosts: 1,
      blogComments: 1
    };
    
    // Initialize default loyalty tiers directly in the constructor
    
    // Bronze tier (entry level)
    const bronzeId = this.currentId.loyaltyTiers++;
    this.loyaltyTiers.set(bronzeId, {
      id: bronzeId,
      name: "bronze",
      threshold: 0,
      pointsMultiplier: 1,
      birthdayBonus: 100,
      discountPercent: 0,
      freeDelivery: false,
      exclusiveProducts: false,
      earlyAccess: false,
      specialEvents: false,
      createdAt: new Date()
    });
    
    // Silver tier
    const silverId = this.currentId.loyaltyTiers++;
    this.loyaltyTiers.set(silverId, {
      id: silverId,
      name: "silver",
      threshold: 1000,
      pointsMultiplier: 1.25,
      birthdayBonus: 200,
      discountPercent: 5,
      freeDelivery: false,
      exclusiveProducts: false,
      earlyAccess: true,
      specialEvents: false,
      createdAt: new Date()
    });
    
    // Gold tier
    const goldId = this.currentId.loyaltyTiers++;
    this.loyaltyTiers.set(goldId, {
      id: goldId,
      name: "gold",
      threshold: 2500,
      pointsMultiplier: 1.5,
      birthdayBonus: 300,
      discountPercent: 10,
      freeDelivery: true,
      exclusiveProducts: true,
      earlyAccess: true,
      specialEvents: false,
      createdAt: new Date()
    });
    
    // Platinum tier (highest level)
    const platinumId = this.currentId.loyaltyTiers++;
    this.loyaltyTiers.set(platinumId, {
      id: platinumId,
      name: "platinum",
      threshold: 5000,
      pointsMultiplier: 2,
      birthdayBonus: 500,
      discountPercent: 15,
      freeDelivery: true,
      exclusiveProducts: true,
      earlyAccess: true,
      specialEvents: true,
      createdAt: new Date()
    });
    
    // Default loyalty rewards
    const rewardId1 = this.currentId.loyaltyRewards++;
    this.loyaltyRewards.set(rewardId1, {
      id: rewardId1,
      title: "10% Off Next Order",
      description: "Get 10% off your next purchase",
      pointsRequired: 500,
      icon: "discount",
      category: "discount",
      requiredTier: "bronze",
      createdAt: new Date()
    });
    
    const rewardId2 = this.currentId.loyaltyRewards++;
    this.loyaltyRewards.set(rewardId2, {
      id: rewardId2,
      title: "Free Pre-Roll",
      description: "Redeem for a free pre-roll with your next purchase",
      pointsRequired: 1000,
      icon: "spa",
      category: "product",
      requiredTier: "bronze",
      createdAt: new Date()
    });
    
    const rewardId3 = this.currentId.loyaltyRewards++;
    this.loyaltyRewards.set(rewardId3, {
      id: rewardId3,
      title: "Exclusive Merch",
      description: "GreenWave t-shirt or hat",
      pointsRequired: 2000,
      icon: "style",
      category: "product",
      requiredTier: "silver",
      createdAt: new Date()
    });

    this.currentId = {
      users: 1,
      products: 1,
      categories: 1,
      orders: 1,
      orderItems: 1,
      loyalties: 1,
      loyaltyRewards: 1,
      loyaltyTiers: 1,
      userRewards: 1,
      radioChannels: 1,
      tracks: 1,
      videos: 1,
      notifications: 1,
      analytics: 1,
      inventoryAlerts: 1,
      blogPosts: 1,
      blogComments: 1
    };

    // Initialize with some demo data
    this.initializeDemoData();
  }

  // Loyalty Tier methods
  async getLoyaltyTiers(): Promise<LoyaltyTier[]> {
    return Array.from(this.loyaltyTiers.values());
  }
  
  async getLoyaltyTier(id: number): Promise<LoyaltyTier | undefined> {
    return this.loyaltyTiers.get(id);
  }
  
  async getLoyaltyTierByName(name: string): Promise<LoyaltyTier | undefined> {
    return Array.from(this.loyaltyTiers.values()).find(
      tier => tier.name.toLowerCase() === name.toLowerCase()
    );
  }
  
  async createLoyaltyTier(tierData: Partial<InsertLoyaltyTier>): Promise<LoyaltyTier> {
    const id = this.currentId.loyaltyTiers++;
    const tier: LoyaltyTier = {
      id,
      name: tierData.name || 'bronze',
      threshold: tierData.threshold || 0,
      pointsMultiplier: tierData.pointsMultiplier || 1,
      birthdayBonus: tierData.birthdayBonus || 0,
      discountPercent: tierData.discountPercent || 0,
      freeDelivery: tierData.freeDelivery || false,
      exclusiveProducts: tierData.exclusiveProducts || false,
      earlyAccess: tierData.earlyAccess || false,
      specialEvents: tierData.specialEvents || false
    };
    this.loyaltyTiers.set(id, tier);
    return tier;
  }
  
  async updateLoyaltyTier(id: number, tierData: Partial<InsertLoyaltyTier>): Promise<LoyaltyTier | undefined> {
    const tier = this.loyaltyTiers.get(id);
    
    if (!tier) return undefined;
    
    const updatedTier = { ...tier, ...tierData };
    this.loyaltyTiers.set(id, updatedTier);
    return updatedTier;
  }
  
  // Get tier-specific rewards
  async getLoyaltyRewardsByTier(tier: string): Promise<LoyaltyReward[]> {
    return Array.from(this.loyaltyRewards.values()).filter(
      reward => reward.active && (!reward.requiredTier || reward.requiredTier.toLowerCase() === tier.toLowerCase())
    );
  }
  
  private initializeDemoData() {
    // Add initial categories
    const flowerCat = this.createCategory({ name: "Flower", slug: "flower" });
    const preRollsCat = this.createCategory({ name: "Pre-Rolls", slug: "pre-rolls" });
    const ediblesCat = this.createCategory({ name: "Edibles", slug: "edibles" });
    const concentratesCat = this.createCategory({ name: "Concentrates", slug: "concentrates" });
    const vapesCat = this.createCategory({ name: "Vapes", slug: "vapes" });
    
    // Add demo supplier
    const demoSupplier = this.createUser({
      username: "greensupplier",
      email: "supplier@example.com",
      password: "password123",
      fullName: "Green Gardens Dispensary",
      userType: "SUPPLIER",
      businessName: "Green Gardens Dispensary"
    });
    
    // Add demo products
    // Flower products
    this.createProduct({
      name: "OG Kush",
      description: "Classic strain with earthy pine and sour lemon scents with woody undertones",
      price: 45.99,
      image: "https://images.unsplash.com/photo-1603909223429-69bb7101f420?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
      category: "Flower",
      strain: "Hybrid",
      thcContent: 22.5,
      cbdContent: 0.1,
      effects: ["Relaxed", "Happy", "Euphoric"],
      flavors: ["Earthy", "Pine", "Woody"],
      supplierId: demoSupplier.id,
      featured: true
    });
    
    this.createProduct({
      name: "Blue Dream",
      description: "Sweet berry aroma with full-body relaxation and cerebral invigoration",
      price: 42.99,
      image: "https://images.unsplash.com/photo-1536062385159-aff8e0a64ce7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
      category: "Flower",
      strain: "Hybrid",
      thcContent: 18.0,
      cbdContent: 0.2,
      effects: ["Creative", "Uplifted", "Relaxed"],
      flavors: ["Berry", "Sweet", "Herbal"],
      supplierId: demoSupplier.id,
      featured: false
    });
    
    this.createProduct({
      name: "Sour Diesel",
      description: "Fast-acting strain with energizing, dreamy cerebral effects",
      price: 48.99,
      image: "https://pixabay.com/get/g36b33e20db9bdcb0ae671329bf2e326dd7d50e37dd8ec46d4f5e5cc47f7c1a08b94f60b93abbc7b3e33eba359e7e0e7b_1280.jpg",
      category: "Flower",
      strain: "Sativa",
      thcContent: 25.0,
      cbdContent: 0.2,
      effects: ["Energetic", "Happy", "Uplifted"],
      flavors: ["Diesel", "Earthy", "Pungent"],
      supplierId: demoSupplier.id,
      featured: true
    });
    
    // Pre-rolls
    this.createProduct({
      name: "Gelato Pre-Roll 3-Pack",
      description: "Perfectly rolled Gelato joints, ideal for sharing",
      price: 24.99,
      image: "https://pixabay.com/get/g1c74e70ba7afd6ee8c3b714c2c6686c2f4ef08a2b3c5d1ee5bb0c7aec30d0c24e2a96c9f45eb8ded7d16f91dbc7c4c7a_1280.jpg",
      category: "Pre-Rolls",
      strain: "Hybrid",
      thcContent: 19.5,
      cbdContent: 0.1,
      effects: ["Relaxed", "Happy", "Creative"],
      flavors: ["Sweet", "Citrus", "Earthy"],
      supplierId: demoSupplier.id,
      featured: false
    });
    
    // Edibles
    this.createProduct({
      name: "Tropical Gummies",
      description: "Delicious tropical flavored gummies, 10mg THC per piece",
      price: 28.99,
      image: "https://pixabay.com/get/g82c2de5f0faa9b8b5b1ba36e493daeb1f9b3c0e2d0abaf9df9c3f8033f3b825b97d18a02efc0d387c8e7b57a4c0f74dd_1280.jpg",
      category: "Edibles",
      strain: null,
      thcContent: 10.0,
      cbdContent: 1.0,
      effects: ["Long-lasting", "Body high", "Euphoric"],
      flavors: ["Tropical", "Sweet", "Fruity"],
      supplierId: demoSupplier.id,
      featured: true
    });
    
    // Concentrates
    this.createProduct({
      name: "Premium Live Resin",
      description: "Full-spectrum concentrate with rich terpene profile",
      price: 54.99,
      image: "https://pixabay.com/get/gf75e36b72e81e82c2dc7fefecbd31f4a6a0dec9b2d64063a9dd4fcbce90cfb51e3a62bf65b37e4fd6ed73dd3dd80d4f21febaaa18536fcf48fb1b5851a0ee5d9_1280.jpg",
      category: "Concentrates",
      strain: "Hybrid",
      thcContent: 82.0,
      cbdContent: 0.5,
      effects: ["Potent", "Flavorful", "Immediate"],
      flavors: ["Citrus", "Fuel", "Pine"],
      supplierId: demoSupplier.id,
      featured: false
    });
    
    // Vapes
    this.createProduct({
      name: "Sunset Sherbet Cartridge",
      description: "510-thread cartridge with full-spectrum oil",
      price: 39.99,
      image: "https://pixabay.com/get/gdd0a863f8d3b1b253bd71b500ce094f04c8292bfbac3c712588fddc99a52719e3d5a0ddf05ce9cedb74d395b568bfc522409041815928cd81962763580a14e82_1280.jpg",
      category: "Vapes",
      strain: "Hybrid",
      thcContent: 85.0,
      cbdContent: 0.0,
      effects: ["Smooth", "Flavorful", "Discreet"],
      flavors: ["Sweet", "Berry", "Candy"],
      supplierId: demoSupplier.id,
      featured: true
    });
    
    // Add loyalty tiers
    this.createLoyaltyTier({
      name: "bronze",
      threshold: 0,
      pointsMultiplier: 1,
      birthdayBonus: 100,
      discountPercent: 0,
      freeDelivery: false,
      exclusiveProducts: false,
      earlyAccess: false,
      specialEvents: false
    });
    
    this.createLoyaltyTier({
      name: "silver",
      threshold: 1000,
      pointsMultiplier: 1.2,
      birthdayBonus: 200,
      discountPercent: 5,
      freeDelivery: false,
      exclusiveProducts: false,
      earlyAccess: false,
      specialEvents: false
    });
    
    this.createLoyaltyTier({
      name: "gold",
      threshold: 2500,
      pointsMultiplier: 1.5,
      birthdayBonus: 300,
      discountPercent: 10,
      freeDelivery: true,
      exclusiveProducts: false,
      earlyAccess: true,
      specialEvents: false
    });
    
    this.createLoyaltyTier({
      name: "platinum",
      threshold: 5000,
      pointsMultiplier: 2,
      birthdayBonus: 500,
      discountPercent: 15,
      freeDelivery: true,
      exclusiveProducts: true,
      earlyAccess: true,
      specialEvents: true
    });

    // Add initial loyalty rewards
    // Bronze tier rewards (available to all)
    this.createLoyaltyReward({
      title: "10% Off Next Order",
      description: "Get 10% off your next purchase",
      pointsRequired: 500,
      icon: "discount",
      category: "discount",
      active: true
    });

    this.createLoyaltyReward({
      title: "Free Pre-Roll",
      description: "Redeem for a free pre-roll with your next purchase",
      pointsRequired: 1000,
      icon: "spa",
      category: "product",
      active: true
    });
    
    // Silver tier rewards
    this.createLoyaltyReward({
      title: "Exclusive Merch",
      description: "GreenWave t-shirt or hat",
      pointsRequired: 2000,
      icon: "style",
      category: "product",
      requiredTier: "silver",
      active: true
    });
    
    // Gold tier rewards
    this.createLoyaltyReward({
      title: "Early Access To New Products",
      description: "Special early access to new product launches",
      pointsRequired: 3000,
      icon: "new_releases",
      category: "experience",
      requiredTier: "gold",
      active: true
    });
    
    // Platinum tier rewards
    this.createLoyaltyReward({
      title: "VIP Experience",
      description: "VIP tour of our growing facilities with exclusive samples",
      pointsRequired: 5000,
      icon: "star",
      category: "exclusive",
      requiredTier: "platinum",
      active: true
    });

    // Add initial radio channels
    this.createRadioChannel({
      name: "Chill Beats",
      description: "Lo-fi vibes",
      imageUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?ixlib=rb-4.0.3&auto=format&fit=crop&w=130&h=130",
      streamUrl: "https://stream.example.com/chill",
      active: true
    });

    this.createRadioChannel({
      name: "Mood Boost",
      description: "Upbeat tracks",
      imageUrl: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?ixlib=rb-4.0.3&auto=format&fit=crop&w=130&h=130",
      streamUrl: "https://stream.example.com/mood",
      active: true
    });

    this.createRadioChannel({
      name: "Deep Relax",
      description: "Ambient sounds",
      imageUrl: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=130&h=130",
      streamUrl: "https://stream.example.com/relax",
      active: true
    });

    // Add some tracks
    this.createTrack({
      title: "Sunset Chillout",
      artist: "DJ Emerald",
      duration: 2700, // 45 minutes
      imageUrl: "https://pixabay.com/get/gb00f12e021d51af4b5ae01a711b4cd512146e37cb3670fc1de4d7eb6eaf8bb00128e2905ae73e843c79056867536f09f33ccd7670c46b94e5dfda6c0f1c3057f_1280.jpg",
      audioUrl: "https://stream.example.com/radio/channel1",
      channelId: 1
    });

    // Add some videos
    this.createVideo({
      title: "Complete Grow Guide: From Seed to Harvest",
      description: "Learn how to grow cannabis from seed to harvest with our comprehensive guide.",
      duration: 765, // 12:45
      thumbnail: "https://images.unsplash.com/photo-1620294217153-c9efbd192ac6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=450",
      videoUrl: "https://www.example.com/videos/grow-guide",
      channel: "GreenWave Experts",
      featured: true
    });

    this.createVideo({
      title: "Top 5 Strains for Creativity and Focus",
      description: "Discover the best strains to enhance creativity and focus.",
      duration: 272, // 4:32
      thumbnail: "https://pixabay.com/get/g25789486436985bd920e445b9c8cc5220ae81cbbea76f7225f2ea765353239aef5afd2540215ebec1e7dfab8aab737d339fbf64a5192948e0b2e42f9cc3ad6eb_1280.jpg",
      videoUrl: "https://www.example.com/videos/creative-strains",
      channel: "GreenWave Experts",
      featured: false
    });

    this.createVideo({
      title: "Cooking with Cannabis: Easy Butter Recipe",
      description: "Learn how to make cannabis-infused butter for your edibles.",
      duration: 495, // 8:15
      thumbnail: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?ixlib=rb-4.0.3&auto=format&fit=crop&w=180&h=120",
      videoUrl: "https://www.example.com/videos/cannabis-butter",
      channel: "Chef Mary Jane",
      featured: false
    });

    // Add blog posts
    const user1 = this.createUser({
      username: "cannabisexpert",
      email: "expert@example.com",
      password: "password123",
      name: "Cannabis Expert",
      role: "AUTHOR"
    });

    this.createBlogPost({
      title: "The Complete Guide to Cannabis Terpenes",
      slug: "complete-guide-cannabis-terpenes",
      content: `
        <h2>Introduction to Terpenes</h2>
        <p>Terpenes are aromatic compounds found in many plants and herbs, including cannabis. They're responsible for the distinctive smells and flavors associated with different cannabis strains.</p>
        
        <h2>Common Cannabis Terpenes</h2>
        <ul>
          <li><strong>Myrcene</strong>: The most abundant terpene in cannabis, myrcene has earthy, musky notes with hints of tropical fruit.</li>
          <li><strong>Limonene</strong>: As the name suggests, limonene has a citrusy scent and is found in many sativa strains.</li>
          <li><strong>Pinene</strong>: With a pine-like aroma, this terpene is also found in pine needles and rosemary.</li>
          <li><strong>Linalool</strong>: This terpene has a floral, lavender-like scent and is known for its calming properties.</li>
        </ul>
        
        <h2>The Entourage Effect</h2>
        <p>The "entourage effect" refers to how cannabinoids and terpenes work together to enhance and modulate each other's effects. This synergy is why full-spectrum products often provide different effects than isolated compounds.</p>
      `,
      excerpt: "Learn about the aromatic compounds that give cannabis its distinctive flavors and may contribute to its effects.",
      coverImage: "https://images.unsplash.com/photo-1603909071023-c2dfe8f7c3b0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=500",
      author: "Cannabis Expert",
      category: "Education",
      authorId: user1.id,
      readTime: 5,
      featured: true
    });

    this.createBlogPost({
      title: "How to Choose the Right Cannabis Product for You",
      slug: "choose-right-cannabis-product",
      content: `
        <h2>Understanding Your Needs</h2>
        <p>Before selecting a cannabis product, consider what you're hoping to achieve. Are you looking for pain relief, help with sleep, relaxation, or creative stimulation?</p>
        
        <h2>Different Types of Products</h2>
        <ul>
          <li><strong>Flower</strong>: Traditional dried cannabis for smoking or vaporizing. Fast-acting but shorter duration.</li>
          <li><strong>Edibles</strong>: Food products infused with cannabis. Slower onset but longer-lasting effects.</li>
          <li><strong>Tinctures</strong>: Liquid extracts taken under the tongue. Moderate onset time and duration.</li>
          <li><strong>Topicals</strong>: Creams and balms applied directly to the skin for localized relief.</li>
        </ul>
        
        <h2>Start Low and Go Slow</h2>
        <p>Especially for newcomers, it's important to start with a low dose and gradually increase as needed. This helps avoid uncomfortable experiences and helps you find your optimal dosage.</p>
      `,
      excerpt: "Finding the right cannabis product depends on your needs, preferences, and experience level. Here's a guide to help you choose.",
      coverImage: "https://images.unsplash.com/photo-1587852649481-82d2a8573dcf?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=500",
      author: "Cannabis Expert",
      category: "Guides",
      authorId: user1.id,
      readTime: 7,
      featured: true
    });

    this.createBlogPost({
      title: "Cannabis and Wellness: Beyond the High",
      slug: "cannabis-wellness-beyond-high",
      content: `
        <h2>The Endocannabinoid System</h2>
        <p>The endocannabinoid system (ECS) is a complex cell-signaling system that plays a role in regulating various functions and processes, including sleep, mood, appetite, memory, and reproduction. Cannabis compounds interact with this system, which is why the plant can have such diverse effects.</p>
        
        <h2>CBD for Wellness</h2>
        <p>Unlike THC, CBD (cannabidiol) doesn't produce psychoactive effects. Many people use CBD products for managing anxiety, inflammation, pain, and sleep issues without the "high" associated with cannabis.</p>
        
        <h2>Mindful Consumption</h2>
        <p>Approaching cannabis with mindfulness means being intentional about when, why, and how you use it. This can help maximize potential benefits while minimizing unwanted effects.</p>
      `,
      excerpt: "Cannabis offers more than recreational experiences. Explore how it's being used as part of wellness routines.",
      coverImage: "https://images.unsplash.com/photo-1523165945512-d8b058e40514?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=500",
      author: "Cannabis Expert",
      category: "Wellness",
      authorId: user1.id,
      readTime: 6,
      featured: false
    });
    
    this.createBlogPost({
      title: "Understanding Cannabis Testing and Labeling",
      slug: "cannabis-testing-labeling",
      content: `
        <h2>Why Testing Matters</h2>
        <p>Cannabis testing ensures that products are safe for consumption and accurately labeled. Testing can identify harmful contaminants like pesticides, heavy metals, and microbes, as well as verify cannabinoid and terpene content.</p>
        
        <h2>Reading Cannabis Labels</h2>
        <p>Modern cannabis product labels include important information like THC and CBD percentages, harvest dates, batch numbers, and testing results. Understanding these labels helps consumers make informed choices about the products they use.</p>
        
        <h2>The Future of Cannabis Testing</h2>
        <p>As regulations evolve and technology improves, cannabis testing is becoming more sophisticated and standardized. This trend will continue to benefit consumers by providing more reliable and detailed information about the products they purchase.</p>
      `,
      excerpt: "Learn how to interpret cannabis product labels and why testing is crucial for consumer safety and product quality.",
      coverImage: "https://images.unsplash.com/photo-1579656592043-a20e25a4aa4b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=500",
      author: "Cannabis Expert",
      category: "Education",
      authorId: user1.id,
      readTime: 8,
      featured: false
    });
  }

  // Users
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username.toLowerCase() === username.toLowerCase()
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email.toLowerCase() === email.toLowerCase()
    );
  }

  async createUser(userData: InsertUser): Promise<User> {
    const id = this.currentId.users++;
    const now = new Date();
    const user: User = {
      ...userData,
      id,
      createdAt: now
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: number, userData: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;

    const updatedUser = { ...user, ...userData };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Products
  async getProduct(id: number): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async getProducts(filters?: { category?: string, featured?: boolean, supplierId?: number }): Promise<Product[]> {
    let filteredProducts = Array.from(this.products.values());

    if (filters) {
      if (filters.category) {
        filteredProducts = filteredProducts.filter(p => p.category === filters.category);
      }
      if (filters.featured !== undefined) {
        filteredProducts = filteredProducts.filter(p => p.featured === filters.featured);
      }
      if (filters.supplierId) {
        filteredProducts = filteredProducts.filter(p => p.supplierId === filters.supplierId);
      }
    }

    return filteredProducts;
  }
  
  async getPersonalizedRecommendations(userId: number, limit: number = 5): Promise<Product[]> {
    // Get user's purchase history
    const userOrders = await this.getOrdersByUser(userId);
    if (!userOrders.length) {
      // If no purchase history, return featured products
      return this.getProducts({ featured: true });
    }

    // Get all order items from user's orders
    const orderItemsPromises = userOrders.map(order => this.getOrderItems(order.id));
    const allOrderItems = await Promise.all(orderItemsPromises);
    const flattenedOrderItems = allOrderItems.flat();

    // Get purchased product IDs and count purchases for each product
    const productPurchaseFrequency: Record<number, number> = {};
    const purchasedProductIds = new Set<number>();
    
    flattenedOrderItems.forEach(item => {
      purchasedProductIds.add(item.productId);
      if (productPurchaseFrequency[item.productId]) {
        productPurchaseFrequency[item.productId] += item.quantity;
      } else {
        productPurchaseFrequency[item.productId] = item.quantity;
      }
    });

    // Get purchased products details
    const purchasedProducts: Product[] = [];
    for (const productId of purchasedProductIds) {
      const product = await this.getProduct(productId);
      if (product) {
        purchasedProducts.push(product);
      }
    }

    // Extract product categories, strains, effects, and flavors for similarity matching
    const userPreferences = {
      categories: new Set<string>(),
      strains: new Set<string>(),
      effects: new Set<string>(),
      flavors: new Set<string>()
    };

    purchasedProducts.forEach(product => {
      userPreferences.categories.add(product.category);
      if (product.strain) userPreferences.strains.add(product.strain);
      product.effects?.forEach(effect => userPreferences.effects.add(effect));
      product.flavors?.forEach(flavor => userPreferences.flavors.add(flavor));
    });

    // Get all products
    const allProducts = await this.getProducts();
    
    // Filter out already purchased products
    const notPurchasedProducts = allProducts.filter(product => 
      !purchasedProductIds.has(product.id)
    );

    // Score products based on similarity to user preferences
    const scoredProducts = notPurchasedProducts.map(product => {
      let score = 0;
      
      // Category match
      if (userPreferences.categories.has(product.category)) {
        score += 3;
      }
      
      // Strain match
      if (product.strain && userPreferences.strains.has(product.strain)) {
        score += 2;
      }
      
      // Effects match
      product.effects?.forEach(effect => {
        if (userPreferences.effects.has(effect)) {
          score += 1;
        }
      });
      
      // Flavors match
      product.flavors?.forEach(flavor => {
        if (userPreferences.flavors.has(flavor)) {
          score += 1;
        }
      });
      
      return {
        product,
        score
      };
    });

    // Sort by score (highest first)
    scoredProducts.sort((a, b) => b.score - a.score);
    
    // Return top recommendations
    return scoredProducts.slice(0, limit).map(item => item.product);
  }

  async createProduct(productData: InsertProduct): Promise<Product> {
    const id = this.currentId.products++;
    const now = new Date();
    const product: Product = {
      ...productData,
      id,
      createdAt: now
    };
    this.products.set(id, product);
    return product;
  }

  async updateProduct(id: number, productData: Partial<InsertProduct>): Promise<Product | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;

    const updatedProduct = { ...product, ...productData };
    this.products.set(id, updatedProduct);
    return updatedProduct;
  }

  async deleteProduct(id: number): Promise<boolean> {
    return this.products.delete(id);
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    return Array.from(this.categories.values()).find(
      (category) => category.slug === slug
    );
  }

  async createCategory(categoryData: InsertCategory): Promise<Category> {
    const id = this.currentId.categories++;
    const category: Category = {
      ...categoryData,
      id
    };
    this.categories.set(id, category);
    return category;
  }

  // Orders
  async getOrder(id: number): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async getOrdersByUser(userId: number): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(
      (order) => order.userId === userId
    );
  }

  async getOrdersBySupplier(supplierId: number): Promise<Order[]> {
    // For a supplier, we need to find orders that contain their products
    // This is a simplification for in-memory storage
    const supplierProducts = await this.getProducts({ supplierId });
    const supplierProductIds = supplierProducts.map(p => p.id);
    
    const allOrderItems = Array.from(this.orderItems.values());
    const orderIdsWithSupplierProducts = new Set<number>();
    
    allOrderItems.forEach(item => {
      if (supplierProductIds.includes(item.productId)) {
        orderIdsWithSupplierProducts.add(item.orderId);
      }
    });
    
    return Array.from(this.orders.values()).filter(
      (order) => orderIdsWithSupplierProducts.has(order.id)
    );
  }

  async createOrder(orderData: InsertOrder): Promise<Order> {
    const id = this.currentId.orders++;
    const now = new Date();
    const order: Order = {
      ...orderData,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.orders.set(id, order);
    return order;
  }

  async updateOrderStatus(id: number, status: string): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;

    const now = new Date();
    const updatedOrder = { ...order, status, updatedAt: now };
    this.orders.set(id, updatedOrder);
    return updatedOrder;
  }

  // Order Items
  async getOrderItems(orderId: number): Promise<OrderItem[]> {
    return Array.from(this.orderItems.values()).filter(
      (item) => item.orderId === orderId
    );
  }

  async createOrderItem(orderItemData: InsertOrderItem): Promise<OrderItem> {
    const id = this.currentId.orderItems++;
    const orderItem: OrderItem = {
      ...orderItemData,
      id
    };
    this.orderItems.set(id, orderItem);
    return orderItem;
  }

  // Loyalty
  async getUserLoyalty(userId: number): Promise<Loyalty | undefined> {
    return Array.from(this.loyalties.values()).find(
      (loyalty) => loyalty.userId === userId
    );
  }

  async createUserLoyalty(loyaltyData: Partial<InsertLoyalty>): Promise<Loyalty> {
    const id = this.currentId.loyalties++;
    const now = new Date();
    const loyalty: Loyalty = {
      id,
      userId: loyaltyData.userId || 0,
      points: loyaltyData.points || 0,
      tier: loyaltyData.tier || 'bronze',
      lifetimePoints: loyaltyData.lifetimePoints || 0,
      createdAt: now,
      updatedAt: now
    };
    this.loyalties.set(id, loyalty);
    return loyalty;
  }

  async updateUserLoyalty(userId: number, points: number): Promise<Loyalty | undefined> {
    const loyalty = Array.from(this.loyalties.values()).find(
      (loyalty) => loyalty.userId === userId
    );
    
    if (!loyalty) return undefined;

    const now = new Date();
    const updatedLoyalty = { 
      ...loyalty, 
      points: loyalty.points + points,
      updatedAt: now
    };
    
    // Update tier based on lifetime points (after we update them)
    await this.updateUserLifetimePoints(userId, points);
    
    // The tier will be updated by updateUserLifetimePoints
    this.loyalties.set(loyalty.id, updatedLoyalty);
    return updatedLoyalty;
  }
  
  async updateUserLifetimePoints(userId: number, points: number): Promise<Loyalty | undefined> {
    const loyalty = Array.from(this.loyalties.values()).find(
      (loyalty) => loyalty.userId === userId
    );
    
    if (!loyalty) return undefined;
    
    const now = new Date();
    const lifetimePoints = (loyalty.lifetimePoints || 0) + Math.max(0, points); // Only add positive points to lifetime
    
    const updatedLoyalty = { 
      ...loyalty, 
      lifetimePoints: lifetimePoints,
      updatedAt: now
    };
    
    // Determine tier based on lifetime points using tier definitions
    const tiers = Array.from(this.loyaltyTiers.values())
      .sort((a, b) => a.threshold - b.threshold);
    
    // Find the highest tier the user qualifies for with their lifetime points
    const newTier = tiers
      .filter(tier => tier.threshold <= lifetimePoints)
      .reduce((highest, current) => 
        current.threshold > highest.threshold ? current : highest, 
        tiers[0]);
    
    // Update tier
    updatedLoyalty.tier = newTier.name;
    
    this.loyalties.set(loyalty.id, updatedLoyalty);
    return updatedLoyalty;
  }
  
  async updateUserTier(userId: number, tier: string): Promise<Loyalty | undefined> {
    const loyalty = Array.from(this.loyalties.values()).find(
      (loyalty) => loyalty.userId === userId
    );
    
    if (!loyalty) return undefined;
    
    const now = new Date();
    const updatedLoyalty = { 
      ...loyalty, 
      tier: tier,
      updatedAt: now
    };
    
    this.loyalties.set(loyalty.id, updatedLoyalty);
    return updatedLoyalty;
  }

  // Loyalty Rewards
  async getLoyaltyRewards(): Promise<LoyaltyReward[]> {
    return Array.from(this.loyaltyRewards.values()).filter(
      (reward) => reward.active
    );
  }

  async getLoyaltyReward(id: number): Promise<LoyaltyReward | undefined> {
    return this.loyaltyRewards.get(id);
  }

  async createLoyaltyReward(rewardData: Partial<InsertLoyaltyReward>): Promise<LoyaltyReward> {
    const id = this.currentId.loyaltyRewards++;
    const reward: LoyaltyReward = {
      id,
      title: rewardData.title || '',
      description: rewardData.description || '',
      pointsRequired: rewardData.pointsRequired || 0,
      icon: rewardData.icon || '',
      category: rewardData.category || 'discount',
      requiredTier: rewardData.requiredTier || null,
      limited: rewardData.limited || false,
      imageUrl: rewardData.imageUrl || null,
      active: rewardData.active !== undefined ? rewardData.active : true,
      validUntil: rewardData.validUntil || null
    };
    this.loyaltyRewards.set(id, reward);
    return reward;
  }

  // User Rewards
  async getUserRewards(userId: number): Promise<UserReward[]> {
    return Array.from(this.userRewards.values()).filter(
      (userReward) => userReward.userId === userId
    );
  }

  async redeemUserReward(userId: number, rewardId: number): Promise<UserReward | undefined> {
    const userReward = Array.from(this.userRewards.values()).find(
      (userReward) => userReward.userId === userId && userReward.rewardId === rewardId && !userReward.redeemed
    );
    
    if (!userReward) return undefined;

    const now = new Date();
    const updatedUserReward = { 
      ...userReward, 
      redeemed: true,
      redeemedAt: now 
    };
    
    this.userRewards.set(userReward.id, updatedUserReward);
    return updatedUserReward;
  }

  async createUserReward(userRewardData: InsertUserReward): Promise<UserReward> {
    const id = this.currentId.userRewards++;
    const now = new Date();
    
    // Set expiration to 30 days from now
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);
    
    const userReward: UserReward = {
      ...userRewardData,
      id,
      createdAt: now,
      expiresAt
    };
    this.userRewards.set(id, userReward);
    return userReward;
  }

  // Radio Channels
  async getRadioChannels(): Promise<RadioChannel[]> {
    return Array.from(this.radioChannels.values()).filter(
      (channel) => channel.active
    );
  }

  async getRadioChannel(id: number): Promise<RadioChannel | undefined> {
    return this.radioChannels.get(id);
  }

  async createRadioChannel(channelData: InsertRadioChannel): Promise<RadioChannel> {
    const id = this.currentId.radioChannels++;
    const channel: RadioChannel = {
      ...channelData,
      id
    };
    this.radioChannels.set(id, channel);
    return channel;
  }

  // Tracks
  async getTracks(channelId?: number): Promise<Track[]> {
    let filteredTracks = Array.from(this.tracks.values());
    
    if (channelId) {
      filteredTracks = filteredTracks.filter(
        (track) => track.channelId === channelId
      );
    }
    
    return filteredTracks;
  }

  async getTrack(id: number): Promise<Track | undefined> {
    return this.tracks.get(id);
  }

  async createTrack(trackData: InsertTrack): Promise<Track> {
    const id = this.currentId.tracks++;
    const track: Track = {
      ...trackData,
      id
    };
    this.tracks.set(id, track);
    return track;
  }

  // Videos
  async getVideos(filters?: { featured?: boolean }): Promise<Video[]> {
    let filteredVideos = Array.from(this.videos.values());
    
    if (filters && filters.featured !== undefined) {
      filteredVideos = filteredVideos.filter(
        (video) => video.featured === filters.featured
      );
    }
    
    return filteredVideos;
  }

  async getVideo(id: number): Promise<Video | undefined> {
    return this.videos.get(id);
  }

  async createVideo(videoData: InsertVideo): Promise<Video> {
    const id = this.currentId.videos++;
    const now = new Date();
    const video: Video = {
      ...videoData,
      id,
      views: 0,
      publishedAt: now
    };
    this.videos.set(id, video);
    return video;
  }

  async updateVideoViews(id: number): Promise<Video | undefined> {
    const video = this.videos.get(id);
    if (!video) return undefined;

    const updatedVideo = { ...video, views: video.views + 1 };
    this.videos.set(id, updatedVideo);
    return updatedVideo;
  }

  // Notifications
  async getUserNotifications(userId: number): Promise<Notification[]> {
    return Array.from(this.notifications.values())
      .filter((notification) => notification.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createNotification(notificationData: InsertNotification): Promise<Notification> {
    const id = this.currentId.notifications++;
    const now = new Date();
    const notification: Notification = {
      ...notificationData,
      id,
      createdAt: now
    };
    this.notifications.set(id, notification);
    return notification;
  }

  async markNotificationAsRead(id: number): Promise<Notification | undefined> {
    const notification = this.notifications.get(id);
    if (!notification) return undefined;

    const updatedNotification = { ...notification, read: true };
    this.notifications.set(id, updatedNotification);
    return updatedNotification;
  }

  async markAllNotificationsAsRead(userId: number): Promise<boolean> {
    const userNotifications = Array.from(this.notifications.values()).filter(
      (notification) => notification.userId === userId
    );
    
    for (const notification of userNotifications) {
      this.notifications.set(notification.id, { ...notification, read: true });
    }
    
    return true;
  }

  // Analytics
  async getAnalytics(supplierId: number, date: Date): Promise<Analytics | undefined> {
    return Array.from(this.analyticsData.values()).find(
      (analytics) => 
        analytics.supplierId === supplierId && 
        analytics.date.toDateString() === date.toDateString()
    );
  }

  async createAnalytics(analyticsData: InsertAnalytics): Promise<Analytics> {
    const id = this.currentId.analytics++;
    const analytics: Analytics = {
      ...analyticsData,
      id
    };
    this.analyticsData.set(id, analytics);
    return analytics;
  }

  async updateAnalytics(id: number, data: Partial<InsertAnalytics>): Promise<Analytics | undefined> {
    const analytics = this.analyticsData.get(id);
    if (!analytics) return undefined;

    const updatedAnalytics = { ...analytics, ...data };
    this.analyticsData.set(id, updatedAnalytics);
    return updatedAnalytics;
  }

  // Inventory Alerts
  async getInventoryAlerts(supplierId: number): Promise<InventoryAlert[]> {
    return Array.from(this.inventoryAlerts.values())
      .filter((alert) => alert.supplierId === supplierId && !alert.resolved)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createInventoryAlert(alertData: InsertInventoryAlert): Promise<InventoryAlert> {
    const id = this.currentId.inventoryAlerts++;
    const now = new Date();
    const alert: InventoryAlert = {
      ...alertData,
      id,
      createdAt: now
    };
    this.inventoryAlerts.set(id, alert);
    return alert;
  }

  async resolveInventoryAlert(id: number): Promise<InventoryAlert | undefined> {
    const alert = this.inventoryAlerts.get(id);
    if (!alert) return undefined;

    const updatedAlert = { ...alert, resolved: true };
    this.inventoryAlerts.set(id, updatedAlert);
    return updatedAlert;
  }
  
  // Blog Posts
  async getBlogPost(id: number): Promise<BlogPost | undefined> {
    return this.blogPosts.get(id);
  }
  
  async getBlogPostBySlug(slug: string): Promise<BlogPost | undefined> {
    return Array.from(this.blogPosts.values()).find(post => post.slug === slug);
  }
  
  async getBlogPosts(filters?: { category?: string, featured?: boolean, authorId?: number }): Promise<BlogPost[]> {
    let posts = Array.from(this.blogPosts.values());
    
    if (filters?.category) {
      posts = posts.filter(post => post.category === filters.category);
    }
    
    if (filters?.featured !== undefined) {
      posts = posts.filter(post => post.featured === filters.featured);
    }
    
    if (filters?.authorId) {
      posts = posts.filter(post => post.authorId === filters.authorId);
    }
    
    // Sort by publish date, latest first
    return posts.sort((a, b) => 
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
  }
  
  async createBlogPost(postData: InsertBlogPost): Promise<BlogPost> {
    const id = this.currentId.blogPosts++;
    const now = new Date();
    
    const post: BlogPost = {
      id,
      ...postData,
      publishedAt: now,
      updatedAt: now
    };
    
    this.blogPosts.set(id, post);
    return post;
  }
  
  async updateBlogPost(id: number, postData: Partial<InsertBlogPost>): Promise<BlogPost | undefined> {
    const post = this.blogPosts.get(id);
    if (!post) return undefined;
    
    const updatedPost: BlogPost = {
      ...post,
      ...postData,
      updatedAt: new Date()
    };
    
    this.blogPosts.set(id, updatedPost);
    return updatedPost;
  }
  
  async deleteBlogPost(id: number): Promise<boolean> {
    return this.blogPosts.delete(id);
  }
  
  // Blog Comments
  async getBlogComments(blogPostId: number): Promise<BlogComment[]> {
    return Array.from(this.blogComments.values())
      .filter(comment => comment.blogPostId === blogPostId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }
  
  // Set up default loyalty tiers for the system
  private setupDefaultLoyaltyTiers(): void {
    // Bronze tier (entry level)
    const bronzeId = this.currentId.loyaltyTiers++;
    this.loyaltyTiers.set(bronzeId, {
      id: bronzeId,
      name: "bronze",
      threshold: 0,
      pointsMultiplier: 1,
      birthdayBonus: 100,
      discountPercent: 0,
      freeDelivery: false,
      exclusiveProducts: false,
      earlyAccess: false,
      specialEvents: false,
      createdAt: new Date()
    });
    
    // Silver tier
    const silverId = this.currentId.loyaltyTiers++;
    this.loyaltyTiers.set(silverId, {
      id: silverId,
      name: "silver",
      threshold: 1000,
      pointsMultiplier: 1.25,
      birthdayBonus: 200,
      discountPercent: 5,
      freeDelivery: false,
      exclusiveProducts: false,
      earlyAccess: true,
      specialEvents: false,
      createdAt: new Date()
    });
    
    // Gold tier
    const goldId = this.currentId.loyaltyTiers++;
    this.loyaltyTiers.set(goldId, {
      id: goldId,
      name: "gold",
      threshold: 2500,
      pointsMultiplier: 1.5,
      birthdayBonus: 300,
      discountPercent: 10,
      freeDelivery: true,
      exclusiveProducts: true,
      earlyAccess: true,
      specialEvents: false,
      createdAt: new Date()
    });
    
    // Platinum tier (highest level)
    const platinumId = this.currentId.loyaltyTiers++;
    this.loyaltyTiers.set(platinumId, {
      id: platinumId,
      name: "platinum",
      threshold: 5000,
      pointsMultiplier: 2,
      birthdayBonus: 500,
      discountPercent: 15,
      freeDelivery: true,
      exclusiveProducts: true,
      earlyAccess: true,
      specialEvents: true,
      createdAt: new Date()
    });
    
    // Add some default rewards too
    this.setupDefaultLoyaltyRewards();
  }
  
  // Set up default loyalty rewards
  private setupDefaultLoyaltyRewards(): void {
    // Basic reward - 10% off
    const reward1Id = this.currentId.loyaltyRewards++;
    this.loyaltyRewards.set(reward1Id, {
      id: reward1Id,
      title: "10% Off Next Order",
      description: "Get 10% off your next purchase",
      pointsRequired: 500,
      icon: "discount",
      category: "discount",
      requiredTier: "bronze",
      createdAt: new Date()
    });
    
    // Mid-tier reward - Free product
    const reward2Id = this.currentId.loyaltyRewards++;
    this.loyaltyRewards.set(reward2Id, {
      id: reward2Id,
      title: "Free Pre-Roll",
      description: "Redeem for a free pre-roll with your next purchase",
      pointsRequired: 1000,
      icon: "spa",
      category: "product",
      requiredTier: "bronze",
      createdAt: new Date()
    });
    
    // Higher-tier reward - Exclusive merchandise
    const reward3Id = this.currentId.loyaltyRewards++;
    this.loyaltyRewards.set(reward3Id, {
      id: reward3Id,
      title: "Exclusive Merch",
      description: "GreenWave t-shirt or hat of your choice",
      pointsRequired: 2000,
      icon: "style",
      category: "product",
      requiredTier: "silver",
      createdAt: new Date()
    });
    
    // Gold tier reward - VIP package
    const reward4Id = this.currentId.loyaltyRewards++;
    this.loyaltyRewards.set(reward4Id, {
      id: reward4Id,
      title: "VIP Package",
      description: "Special monthly bundle with premium products",
      pointsRequired: 3500,
      icon: "star",
      category: "product",
      requiredTier: "gold",
      createdAt: new Date()
    });
    
    // Platinum tier reward - Private consultation
    const reward5Id = this.currentId.loyaltyRewards++;
    this.loyaltyRewards.set(reward5Id, {
      id: reward5Id,
      title: "Private Consultation",
      description: "One-on-one session with our cannabis expert",
      pointsRequired: 5000,
      icon: "psychology",
      category: "service",
      requiredTier: "platinum",
      createdAt: new Date()
    });
  }

  async createBlogComment(commentData: InsertBlogComment): Promise<BlogComment> {
    const id = this.currentId.blogComments++;
    const now = new Date();
    
    const comment: BlogComment = {
      id,
      ...commentData,
      createdAt: now
    };
    
    this.blogComments.set(id, comment);
    return comment;
  }
  
  async deleteBlogComment(id: number): Promise<boolean> {
    return this.blogComments.delete(id);
  }
  
  // Set up demo products
  private setupDemoProducts(categoryIds: number[]): void {
    // Add supplier user if we don't have one
    const demoSupplier = this.createUser({
      username: "greensupplier",
      email: "supplier@example.com",
      password: "password123",
      fullName: "Green Gardens Dispensary",
      userType: "SUPPLIER",
      businessName: "Green Gardens Dispensary"
    });
    
    // Flower products - Category 0
    this.createProduct({
      name: "OG Kush",
      description: "Classic strain with earthy pine and sour lemon scents with woody undertones",
      price: 45.99,
      image: "https://images.unsplash.com/photo-1603909223429-69bb7101f420?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
      category: "Flower",
      strain: "Hybrid",
      thcContent: 22.5,
      cbdContent: 0.1,
      effects: ["Relaxed", "Happy", "Euphoric"],
      flavors: ["Earthy", "Pine", "Woody"],
      supplierId: demoSupplier.id,
      featured: true
    });
    
    this.createProduct({
      name: "Blue Dream",
      description: "Sweet berry aroma with full-body relaxation and cerebral invigoration",
      price: 42.99,
      image: "https://images.unsplash.com/photo-1536062385159-aff8e0a64ce7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
      category: "Flower",
      strain: "Hybrid",
      thcContent: 18.0,
      cbdContent: 0.2,
      effects: ["Creative", "Uplifted", "Relaxed"],
      flavors: ["Berry", "Sweet", "Herbal"],
      supplierId: demoSupplier.id,
      featured: false
    });
    
    this.createProduct({
      name: "Sour Diesel",
      description: "Fast-acting strain with energizing, dreamy cerebral effects",
      price: 48.99,
      image: "https://pixabay.com/get/g36b33e20db9bdcb0ae671329bf2e326dd7d50e37dd8ec46d4f5e5cc47f7c1a08b94f60b93abbc7b3e33eba359e7e0e7b_1280.jpg",
      category: "Flower",
      strain: "Sativa",
      thcContent: 25.0,
      cbdContent: 0.2,
      effects: ["Energetic", "Happy", "Uplifted"],
      flavors: ["Diesel", "Earthy", "Pungent"],
      supplierId: demoSupplier.id,
      featured: true
    });
    
    // Pre-rolls - Category 1
    this.createProduct({
      name: "Gelato Pre-Roll 3-Pack",
      description: "Perfectly rolled Gelato joints, ideal for sharing",
      price: 24.99,
      image: "https://pixabay.com/get/g1c74e70ba7afd6ee8c3b714c2c6686c2f4ef08a2b3c5d1ee5bb0c7aec30d0c24e2a96c9f45eb8ded7d16f91dbc7c4c7a_1280.jpg",
      category: "Pre-Rolls",
      strain: "Hybrid",
      thcContent: 19.5,
      cbdContent: 0.1,
      effects: ["Relaxed", "Happy", "Creative"],
      flavors: ["Sweet", "Citrus", "Earthy"],
      supplierId: demoSupplier.id,
      featured: false
    });
    
    // Edibles - Category 2
    this.createProduct({
      name: "Tropical Gummies",
      description: "Delicious tropical flavored gummies, 10mg THC per piece",
      price: 28.99,
      image: "https://pixabay.com/get/g82c2de5f0faa9b8b5b1ba36e493daeb1f9b3c0e2d0abaf9df9c3f8033f3b825b97d18a02efc0d387c8e7b57a4c0f74dd_1280.jpg",
      category: "Edibles",
      strain: null,
      thcContent: 10.0,
      cbdContent: 1.0,
      effects: ["Long-lasting", "Body high", "Euphoric"],
      flavors: ["Tropical", "Sweet", "Fruity"],
      supplierId: demoSupplier.id,
      featured: true
    });
    
    // Concentrates - Category 3
    this.createProduct({
      name: "Premium Live Resin",
      description: "Full-spectrum concentrate with rich terpene profile",
      price: 54.99,
      image: "https://pixabay.com/get/gf75e36b72e81e82c2dc7fefecbd31f4a6a0dec9b2d64063a9dd4fcbce90cfb51e3a62bf65b37e4fd6ed73dd3dd80d4f21febaaa18536fcf48fb1b5851a0ee5d9_1280.jpg",
      category: "Concentrates",
      strain: "Hybrid",
      thcContent: 82.0,
      cbdContent: 0.5,
      effects: ["Potent", "Flavorful", "Immediate"],
      flavors: ["Citrus", "Fuel", "Pine"],
      supplierId: demoSupplier.id,
      featured: false
    });
    
    // Vapes - Category 4
    this.createProduct({
      name: "Sunset Sherbet Cartridge",
      description: "510-thread cartridge with full-spectrum oil",
      price: 39.99,
      image: "https://pixabay.com/get/gdd0a863f8d3b1b253bd71b500ce094f04c8292bfbac3c712588fddc99a52719e3d5a0ddf05ce9cedb74d395b568bfc522409041815928cd81962763580a14e82_1280.jpg",
      category: "Vapes",
      strain: "Hybrid",
      thcContent: 85.0,
      cbdContent: 0.0,
      effects: ["Smooth", "Flavorful", "Discreet"],
      flavors: ["Sweet", "Berry", "Candy"],
      supplierId: demoSupplier.id,
      featured: true
    });
  }
}

// Let's continue with the existing storage implementation

export class WordPressDbStorage {
  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async updateUser(id: number, userData: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(userData)
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // WordPress comments methods
  async getWpComments(wpPostId: number): Promise<WpCommentType[]> {
    const comments = await db.select({
      id: wpComments.id,
      userId: wpComments.userId,
      wpPostId: wpComments.wpPostId,
      content: wpComments.content,
      createdAt: wpComments.createdAt,
      updatedAt: wpComments.updatedAt
    })
    .from(wpComments)
    .where(eq(wpComments.wpPostId, wpPostId))
    .orderBy(desc(wpComments.createdAt));
    
    return comments;
  }

  async createWpComment(comment: { userId: number, wpPostId: number, content: string }): Promise<WpCommentType> {
    const [newComment] = await db.insert(wpComments)
      .values({
        userId: comment.userId,
        wpPostId: comment.wpPostId,
        content: comment.content
      })
      .returning();
    
    return newComment;
  }

  async updateWpComment(id: number, comment: { content: string }): Promise<WpCommentType | undefined> {
    const [updatedComment] = await db
      .update(wpComments)
      .set({
        content: comment.content,
        updatedAt: new Date()
      })
      .where(eq(wpComments.id, id))
      .returning();
    
    return updatedComment;
  }

  async deleteWpComment(id: number): Promise<boolean> {
    await db.delete(wpComments).where(eq(wpComments.id, id));
    return true;
  }

  // Reading history methods
  async getWpReadingHistory(userId: number): Promise<WpReadingHistoryType[]> {
    const history = await db.select({
      id: wpReadingHistory.id,
      userId: wpReadingHistory.userId,
      wpPostId: wpReadingHistory.wpPostId,
      readAt: wpReadingHistory.readAt
    })
    .from(wpReadingHistory)
    .where(eq(wpReadingHistory.userId, userId))
    .orderBy(desc(wpReadingHistory.readAt));
    
    return history;
  }

  async addWpReadingHistoryEntry(entry: { userId: number, wpPostId: number }): Promise<WpReadingHistoryType> {
    const [newEntry] = await db.insert(wpReadingHistory)
      .values({
        userId: entry.userId,
        wpPostId: entry.wpPostId
      })
      .returning();
    
    return newEntry;
  }

  // Favorites methods
  async getWpFavorites(userId: number): Promise<WpFavoriteType[]> {
    const favorites = await db.select({
      id: wpFavorites.id,
      userId: wpFavorites.userId,
      wpPostId: wpFavorites.wpPostId,
      addedAt: wpFavorites.addedAt
    })
    .from(wpFavorites)
    .where(eq(wpFavorites.userId, userId))
    .orderBy(desc(wpFavorites.addedAt));
    
    return favorites;
  }

  async addWpFavorite(favorite: { userId: number, wpPostId: number }): Promise<WpFavoriteType> {
    const [newFavorite] = await db.insert(wpFavorites)
      .values({
        userId: favorite.userId,
        wpPostId: favorite.wpPostId
      })
      .returning();
    
    return newFavorite;
  }

  async removeWpFavorite(userId: number, wpPostId: number): Promise<boolean> {
    await db.delete(wpFavorites)
      .where(
        and(
          eq(wpFavorites.userId, userId),
          eq(wpFavorites.wpPostId, wpPostId)
        )
      );
    return true;
  }

  // Category preferences methods
  async getWpCategoryPreferences(userId: number): Promise<WpCategoryPreferenceType[]> {
    const preferences = await db.select({
      id: wpCategoryPreferences.id,
      userId: wpCategoryPreferences.userId,
      wpCategoryId: wpCategoryPreferences.wpCategoryId,
      isPreferred: wpCategoryPreferences.isPreferred,
      updatedAt: wpCategoryPreferences.updatedAt
    })
    .from(wpCategoryPreferences)
    .where(eq(wpCategoryPreferences.userId, userId));
    
    return preferences;
  }

  async updateWpCategoryPreference(preference: { 
    userId: number, 
    wpCategoryId: number, 
    isPreferred: boolean 
  }): Promise<WpCategoryPreferenceType> {
    // Check if the preference exists
    const [existing] = await db.select()
      .from(wpCategoryPreferences)
      .where(
        and(
          eq(wpCategoryPreferences.userId, preference.userId),
          eq(wpCategoryPreferences.wpCategoryId, preference.wpCategoryId)
        )
      );

    if (existing) {
      const [updated] = await db
        .update(wpCategoryPreferences)
        .set({ 
          isPreferred: preference.isPreferred, 
          updatedAt: new Date() 
        })
        .where(eq(wpCategoryPreferences.id, existing.id))
        .returning();
      return updated;
    } else {
      const [newPreference] = await db.insert(wpCategoryPreferences)
        .values({
          userId: preference.userId,
          wpCategoryId: preference.wpCategoryId,
          isPreferred: preference.isPreferred
        })
        .returning();
      return newPreference;
    }
  }
}

// Create a hybrid storage solution that uses the database for WordPress features
// and in-memory storage for other functionality until we migrate everything
class HybridStorage implements IStorage {
  private wpDbStorage: WordPressDbStorage;
  private memStorage: MemStorage;

  constructor() {
    this.wpDbStorage = new WordPressDbStorage();
    this.memStorage = new MemStorage();
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.wpDbStorage.getUser(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return this.wpDbStorage.getUserByUsername(username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return this.wpDbStorage.getUserByEmail(email);
  }

  async createUser(user: InsertUser): Promise<User> {
    return this.wpDbStorage.createUser(user);
  }

  async updateUser(id: number, user: Partial<InsertUser>): Promise<User | undefined> {
    return this.wpDbStorage.updateUser(id, user);
  }
  
  // WordPress integration methods
  async getWpComments(wpPostId: number): Promise<WpCommentType[]> {
    return this.wpDbStorage.getWpComments(wpPostId);
  }
  
  async createWpComment(comment: { userId: number, wpPostId: number, content: string }): Promise<WpCommentType> {
    return this.wpDbStorage.createWpComment(comment);
  }
  
  async updateWpComment(id: number, comment: { content: string }): Promise<WpCommentType | undefined> {
    return this.wpDbStorage.updateWpComment(id, comment);
  }
  
  async deleteWpComment(id: number): Promise<boolean> {
    return this.wpDbStorage.deleteWpComment(id);
  }
  
  async getWpReadingHistory(userId: number): Promise<WpReadingHistoryType[]> {
    return this.wpDbStorage.getWpReadingHistory(userId);
  }
  
  async addWpReadingHistoryEntry(entry: { userId: number, wpPostId: number }): Promise<WpReadingHistoryType> {
    return this.wpDbStorage.addWpReadingHistoryEntry(entry);
  }
  
  async getWpFavorites(userId: number): Promise<WpFavoriteType[]> {
    return this.wpDbStorage.getWpFavorites(userId);
  }
  
  async addWpFavorite(favorite: { userId: number, wpPostId: number }): Promise<WpFavoriteType> {
    return this.wpDbStorage.addWpFavorite(favorite);
  }
  
  async removeWpFavorite(userId: number, wpPostId: number): Promise<boolean> {
    return this.wpDbStorage.removeWpFavorite(userId, wpPostId);
  }
  
  async getWpCategoryPreferences(userId: number): Promise<WpCategoryPreferenceType[]> {
    return this.wpDbStorage.getWpCategoryPreferences(userId);
  }
  
  async updateWpCategoryPreference(preference: { userId: number, wpCategoryId: number, isPreferred: boolean }): Promise<WpCategoryPreferenceType> {
    return this.wpDbStorage.updateWpCategoryPreference(preference);
  }

  // For all the other methods, delegate to memStorage
  async getProduct(id: number): Promise<Product | undefined> {
    return this.memStorage.getProduct(id);
  }

  async getProducts(filters?: { category?: string, featured?: boolean, supplierId?: number }): Promise<Product[]> {
    return this.memStorage.getProducts(filters);
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    return this.memStorage.createProduct(product);
  }

  async updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product | undefined> {
    return this.memStorage.updateProduct(id, product);
  }

  async deleteProduct(id: number): Promise<boolean> {
    return this.memStorage.deleteProduct(id);
  }

  async getPersonalizedRecommendations(userId: number, limit?: number): Promise<Product[]> {
    return this.memStorage.getPersonalizedRecommendations(userId, limit);
  }

  async getCategories(): Promise<Category[]> {
    return this.memStorage.getCategories();
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    return this.memStorage.getCategoryBySlug(slug);
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    return this.memStorage.createCategory(category);
  }

  async getOrder(id: number): Promise<Order | undefined> {
    return this.memStorage.getOrder(id);
  }

  async getOrdersByUser(userId: number): Promise<Order[]> {
    return this.memStorage.getOrdersByUser(userId);
  }

  async getOrdersBySupplier(supplierId: number): Promise<Order[]> {
    return this.memStorage.getOrdersBySupplier(supplierId);
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    return this.memStorage.createOrder(order);
  }

  async updateOrderStatus(id: number, status: string): Promise<Order | undefined> {
    return this.memStorage.updateOrderStatus(id, status);
  }

  async getOrderItems(orderId: number): Promise<OrderItem[]> {
    return this.memStorage.getOrderItems(orderId);
  }

  async createOrderItem(orderItem: InsertOrderItem): Promise<OrderItem> {
    return this.memStorage.createOrderItem(orderItem);
  }

  async getUserLoyalty(userId: number): Promise<Loyalty | undefined> {
    return this.memStorage.getUserLoyalty(userId);
  }

  async createUserLoyalty(loyalty: InsertLoyalty): Promise<Loyalty> {
    return this.memStorage.createUserLoyalty(loyalty);
  }

  async updateUserLoyalty(userId: number, points: number): Promise<Loyalty | undefined> {
    return this.memStorage.updateUserLoyalty(userId, points);
  }

  async updateUserLifetimePoints(userId: number, points: number): Promise<Loyalty | undefined> {
    return this.memStorage.updateUserLifetimePoints(userId, points);
  }

  async updateUserTier(userId: number, tier: string): Promise<Loyalty | undefined> {
    return this.memStorage.updateUserTier(userId, tier);
  }

  async getLoyaltyTiers(): Promise<LoyaltyTier[]> {
    return this.memStorage.getLoyaltyTiers();
  }

  async getLoyaltyTier(id: number): Promise<LoyaltyTier | undefined> {
    return this.memStorage.getLoyaltyTier(id);
  }

  async getLoyaltyTierByName(name: string): Promise<LoyaltyTier | undefined> {
    return this.memStorage.getLoyaltyTierByName(name);
  }

  async createLoyaltyTier(tier: InsertLoyaltyTier): Promise<LoyaltyTier> {
    return this.memStorage.createLoyaltyTier(tier);
  }

  async updateLoyaltyTier(id: number, tier: Partial<InsertLoyaltyTier>): Promise<LoyaltyTier | undefined> {
    return this.memStorage.updateLoyaltyTier(id, tier);
  }

  async getLoyaltyRewards(): Promise<LoyaltyReward[]> {
    return this.memStorage.getLoyaltyRewards();
  }

  async getLoyaltyRewardsByTier(tier: string): Promise<LoyaltyReward[]> {
    return this.memStorage.getLoyaltyRewardsByTier(tier);
  }

  async getLoyaltyReward(id: number): Promise<LoyaltyReward | undefined> {
    return this.memStorage.getLoyaltyReward(id);
  }

  async createLoyaltyReward(reward: InsertLoyaltyReward): Promise<LoyaltyReward> {
    return this.memStorage.createLoyaltyReward(reward);
  }

  async getUserRewards(userId: number): Promise<UserReward[]> {
    return this.memStorage.getUserRewards(userId);
  }

  async redeemUserReward(userId: number, rewardId: number): Promise<UserReward | undefined> {
    return this.memStorage.redeemUserReward(userId, rewardId);
  }

  async createUserReward(userReward: InsertUserReward): Promise<UserReward> {
    return this.memStorage.createUserReward(userReward);
  }

  async getRadioChannels(): Promise<RadioChannel[]> {
    return this.memStorage.getRadioChannels();
  }

  async getRadioChannel(id: number): Promise<RadioChannel | undefined> {
    return this.memStorage.getRadioChannel(id);
  }

  async createRadioChannel(channel: InsertRadioChannel): Promise<RadioChannel> {
    return this.memStorage.createRadioChannel(channel);
  }

  async getTracks(channelId?: number): Promise<Track[]> {
    return this.memStorage.getTracks(channelId);
  }

  async getTrack(id: number): Promise<Track | undefined> {
    return this.memStorage.getTrack(id);
  }

  async createTrack(track: InsertTrack): Promise<Track> {
    return this.memStorage.createTrack(track);
  }

  async getVideos(filters?: { featured?: boolean }): Promise<Video[]> {
    return this.memStorage.getVideos(filters);
  }

  async getVideo(id: number): Promise<Video | undefined> {
    return this.memStorage.getVideo(id);
  }

  async createVideo(video: InsertVideo): Promise<Video> {
    return this.memStorage.createVideo(video);
  }

  async updateVideoViews(id: number): Promise<Video | undefined> {
    return this.memStorage.updateVideoViews(id);
  }

  async getUserNotifications(userId: number): Promise<Notification[]> {
    return this.memStorage.getUserNotifications(userId);
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    return this.memStorage.createNotification(notification);
  }

  async markNotificationAsRead(id: number): Promise<Notification | undefined> {
    return this.memStorage.markNotificationAsRead(id);
  }

  async markAllNotificationsAsRead(userId: number): Promise<boolean> {
    return this.memStorage.markAllNotificationsAsRead(userId);
  }

  async getAnalytics(supplierId: number, date: Date): Promise<Analytics | undefined> {
    return this.memStorage.getAnalytics(supplierId, date);
  }

  async createAnalytics(analytics: InsertAnalytics): Promise<Analytics> {
    return this.memStorage.createAnalytics(analytics);
  }

  async updateAnalytics(id: number, data: Partial<InsertAnalytics>): Promise<Analytics | undefined> {
    return this.memStorage.updateAnalytics(id, data);
  }

  async getInventoryAlerts(supplierId: number): Promise<InventoryAlert[]> {
    return this.memStorage.getInventoryAlerts(supplierId);
  }

  async createInventoryAlert(alert: InsertInventoryAlert): Promise<InventoryAlert> {
    return this.memStorage.createInventoryAlert(alert);
  }

  async resolveInventoryAlert(id: number): Promise<InventoryAlert | undefined> {
    return this.memStorage.resolveInventoryAlert(id);
  }

  async getBlogPost(id: number): Promise<BlogPost | undefined> {
    return this.memStorage.getBlogPost(id);
  }

  async getBlogPostBySlug(slug: string): Promise<BlogPost | undefined> {
    return this.memStorage.getBlogPostBySlug(slug);
  }

  async getBlogPosts(filters?: { category?: string, featured?: boolean, authorId?: number }): Promise<BlogPost[]> {
    return this.memStorage.getBlogPosts(filters);
  }

  async createBlogPost(post: InsertBlogPost): Promise<BlogPost> {
    return this.memStorage.createBlogPost(post);
  }

  async updateBlogPost(id: number, post: Partial<InsertBlogPost>): Promise<BlogPost | undefined> {
    return this.memStorage.updateBlogPost(id, post);
  }

  async deleteBlogPost(id: number): Promise<boolean> {
    return this.memStorage.deleteBlogPost(id);
  }

  async getBlogComments(blogPostId: number): Promise<BlogComment[]> {
    return this.memStorage.getBlogComments(blogPostId);
  }

  async createBlogComment(comment: InsertBlogComment): Promise<BlogComment> {
    return this.memStorage.createBlogComment(comment);
  }

  async deleteBlogComment(id: number): Promise<boolean> {
    return this.memStorage.deleteBlogComment(id);
  }

  // Add WordPress-specific methods that bypass memStorage
  async getWpComments(wpPostId: number): Promise<any[]> {
    return this.wpDbStorage.getWpComments(wpPostId);
  }

  async createWpComment(comment: any): Promise<any> {
    return this.wpDbStorage.createWpComment(comment);
  }

  async updateWpComment(id: number, comment: any): Promise<any> {
    return this.wpDbStorage.updateWpComment(id, comment);
  }

  async deleteWpComment(id: number): Promise<boolean> {
    return this.wpDbStorage.deleteWpComment(id);
  }

  async getWpReadingHistory(userId: number): Promise<any[]> {
    return this.wpDbStorage.getWpReadingHistory(userId);
  }

  async addWpReadingHistoryEntry(entry: any): Promise<any> {
    return this.wpDbStorage.addWpReadingHistoryEntry(entry);
  }

  async getWpFavorites(userId: number): Promise<any[]> {
    return this.wpDbStorage.getWpFavorites(userId);
  }

  async addWpFavorite(favorite: any): Promise<any> {
    return this.wpDbStorage.addWpFavorite(favorite);
  }

  async removeWpFavorite(userId: number, wpPostId: number): Promise<boolean> {
    return this.wpDbStorage.removeWpFavorite(userId, wpPostId);
  }

  async getWpCategoryPreferences(userId: number): Promise<any[]> {
    return this.wpDbStorage.getWpCategoryPreferences(userId);
  }

  async updateWpCategoryPreference(preference: any): Promise<any> {
    return this.wpDbStorage.updateWpCategoryPreference(preference);
  }
}

export const storage = new HybridStorage();
