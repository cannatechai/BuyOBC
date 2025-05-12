import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, MapPin, Clock, Phone, Mail, Cannabis, ShoppingCart } from 'lucide-react';

// Mock featured products (in a real app, these would come from an API)
const featuredProducts = [
  {
    id: 1,
    name: 'Premium Flower - Blue Dream',
    category: 'Flower',
    thc: '24%',
    cbd: '0.1%',
    price: '$45.00',
    image: 'https://images.weedmaps.com/products/000/230/618/avatar/original/1641853799-Blue_Dream.jpeg',
    description: 'A sativa-dominant hybrid offering balanced effects.'
  },
  {
    id: 2,
    name: 'Vape Cartridge - Pineapple Express',
    category: 'Vapes',
    thc: '85%',
    cbd: '3%',
    price: '$35.00',
    image: 'https://images.weedmaps.com/products/000/350/068/avatar/original/1634766829-Pineapple_Express.jpeg',
    description: 'Tropical flavor profile with uplifting effects.'
  },
  {
    id: 3,
    name: 'Edible Gummies - Mixed Berry',
    category: 'Edibles',
    thc: '10mg/piece',
    cbd: '1mg/piece',
    price: '$25.00',
    image: 'https://images.weedmaps.com/products/000/073/775/avatar/original/1603140833-Wyld-Mixed-Berry-Indica-Enhanced-Gummies-10pk.jpg',
    description: 'Delicious berry-flavored gummies for consistent effects.'
  },
  {
    id: 4,
    name: 'Concentrate - OG Kush Wax',
    category: 'Concentrates',
    thc: '78%',
    cbd: '0.5%',
    price: '$40.00',
    image: 'https://images.weedmaps.com/products/000/065/209/avatar/original/1573236636-Dank-DabzOG-Kush-Flav.jpg',
    description: 'Potent concentrate with classic OG Kush flavor.'
  }
];

// Store information
const storeInfo = {
  name: "Oklahoma's Best",
  address: "123 Green Street, Oklahoma City, OK 73118",
  hours: "9:00 AM - 8:00 PM Daily",
  phone: "(405) 555-0123",
  email: "info@oklahomasbest.com",
  weedmapsUrl: "https://oklahomasbest.wm.store"
};

export default function ShopPage() {
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Update current time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    
    return () => clearInterval(interval);
  }, []);
  
  // Check if store is open (simple implementation)
  const isStoreOpen = () => {
    const hour = currentTime.getHours();
    return hour >= 9 && hour < 20; // 9 AM to 8 PM
  };
  
  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl md:text-3xl font-bold mb-2">Shop Our Products</h1>
      <p className="text-gray-500 mb-6">Browse our selection and order online for pickup!</p>
      
      {/* Store Information Card */}
      <Card className="mb-8">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-xl">{storeInfo.name}</CardTitle>
              <CardDescription>Premium Cannabis Dispensary</CardDescription>
            </div>
            <Badge variant={isStoreOpen() ? "success" : "destructive"} className={isStoreOpen() ? "bg-green-600" : "bg-red-600"}>
              {isStoreOpen() ? "Open Now" : "Closed"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pb-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center">
                <MapPin className="h-4 w-4 mr-2 text-gray-500" />
                <span>{storeInfo.address}</span>
              </div>
              <div className="flex items-center">
                <Clock className="h-4 w-4 mr-2 text-gray-500" />
                <span>{storeInfo.hours}</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center">
                <Phone className="h-4 w-4 mr-2 text-gray-500" />
                <span>{storeInfo.phone}</span>
              </div>
              <div className="flex items-center">
                <Mail className="h-4 w-4 mr-2 text-gray-500" />
                <span>{storeInfo.email}</span>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button 
            className="w-full" 
            size="lg"
            onClick={() => window.open(storeInfo.weedmapsUrl, '_blank')}
          >
            <ShoppingCart className="h-5 w-5 mr-2" />
            View Full Menu & Order Online
          </Button>
        </CardFooter>
      </Card>
      
      {/* Featured Products */}
      <h2 className="text-xl font-bold mb-4 flex items-center">
        <Cannabis className="h-5 w-5 mr-2 text-green-600" />
        Featured Products
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {featuredProducts.map(product => (
          <Card key={product.id} className="overflow-hidden h-full flex flex-col">
            <div className="h-48 overflow-hidden bg-gray-100">
              <img 
                src={product.image} 
                alt={product.name} 
                className="w-full h-full object-cover transition-transform hover:scale-105"
              />
            </div>
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <Badge className="mb-2 bg-green-100 text-green-800 hover:bg-green-200">{product.category}</Badge>
                <div className="text-lg font-bold">{product.price}</div>
              </div>
              <CardTitle className="text-base">{product.name}</CardTitle>
              <CardDescription className="text-sm">{product.description}</CardDescription>
            </CardHeader>
            <CardContent className="pb-2 text-sm">
              <div className="flex gap-2">
                <Badge variant="outline" className="bg-amber-50">THC: {product.thc}</Badge>
                <Badge variant="outline" className="bg-blue-50">CBD: {product.cbd}</Badge>
              </div>
            </CardContent>
            <CardFooter className="mt-auto pt-2">
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => window.open(storeInfo.weedmapsUrl, '_blank')}
              >
                View on Weedmaps
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
      
      {/* Call to action */}
      <Card className="bg-gradient-to-r from-green-600 to-green-800 text-white">
        <CardContent className="p-6 text-center">
          <h3 className="text-xl font-bold mb-2">Browse Our Full Selection</h3>
          <p className="mb-4">We offer a wide variety of premium cannabis products. Visit our Weedmaps menu to see them all!</p>
          <Button 
            variant="secondary" 
            size="lg"
            className="bg-white text-green-800 hover:bg-gray-100"
            onClick={() => window.open(storeInfo.weedmapsUrl, '_blank')}
          >
            <ExternalLink className="h-5 w-5 mr-2" />
            Open Full Menu on Weedmaps
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}