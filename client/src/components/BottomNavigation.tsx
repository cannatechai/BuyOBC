import { Link, useLocation } from "wouter";

interface BottomNavigationProps {
  activeTab?: string;
}

export default function BottomNavigation({ activeTab }: BottomNavigationProps) {
  const [location] = useLocation();
  
  // Determine active tab based on location if not explicitly provided
  const currentTab = activeTab || location.substring(1) || "home";
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral flex justify-around items-center py-2 px-6 max-w-md mx-auto">
      <Link href="/">
        <a className="flex flex-col items-center py-1 relative">
          <span className={`material-icons ${currentTab === "home" ? "text-primary" : "text-neutral-dark/60"}`}>
            home
          </span>
          <span className={`text-xs mt-1 ${currentTab === "home" ? "text-primary font-medium" : "text-neutral-dark/60"}`}>
            Home
          </span>
          <div 
            className={`absolute -top-1 left-1/2 transform -translate-x-1/2 h-1 w-10 bg-primary rounded-b nav-indicator ${
              currentTab === "home" ? "opacity-100" : "opacity-0"
            }`}
          ></div>
        </a>
      </Link>
      
      <Link href="/shop">
        <a className="flex flex-col items-center py-1 relative">
          <span className={`material-icons ${currentTab === "shop" ? "text-primary" : "text-neutral-dark/60"}`}>
            shopping_bag
          </span>
          <span className={`text-xs mt-1 ${currentTab === "shop" ? "text-primary font-medium" : "text-neutral-dark/60"}`}>
            Shop
          </span>
          <div 
            className={`absolute -top-1 left-1/2 transform -translate-x-1/2 h-1 w-10 bg-primary rounded-b nav-indicator ${
              currentTab === "shop" ? "opacity-100" : "opacity-0"
            }`}
          ></div>
        </a>
      </Link>
      
      <Link href="/radio">
        <a className="flex flex-col items-center py-1 relative">
          <span className={`material-icons ${currentTab === "radio" ? "text-primary" : "text-neutral-dark/60"}`}>
            headphones
          </span>
          <span className={`text-xs mt-1 ${currentTab === "radio" ? "text-primary font-medium" : "text-neutral-dark/60"}`}>
            Radio
          </span>
          <div 
            className={`absolute -top-1 left-1/2 transform -translate-x-1/2 h-1 w-10 bg-primary rounded-b nav-indicator ${
              currentTab === "radio" ? "opacity-100" : "opacity-0"
            }`}
          ></div>
        </a>
      </Link>
      
      <Link href="/learn">
        <a className="flex flex-col items-center py-1 relative">
          <span className={`material-icons ${currentTab === "learn" ? "text-primary" : "text-neutral-dark/60"}`}>
            video_library
          </span>
          <span className={`text-xs mt-1 ${currentTab === "learn" ? "text-primary font-medium" : "text-neutral-dark/60"}`}>
            Learn
          </span>
          <div 
            className={`absolute -top-1 left-1/2 transform -translate-x-1/2 h-1 w-10 bg-primary rounded-b nav-indicator ${
              currentTab === "learn" ? "opacity-100" : "opacity-0"
            }`}
          ></div>
        </a>
      </Link>
      
      <Link href="/blog">
        <a className="flex flex-col items-center py-1 relative">
          <span className={`material-icons ${currentTab === "blog" ? "text-primary" : "text-neutral-dark/60"}`}>
            article
          </span>
          <span className={`text-xs mt-1 ${currentTab === "blog" ? "text-primary font-medium" : "text-neutral-dark/60"}`}>
            Blog
          </span>
          <div 
            className={`absolute -top-1 left-1/2 transform -translate-x-1/2 h-1 w-10 bg-primary rounded-b nav-indicator ${
              currentTab === "blog" ? "opacity-100" : "opacity-0"
            }`}
          ></div>
        </a>
      </Link>
      
      <Link href="/profile">
        <a className="flex flex-col items-center py-1 relative">
          <span className={`material-icons ${currentTab === "profile" ? "text-primary" : "text-neutral-dark/60"}`}>
            person
          </span>
          <span className={`text-xs mt-1 ${currentTab === "profile" ? "text-primary font-medium" : "text-neutral-dark/60"}`}>
            Profile
          </span>
          <div 
            className={`absolute -top-1 left-1/2 transform -translate-x-1/2 h-1 w-10 bg-primary rounded-b nav-indicator ${
              currentTab === "profile" ? "opacity-100" : "opacity-0"
            }`}
          ></div>
        </a>
      </Link>
    </nav>
  );
}
