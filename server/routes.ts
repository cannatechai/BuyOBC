import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { ZodError } from "zod";
import { WebSocketServer } from "ws";
import axios from "axios";
import { 
  insertUserSchema, 
  insertProductSchema,
  insertOrderSchema,
  insertOrderItemSchema,
  insertNotificationSchema,
  insertLoyaltyRewardSchema
} from "@shared/schema";
import { fromZodError } from "zod-validation-error";
import { weedmapsService } from "./services/weedmapsService";
import { headsetService } from "./services/headsetService";
import { firebaseService } from "./services/firebaseService";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // Initialize WebSocket server for real-time updates with a specific path
  // to avoid conflict with Vite's HMR websocket
  const wss = new WebSocketServer({ 
    server: httpServer,
    path: '/ws'  // Set a specific path for our WebSockets
  });
  
  wss.on("connection", (ws) => {
    console.log("New WebSocket connection established");
    
    ws.on("message", (message) => {
      console.log("Received message: %s", message);
      
      // Check if the connection is still open before sending
      if (ws.readyState === 1) { // WebSocket.OPEN
        ws.send(JSON.stringify({
          type: "acknowledgment",
          message: "Message received"
        }));
      }
    });
    
    ws.on("close", () => {
      console.log("WebSocket connection closed");
    });
    
    ws.on("error", (error) => {
      console.error("WebSocket error:", error);
    });
  });

  // Middleware to handle errors
  const handleErrors = (err: Error, res: Response) => {
    console.error("API Error:", err);
    
    if (err instanceof ZodError) {
      return res.status(400).json({ 
        error: "Validation Error", 
        details: fromZodError(err)
      });
    }
    
    return res.status(500).json({ 
      error: "Internal Server Error", 
      message: err.message 
    });
  };

  // Authentication Routes
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
      }
      
      const user = await storage.getUserByEmail(email);
      
      if (!user || user.password !== password) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      // For demo purposes, we're not implementing real authentication
      // In a real application, we would use JWT or session-based auth
      return res.json({ user: { 
        id: user.id, 
        email: user.email, 
        username: user.username,
        fullName: user.fullName,
        userType: user.userType,
        location: user.location,
        businessName: user.businessName
      }});
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(409).json({ error: "User already exists" });
      }
      
      const user = await storage.createUser(userData);
      
      // Create loyalty account for consumer users
      if (userData.userType === "consumer") {
        await storage.createUserLoyalty({
          userId: user.id,
          points: 0,
          tier: "bronze"
        });
      }
      
      return res.status(201).json({ 
        user: { 
          id: user.id, 
          email: user.email, 
          username: user.username,
          fullName: user.fullName,
          userType: user.userType,
          location: user.location,
          businessName: user.businessName
        } 
      });
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    // In a real app, this would invalidate the user's session/token
    res.json({ success: true });
  });

  // Product Routes
  app.get("/api/products", async (req: Request, res: Response) => {
    try {
      const { category, featured } = req.query;
      const filters: { category?: string; featured?: boolean } = {};
      
      if (category) filters.category = category as string;
      if (featured !== undefined) filters.featured = featured === "true";
      
      const products = await storage.getProducts(filters);
      res.json(products);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.get("/api/products/featured", async (req: Request, res: Response) => {
    try {
      const featuredProducts = await storage.getProducts({ featured: true });
      res.json(featuredProducts);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });
  
  app.get("/api/products/recommendations", async (req: Request, res: Response) => {
    try {
      // For this demo, we'll use a hardcoded userId since we don't have session
      // In a real app, we would get the user from session
      // const userId = req.session?.userId;
      const userId = 1; // Using demo user
      
      // Get limit parameter with default of 5
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 5;
      
      // Get personalized recommendations
      const recommendations = await storage.getPersonalizedRecommendations(userId, limit);
      res.json(recommendations);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.get("/api/products/categories", async (req: Request, res: Response) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.get("/api/products/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const product = await storage.getProduct(id);
      
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      
      res.json(product);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.post("/api/products", async (req: Request, res: Response) => {
    try {
      const productData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(productData);
      res.status(201).json(product);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.put("/api/products/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const productData = req.body;
      
      const product = await storage.updateProduct(id, productData);
      
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      
      res.json(product);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.delete("/api/products/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteProduct(id);
      
      if (!success) {
        return res.status(404).json({ error: "Product not found" });
      }
      
      res.json({ success });
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  // Weedmaps Integration
  app.get("/api/weedmaps/menu", async (req: Request, res: Response) => {
    try {
      const menu = await weedmapsService.getMenu();
      res.json(menu);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  // Order Routes
  app.get("/api/orders", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.query.userId as string);
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }
      
      const orders = await storage.getOrdersByUser(userId);
      res.json(orders);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.post("/api/orders", async (req: Request, res: Response) => {
    try {
      const orderData = insertOrderSchema.parse(req.body.order);
      const orderItemsData = req.body.items;
      
      if (!orderItemsData || !Array.isArray(orderItemsData) || orderItemsData.length === 0) {
        return res.status(400).json({ error: "Order items are required" });
      }
      
      const order = await storage.createOrder(orderData);
      
      // Create order items
      const orderItems = [];
      for (const item of orderItemsData) {
        const orderItem = await storage.createOrderItem({
          ...item,
          orderId: order.id
        });
        orderItems.push(orderItem);
      }
      
      // Create notification for user
      await storage.createNotification({
        userId: orderData.userId,
        title: "Order Placed",
        message: `Your order #${order.id} has been placed successfully.`,
        read: false,
        type: "order"
      });
      
      // Update user loyalty points - this is the POS integration
      const loyalty = await storage.getUserLoyalty(orderData.userId);
      if (loyalty) {
        // Get the tier information for multiplier
        const userTier = await storage.getLoyaltyTierByName(loyalty.tier);
        
        // Calculate base points (10 points for every $1 spent)
        const basePoints = Math.floor(orderData.total * 10);
        
        // Apply tier multiplier if available
        const pointsMultiplier = userTier?.pointsMultiplier || 1;
        const pointsEarned = Math.floor(basePoints * pointsMultiplier);
        
        // Update current and lifetime points
        await storage.updateUserLoyalty(orderData.userId, pointsEarned);
        await storage.updateUserLifetimePoints(orderData.userId, pointsEarned);
        
        // Check if user has advanced to a new tier after this purchase
        const updatedLoyalty = await storage.getUserLoyalty(orderData.userId);
        
        // Create notification about points earned
        let notificationMessage = `You earned ${pointsEarned} points from your purchase! Your tier multiplier: ${pointsMultiplier}x`;
        
        // If the tier has changed, add a tier upgrade notification
        if (updatedLoyalty && updatedLoyalty.tier !== loyalty.tier) {
          const newTier = await storage.getLoyaltyTierByName(updatedLoyalty.tier);
          notificationMessage += ` Congratulations! You've advanced to ${updatedLoyalty.tier} tier!`;
          
          // Create special tier upgrade notification
          await storage.createNotification({
            userId: orderData.userId,
            title: `Tier Upgraded to ${updatedLoyalty.tier}!`,
            message: `You've upgraded to ${updatedLoyalty.tier} tier and unlocked new benefits! Your new points multiplier: ${newTier?.pointsMultiplier}x`,
            read: false,
            type: "loyalty"
          });
        }
        
        // Create points earned notification
        await storage.createNotification({
          userId: orderData.userId,
          title: "Loyalty Points Earned",
          message: notificationMessage,
          read: false,
          type: "loyalty"
        });
      } else {
        // Create loyalty account for user if it doesn't exist
        await storage.createUserLoyalty({
          userId: orderData.userId,
          points: Math.floor(orderData.total * 10),
          tier: "bronze",
          lifetimePoints: Math.floor(orderData.total * 10)
        });
        
        // Create welcome to loyalty notification
        await storage.createNotification({
          userId: orderData.userId,
          title: "Welcome to GreenWave Rewards!",
          message: "You've been enrolled in our loyalty program. Earn points with every purchase and unlock exclusive rewards!",
          read: false,
          type: "loyalty"
        });
      }
      
      // Send push notification if FCM token exists
      const user = await storage.getUser(orderData.userId);
      if (user?.fcmToken) {
        await firebaseService.sendPushNotification(
          user.fcmToken,
          "Order Placed",
          `Your order #${order.id} has been placed successfully.`
        );
      }
      
      res.status(201).json({ order, items: orderItems });
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.get("/api/orders/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const order = await storage.getOrder(id);
      
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      const orderItems = await storage.getOrderItems(id);
      
      res.json({ order, items: orderItems });
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.patch("/api/orders/:id/status", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const { status } = req.body;
      
      if (!status) {
        return res.status(400).json({ error: "Status is required" });
      }
      
      const order = await storage.updateOrderStatus(id, status);
      
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      // Create notification for user
      await storage.createNotification({
        userId: order.userId,
        title: "Order Updated",
        message: `Your order #${order.id} has been updated to ${status}.`,
        read: false,
        type: "order"
      });
      
      // Send push notification if FCM token exists
      const user = await storage.getUser(order.userId);
      if (user?.fcmToken) {
        await firebaseService.sendPushNotification(
          user.fcmToken,
          "Order Updated",
          `Your order #${order.id} has been updated to ${status}.`
        );
      }
      
      res.json(order);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  // Loyalty Routes
  app.get("/api/loyalty/user", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.query.userId as string);
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }
      
      // For demo purposes, create a mock response
      const userLoyalty = {
        id: 1,
        userId: userId,
        points: 750,
        lifetimePoints: 2750,
        tier: 'Silver',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      return res.json(userLoyalty);
      
      // Get tier details
      const userTier = await storage.getLoyaltyTierByName(userLoyalty.tier);
      
      // Calculate progress to next tier
      const tiers = await storage.getLoyaltyTiers();
      const sortedTiers = tiers.sort((a, b) => a.threshold - b.threshold);
      const currentTierIndex = sortedTiers.findIndex(t => t.name.toLowerCase() === userLoyalty.tier.toLowerCase());
      
      let nextTier = currentTierIndex < sortedTiers.length - 1 ? sortedTiers[currentTierIndex + 1] : null;
      let pointsToNextTier = 0;
      
      if (nextTier) {
        pointsToNextTier = nextTier.threshold - (userLoyalty.lifetimePoints || 0);
        if (pointsToNextTier < 0) pointsToNextTier = 0;
      }
      
      // Calculate progress to next reward
      const rewards = await storage.getLoyaltyRewards();
      const sortedRewards = rewards.sort((a, b) => a.pointsRequired - b.pointsRequired);
      
      let nextReward = sortedRewards.find(r => r.pointsRequired > userLoyalty.points);
      let pointsToNextReward = 0;
      let nextRewardThreshold = 0;
      
      if (nextReward) {
        pointsToNextReward = nextReward.pointsRequired - userLoyalty.points;
        nextRewardThreshold = nextReward.pointsRequired;
      } else if (sortedRewards.length > 0) {
        // If user has enough points for all rewards, just use the highest one
        nextReward = sortedRewards[sortedRewards.length - 1];
        pointsToNextReward = 0;
        nextRewardThreshold = nextReward.pointsRequired;
      }
      
      // Get user's available rewards based on tier
      const userRewards = await storage.getUserRewards(userId);
      const availableRewards = sortedRewards
        .filter(reward => !reward.requiredTier || reward.requiredTier.toLowerCase() === userLoyalty.tier.toLowerCase())
        .map(reward => ({
          ...reward,
          available: userLoyalty.points >= reward.pointsRequired &&
            !userRewards.some(ur => ur.rewardId === reward.id && !ur.redeemed)
        }));
      
      res.json({
        ...userLoyalty,
        pointsToNextReward,
        nextRewardThreshold,
        tierDetails: userTier,
        nextTier: nextTier ? {
          name: nextTier.name,
          threshold: nextTier.threshold,
          pointsToNextTier
        } : null,
        availableRewards
      });
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });
  
  // Get available loyalty tiers
  app.get("/api/loyalty/tiers", async (req: Request, res: Response) => {
    try {
      // For demo purposes, create mock tier data
      const mockTiers = [
        {
          id: 1,
          name: 'Bronze',
          threshold: 0,
          pointsMultiplier: 1,
          birthdayBonus: 50,
          discountPercent: 5,
          freeDelivery: false,
          exclusiveProducts: false,
          earlyAccess: false,
          specialEvents: false
        },
        {
          id: 2,
          name: 'Silver',
          threshold: 1000,
          pointsMultiplier: 1.25,
          birthdayBonus: 100,
          discountPercent: 10,
          freeDelivery: true,
          exclusiveProducts: false,
          earlyAccess: false,
          specialEvents: false
        },
        {
          id: 3,
          name: 'Gold',
          threshold: 2500,
          pointsMultiplier: 1.5,
          birthdayBonus: 200,
          discountPercent: 15,
          freeDelivery: true,
          exclusiveProducts: true,
          earlyAccess: false,
          specialEvents: false
        },
        {
          id: 4,
          name: 'Platinum',
          threshold: 5000,
          pointsMultiplier: 2,
          birthdayBonus: 500,
          discountPercent: 20,
          freeDelivery: true,
          exclusiveProducts: true,
          earlyAccess: true,
          specialEvents: true
        }
      ];
      
      res.json(mockTiers);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });
  
  // Get rewards specific to a tier
  app.get("/api/loyalty/tiers/:tier/rewards", async (req: Request, res: Response) => {
    try {
      const tierName = req.params.tier;
      
      // For demo purposes, create mock rewards data
      const mockRewards = [
        {
          id: 1,
          title: '10% Off Next Purchase',
          description: 'Get 10% off your next purchase',
          pointsRequired: 200,
          category: 'Discount',
          icon: 'dollar',
          requiredTier: null,
          imageUrl: null,
          limited: false,
          active: true
        },
        {
          id: 2,
          title: 'Free Pre-Roll',
          description: 'Receive a free pre-roll with your next purchase',
          pointsRequired: 350,
          category: 'Product',
          icon: 'gift',
          requiredTier: null,
          imageUrl: null,
          limited: false,
          active: true
        },
        {
          id: 3,
          title: '15% Off Concentrates',
          description: 'Save 15% on any concentrate product',
          pointsRequired: 600,
          category: 'Discount',
          icon: 'percent',
          requiredTier: 'Silver',
          imageUrl: null,
          limited: false,
          active: true
        },
        {
          id: 4,
          title: 'Limited Edition Merch',
          description: 'Exclusive Oklahoma\'s Best merchandise',
          pointsRequired: 1000,
          category: 'Merchandise',
          icon: 'star',
          requiredTier: 'Gold',
          imageUrl: null,
          limited: true,
          active: true
        },
        {
          id: 5,
          title: 'Private Shopping Experience',
          description: 'Book a private, after-hours shopping experience',
          pointsRequired: 2000,
          category: 'Experience',
          icon: 'vip',
          requiredTier: 'Platinum',
          imageUrl: null,
          limited: true,
          active: true
        }
      ];
      
      // Filter rewards by tier
      const tiers = ['bronze', 'silver', 'gold', 'platinum'];
      const userTierIndex = tiers.indexOf(tierName.toLowerCase());
      
      const filteredRewards = mockRewards.filter(reward => {
        if (!reward.requiredTier) return true;
        const requiredTierIndex = tiers.indexOf(reward.requiredTier.toLowerCase());
        return userTierIndex >= requiredTierIndex;
      });
      
      res.json(filteredRewards);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.post("/api/loyalty/redeem/:rewardId", async (req: Request, res: Response) => {
    try {
      const rewardId = parseInt(req.params.rewardId);
      const userId = parseInt(req.body.userId);
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }
      
      const userLoyalty = await storage.getUserLoyalty(userId);
      
      if (!userLoyalty) {
        return res.status(404).json({ error: "Loyalty account not found" });
      }
      
      const reward = await storage.getLoyaltyReward(rewardId);
      
      if (!reward) {
        return res.status(404).json({ error: "Reward not found" });
      }
      
      if (userLoyalty.points < reward.pointsRequired) {
        return res.status(400).json({ error: "Not enough points to redeem this reward" });
      }
      
      // Deduct points
      await storage.updateUserLoyalty(userId, -reward.pointsRequired);
      
      // Create user reward
      const userReward = await storage.createUserReward({
        userId,
        rewardId,
        redeemed: false
      });
      
      // Create notification
      await storage.createNotification({
        userId,
        title: "Reward Redeemed",
        message: `You have successfully redeemed ${reward.title}.`,
        read: false,
        type: "system"
      });
      
      res.json({
        success: true,
        userReward
      });
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  // Radio Routes
  app.get("/api/radio/channels", async (req: Request, res: Response) => {
    try {
      const channels = await storage.getRadioChannels();
      res.json(channels);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.get("/api/radio/current", async (req: Request, res: Response) => {
    try {
      const channelId = req.query.channelId ? parseInt(req.query.channelId as string) : undefined;
      
      const tracks = await storage.getTracks(channelId);
      
      if (tracks.length === 0) {
        return res.status(404).json({ error: "No tracks found for this channel" });
      }
      
      // For simplicity, just return the first track as current
      const currentTrack = tracks[0];
      
      res.json({
        currentTrack,
        channelId: channelId || currentTrack.channelId
      });
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  // Video Routes
  app.get("/api/videos/featured", async (req: Request, res: Response) => {
    try {
      const featuredVideos = await storage.getVideos({ featured: true });
      res.json(featuredVideos);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.get("/api/videos", async (req: Request, res: Response) => {
    try {
      const videos = await storage.getVideos();
      res.json(videos);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.get("/api/videos/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const video = await storage.getVideo(id);
      
      if (!video) {
        return res.status(404).json({ error: "Video not found" });
      }
      
      // Increment view count
      await storage.updateVideoViews(id);
      
      res.json(video);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  // Notification Routes
  app.get("/api/notifications", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.query.userId as string);
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }
      
      const notifications = await storage.getUserNotifications(userId);
      res.json(notifications);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.post("/api/notifications", async (req: Request, res: Response) => {
    try {
      const notificationData = insertNotificationSchema.parse(req.body);
      const notification = await storage.createNotification(notificationData);
      
      // Send push notification if FCM token exists
      const user = await storage.getUser(notificationData.userId);
      if (user?.fcmToken) {
        await firebaseService.sendPushNotification(
          user.fcmToken,
          notification.title,
          notification.message
        );
      }
      
      res.status(201).json(notification);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.patch("/api/notifications/:id/read", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const notification = await storage.markNotificationAsRead(id);
      
      if (!notification) {
        return res.status(404).json({ error: "Notification not found" });
      }
      
      res.json(notification);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.post("/api/notifications/mark-all-read", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.body.userId);
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }
      
      await storage.markAllNotificationsAsRead(userId);
      res.json({ success: true });
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  // Supplier Routes
  app.get("/api/supplier/products", async (req: Request, res: Response) => {
    try {
      const supplierId = parseInt(req.query.supplierId as string);
      
      if (!supplierId) {
        return res.status(400).json({ error: "Supplier ID is required" });
      }
      
      const products = await storage.getProducts({ supplierId });
      res.json(products);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.get("/api/supplier/products/top", async (req: Request, res: Response) => {
    try {
      const supplierId = parseInt(req.query.supplierId as string);
      
      if (!supplierId) {
        return res.status(400).json({ error: "Supplier ID is required" });
      }
      
      // For demo, we'll just return all products and sort them
      // In a real app, this would use sales data to determine top products
      const products = await storage.getProducts({ supplierId });
      
      // Mock sales data for sorting
      const productsWithSales = products.map(product => ({
        ...product,
        salesCount: Math.floor(Math.random() * 2000) + 100
      }));
      
      const topProducts = productsWithSales
        .sort((a, b) => b.salesCount - a.salesCount)
        .slice(0, 5);
      
      res.json(topProducts);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.get("/api/supplier/orders/recent", async (req: Request, res: Response) => {
    try {
      const supplierId = parseInt(req.query.supplierId as string);
      
      if (!supplierId) {
        return res.status(400).json({ error: "Supplier ID is required" });
      }
      
      const orders = await storage.getOrdersBySupplier(supplierId);
      
      // Sort by most recent and limit to 5
      const recentOrders = orders
        .sort((a, b) => {
          // Handle potential null values
          const dateA = a.createdAt || new Date(0);
          const dateB = b.createdAt || new Date(0);
          return dateB.getTime() - dateA.getTime();
        })
        .slice(0, 5);
      
      res.json(recentOrders);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.get("/api/supplier/analytics/summary", async (req: Request, res: Response) => {
    try {
      const supplierId = parseInt(req.query.supplierId as string);
      
      if (!supplierId) {
        return res.status(400).json({ error: "Supplier ID is required" });
      }
      
      // Get today's analytics or create default
      const today = new Date();
      const analytics = await storage.getAnalytics(supplierId, today) || {
        id: 0,
        supplierId,
        date: today,
        totalSales: 4285.00,
        orders: 57,
        avgOrderValue: 75.18,
        headsetData: null
      };
      
      // Get yesterday's analytics for comparison
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayAnalytics = await storage.getAnalytics(supplierId, yesterday) || {
        id: 0,
        supplierId,
        date: yesterday,
        totalSales: 3950.25,
        orders: 50,
        avgOrderValue: 76.80,
        headsetData: null
      };
      
      // Calculate changes
      const salesChange = ((analytics.totalSales - yesterdayAnalytics.totalSales) / yesterdayAnalytics.totalSales) * 100;
      const ordersChange = ((analytics.orders - yesterdayAnalytics.orders) / yesterdayAnalytics.orders) * 100;
      const avgOrderValueChange = ((analytics.avgOrderValue - yesterdayAnalytics.avgOrderValue) / yesterdayAnalytics.avgOrderValue) * 100;
      
      // Get total inventory count
      const products = await storage.getProducts({ supplierId });
      const inventoryItems = products.length;
      
      res.json({
        totalSales: `$${analytics.totalSales.toFixed(2)}`,
        orders: analytics.orders,
        avgOrderValue: `$${analytics.avgOrderValue.toFixed(2)}`,
        inventoryItems,
        salesChange: parseFloat(salesChange.toFixed(1)),
        ordersChange: parseFloat(ordersChange.toFixed(1)),
        avgOrderValueChange: parseFloat(avgOrderValueChange.toFixed(1)),
        inventoryChange: 0
      });
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.get("/api/supplier/analytics/sales", async (req: Request, res: Response) => {
    try {
      const supplierId = parseInt(req.query.supplierId as string);
      const period = req.query.period as string || "week";
      
      if (!supplierId) {
        return res.status(400).json({ error: "Supplier ID is required" });
      }
      
      // In a real app, we would query sales data for the given period
      // For demo, we'll use mock data
      
      let chartData;
      
      if (period === "week") {
        chartData = {
          period: "week",
          labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon", "Tue"],
          values: [40, 65, 45, 70, 90, 80, 60, 85, 75]
        };
      } else if (period === "month") {
        chartData = {
          period: "month",
          labels: Array.from({ length: 30 }, (_, i) => `${i + 1}`),
          values: Array.from({ length: 30 }, () => Math.floor(Math.random() * 90) + 10)
        };
      } else if (period === "year") {
        chartData = {
          period: "year",
          labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
          values: [50, 65, 75, 60, 70, 85, 80, 70, 65, 75, 80, 90]
        };
      }
      
      // Integrate with Headset analytics if available
      const headsetData = await headsetService.getSalesData(supplierId, period);
      
      if (headsetData) {
        // Merge Headset data with our data
        chartData = { ...chartData, headsetData };
      }
      
      res.json(chartData);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.get("/api/supplier/inventory/alerts", async (req: Request, res: Response) => {
    try {
      const supplierId = parseInt(req.query.supplierId as string);
      
      if (!supplierId) {
        return res.status(400).json({ error: "Supplier ID is required" });
      }
      
      const alerts = await storage.getInventoryAlerts(supplierId);
      
      // Format alerts for display
      const formattedAlerts = alerts.map(alert => {
        let iconColor = alert.type === "low-stock" ? "text-error" : "text-warning";
        let icon = alert.type === "low-stock" ? "warning" : "schedule";
        
        return {
          ...alert,
          title: alert.type === "low-stock" ? "Low Stock Alert" : "Expiration Alert",
          description: alert.message,
          icon,
          iconColor
        };
      });
      
      res.json(formattedAlerts);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.post("/api/supplier/inventory/alerts/:id/restock", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const alert = await storage.resolveInventoryAlert(id);
      
      if (!alert) {
        return res.status(404).json({ error: "Alert not found" });
      }
      
      // In a real app, we might trigger a restock order here
      // For demo, just mark the alert as resolved
      
      res.json({ success: true });
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  app.post("/api/supplier/inventory/alerts/:id/view", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const alert = await storage.resolveInventoryAlert(id);
      
      if (!alert) {
        return res.status(404).json({ error: "Alert not found" });
      }
      
      res.json({ success: true });
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  // Push Notification Registration
  app.post("/api/push/register", async (req: Request, res: Response) => {
    try {
      const { userId, fcmToken } = req.body;
      
      if (!userId || !fcmToken) {
        return res.status(400).json({ error: "User ID and FCM token are required" });
      }
      
      // Update user with FCM token
      const user = await storage.updateUser(userId, { fcmToken });
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      res.json({ success: true });
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  // Blog Routes - Integrated with WordPress API
  app.get("/api/blog/posts", async (req: Request, res: Response) => {
    try {
      const category = req.query.category as string;
      const perPage = req.query.per_page ? parseInt(req.query.per_page as string) : 10;
      const page = req.query.page ? parseInt(req.query.page as string) : 1;
      const include_featured_media = req.query.include_featured_media === "true";
      
      // WordPress API URL
      let apiUrl = `https://oklahomas.best/wp-json/wp/v2/posts?per_page=${perPage}&page=${page}`;
      
      // Add featured media embed if requested
      if (include_featured_media) {
        apiUrl += "&_embed";
      }
      
      // Add category filter if specified
      if (category && !isNaN(parseInt(category))) {
        apiUrl += `&categories=${category}`;
      }
      
      const response = await axios.get(apiUrl);
      res.json(response.data);
    } catch (err) {
      console.error("WordPress API error:", err);
      handleErrors(err as Error, res);
    }
  });
  
  app.get("/api/blog/posts/featured", async (req: Request, res: Response) => {
    try {
      // We'll define featured posts as the most recent 3 posts
      const apiUrl = "https://oklahomas.best/wp-json/wp/v2/posts?per_page=3&_embed";
      const response = await axios.get(apiUrl);
      res.json(response.data);
    } catch (err) {
      console.error("WordPress API error:", err);
      handleErrors(err as Error, res);
    }
  });
  
  app.get("/api/blog/posts/:slug", async (req: Request, res: Response) => {
    try {
      const { slug } = req.params;
      const apiUrl = `https://oklahomas.best/wp-json/wp/v2/posts?slug=${slug}&_embed`;
      
      const response = await axios.get(apiUrl);
      
      if (!response.data || response.data.length === 0) {
        return res.status(404).json({ error: "Blog post not found" });
      }
      
      // WordPress API returns an array even for a single post by slug
      res.json(response.data[0]);
    } catch (err) {
      console.error("WordPress API error:", err);
      handleErrors(err as Error, res);
    }
  });
  
  app.get("/api/blog/categories", async (req: Request, res: Response) => {
    try {
      const apiUrl = "https://oklahomas.best/wp-json/wp/v2/categories";
      const response = await axios.get(apiUrl);
      res.json(response.data);
    } catch (err) {
      console.error("WordPress API error:", err);
      handleErrors(err as Error, res);
    }
  });
  
  // WordPress Comments 
  app.get("/api/blog/posts/:postId/comments", async (req: Request, res: Response) => {
    try {
      const postId = parseInt(req.params.postId);
      if (isNaN(postId)) {
        return res.status(400).json({ error: "Invalid post ID" });
      }
      
      // First, try to get WordPress comments from our database
      if ('getWpComments' in storage) {
        const wpComments = await (storage as any).getWpComments(postId);
        if (wpComments && wpComments.length > 0) {
          return res.json(wpComments);
        }
      }
      
      // Fall back to regular blog comments if no WordPress comments exist
      const comments = await storage.getBlogComments(postId);
      res.json(comments);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });
  
  app.post("/api/blog/posts/:postId/comments", async (req: Request, res: Response) => {
    try {
      const postId = parseInt(req.params.postId);
      if (isNaN(postId)) {
        return res.status(400).json({ error: "Invalid post ID" });
      }
      
      const { userId, content } = req.body;
      
      // Validate required fields
      if (!userId || !content) {
        return res.status(400).json({ 
          error: "User ID and comment content are required" 
        });
      }
      
      // Use WordPress comments system if available
      if ('createWpComment' in storage) {
        const comment = await (storage as any).createWpComment({
          wpPostId: postId,
          userId: parseInt(userId),
          content
        });
        return res.status(201).json(comment);
      }
      
      // Fall back to regular blog comments
      const comment = await storage.createBlogComment({
        blogPostId: postId,
        userId: parseInt(userId),
        content
      });
      
      res.status(201).json(comment);
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });
  
  // User reading history for WordPress posts
  app.post("/api/blog/reading-history", async (req: Request, res: Response) => {
    try {
      const { userId, wpPostId } = req.body;
      
      if (!userId || !wpPostId) {
        return res.status(400).json({ 
          error: "User ID and WordPress post ID are required" 
        });
      }
      
      if ('addWpReadingHistoryEntry' in storage) {
        const entry = await (storage as any).addWpReadingHistoryEntry({
          userId: parseInt(userId),
          wpPostId: parseInt(wpPostId)
        });
        return res.status(201).json(entry);
      }
      
      res.status(501).json({ error: "Reading history not implemented" });
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });
  
  app.get("/api/blog/reading-history/:userId", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);
      
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }
      
      if ('getWpReadingHistory' in storage) {
        const history = await (storage as any).getWpReadingHistory(userId);
        return res.json(history);
      }
      
      res.status(501).json({ error: "Reading history not implemented" });
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });
  
  // User favorites for WordPress posts
  app.post("/api/blog/favorites", async (req: Request, res: Response) => {
    try {
      const { userId, wpPostId } = req.body;
      
      if (!userId || !wpPostId) {
        return res.status(400).json({ 
          error: "User ID and WordPress post ID are required" 
        });
      }
      
      if ('addWpFavorite' in storage) {
        const favorite = await (storage as any).addWpFavorite({
          userId: parseInt(userId),
          wpPostId: parseInt(wpPostId)
        });
        return res.status(201).json(favorite);
      }
      
      res.status(501).json({ error: "Favorites not implemented" });
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });
  
  app.delete("/api/blog/favorites/:userId/:wpPostId", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);
      const wpPostId = parseInt(req.params.wpPostId);
      
      if (isNaN(userId) || isNaN(wpPostId)) {
        return res.status(400).json({ error: "Invalid IDs" });
      }
      
      if ('removeWpFavorite' in storage) {
        await (storage as any).removeWpFavorite(userId, wpPostId);
        return res.json({ success: true });
      }
      
      res.status(501).json({ error: "Favorites not implemented" });
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });
  
  app.get("/api/blog/favorites/:userId", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);
      
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }
      
      if ('getWpFavorites' in storage) {
        const favorites = await (storage as any).getWpFavorites(userId);
        return res.json(favorites);
      }
      
      res.status(501).json({ error: "Favorites not implemented" });
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });
  
  // Category preferences
  app.post("/api/blog/category-preferences", async (req: Request, res: Response) => {
    try {
      const { userId, wpCategoryId, isPreferred } = req.body;
      
      if (!userId || !wpCategoryId || isPreferred === undefined) {
        return res.status(400).json({ 
          error: "User ID, WordPress category ID, and preference status are required" 
        });
      }
      
      if ('updateWpCategoryPreference' in storage) {
        const preference = await (storage as any).updateWpCategoryPreference({
          userId: parseInt(userId),
          wpCategoryId: parseInt(wpCategoryId),
          isPreferred: Boolean(isPreferred)
        });
        return res.status(201).json(preference);
      }
      
      res.status(501).json({ error: "Category preferences not implemented" });
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });
  
  app.get("/api/blog/category-preferences/:userId", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);
      
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }
      
      if ('getWpCategoryPreferences' in storage) {
        const preferences = await (storage as any).getWpCategoryPreferences(userId);
        return res.json(preferences);
      }
      
      res.status(501).json({ error: "Category preferences not implemented" });
    } catch (err) {
      handleErrors(err as Error, res);
    }
  });

  return httpServer;
}
