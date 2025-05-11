import { useEffect } from 'react';
import { useLoading, LoaderType, LoaderSize } from '@/context/LoadingContext';
import { LeafLoader, BudLoader, SmokeLoader } from './Loaders';

export default function LoadingOverlay() {
  const { isLoading, message, loaderType, loaderSize } = useLoading();
  
  // Prevent body scrolling when loading overlay is active
  useEffect(() => {
    if (isLoading) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    
    return () => {
      document.body.style.overflow = '';
    };
  }, [isLoading]);
  
  if (!isLoading) return null;
  
  // Select the appropriate loader based on type
  const renderLoader = () => {
    const props = { 
      size: loaderSize as LoaderSize, 
      color: 'green-600', 
      text: message 
    };
    
    switch (loaderType) {
      case 'leaf':
        return <LeafLoader {...props} />;
      case 'bud':
        return <BudLoader {...props} />;
      case 'smoke':
        return <SmokeLoader {...props} />;
      default:
        return <LeafLoader {...props} />;
    }
  };
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white bg-opacity-95 rounded-xl p-8 max-w-sm mx-auto text-center shadow-xl">
        {renderLoader()}
      </div>
    </div>
  );
}