/**
 * Headset Analytics Service
 * 
 * This service handles communication with the Headset API for retrieving
 * analytics and market insights for dispensary suppliers.
 */

import axios from 'axios';

class HeadsetService {
  private apiKey: string;
  private baseUrl: string;
  
  constructor() {
    this.apiKey = process.env.HEADSET_API_KEY || '';
    this.baseUrl = 'https://api.headset.io/v1';
  }
  
  /**
   * Get sales data from Headset
   */
  async getSalesData(supplierId: number, period: string = 'week') {
    try {
      if (!this.apiKey) {
        console.warn('Headset API key not found. Using dummy data.');
        return this.getDummySalesData(period);
      }
      
      const response = await axios.get(`${this.baseUrl}/sales`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        params: {
          period,
          supplierId
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Error fetching Headset sales data:', error);
      return this.getDummySalesData(period);
    }
  }
  
  /**
   * Get market insights from Headset
   */
  async getMarketInsights(supplierId: number) {
    try {
      if (!this.apiKey) {
        console.warn('Headset API key not found. Using dummy data.');
        return this.getDummyMarketInsights();
      }
      
      const response = await axios.get(`${this.baseUrl}/insights`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        params: {
          supplierId
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Error fetching Headset market insights:', error);
      return this.getDummyMarketInsights();
    }
  }
  
  /**
   * Get product performance from Headset
   */
  async getProductPerformance(supplierId: number) {
    try {
      if (!this.apiKey) {
        console.warn('Headset API key not found. Using dummy data.');
        return this.getDummyProductPerformance();
      }
      
      const response = await axios.get(`${this.baseUrl}/products/performance`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        params: {
          supplierId
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Error fetching Headset product performance:', error);
      return this.getDummyProductPerformance();
    }
  }
  
  /**
   * Provides dummy sales data for development purposes
   */
  private getDummySalesData(period: string) {
    if (period === 'week') {
      return {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        values: [4200, 3800, 4500, 5200, 4800, 6100, 5500],
        average: 4871.43,
        total: 34100
      };
    } else if (period === 'month') {
      return {
        labels: Array.from({ length: 30 }, (_, i) => `${i + 1}`),
        values: Array.from({ length: 30 }, () => Math.floor(Math.random() * 2000) + 3000),
        average: 4250.67,
        total: 127520
      };
    } else {
      return {
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        values: [120000, 125000, 130000, 128000, 135000, 142000, 148000, 152000, 145000, 138000, 155000, 160000],
        average: 139833.33,
        total: 1678000
      };
    }
  }
  
  /**
   * Provides dummy market insights for development purposes
   */
  private getDummyMarketInsights() {
    return {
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
  }
  
  /**
   * Provides dummy product performance data for development purposes
   */
  private getDummyProductPerformance() {
    return {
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
  }
}

export const headsetService = new HeadsetService();
