import { LoaderSize } from '@/context/LoadingContext';

interface SmokeLoaderProps {
  size?: LoaderSize;
  color?: string;
  text?: string;
}

export default function SmokeLoader({ 
  size = 'medium', 
  color = 'green-600',
  text = 'Loading...'
}: SmokeLoaderProps) {
  // Determine the size of the loader
  const dimensions = {
    small: { width: 40, height: 40, textSize: 'text-xs' },
    medium: { width: 60, height: 60, textSize: 'text-sm' },
    large: { width: 80, height: 80, textSize: 'text-base' },
  };
  
  const { width, height, textSize } = dimensions[size];
  
  // Generate smoke particles
  const generateSmokeParticles = (count: number) => {
    return Array.from({ length: count }).map((_, i) => {
      const delay = (i / count) * 3; // Stagger delay
      const opacity = 0.3 + Math.random() * 0.4; // Random opacity
      const size = 7 + Math.random() * 5; // Random size
      
      // Initial position near the "burning" end
      const startX = 50 + (Math.random() * 10 - 5);
      const startY = 70 + (Math.random() * 10 - 5);
      
      // Path varies slightly for each particle to create natural smoke effect
      const pathVariation = Math.random() * 30 - 15;
      const midX = 50 + pathVariation;
      const endY = 10 + Math.random() * 20;
      
      return (
        <g key={i} style={{ animationDelay: `${delay}s` }}>
          <circle 
            cx={startX} 
            cy={startY} 
            r={size} 
            fill="currentColor" 
            fillOpacity={opacity}
            className="animate-float origin-bottom"
          />
          <circle 
            cx={midX} 
            cy={40} 
            r={size * 1.2} 
            fill="currentColor" 
            fillOpacity={opacity * 0.8}
            className="animate-float origin-bottom"
            style={{ animationDelay: `${delay + 0.3}s` }}
          />
          <circle 
            cx={midX + pathVariation * 0.5} 
            cy={endY} 
            r={size * 1.4} 
            fill="currentColor" 
            fillOpacity={opacity * 0.6}
            className="animate-float origin-bottom"
            style={{ animationDelay: `${delay + 0.6}s` }}
          />
        </g>
      );
    });
  };
  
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
          {/* The "joint" or smoking element */}
          <rect 
            x="45" 
            y="70" 
            width="10" 
            height="25" 
            fill="#E5E0D5" 
            rx="2"
          />
          
          {/* Burning tip */}
          <circle 
            cx="50" 
            cy="70" 
            r="5" 
            fill="#F87171" 
            className="animate-pulse" 
          />
          
          {/* Smoke particles */}
          {generateSmokeParticles(6)}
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