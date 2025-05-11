import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  strain: string;
  rating: number;
  effects: string[];
}

interface ProductGridProps {
  category: string;
}

export default function ProductGrid({ category }: ProductGridProps) {
  const { addItem } = useCart();
  const [showFilters, setShowFilters] = useState(false);
  const [selectedEffects, setSelectedEffects] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState([0, 100]);
  const [sort, setSort] = useState("popularity");
  
  // Fetch products based on category and filters
  const { data: products, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage } = useQuery({
    queryKey: ['/api/products', category, selectedEffects, priceRange, sort],
    staleTime: 60 * 1000, // 1 minute
  });
  
  // Placeholder products if data is loading
  const placeholderProducts: Product[] = [
    {
      id: 1,
      name: "Purple Punch",
      description: "Relaxing, euphoric effects",
      price: 35,
      image: "https://images.unsplash.com/photo-1603386329225-868f9b1ee6c9?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      category: "Flower",
      strain: "Indica",
      rating: 4.8,
      effects: ["Relaxing", "Euphoric"]
    },
    {
      id: 2,
      name: "Blue Dream",
      description: "Balanced, creative high",
      price: 28,
      image: "https://pixabay.com/get/g160eec45d9f233ddf4aa9fdc2454c7284d1ed75c16255da3643e216ab3c162c905e1c2b3962429d1af664c5f318d3bbdeea779727d85028af31db77e3755f97e_1280.jpg",
      category: "Pre-Rolls",
      strain: "Hybrid",
      rating: 4.6,
      effects: ["Creative", "Balanced"]
    },
    {
      id: 3,
      name: "Fruit Chews",
      description: "10mg THC per piece",
      price: 22,
      image: "https://pixabay.com/get/gc6a2ca36873132c9a210c29043ae99c1c75da35f2e65eaf3486d10f61132b747a519d6eebfcb0d57ca0f30d19514fc562690a1174f81ea17a7dafb4748dad2bf_1280.jpg",
      category: "Edibles",
      strain: "Edible",
      rating: 4.9,
      effects: ["Long-lasting", "Body high"]
    },
    {
      id: 4,
      name: "Tangerine Dream",
      description: "Energetic, citrus notes",
      price: 45,
      image: "https://pixabay.com/get/gdd0a863f8d3b1b253bd71b500ce094f04c8292bfbac3c712588fddc99a52719e3d5a0ddf05ce9cedb74d395b568bfc522409041815928cd81962763580a14e82_1280.jpg",
      category: "Vapes",
      strain: "Sativa",
      rating: 4.7,
      effects: ["Energetic", "Uplifting"]
    }
  ];
  
  const displayProducts = products || placeholderProducts;
  
  const handleQuickAddToCart = (product: Product) => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image: product.image,
      category: product.category,
      strain: product.strain
    });
  };
  
  const handleEffectToggle = (effect: string) => {
    setSelectedEffects(prevEffects => {
      if (prevEffects.includes(effect)) {
        return prevEffects.filter(e => e !== effect);
      } else {
        return [...prevEffects, effect];
      }
    });
  };
  
  const effects = ["Relaxing", "Energetic", "Creative", "Euphoric", "Focused", "Sleep", "Pain Relief"];
  
  return (
    <section className="px-4 pb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-heading font-bold text-lg">Popular Products</h2>
        <Sheet open={showFilters} onOpenChange={setShowFilters}>
          <SheetTrigger asChild>
            <Button variant="ghost" className="text-primary text-sm font-medium flex items-center h-8 px-2">
              Filter <span className="material-icons text-sm ml-1">tune</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-80">
            <SheetHeader>
              <SheetTitle>Filter Products</SheetTitle>
            </SheetHeader>
            
            <div className="py-4 space-y-6">
              <div>
                <h3 className="text-sm font-medium mb-3">Sort By</h3>
                <Select value={sort} onValueChange={setSort}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select sort option" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="popularity">Popularity</SelectItem>
                    <SelectItem value="price_low">Price: Low to High</SelectItem>
                    <SelectItem value="price_high">Price: High to Low</SelectItem>
                    <SelectItem value="rating">Highest Rated</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <h3 className="text-sm font-medium mb-3">Price Range</h3>
                <Slider 
                  value={priceRange}
                  min={0}
                  max={100}
                  step={1}
                  onValueChange={setPriceRange}
                  className="mb-2"
                />
                <div className="flex justify-between text-sm">
                  <span>${priceRange[0]}</span>
                  <span>${priceRange[1]}</span>
                </div>
              </div>
              
              <div>
                <h3 className="text-sm font-medium mb-3">Effects</h3>
                <div className="space-y-2">
                  {effects.map(effect => (
                    <div key={effect} className="flex items-center">
                      <Checkbox 
                        id={effect} 
                        checked={selectedEffects.includes(effect)} 
                        onCheckedChange={() => handleEffectToggle(effect)}
                      />
                      <Label htmlFor={effect} className="ml-2">
                        {effect}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="mt-auto flex space-x-2 pt-4">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => {
                  setSelectedEffects([]);
                  setPriceRange([0, 100]);
                  setSort("popularity");
                }}
              >
                Reset
              </Button>
              <SheetClose asChild>
                <Button className="flex-1">Apply</Button>
              </SheetClose>
            </div>
          </SheetContent>
        </Sheet>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        {displayProducts.map((product) => (
          <div key={product.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
            <img 
              src={product.image} 
              alt={product.name} 
              className="w-full h-36 object-cover" 
            />
            <div className="p-3">
              <div className="flex items-center space-x-1 mb-1">
                <span className="bg-accent/10 text-accent text-xs px-2 py-0.5 rounded">{product.strain}</span>
                <span className="text-xs text-success font-medium">★ {product.rating}</span>
              </div>
              <h3 className="font-medium text-sm mb-1">{product.name}</h3>
              <p className="text-xs text-neutral-dark/70 mb-2">{product.description}</p>
              <div className="flex justify-between items-center">
                <span className="font-bold text-sm">${product.price.toFixed(2)}</span>
                <button 
                  className="bg-primary h-8 w-8 rounded-full flex items-center justify-center"
                  onClick={() => handleQuickAddToCart(product)}
                >
                  <span className="material-icons text-white text-sm">add</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <Button 
        variant="outline"
        className="mt-6 w-full py-3 border border-primary text-primary font-medium rounded-lg hover:bg-primary/5"
        onClick={() => fetchNextPage()}
        disabled={!hasNextPage || isFetchingNextPage}
      >
        {isFetchingNextPage
          ? "Loading more..."
          : hasNextPage
          ? "View More Products"
          : "No more products"}
      </Button>
    </section>
  );
}
