import { useEffect, useRef } from 'react';

interface WeedmapsMenuProps {
  className?: string;
}

export default function WeedmapsMenu({ className = '' }: WeedmapsMenuProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    // Create script element
    const script = document.createElement('script');
    script.src = 'https://oklahomasbest.wm.store/static/js/embed.js';
    script.async = true;
    
    // Append script to container
    if (containerRef.current) {
      containerRef.current.appendChild(script);
    }
    
    // Cleanup function
    return () => {
      if (containerRef.current && script.parentNode) {
        containerRef.current.removeChild(script);
      }
    };
  }, []);
  
  return (
    <div className={`weedmaps-menu-container ${className}`} ref={containerRef}>
      {/* The embed script will initialize and render the menu here */}
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    </div>
  );
}