import api from "./api";

interface WeedmapsProduct {
  id: string;
  name: string;
  category: string;
  strain: string;
  thc_content: number;
  cbd_content: number;
  price: number;
  description: string;
  image: string;
  effects: string[];
  flavors: string[];
}

interface WeedmapsMenu {
  products: WeedmapsProduct[];
}

/**
 * Weedmaps client for interacting with Weedmaps API data
 */
class WeedmapsClient {
  private cache: {
    menu: WeedmapsMenu | null;
    lastFetched: number;
  };
  
  constructor() {
    this.cache = {
      menu: null,
      lastFetched: 0
    };
  }
  
  /**
   * Get menu data from Weedmaps API
   * Uses cache if data was fetched within the last 5 minutes
   */
  async getMenu(): Promise<WeedmapsMenu> {
    const now = Date.now();
    const cacheExpiry = 5 * 60 * 1000; // 5 minutes
    
    if (this.cache.menu && now - this.cache.lastFetched < cacheExpiry) {
      return this.cache.menu;
    }
    
    try {
      const menuData = await api.getWeedmapsMenu();
      this.cache.menu = menuData;
      this.cache.lastFetched = now;
      return menuData;
    } catch (error) {
      console.error("Error fetching Weedmaps menu:", error);
      throw error;
    }
  }
  
  /**
   * Get products filtered by category
   */
  async getProductsByCategory(category: string): Promise<WeedmapsProduct[]> {
    const menu = await this.getMenu();
    return menu.products.filter(product => 
      product.category.toLowerCase() === category.toLowerCase()
    );
  }
  
  /**
   * Get product by ID
   */
  async getProductById(id: string): Promise<WeedmapsProduct | undefined> {
    const menu = await this.getMenu();
    return menu.products.find(product => product.id === id);
  }
  
  /**
   * Search products by name or description
   */
  async searchProducts(query: string): Promise<WeedmapsProduct[]> {
    const menu = await this.getMenu();
    const lowerQuery = query.toLowerCase();
    
    return menu.products.filter(product => 
      product.name.toLowerCase().includes(lowerQuery) ||
      product.description.toLowerCase().includes(lowerQuery)
    );
  }
  
  /**
   * Filter products by multiple criteria
   */
  async filterProducts(filters: {
    category?: string;
    strain?: string;
    minThc?: number;
    maxThc?: number;
    minPrice?: number;
    maxPrice?: number;
    effects?: string[];
  }): Promise<WeedmapsProduct[]> {
    const menu = await this.getMenu();
    
    return menu.products.filter(product => {
      // Filter by category
      if (filters.category && product.category !== filters.category) {
        return false;
      }
      
      // Filter by strain
      if (filters.strain && product.strain !== filters.strain) {
        return false;
      }
      
      // Filter by THC content
      if (filters.minThc !== undefined && product.thc_content < filters.minThc) {
        return false;
      }
      if (filters.maxThc !== undefined && product.thc_content > filters.maxThc) {
        return false;
      }
      
      // Filter by price
      if (filters.minPrice !== undefined && product.price < filters.minPrice) {
        return false;
      }
      if (filters.maxPrice !== undefined && product.price > filters.maxPrice) {
        return false;
      }
      
      // Filter by effects
      if (filters.effects && filters.effects.length > 0) {
        // Product must have at least one of the specified effects
        const hasMatchingEffect = filters.effects.some(effect => 
          product.effects.includes(effect)
        );
        if (!hasMatchingEffect) {
          return false;
        }
      }
      
      return true;
    });
  }
  
  /**
   * Get unique strains from menu
   */
  async getStrains(): Promise<string[]> {
    const menu = await this.getMenu();
    
    const strains = new Set<string>();
    menu.products.forEach(product => {
      if (product.strain) {
        strains.add(product.strain);
      }
    });
    
    return Array.from(strains);
  }
  
  /**
   * Get unique effects from menu
   */
  async getEffects(): Promise<string[]> {
    const menu = await this.getMenu();
    
    const effects = new Set<string>();
    menu.products.forEach(product => {
      product.effects.forEach(effect => {
        effects.add(effect);
      });
    });
    
    return Array.from(effects);
  }
  
  /**
   * Get unique flavors from menu
   */
  async getFlavors(): Promise<string[]> {
    const menu = await this.getMenu();
    
    const flavors = new Set<string>();
    menu.products.forEach(product => {
      product.flavors.forEach(flavor => {
        flavors.add(flavor);
      });
    });
    
    return Array.from(flavors);
  }
}

export const weedmapsClient = new WeedmapsClient();
export default weedmapsClient;
