import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { ExternalLink, RefreshCw } from 'lucide-react';

export default function ShopPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  
  // Direct URL to Oklahoma's Best Weedmaps store
  const weedmapsUrl = "https://oklahomasbest.wm.store";
  
  const handleLoad = () => {
    setIsLoading(false);
    toast({
      title: 'Menu Loaded',
      description: 'Weedmaps menu has been loaded successfully.'
    });
  };
  
  const handleError = () => {
    setIsLoading(false);
    toast({
      title: 'Menu Error',
      description: 'There was an error loading the Weedmaps menu.',
      variant: 'destructive'
    });
  };
  
  const handleReload = () => {
    setIsLoading(true);
    
    // Access the iframe and reload it
    const iframe = document.getElementById('weedmaps-iframe') as HTMLIFrameElement;
    if (iframe) {
      iframe.src = weedmapsUrl;
    }
    
    toast({
      title: 'Reloading Menu',
      description: 'Attempting to reload the Weedmaps menu...'
    });
  };
  
  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl md:text-3xl font-bold mb-6">Shop Our Products</h1>
      
      <Card className="mb-8 overflow-hidden">
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <p className="text-lg font-medium">Browse our full menu. Order online for pickup!</p>
              <p className="text-sm text-gray-500">Powered by Weedmaps</p>
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={handleReload} 
                variant="outline" 
                size="sm"
                className="flex items-center gap-1"
              >
                <RefreshCw className="h-4 w-4" />
                Reload
              </Button>
              
              <a
                href={weedmapsUrl}
                target="_blank"
                rel="noopener noreferrer" 
                className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3 py-2 gap-1"
              >
                <ExternalLink className="h-4 w-4" />
                Open Direct
              </a>
            </div>
          </div>
          
          {/* Show loading indicator while iframe is loading */}
          {isLoading && (
            <div className="flex flex-col items-center justify-center h-40">
              <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-gray-500">Loading menu from Weedmaps...</p>
            </div>
          )}
          
          {/* The iframe will be shown regardless, but will be hidden until loaded */}
          <div className={`iframe-container ${isLoading ? 'opacity-0 h-0' : 'opacity-100'}`}>
            <iframe
              id="weedmaps-iframe"
              src={weedmapsUrl}
              className="w-full h-[800px] border-0"
              onLoad={handleLoad}
              onError={handleError}
              title="Oklahoma's Best Weedmaps Menu"
              allow="geolocation"
            ></iframe>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}