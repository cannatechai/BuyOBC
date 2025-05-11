import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";

// Simple Product type definition instead of importing
interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  strain?: string | null;
  category: string;
  effects?: string[] | null;
}

const PersonalizedRecommendations = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  
  const { data: recommendations, isLoading, error } = useQuery<Product[]>({
    queryKey: ['/api/products/recommendations'],
    enabled: !!user // Only fetch if user is logged in
  });
  
  // If user is not logged in, don't show the component
  if (!user) {
    return null;
  }
  
  if (error) {
    console.error('Failed to fetch recommendations:', error);
    return null;
  }
  
  return (
    <div className="my-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-green-500 to-emerald-700 text-transparent bg-clip-text">
          Recommended For You
        </h2>
        <Link href="/shop">
          <Button variant="outline" size="sm">View All</Button>
        </Link>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {isLoading ? (
          // Loading skeletons
          Array(5).fill(0).map((_, index) => (
            <Card key={`skeleton-${index}`} className="overflow-hidden">
              <CardHeader className="p-0">
                <Skeleton className="h-40 w-full rounded-t-lg" />
              </CardHeader>
              <CardContent className="p-4">
                <Skeleton className="h-4 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardContent>
              <CardFooter className="p-4 pt-0 flex justify-between">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-8 w-16 rounded-md" />
              </CardFooter>
            </Card>
          ))
        ) : recommendations && recommendations.length > 0 ? (
          recommendations.map((product) => (
            <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <CardHeader className="p-0">
                <img 
                  src={product.image} 
                  alt={product.name} 
                  className="h-40 w-full object-cover"
                />
                {product.strain && (
                  <Badge className="absolute top-2 right-2 bg-amber-500">
                    {product.strain}
                  </Badge>
                )}
              </CardHeader>
              <CardContent className="p-4">
                <CardTitle className="text-base mb-1 line-clamp-1">{product.name}</CardTitle>
                <p className="text-gray-500 text-sm line-clamp-2">{product.description}</p>
                {product.effects && product.effects.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {product.effects.slice(0, 2).map((effect, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {effect}
                      </Badge>
                    ))}
                    {product.effects.length > 2 && (
                      <Badge variant="outline" className="text-xs">
                        +{product.effects.length - 2} more
                      </Badge>
                    )}
                  </div>
                )}
              </CardContent>
              <CardFooter className="p-4 pt-0 flex justify-between items-center">
                <p className="font-bold">${product.price.toFixed(2)}</p>
                <Button 
                  size="sm"
                  onClick={() => {
                    toast({
                      title: "Added to cart",
                      description: `${product.name} has been added to your cart`,
                      duration: 3000
                    });
                  }}
                >
                  Add
                </Button>
              </CardFooter>
            </Card>
          ))
        ) : (
          <div className="col-span-full py-8 text-center">
            <p className="text-gray-500">
              We'll show personalized recommendations based on your purchase history once you make your first order.
            </p>
            <Link href="/shop">
              <Button className="mt-4">Shop Now</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default PersonalizedRecommendations;