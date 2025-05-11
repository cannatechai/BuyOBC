import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

interface Category {
  id: string;
  name: string;
}

interface CategoryTabsProps {
  onCategoryChange: (category: string) => void;
}

export default function CategoryTabs({ onCategoryChange }: CategoryTabsProps) {
  const [selectedCategory, setSelectedCategory] = useState("flower");
  
  // Fetch categories
  const { data: categories, isLoading } = useQuery({
    queryKey: ['/api/products/categories'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  
  // Placeholder categories if data is loading
  const placeholderCategories: Category[] = [
    { id: "flower", name: "Flower" },
    { id: "pre-rolls", name: "Pre-Rolls" },
    { id: "edibles", name: "Edibles" },
    { id: "concentrates", name: "Concentrates" },
    { id: "vapes", name: "Vapes" }
  ];
  
  const displayCategories = categories || placeholderCategories;
  
  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategory(categoryId);
    onCategoryChange(categoryId);
  };
  
  return (
    <section className="mb-2">
      <div className="border-b border-neutral flex whitespace-nowrap overflow-x-auto scrollbar-hide">
        {displayCategories.map((category) => (
          <button 
            key={category.id}
            className={`px-6 py-3 focus:outline-none relative text-sm font-medium transition ${
              category.id === selectedCategory ? "" : "opacity-70"
            }`}
            onClick={() => handleCategorySelect(category.id)}
          >
            <span className="font-medium">{category.name}</span>
            <div 
              className={`absolute bottom-0 left-0 right-0 h-0.5 bg-primary transform origin-bottom tab-indicator ${
                category.id === selectedCategory ? "scale-x-100" : "scale-x-0"
              }`}
            ></div>
          </button>
        ))}
      </div>
    </section>
  );
}
