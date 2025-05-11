import {
  users, User, InsertUser,
  products, Product, InsertProduct,
  categories, Category, InsertCategory,
  orders, Order, InsertOrder,
  orderItems, OrderItem, InsertOrderItem,
  loyalty, Loyalty, InsertLoyalty,
  loyaltyRewards, LoyaltyReward, InsertLoyaltyReward,
  userRewards, UserReward, InsertUserReward,
  radioChannels, RadioChannel, InsertRadioChannel,
  tracks, Track, InsertTrack,
  videos, Video, InsertVideo,
  notifications, Notification, InsertNotification,
  analytics, Analytics, InsertAnalytics,
  inventoryAlerts, InventoryAlert, InsertInventoryAlert,
  blogPosts, BlogPost, InsertBlogPost,
  blogComments, BlogComment, InsertBlogComment
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<InsertUser>): Promise<User | undefined>;

  // Products
  getProduct(id: number): Promise<Product | undefined>;
  getProducts(filters?: { category?: string, featured?: boolean, supplierId?: number }): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: number): Promise<boolean>;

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

  // Loyalty Rewards
  getLoyaltyRewards(): Promise<LoyaltyReward[]>;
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
    this.users = new Map();
    this.products = new Map();
    this.categories = new Map();
    this.orders = new Map();
    this.orderItems = new Map();
    this.loyalties = new Map();
    this.loyaltyRewards = new Map();
    this.userRewards = new Map();
    this.radioChannels = new Map();
    this.tracks = new Map();
    this.videos = new Map();
    this.notifications = new Map();
    this.analyticsData = new Map();
    this.inventoryAlerts = new Map();
    this.blogPosts = new Map();
    this.blogComments = new Map();

    this.currentId = {
      users: 1,
      products: 1,
      categories: 1,
      orders: 1,
      orderItems: 1,
      loyalties: 1,
      loyaltyRewards: 1,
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

  private initializeDemoData() {
    // Add initial categories
    const categoryIds = [
      this.createCategory({ name: "Flower", slug: "flower" }).id,
      this.createCategory({ name: "Pre-Rolls", slug: "pre-rolls" }).id,
      this.createCategory({ name: "Edibles", slug: "edibles" }).id,
      this.createCategory({ name: "Concentrates", slug: "concentrates" }).id,
      this.createCategory({ name: "Vapes", slug: "vapes" }).id
    ];

    // Add initial loyalty rewards
    this.createLoyaltyReward({
      title: "10% Off Next Order",
      description: "Get 10% off your next purchase",
      pointsRequired: 500,
      icon: "card_giftcard",
      active: true
    });

    this.createLoyaltyReward({
      title: "Free Pre-Roll",
      description: "Redeem for a free pre-roll with your next purchase",
      pointsRequired: 1000,
      icon: "card_giftcard",
      active: true
    });

    this.createLoyaltyReward({
      title: "Exclusive Merch",
      description: "GreenWave t-shirt or hat",
      pointsRequired: 2500,
      icon: "card_giftcard",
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

  async createUserLoyalty(loyaltyData: InsertLoyalty): Promise<Loyalty> {
    const id = this.currentId.loyalties++;
    const now = new Date();
    const loyalty: Loyalty = {
      ...loyaltyData,
      id,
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
    
    // Update tier based on points
    if (updatedLoyalty.points >= 5000) {
      updatedLoyalty.tier = "platinum";
    } else if (updatedLoyalty.points >= 2500) {
      updatedLoyalty.tier = "gold";
    } else if (updatedLoyalty.points >= 1000) {
      updatedLoyalty.tier = "silver";
    } else {
      updatedLoyalty.tier = "bronze";
    }
    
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

  async createLoyaltyReward(rewardData: InsertLoyaltyReward): Promise<LoyaltyReward> {
    const id = this.currentId.loyaltyRewards++;
    const reward: LoyaltyReward = {
      ...rewardData,
      id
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
}

export const storage = new MemStorage();
