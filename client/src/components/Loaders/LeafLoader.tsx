import { LoaderSize } from '@/context/LoadingContext';

interface LeafLoaderProps {
  size?: LoaderSize;
  color?: string;
  text?: string;
}

export default function LeafLoader({ 
  size = 'medium', 
  color = 'green-600',
  text = 'Loading...'
}: LeafLoaderProps) {
  // Determine the size of the loader
  const dimensions = {
    small: { width: 40, height: 40, textSize: 'text-xs' },
    medium: { width: 60, height: 60, textSize: 'text-sm' },
    large: { width: 80, height: 80, textSize: 'text-base' },
  };
  
  const { width, height, textSize } = dimensions[size];
  
  return (
    <div className="flex flex-col items-center justify-center">
      <div 
        className={`relative w-${width} h-${height} mb-3`}
        style={{ width: `${width}px`, height: `${height}px` }}
      >
        <svg 
          viewBox="0 0 100 100" 
          xmlns="http://www.w3.org/2000/svg"
          className={`text-${color}`}
        >
          {/* Stem */}
          <line 
            x1="50" y1="50" 
            x2="50" y2="90" 
            stroke="currentColor" 
            strokeWidth="4"
            className="animate-grow origin-center"
          />
          
          {/* Main leaf shape */}
          <path 
            d="M50,50 C30,30 20,20 20,10 C20,5 25,0 30,0 C40,0 50,20 50,50 Z" 
            fill="currentColor"
            className="animate-fadeIn" 
            style={{ animationDelay: '0.1s' }}
          />
          <path 
            d="M50,50 C70,30 80,20 80,10 C80,5 75,0 70,0 C60,0 50,20 50,50 Z" 
            fill="currentColor"
            className="animate-fadeIn" 
            style={{ animationDelay: '0.2s' }}
          />
          
          {/* Side leaves */}
          <path 
            d="M50,50 C40,50 30,45 20,45 C15,45 10,50 10,55 C10,65 30,70 50,50 Z" 
            fill="currentColor"
            className="animate-fadeIn" 
            style={{ animationDelay: '0.3s' }}
          />
          <path 
            d="M50,50 C60,50 70,45 80,45 C85,45 90,50 90,55 C90,65 70,70 50,50 Z" 
            fill="currentColor"
            className="animate-fadeIn" 
            style={{ animationDelay: '0.4s' }}
          />

          {/* Rotating circle in the center */}
          <circle 
            cx="50" 
            cy="50" 
            r="5" 
            fill="currentColor"
            className="animate-pulse" 
          />
        </svg>
      </div>
      
      {text && (
        <div className={`${textSize} text-neutral-700 font-medium`}>
          {text}
        </div>
      )}
    </div>
  );
}