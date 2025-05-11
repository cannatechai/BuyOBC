import { ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import Header from "./Header";
import BottomNavigation from "./BottomNavigation";
import SupplierHeader from "./Supplier/SupplierHeader";
import SupplierBottomNavigation from "./Supplier/SupplierBottomNavigation";
import { Button } from "@/components/ui/button";

interface LayoutProps {
  children: ReactNode;
  activeTab?: string;
}

export default function Layout({ children, activeTab }: LayoutProps) {
  const { userType, switchUserType } = useAuth();
  
  return (
    <div className="min-h-screen pb-20 relative bg-neutral-50">
      {/* User type toggle button (for demo) */}
      <div className="fixed top-2 right-2 z-50">
        <Button 
          onClick={switchUserType}
          className="bg-accent text-white text-xs px-3 py-1 h-8 rounded-full shadow-md flex items-center"
        >
          <span className="material-icons text-sm mr-1">swap_horiz</span>
          <span>{userType === "consumer" ? "Switch to Supplier" : "Switch to Consumer"}</span>
        </Button>
      </div>
      
      {/* Header based on user type */}
      {userType === "consumer" ? <Header /> : <SupplierHeader />}
      
      {/* Main content */}
      <main>{children}</main>
      
      {/* Bottom navigation based on user type */}
      {userType === "consumer" ? (
        <BottomNavigation activeTab={activeTab} />
      ) : (
        <SupplierBottomNavigation activeTab={activeTab} />
      )}
    </div>
  );
}
