import { useState } from "react";
import Layout from "@/components/Layout";
import FeaturedCarousel from "@/components/Consumer/FeaturedCarousel";
import CategoryTabs from "@/components/Consumer/CategoryTabs";
import ProductGrid from "@/components/Consumer/ProductGrid";
import MusicPlayer from "@/components/Consumer/MusicPlayer";
import LoyaltyWidget from "@/components/Consumer/LoyaltyWidget";
import VideoContentSection from "@/components/Consumer/VideoContentSection";

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState("flower");
  
  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
  };
  
  return (
    <Layout activeTab="home">
      <FeaturedCarousel />
      <CategoryTabs onCategoryChange={handleCategoryChange} />
      <ProductGrid category={selectedCategory} />
      <MusicPlayer />
      <LoyaltyWidget />
      <VideoContentSection />
    </Layout>
  );
}
