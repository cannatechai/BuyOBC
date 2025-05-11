/**
 * Weedmaps API Service
 * 
 * This service handles communication with the Weedmaps API for retrieving
 * dispensary menu and product information.
 */

import axios from 'axios';

class WeedmapsService {
  private apiKey: string;
  private baseUrl: string;
  
  constructor() {
    this.apiKey = process.env.WEEDMAPS_API_KEY || '';
    this.baseUrl = 'https://api-g.weedmaps.com/v1';
  }
  
  /**
   * Get menu items from Weedmaps
   */
  async getMenu() {
    try {
      if (!this.apiKey) {
        console.warn('Weedmaps API key not found. Using dummy data.');
        return this.getDummyMenu();
      }
      
      const response = await axios.get(`${this.baseUrl}/dispensary/menu`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Error fetching Weedmaps menu:', error);
      return this.getDummyMenu();
    }
  }
  
  /**
   * Get product details from Weedmaps
   */
  async getProduct(weedmapsId: string) {
    try {
      if (!this.apiKey) {
        console.warn('Weedmaps API key not found. Using dummy data.');
        return this.getDummyProduct();
      }
      
      const response = await axios.get(`${this.baseUrl}/products/${weedmapsId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Error fetching Weedmaps product:', error);
      return this.getDummyProduct();
    }
  }
  
  /**
   * Provides dummy menu data for development purposes
   */
  private getDummyMenu() {
    return {
      products: [
        {
          id: "wm-1",
          name: "Purple Punch",
          category: "Flower",
          strain: "Indica",
          thc_content: 18.5,
          cbd_content: 0.1,
          price: 35.00,
          description: "Relaxing, euphoric effects",
          image: "https://images.unsplash.com/photo-1603386329225-868f9b1ee6c9?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
          effects: ["Relaxing", "Euphoric"],
          flavors: ["Berry", "Grape", "Sweet"]
        },
        {
          id: "wm-2",
          name: "Blue Dream",
          category: "Pre-Rolls",
          strain: "Hybrid",
          thc_content: 20.0,
          cbd_content: 0.2,
          price: 28.00,
          description: "Balanced, creative high",
          image: "https://pixabay.com/get/g160eec45d9f233ddf4aa9fdc2454c7284d1ed75c16255da3643e216ab3c162c905e1c2b3962429d1af664c5f318d3bbdeea779727d85028af31db77e3755f97e_1280.jpg",
          effects: ["Creative", "Balanced"],
          flavors: ["Blueberry", "Sweet", "Herbal"]
        },
        {
          id: "wm-3",
          name: "Fruit Chews",
          category: "Edibles",
          strain: "Edible",
          thc_content: 10.0,
          cbd_content: 0.0,
          price: 22.00,
          description: "10mg THC per piece",
          image: "https://pixabay.com/get/gc6a2ca36873132c9a210c29043ae99c1c75da35f2e65eaf3486d10f61132b747a519d6eebfcb0d57ca0f30d19514fc562690a1174f81ea17a7dafb4748dad2bf_1280.jpg",
          effects: ["Long-lasting", "Body high"],
          flavors: ["Tropical", "Sweet", "Fruity"]
        },
        {
          id: "wm-4",
          name: "Tangerine Dream",
          category: "Vapes",
          strain: "Sativa",
          thc_content: 85.0,
          cbd_content: 0.0,
          price: 45.00,
          description: "Energetic, citrus notes",
          image: "https://pixabay.com/get/gdd0a863f8d3b1b253bd71b500ce094f04c8292bfbac3c712588fddc99a52719e3d5a0ddf05ce9cedb74d395b568bfc522409041815928cd81962763580a14e82_1280.jpg",
          effects: ["Energetic", "Uplifting"],
          flavors: ["Citrus", "Sweet", "Tropical"]
        },
        {
          id: "wm-5",
          name: "Northern Lights Premium",
          category: "Flower",
          strain: "Indica",
          thc_content: 22.0,
          cbd_content: 0.1,
          price: 42.00,
          description: "Award-winning indica strain with calming effects",
          image: "https://images.unsplash.com/photo-1603909223429-69bb7101f420?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
          effects: ["Relaxing", "Sleepy", "Euphoric"],
          flavors: ["Earthy", "Pine", "Sweet"]
        }
      ]
    };
  }
  
  /**
   * Provides dummy product data for development purposes
   */
  private getDummyProduct() {
    return {
      id: "wm-1",
      name: "Purple Punch",
      category: "Flower",
      strain: "Indica",
      thc_content: 18.5,
      cbd_content: 0.1,
      price: 35.00,
      description: "Relaxing, euphoric effects",
      image: "https://images.unsplash.com/photo-1603386329225-868f9b1ee6c9?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      effects: ["Relaxing", "Euphoric"],
      flavors: ["Berry", "Grape", "Sweet"]
    };
  }
}

export const weedmapsService = new WeedmapsService();
