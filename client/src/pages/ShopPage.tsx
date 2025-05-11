import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Layout from "@/components/Layout";
import CategoryTabs from "@/components/Consumer/CategoryTabs";
import ProductGrid from "@/components/Consumer/ProductGrid";
import { weedmapsClient } from "@/lib/weedmapsClient";
import api from "@/lib/api";

export default function ShopPage() {
  const [selectedCategory, setSelectedCategory] = useState("flower");
  
  // Fetch Weedmaps menu for integration
  const { data: weedmapsMenu, isLoading: isLoadingWeedmaps } = useQuery({
    queryKey: ['/api/weedmaps/menu'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  
  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
  };
  
  return (
    <Layout activeTab="shop">
      <div className="pt-4">
        <h1 className="text-2xl font-heading font-bold px-4 mb-4">Shop Products</h1>
        
        <div className="mb-4 px-4">
          <div className="relative">
            <input
              type="search"
              placeholder="Search products..."
              className="w-full p-3 pl-10 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <span className="material-icons absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              search
            </span>
          </div>
        </div>
        
        <CategoryTabs onCategoryChange={handleCategoryChange} />
        
        {isLoadingWeedmaps ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <ProductGrid category={selectedCategory} />
        )}
        
        <div className="px-4 py-6">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <h2 className="font-heading font-bold text-lg mb-3">Weedmaps Integration</h2>
            <p className="text-sm text-neutral-dark/70 mb-4">
              Browse our complete menu on Weedmaps for more product information, reviews, and availability.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <a 
                href="/weedmaps" 
                className="block w-full py-3 text-center bg-primary text-white font-medium rounded-lg hover:bg-primary-light transition"
              >
                View Full Menu
              </a>
              <a 
                href="https://oklahomasbest.wm.store" 
                target="_blank" 
                rel="noopener noreferrer"
                className="block w-full py-3 text-center bg-white border border-primary text-primary font-medium rounded-lg hover:bg-neutral-50 transition"
              >
                Open in Weedmaps
              </a>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
