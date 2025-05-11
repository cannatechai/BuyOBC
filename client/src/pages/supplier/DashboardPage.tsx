import { useAuth } from "@/context/AuthContext";
import Layout from "@/components/Layout";
import AnalyticsSummary from "@/components/Supplier/AnalyticsSummary";
import SalesChart from "@/components/Supplier/SalesChart";
import PopularProducts from "@/components/Supplier/PopularProducts";
import RecentOrders from "@/components/Supplier/RecentOrders";
import InventoryAlerts from "@/components/Supplier/InventoryAlerts";
import QuickActions from "@/components/Supplier/QuickActions";
import { headsetClient } from "@/lib/headsetClient";
import { useEffect } from "react";

export default function DashboardPage() {
  const { user } = useAuth();
  
  // Set supplier ID for Headset client
  useEffect(() => {
    if (user?.id) {
      headsetClient.setSupplier(user.id);
    }
  }, [user?.id]);
  
  return (
    <Layout activeTab="dashboard">
      <main className="px-4 py-4">
        {/* Welcome message */}
        <div className="mb-6">
          <h1 className="font-heading font-bold text-2xl">
            Welcome back, {user?.fullName?.split(' ')[0] || 'User'}
          </h1>
          <p className="text-neutral-dark/70 text-sm">
            Here's what's happening with your business today
          </p>
        </div>
        
        {/* Analytics Summary */}
        <AnalyticsSummary />
        
        {/* Sales Chart */}
        <SalesChart />
        
        {/* Popular Products */}
        <PopularProducts />
        
        {/* Recent Orders */}
        <RecentOrders />
        
        {/* Inventory Alerts */}
        <InventoryAlerts />
        
        {/* Quick Actions */}
        <QuickActions />
        
        {/* Headset Integration Callout */}
        <div className="mt-6 bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-heading font-bold text-lg">Headset Analytics</h2>
            <img 
              src="https://headset.io/wp-content/themes/headset/assets/images/logo.png" 
              alt="Headset Logo" 
              className="h-5"
              style={{ filter: "grayscale(100%)" }}
            />
          </div>
          <p className="text-sm text-neutral-dark/70 mb-4">
            Gain deeper insights into your business performance with Headset Analytics integration.
          </p>
          <button className="w-full py-3 text-center bg-primary text-white font-medium rounded-lg hover:bg-primary-light transition">
            Connect Headset Account
          </button>
        </div>
      </main>
    </Layout>
  );
}
