import { useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useLoading } from '@/context/LoadingContext';

export default function ShopPage() {
  const { toast } = useToast();
  const { showLoader, hideLoader } = useLoading();
  const weedmapsRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    showLoader({ message: 'Loading Weedmaps menu...' });
    
    // Initialize Weedmaps menu
    setTimeout(() => {
      if (weedmapsRef.current) {
        // Clear any existing content
        weedmapsRef.current.innerHTML = '';
        
        // Create the Weedmaps container
        const container = document.createElement('div');
        container.id = 'wm-widget-container';
        container.dataset.domain = 'oklahomasbest.wm.store';
        container.dataset.primaryColor = '#4CAF50';
        container.dataset.secondaryColor = '#FFFFFF';
        container.dataset.accentColor = '#8BC34A';
        
        weedmapsRef.current.appendChild(container);
        
        // Give some time for the widget to load
        setTimeout(() => {
          hideLoader();
          toast({
            title: 'Menu Loaded',
            description: 'Weedmaps menu has been loaded successfully.'
          });
        }, 2000);
      } else {
        hideLoader();
        toast({
          title: 'Error',
          description: 'There was an error loading the Weedmaps menu.',
          variant: 'destructive'
        });
      }
    }, 500);
    
    return () => {
      // Clean up the widget container on unmount
      if (weedmapsRef.current) {
        weedmapsRef.current.innerHTML = '';
      }
    };
  }, [showLoader, hideLoader, toast]);
  
  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl md:text-3xl font-bold mb-6">Shop Our Products</h1>
      
      <Card className="mb-8">
        <CardContent className="p-6">
          <p className="mb-4">Browse our full menu powered by Weedmaps. Order online for pickup!</p>
          <div 
            ref={weedmapsRef} 
            className="weedmaps-menu-container min-h-[800px] w-full"
          >
            {/* Weedmaps widget will be inserted here */}
            <div className="flex justify-center items-center h-40">
              <p className="text-gray-500">Loading Weedmaps menu...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}