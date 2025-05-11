import { createContext, useContext, useState, ReactNode } from 'react';

// Define the types of loaders we support
export type LoaderType = 'leaf' | 'bud' | 'smoke' | 'random';
export type LoaderSize = 'small' | 'medium' | 'large';

interface LoadingContextType {
  isLoading: boolean;
  message: string;
  loaderType: LoaderType;
  loaderSize: LoaderSize;
  showLoader: (options?: { message?: string; type?: LoaderType; size?: LoaderSize }) => void;
  hideLoader: () => void;
}

// Create the context with a default value
const LoadingContext = createContext<LoadingContextType>({
  isLoading: false,
  message: 'Loading...',
  loaderType: 'leaf',
  loaderSize: 'medium',
  showLoader: () => {},
  hideLoader: () => {},
});

interface LoadingProviderProps {
  children: ReactNode;
}

export function LoadingProvider({ children }: LoadingProviderProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('Loading...');
  const [loaderType, setLoaderType] = useState<LoaderType>('leaf');
  const [loaderSize, setLoaderSize] = useState<LoaderSize>('medium');

  // Function to show the loader
  const showLoader = (options?: { message?: string; type?: LoaderType; size?: LoaderSize }) => {
    if (options?.message) setMessage(options.message);
    
    // If type is 'random', choose a random loader
    if (options?.type === 'random') {
      const types: LoaderType[] = ['leaf', 'bud', 'smoke'];
      const randomIndex = Math.floor(Math.random() * types.length);
      setLoaderType(types[randomIndex]);
    } else if (options?.type) {
      setLoaderType(options.type);
    }
    
    if (options?.size) setLoaderSize(options.size);
    
    setIsLoading(true);
  };

  // Function to hide the loader
  const hideLoader = () => {
    setIsLoading(false);
    
    // Reset to defaults
    setTimeout(() => {
      setMessage('Loading...');
      setLoaderType('leaf');
      setLoaderSize('medium');
    }, 300); // Small delay to ensure animation completes
  };

  return (
    <LoadingContext.Provider
      value={{
        isLoading,
        message,
        loaderType,
        loaderSize,
        showLoader,
        hideLoader,
      }}
    >
      {children}
    </LoadingContext.Provider>
  );
}

// Custom hook to use the loading context
export function useLoading() {
  return useContext(LoadingContext);
}