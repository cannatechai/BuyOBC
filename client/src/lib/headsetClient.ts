import api from "./api";

// Types for Headset data
interface HeadsetSalesData {
  labels: string[];
  values: number[];
  average: number;
  total: number;
}

interface HeadsetCategory {
  name: string;
  percentage: number;
}

interface HeadsetTrend {
  name: string;
  trend: "up" | "down" | "stable";
  percentage: number;
}

interface HeadsetCompetitor {
  salesRank: number;
  marketShare: number;
  growthRate: number;
}

interface HeadsetMarketInsights {
  topCategories: HeadsetCategory[];
  marketTrends: HeadsetTrend[];
  competitorComparison: HeadsetCompetitor;
}

interface HeadsetProductPerformance {
  name: string;
  units: number;
  revenue: number;
}

interface HeadsetCategoryBreakdown {
  category: string;
  percentage: number;
  revenue: number;
}

interface HeadsetProductAnalytics {
  topProducts: HeadsetProductPerformance[];
  categoryBreakdown: HeadsetCategoryBreakdown[];
  averageRating: number;
}

/**
 * Headset client for interacting with Headset analytics data
 */
class HeadsetClient {
  private supplierId: number | null = null;
  private cache: {
    salesData: {
      [period: string]: {
        data: HeadsetSalesData | null;
        lastFetched: number;
      }
    };
    marketInsights: {
      data: HeadsetMarketInsights | null;
      lastFetched: number;
    };
    productAnalytics: {
      data: HeadsetProductAnalytics | null;
      lastFetched: number;
    };
  };
  
  constructor() {
    this.cache = {
      salesData: {
        week: { data: null, lastFetched: 0 },
        month: { data: null, lastFetched: 0 },
        year: { data: null, lastFetched: 0 }
      },
      marketInsights: { data: null, lastFetched: 0 },
      productAnalytics: { data: null, lastFetched: 0 }
    };
  }
  
  /**
   * Set the supplier ID for all subsequent requests
   */
  setSupplier(supplierId: number) {
    this.supplierId = supplierId;
  }
  
  /**
   * Get sales data for the given period
   * Uses cache if data was fetched within the last 15 minutes
   */
  async getSalesData(period: string = 'week'): Promise<HeadsetSalesData> {
    if (!this.supplierId) {
      throw new Error("Supplier ID not set");
    }
    
    const now = Date.now();
    const cacheExpiry = 15 * 60 * 1000; // 15 minutes
    
    if (
      this.cache.salesData[period] && 
      this.cache.salesData[period].data && 
      now - this.cache.salesData[period].lastFetched < cacheExpiry
    ) {
      return this.cache.salesData[period].data!;
    }
    
    try {
      const salesData = await api.getSalesData(this.supplierId, period);
      
      this.cache.salesData[period] = {
        data: salesData,
        lastFetched: now
      };
      
      return salesData;
    } catch (error) {
      console.error(`Error fetching ${period} sales data:`, error);
      throw error;
    }
  }
  
  /**
   * Get market insights
   * Uses cache if data was fetched within the last 60 minutes
   */
  async getMarketInsights(): Promise<HeadsetMarketInsights> {
    if (!this.supplierId) {
      throw new Error("Supplier ID not set");
    }
    
    const now = Date.now();
    const cacheExpiry = 60 * 60 * 1000; // 60 minutes
    
    if (
      this.cache.marketInsights.data && 
      now - this.cache.marketInsights.lastFetched < cacheExpiry
    ) {
      return this.cache.marketInsights.data;
    }
    
    try {
      // For demo purposes, we'll use mock data
      // In a real app, we would call the API
      const marketInsights: HeadsetMarketInsights = {
        topCategories: [
          { name: "Flower", percentage: 42 },
          { name: "Vapes", percentage: 23 },
          { name: "Edibles", percentage: 18 },
          { name: "Concentrates", percentage: 12 },
          { name: "Pre-Rolls", percentage: 5 }
        ],
        marketTrends: [
          { name: "High THC Products", trend: "up", percentage: 8.5 },
          { name: "CBD Products", trend: "up", percentage: 12.3 },
          { name: "Tinctures", trend: "down", percentage: 3.7 },
          { name: "Topicals", trend: "stable", percentage: 0.2 }
        ],
        competitorComparison: {
          salesRank: 3,
          marketShare: 12.5,
          growthRate: 7.8
        }
      };
      
      this.cache.marketInsights = {
        data: marketInsights,
        lastFetched: now
      };
      
      return marketInsights;
    } catch (error) {
      console.error("Error fetching market insights:", error);
      throw error;
    }
  }
  
  /**
   * Get product analytics
   * Uses cache if data was fetched within the last 30 minutes
   */
  async getProductAnalytics(): Promise<HeadsetProductAnalytics> {
    if (!this.supplierId) {
      throw new Error("Supplier ID not set");
    }
    
    const now = Date.now();
    const cacheExpiry = 30 * 60 * 1000; // 30 minutes
    
    if (
      this.cache.productAnalytics.data && 
      now - this.cache.productAnalytics.lastFetched < cacheExpiry
    ) {
      return this.cache.productAnalytics.data;
    }
    
    try {
      // For demo purposes, we'll use mock data
      // In a real app, we would call the API
      const productAnalytics: HeadsetProductAnalytics = {
        topProducts: [
          { name: "OG Kush - Premium Flower", units: 1248, revenue: 56160 },
          { name: "Bliss Gummies - Tropical Mix", units: 986, revenue: 27608 },
          { name: "Elevate Cartridge - Pineapple", units: 743, revenue: 38636 },
          { name: "Purple Punch", units: 685, revenue: 23975 },
          { name: "Blue Dream", units: 542, revenue: 15176 }
        ],
        categoryBreakdown: [
          { category: "Flower", percentage: 45, revenue: 98230 },
          { category: "Edibles", percentage: 22, revenue: 48125 },
          { category: "Vapes", percentage: 18, revenue: 39420 },
          { category: "Concentrates", percentage: 10, revenue: 21900 },
          { category: "Pre-Rolls", percentage: 5, revenue: 10950 }
        ],
        averageRating: 4.7
      };
      
      this.cache.productAnalytics = {
        data: productAnalytics,
        lastFetched: now
      };
      
      return productAnalytics;
    } catch (error) {
      console.error("Error fetching product analytics:", error);
      throw error;
    }
  }
}

export const headsetClient = new HeadsetClient();
export default headsetClient;
