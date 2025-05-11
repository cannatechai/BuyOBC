import { Link, useLocation } from "wouter";

interface SupplierBottomNavigationProps {
  activeTab?: string;
}

export default function SupplierBottomNavigation({ activeTab }: SupplierBottomNavigationProps) {
  const [location] = useLocation();
  
  // Determine active tab based on location if not explicitly provided
  let currentTab = activeTab;
  
  if (!currentTab) {
    if (location === "/" || location === "") {
      currentTab = "dashboard";
    } else if (location.startsWith("/inventory")) {
      currentTab = "inventory";
    } else if (location.startsWith("/orders")) {
      currentTab = "orders";
    } else if (location.startsWith("/analytics")) {
      currentTab = "analytics";
    } else if (location.startsWith("/settings")) {
      currentTab = "settings";
    }
  }
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral flex justify-around items-center py-2 px-6 max-w-md mx-auto">
      <Link href="/">
        <a className="flex flex-col items-center py-1 relative">
          <span className={`material-icons ${currentTab === "dashboard" ? "text-primary" : "text-neutral-dark/60"}`}>
            dashboard
          </span>
          <span className={`text-xs mt-1 ${currentTab === "dashboard" ? "text-primary font-medium" : "text-neutral-dark/60"}`}>
            Dashboard
          </span>
          <div 
            className={`absolute -top-1 left-1/2 transform -translate-x-1/2 h-1 w-10 bg-primary rounded-b nav-indicator ${
              currentTab === "dashboard" ? "opacity-100" : "opacity-0"
            }`}
          ></div>
        </a>
      </Link>
      
      <Link href="/inventory">
        <a className="flex flex-col items-center py-1 relative">
          <span className={`material-icons ${currentTab === "inventory" ? "text-primary" : "text-neutral-dark/60"}`}>
            inventory
          </span>
          <span className={`text-xs mt-1 ${currentTab === "inventory" ? "text-primary font-medium" : "text-neutral-dark/60"}`}>
            Inventory
          </span>
          <div 
            className={`absolute -top-1 left-1/2 transform -translate-x-1/2 h-1 w-10 bg-primary rounded-b nav-indicator ${
              currentTab === "inventory" ? "opacity-100" : "opacity-0"
            }`}
          ></div>
        </a>
      </Link>
      
      <Link href="/orders">
        <a className="flex flex-col items-center py-1 relative">
          <span className={`material-icons ${currentTab === "orders" ? "text-primary" : "text-neutral-dark/60"}`}>
            receipt
          </span>
          <span className={`text-xs mt-1 ${currentTab === "orders" ? "text-primary font-medium" : "text-neutral-dark/60"}`}>
            Orders
          </span>
          <div 
            className={`absolute -top-1 left-1/2 transform -translate-x-1/2 h-1 w-10 bg-primary rounded-b nav-indicator ${
              currentTab === "orders" ? "opacity-100" : "opacity-0"
            }`}
          ></div>
        </a>
      </Link>
      
      <Link href="/analytics">
        <a className="flex flex-col items-center py-1 relative">
          <span className={`material-icons ${currentTab === "analytics" ? "text-primary" : "text-neutral-dark/60"}`}>
            bar_chart
          </span>
          <span className={`text-xs mt-1 ${currentTab === "analytics" ? "text-primary font-medium" : "text-neutral-dark/60"}`}>
            Analytics
          </span>
          <div 
            className={`absolute -top-1 left-1/2 transform -translate-x-1/2 h-1 w-10 bg-primary rounded-b nav-indicator ${
              currentTab === "analytics" ? "opacity-100" : "opacity-0"
            }`}
          ></div>
        </a>
      </Link>
      
      <Link href="/settings">
        <a className="flex flex-col items-center py-1 relative">
          <span className={`material-icons ${currentTab === "settings" ? "text-primary" : "text-neutral-dark/60"}`}>
            settings
          </span>
          <span className={`text-xs mt-1 ${currentTab === "settings" ? "text-primary font-medium" : "text-neutral-dark/60"}`}>
            Settings
          </span>
          <div 
            className={`absolute -top-1 left-1/2 transform -translate-x-1/2 h-1 w-10 bg-primary rounded-b nav-indicator ${
              currentTab === "settings" ? "opacity-100" : "opacity-0"
            }`}
          ></div>
        </a>
      </Link>
    </nav>
  );
}
