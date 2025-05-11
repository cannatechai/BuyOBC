import { LoaderSize } from '@/context/LoadingContext';

interface BudLoaderProps {
  size?: LoaderSize;
  color?: string;
  text?: string;
}

export default function BudLoader({ 
  size = 'medium', 
  color = 'green-600',
  text = 'Loading...'
}: BudLoaderProps) {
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
        className="relative mb-3"
        style={{ width: `${width}px`, height: `${height}px` }}
      >
        <svg 
          viewBox="0 0 100 100" 
          xmlns="http://www.w3.org/2000/svg"
          className={`text-${color}`}
        >
          {/* Stem */}
          <line 
            x1="50" y1="100" 
            x2="50" y2="75" 
            stroke="currentColor" 
            strokeWidth="3"
            className="animate-grow origin-bottom"
          />

          {/* Main bud shape */}
          <ellipse 
            cx="50" 
            cy="50" 
            rx="30" 
            ry="40" 
            fill="currentColor" 
            className="animate-pulse-opacity"
          />
          
          {/* Surface details - small circles representing trichomes */}
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i / 12) * Math.PI * 2;
            const offsetX = Math.cos(angle) * 25;
            const offsetY = Math.sin(angle) * 35;
            const size = 3 + Math.random() * 3;
            const delay = (i / 12) * 0.5;
            
            return (
              <circle 
                key={i}
                cx={50 + offsetX} 
                cy={50 + offsetY} 
                r={size} 
                fill="white" 
                fillOpacity="0.7"
                className="animate-pulse" 
                style={{ animationDelay: `${delay}s` }}
              />
            );
          })}
          
          {/* Inner structure details */}
          <path 
            d="M40,30 Q50,25 60,30 Q70,40 60,50 Q50,55 40,50 Q30,40 40,30 Z" 
            fill="currentColor"
            fillOpacity="0.8" 
            className="animate-expand"
          />
          
          <path 
            d="M40,55 Q50,50 60,55 Q70,65 60,75 Q50,80 40,75 Q30,65 40,55 Z" 
            fill="currentColor"
            fillOpacity="0.8" 
            className="animate-expand"
            style={{ animationDelay: '0.5s' }}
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