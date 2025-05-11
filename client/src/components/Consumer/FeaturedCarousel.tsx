import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";

interface FeaturedItem {
  id: number;
  name: string;
  description: string;
  price: number;
  unit: string;
  image: string;
  tags: string[];
}

export default function FeaturedCarousel() {
  const { addItem } = useCart();
  
  // Fetch featured products
  const { data: featuredItems, isLoading, error } = useQuery({
    queryKey: ['/api/products/featured'],
    staleTime: 60 * 1000, // 1 minute
  });
  
  // For demo, we'll use a placeholder if data is loading
  const placeholderItem: FeaturedItem = {
    id: 1,
    name: "Northern Lights Premium",
    description: "Award-winning indica strain with calming effects",
    price: 42,
    unit: "3.5g",
    image: "https://images.unsplash.com/photo-1603909223429-69bb7101f420?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
    tags: ["NEW ARRIVAL", "HIGH THC"]
  };
  
  const currentItem = featuredItems?.[0] || placeholderItem;
  
  const handleAddToCart = () => {
    addItem({
      id: currentItem.id,
      name: currentItem.name,
      price: currentItem.price,
      quantity: 1,
      image: currentItem.image,
      category: "Featured"
    });
  };
  
  return (
    <section className="px-4 py-4">
      <h2 className="font-heading font-bold text-xl mb-3">Featured</h2>
      <div className="relative overflow-hidden rounded-xl">
        <img 
          src={currentItem.image} 
          alt={currentItem.name} 
          className="w-full h-48 object-cover rounded-xl" 
        />
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
          <div className="flex items-center space-x-2 mb-1">
            {currentItem.tags.map((tag, index) => (
              <span 
                key={index}
                className={`text-xs font-bold px-2 py-1 rounded ${
                  index === 0 
                    ? "bg-secondary text-neutral-darker" 
                    : "bg-primary-light text-white"
                }`}
              >
                {tag}
              </span>
            ))}
          </div>
          <h3 className="text-white font-heading font-semibold text-xl">{currentItem.name}</h3>
          <p className="text-white/90 text-sm mb-2">{currentItem.description}</p>
          <div className="flex justify-between items-center">
            <span className="text-white font-bold">${currentItem.price.toFixed(2)} | {currentItem.unit}</span>
            <Button 
              onClick={handleAddToCart}
              className="bg-secondary hover:bg-secondary-light text-neutral-darker font-medium rounded-full px-4 py-1.5 text-sm h-8"
            >
              Add to Cart
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
