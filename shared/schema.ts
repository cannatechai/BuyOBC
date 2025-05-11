import { pgTable, text, serial, integer, boolean, timestamp, date, real, json } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User schema
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  fullName: text("full_name").notNull(),
  userType: text("user_type").notNull().default("consumer"), // consumer or supplier
  location: text("location"),
  businessName: text("business_name"),
  createdAt: timestamp("created_at").defaultNow(),
  fcmToken: text("fcm_token"), // For push notifications
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

// Products schema
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  price: real("price").notNull(),
  image: text("image").notNull(),
  category: text("category").notNull(),
  strain: text("strain"),
  thcContent: real("thc_content"),
  cbdContent: real("cbd_content"),
  effects: text("effects").array(),
  flavors: text("flavors").array(),
  quantity: integer("quantity").notNull().default(0),
  supplierId: integer("supplier_id").notNull().references(() => users.id),
  weedmapsId: text("weedmaps_id"),
  featured: boolean("featured").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
});

// Categories schema
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
});

export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
});

// Orders schema
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  total: real("total").notNull(),
  status: text("status").notNull().default("pending"), // pending, in-progress, completed, cancelled
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Order items schema
export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => orders.id),
  productId: integer("product_id").notNull().references(() => products.id),
  quantity: integer("quantity").notNull(),
  price: real("price").notNull(),
});

export const insertOrderItemSchema = createInsertSchema(orderItems).omit({
  id: true,
});

// Loyalty schema
export const loyalty = pgTable("loyalty", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id).unique(),
  points: integer("points").notNull().default(0),
  tier: text("tier").notNull().default("bronze"), // bronze, silver, gold, platinum
  lifetimePoints: integer("lifetime_points").notNull().default(0), // Total points earned (including spent)
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertLoyaltySchema = createInsertSchema(loyalty).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Loyalty tier benefits schema
export const loyaltyTiers = pgTable("loyalty_tiers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(), // bronze, silver, gold, platinum
  threshold: integer("threshold").notNull(), // Points required to reach this tier
  pointsMultiplier: real("points_multiplier").notNull().default(1), // 1x, 1.25x, 1.5x, 2x
  birthdayBonus: integer("birthday_bonus").notNull().default(0), // Birthday bonus points
  discountPercent: integer("discount_percent").notNull().default(0), // Percentage discount on purchases
  freeDelivery: boolean("free_delivery").notNull().default(false),
  exclusiveProducts: boolean("exclusive_products").notNull().default(false),
  earlyAccess: boolean("early_access").notNull().default(false),
  specialEvents: boolean("special_events").notNull().default(false),
});

export const insertLoyaltyTierSchema = createInsertSchema(loyaltyTiers).omit({
  id: true,
});

// Loyalty rewards schema
export const loyaltyRewards = pgTable("loyalty_rewards", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  pointsRequired: integer("points_required").notNull(),
  icon: text("icon").notNull(),
  requiredTier: text("required_tier"), // null means available to all tiers
  category: text("category").notNull().default("discount"), // discount, product, experience, exclusive
  limited: boolean("limited").default(false), // Limited time rewards
  imageUrl: text("image_url"), // Optional image for the reward
  active: boolean("active").notNull().default(true),
  validUntil: timestamp("valid_until"), // For limited time rewards
});

export const insertLoyaltyRewardSchema = createInsertSchema(loyaltyRewards).omit({
  id: true,
});

// User rewards schema (redeemed rewards)
export const userRewards = pgTable("user_rewards", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  rewardId: integer("reward_id").notNull().references(() => loyaltyRewards.id),
  redeemed: boolean("redeemed").notNull().default(false),
  redeemedAt: timestamp("redeemed_at"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserRewardSchema = createInsertSchema(userRewards).omit({
  id: true,
  createdAt: true,
});

// Radio channels schema
export const radioChannels = pgTable("radio_channels", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url").notNull(),
  streamUrl: text("stream_url").notNull(),
  active: boolean("active").notNull().default(true),
});

export const insertRadioChannelSchema = createInsertSchema(radioChannels).omit({
  id: true,
});

// Tracks schema
export const tracks = pgTable("tracks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  artist: text("artist").notNull(),
  duration: integer("duration").notNull(), // in seconds
  imageUrl: text("image_url").notNull(),
  audioUrl: text("audio_url").notNull(),
  channelId: integer("channel_id").references(() => radioChannels.id),
});

export const insertTrackSchema = createInsertSchema(tracks).omit({
  id: true,
});

// Videos schema
export const videos = pgTable("videos", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  duration: integer("duration").notNull(), // in seconds
  thumbnail: text("thumbnail").notNull(),
  videoUrl: text("video_url").notNull(),
  views: integer("views").notNull().default(0),
  publishedAt: timestamp("published_at").defaultNow(),
  channel: text("channel").notNull(),
  featured: boolean("featured").notNull().default(false),
});

export const insertVideoSchema = createInsertSchema(videos).omit({
  id: true,
  views: true,
});

// Notifications schema
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  message: text("message").notNull(),
  read: boolean("read").notNull().default(false),
  type: text("type").notNull(), // promo, order, system
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

// Analytics schema
export const analytics = pgTable("analytics", {
  id: serial("id").primaryKey(),
  supplierId: integer("supplier_id").notNull().references(() => users.id),
  date: date("date").notNull(),
  totalSales: real("total_sales").notNull().default(0),
  orders: integer("orders").notNull().default(0),
  avgOrderValue: real("avg_order_value").notNull().default(0),
  headsetData: json("headset_data"),
});

export const insertAnalyticsSchema = createInsertSchema(analytics).omit({
  id: true,
});

// Inventory alerts schema
export const inventoryAlerts = pgTable("inventory_alerts", {
  id: serial("id").primaryKey(),
  supplierId: integer("supplier_id").notNull().references(() => users.id),
  productId: integer("product_id").notNull().references(() => products.id),
  type: text("type").notNull(), // low-stock, expiration
  message: text("message").notNull(),
  resolved: boolean("resolved").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertInventoryAlertSchema = createInsertSchema(inventoryAlerts).omit({
  id: true,
  createdAt: true,
});

// Type exports
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;

export type Category = typeof categories.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;

export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;

export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;

export type Loyalty = typeof loyalty.$inferSelect;
export type InsertLoyalty = z.infer<typeof insertLoyaltySchema>;

export type LoyaltyReward = typeof loyaltyRewards.$inferSelect;
export type InsertLoyaltyReward = z.infer<typeof insertLoyaltyRewardSchema>;

export type LoyaltyTier = typeof loyaltyTiers.$inferSelect;
export type InsertLoyaltyTier = z.infer<typeof insertLoyaltyTierSchema>;

export type UserReward = typeof userRewards.$inferSelect;
export type InsertUserReward = z.infer<typeof insertUserRewardSchema>;

export type RadioChannel = typeof radioChannels.$inferSelect;
export type InsertRadioChannel = z.infer<typeof insertRadioChannelSchema>;

export type Track = typeof tracks.$inferSelect;
export type InsertTrack = z.infer<typeof insertTrackSchema>;

export type Video = typeof videos.$inferSelect;
export type InsertVideo = z.infer<typeof insertVideoSchema>;

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;

export type Analytics = typeof analytics.$inferSelect;
export type InsertAnalytics = z.infer<typeof insertAnalyticsSchema>;

// Blog posts schema
export const blogPosts = pgTable("blog_posts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  content: text("content").notNull(),
  excerpt: text("excerpt").notNull(),
  coverImage: text("cover_image").notNull(),
  author: text("author").notNull(),
  authorId: integer("author_id").references(() => users.id),
  category: text("category").notNull(),
  tags: text("tags").array(),
  featured: boolean("featured").default(false),
  readTime: integer("read_time").notNull(), // in minutes
  publishedAt: timestamp("published_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertBlogPostSchema = createInsertSchema(blogPosts).omit({
  id: true,
  publishedAt: true,
  updatedAt: true,
});

// Blog comments schema
export const blogComments = pgTable("blog_comments", {
  id: serial("id").primaryKey(),
  blogPostId: integer("blog_post_id").notNull().references(() => blogPosts.id),
  userId: integer("user_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBlogCommentSchema = createInsertSchema(blogComments).omit({
  id: true,
  createdAt: true,
});

export type InventoryAlert = typeof inventoryAlerts.$inferSelect;
export type InsertInventoryAlert = z.infer<typeof insertInventoryAlertSchema>;

export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogPost = z.infer<typeof insertBlogPostSchema>;

export type BlogComment = typeof blogComments.$inferSelect;
export type InsertBlogComment = z.infer<typeof insertBlogCommentSchema>;

// WordPress integration tables

// Comments on WordPress posts
export const wpComments = pgTable("wp_comments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  wpPostId: integer("wp_post_id").notNull(), // WordPress post ID
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertWpCommentSchema = createInsertSchema(wpComments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// User reading history
export const wpReadingHistory = pgTable("wp_reading_history", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  wpPostId: integer("wp_post_id").notNull(), // WordPress post ID
  readAt: timestamp("read_at").defaultNow(),
});

export const insertWpReadingHistorySchema = createInsertSchema(wpReadingHistory).omit({
  id: true,
  readAt: true,
});

// User favorite WordPress posts
export const wpFavorites = pgTable("wp_favorites", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  wpPostId: integer("wp_post_id").notNull(), // WordPress post ID
  addedAt: timestamp("added_at").defaultNow(),
});

export const insertWpFavoriteSchema = createInsertSchema(wpFavorites).omit({
  id: true,
  addedAt: true,
});

// WordPress category preferences
export const wpCategoryPreferences = pgTable("wp_category_preferences", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  wpCategoryId: integer("wp_category_id").notNull(), // WordPress category ID
  isPreferred: boolean("is_preferred").default(true).notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertWpCategoryPreferenceSchema = createInsertSchema(wpCategoryPreferences).omit({
  id: true,
  updatedAt: true,
});

// Types for WordPress integration
export type WpComment = typeof wpComments.$inferSelect;
export type InsertWpComment = z.infer<typeof insertWpCommentSchema>;

export type WpReadingHistory = typeof wpReadingHistory.$inferSelect;
export type InsertWpReadingHistory = z.infer<typeof insertWpReadingHistorySchema>;

export type WpFavorite = typeof wpFavorites.$inferSelect;
export type InsertWpFavorite = z.infer<typeof insertWpFavoriteSchema>;

export type WpCategoryPreference = typeof wpCategoryPreferences.$inferSelect;
export type InsertWpCategoryPreference = z.infer<typeof insertWpCategoryPreferenceSchema>;

// Database relations
import { relations } from "drizzle-orm";

export const usersRelations = relations(users, ({ many }) => ({
  wpComments: many(wpComments),
  wpReadingHistory: many(wpReadingHistory),
  wpFavorites: many(wpFavorites),
  wpCategoryPreferences: many(wpCategoryPreferences),
}));

export const wpCommentsRelations = relations(wpComments, ({ one }) => ({
  user: one(users, {
    fields: [wpComments.userId],
    references: [users.id],
  }),
}));

export const wpReadingHistoryRelations = relations(wpReadingHistory, ({ one }) => ({
  user: one(users, {
    fields: [wpReadingHistory.userId],
    references: [users.id],
  }),
}));

export const wpFavoritesRelations = relations(wpFavorites, ({ one }) => ({
  user: one(users, {
    fields: [wpFavorites.userId],
    references: [users.id],
  }),
}));

export const wpCategoryPreferencesRelations = relations(wpCategoryPreferences, ({ one }) => ({
  user: one(users, {
    fields: [wpCategoryPreferences.userId],
    references: [users.id],
  }),
}));
