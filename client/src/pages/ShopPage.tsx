import { useEffect, useRef, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useLoading } from '@/context/LoadingContext';

export default function ShopPage() {
  const { toast } = useToast();
  const { showLoader, hideLoader } = useLoading();
  const weedmapsRef = useRef<HTMLDivElement>(null);
  const [widgetLoaded, setWidgetLoaded] = useState(false);
  
  useEffect(() => {
    showLoader({ message: 'Loading Weedmaps menu...' });
    
    // Initialize the widget
    if (weedmapsRef.current) {
      try {
        // Clear any existing content
        weedmapsRef.current.innerHTML = '';
        
        // Create the Weedmaps container div
        const widgetDiv = document.createElement('div');
        widgetDiv.id = 'wm-widget-container';
        widgetDiv.dataset.domain = 'oklahomasbest.wm.store';
        widgetDiv.dataset.primaryColor = '#4CAF50';
        widgetDiv.dataset.secondaryColor = '#FFFFFF';
        widgetDiv.dataset.accentColor = '#8BC34A';
        
        // Append to our ref
        weedmapsRef.current.appendChild(widgetDiv);
        
        // Add a loaded check timeout
        setTimeout(() => {
          // Check if the menu elements are loaded
          const menuElements = document.querySelector('#wm-widget-container iframe');
          if (menuElements) {
            setWidgetLoaded(true);
            hideLoader();
            toast({
              title: 'Menu Loaded',
              description: 'Weedmaps menu has been loaded successfully.'
            });
          } else {
            hideLoader();
            setWidgetLoaded(false);
            toast({
              title: 'Menu Load Error',
              description: 'The Weedmaps menu did not load correctly. Please try reloading.',
              variant: 'destructive'
            });
          }
        }, 4000);
      } catch (error) {
        console.error('Error setting up Weedmaps widget:', error);
        hideLoader();
        toast({
          title: 'Error',
          description: 'There was an error loading the Weedmaps menu.',
          variant: 'destructive'
        });
      }
    }
    
    return () => {
      // Clean up
      if (weedmapsRef.current) {
        weedmapsRef.current.innerHTML = '';
      }
    };
  }, [showLoader, hideLoader, toast]);
  
  // Function to reload the menu if there was an error
  const handleReload = () => {
    showLoader({ message: 'Reloading Weedmaps menu...' });
    if (weedmapsRef.current) {
      weedmapsRef.current.innerHTML = '';
      
      const widgetDiv = document.createElement('div');
      widgetDiv.id = 'wm-widget-container';
      widgetDiv.dataset.domain = 'oklahomasbest.wm.store';
      widgetDiv.dataset.primaryColor = '#4CAF50';
      widgetDiv.dataset.secondaryColor = '#FFFFFF';
      widgetDiv.dataset.accentColor = '#8BC34A';
      
      weedmapsRef.current.appendChild(widgetDiv);
      
      // Reload script
      const script = document.querySelector('script[src="https://oklahomasbest.wm.store/static/js/embed.js"]');
      if (script) {
        script.remove();
      }
      
      const newScript = document.createElement('script');
      newScript.src = 'https://oklahomasbest.wm.store/static/js/embed.js';
      newScript.async = true;
      document.body.appendChild(newScript);
      
      setTimeout(() => {
        hideLoader();
        toast({
          title: 'Menu Reloaded',
          description: 'Weedmaps menu has been reloaded.'
        });
      }, 3000);
    }
  };
  
  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl md:text-3xl font-bold mb-6">Shop Our Products</h1>
      
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-4">
            <p>Browse our full menu powered by Weedmaps. Order online for pickup!</p>
            {!widgetLoaded && (
              <Button onClick={handleReload} variant="outline" size="sm">
                Reload Menu
              </Button>
            )}
          </div>
          
          <div 
            ref={weedmapsRef} 
            className="weedmaps-menu-container min-h-[800px] w-full border border-gray-200 rounded-md"
          >
            {/* Weedmaps widget will be inserted here */}
            <div className="flex justify-center items-center h-40">
              <p className="text-gray-500">Loading Weedmaps menu...</p>
            </div>
          </div>
          
          {!widgetLoaded && (
            <div className="mt-4 p-4 border border-yellow-200 bg-yellow-50 rounded text-yellow-800">
              <p className="text-center">
                If the menu doesn't load, please try clicking the "Reload Menu" button above,
                or visit <a href="https://oklahomasbest.wm.store" target="_blank" rel="noopener noreferrer" className="underline">Oklahoma's Best Weedmaps page</a> directly.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}