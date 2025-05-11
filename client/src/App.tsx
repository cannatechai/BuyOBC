import { useAuth } from "./context/AuthContext";
import { Route, Switch } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LoadingProvider } from "@/context/LoadingContext";
import LoadingOverlay from "@/components/LoadingOverlay";

// Consumer pages
import HomePage from "@/pages/HomePage";
import ShopPage from "@/pages/ShopPage";
import RadioPage from "@/pages/RadioPage";
import LearnPage from "@/pages/LearnPage";
import ProfilePage from "@/pages/ProfilePage";
import BlogPage from "@/pages/BlogPage";
import BlogPostPage from "@/pages/BlogPostPage";
import WeedmapsPage from "@/pages/WeedmapsPage";
import LoaderShowcasePage from "@/pages/LoaderShowcasePage";
import TestPage from "@/pages/test-page";

// Supplier pages
import DashboardPage from "@/pages/supplier/DashboardPage";
import InventoryPage from "@/pages/supplier/InventoryPage";
import OrdersPage from "@/pages/supplier/OrdersPage";
import AnalyticsPage from "@/pages/supplier/AnalyticsPage";
import SettingsPage from "@/pages/supplier/SettingsPage";

// 404 page
import NotFound from "@/pages/not-found";

function App() {
  const { userType } = useAuth();
  
  return (
    <LoadingProvider>
      <TooltipProvider>
        <LoadingOverlay />
        <Toaster />
        <Switch>
          {/* Blog Routes - accessible to all users */}
          <Route path="/blog" component={BlogPage} />
          <Route path="/blog/:slug" component={BlogPostPage} />
          
          {/* Consumer Routes */}
          {userType === "consumer" && (
            <>
              <Route path="/" component={HomePage} />
              <Route path="/shop" component={ShopPage} />
              <Route path="/weedmaps" component={WeedmapsPage} />
              <Route path="/radio" component={RadioPage} />
              <Route path="/learn" component={LearnPage} />
              <Route path="/profile" component={ProfilePage} />
              <Route path="/loading" component={LoaderShowcasePage} />
              <Route path="/test" component={TestPage} />
            </>
          )}
          
          {/* Supplier Routes */}
          {userType === "supplier" && (
            <>
              <Route path="/" component={DashboardPage} />
              <Route path="/inventory" component={InventoryPage} />
              <Route path="/orders" component={OrdersPage} />
              <Route path="/analytics" component={AnalyticsPage} />
              <Route path="/settings" component={SettingsPage} />
            </>
          )}
          
          {/* Fallback to 404 */}
          <Route component={NotFound} />
        </Switch>
      </TooltipProvider>
    </LoadingProvider>
  );
}

export default App;
