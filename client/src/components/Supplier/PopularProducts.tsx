import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

interface Product {
  id: number;
  name: string;
  category: string;
  details: string;
  price: number;
  image: string;
  salesCount: number;
}

export default function PopularProducts() {
  // Fetch top products
  const { data: topProducts, isLoading } = useQuery({
    queryKey: ['/api/supplier/products/top'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  
  // Placeholder products
  const placeholderProducts: Product[] = [
    {
      id: 1,
      name: "OG Kush - Premium Flower",
      category: "Flower",
      details: "3.5g | Indica",
      price: 45,
      image: "https://pixabay.com/get/g14d74636c257b7806920fe4c75285e2099e7cf08af4926d5dfa55b4bd8866651623fd3d6076b4e8e53d5bf22dd55c83a56273ab32f4a5b65f98c9001fd7aac17_1280.jpg",
      salesCount: 1248
    },
    {
      id: 2,
      name: "Bliss Gummies - Tropical Mix",
      category: "Edibles",
      details: "100mg | 10pc | Edible",
      price: 28,
      image: "https://images.unsplash.com/photo-1590856029826-c7a73142bbf1?ixlib=rb-4.0.3&auto=format&fit=crop&w=80&h=80",
      salesCount: 986
    },
    {
      id: 3,
      name: "Elevate Cartridge - Pineapple",
      category: "Vapes",
      details: "1g | Hybrid | 85% THC",
      price: 52,
      image: "https://pixabay.com/get/gbbc7fd42ee37586a7c7abd0b4ce8c077ebace8dd127e6548950c818d7ba05fa2ebca88b8753bd8cd740a0c601cdc462f5f5e68da00ac5a4c217c441fe62b3b0e_1280.jpg",
      salesCount: 743
    }
  ];
  
  const products = topProducts || placeholderProducts;
  
  return (
    <section className="mb-6">
      <div className="flex justify-between items-center mb-3">
        <h2 className="font-heading font-bold text-lg">Top Selling Products</h2>
        <Link href="/inventory">
          <Button variant="link" className="text-primary text-sm">View All</Button>
        </Link>
      </div>
      
      <Card className="bg-white shadow-sm overflow-hidden">
        <CardContent className="p-0">
          <div className="divide-y divide-neutral">
            {products.map((product, index) => (
              <div key={product.id} className="flex items-center p-3">
                <span className="text-lg font-bold text-neutral-dark/50 mr-3">{index + 1}</span>
                <img 
                  src={product.image} 
                  alt={product.name} 
                  className="w-10 h-10 rounded object-cover mr-3" 
                />
                <div className="flex-1">
                  <h3 className="text-sm font-medium">{product.name}</h3>
                  <p className="text-xs text-neutral-dark/70">{product.details}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm">${product.price.toFixed(2)}</p>
                  <p className="text-xs text-success">{product.salesCount.toLocaleString()} sold</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
