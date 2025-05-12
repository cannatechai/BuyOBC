import { Route, Switch, Link, useLocation } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LoadingProvider } from "@/context/LoadingContext";
import LoadingOverlay from "@/components/LoadingOverlay";
import { Home, BookOpen, ShoppingBag, Award } from "lucide-react";

// Application pages
import BlogPage from "@/pages/BlogPage";
import BlogPostPage from "@/pages/BlogPostPage";
import ShopPage from "@/pages/ShopPage";
import LoyaltyPage from "@/pages/LoyaltyPage";
import NotFound from "@/pages/not-found";

// Create a simple container component without auth dependencies
const SimpleContainer = ({ children }: { children: React.ReactNode }) => {
  const [location] = useLocation();
  
  return (
    <div className="min-h-screen pb-20 bg-neutral-50">
      <header className="sticky top-0 z-10 bg-white shadow-sm px-4 py-3 flex justify-between items-center">
        <Link href="/" className="flex items-center">
          <img 
            src="/images/logo.svg" 
            alt="Oklahoma's Best" 
            className="h-10 w-10 mr-2"
          />
          <h1 className="text-lg font-bold text-green-700">Oklahoma's Best</h1>
        </Link>
      </header>
      
      <main>{children}</main>
      
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-md flex justify-around items-center py-3 px-6">
        <Link href="/" className={`flex flex-col items-center py-1 hover:text-green-800 ${location === '/' ? 'text-green-600' : 'text-gray-500'}`}>
          <Home className="h-6 w-6" />
          <span className="text-xs mt-1 font-medium">Home</span>
        </Link>
        
        <Link href="/shop" className={`flex flex-col items-center py-1 hover:text-green-800 ${location === '/shop' ? 'text-green-600' : 'text-gray-500'}`}>
          <ShoppingBag className="h-6 w-6" />
          <span className="text-xs mt-1 font-medium">Shop</span>
        </Link>
        
        <Link href="/loyalty" className={`flex flex-col items-center py-1 hover:text-green-800 ${location === '/loyalty' ? 'text-green-600' : 'text-gray-500'}`}>
          <Award className="h-6 w-6" />
          <span className="text-xs mt-1 font-medium">Loyalty</span>
        </Link>
        
        <Link href="/blog" className={`flex flex-col items-center py-1 hover:text-green-800 ${location.startsWith('/blog') ? 'text-green-600' : 'text-gray-500'}`}>
          <BookOpen className="h-6 w-6" />
          <span className="text-xs mt-1 font-medium">Blog</span>
        </Link>
      </nav>
    </div>
  );
};

function App() {
  return (
    <LoadingProvider>
      <TooltipProvider>
        <LoadingOverlay />
        <Toaster />
        <Switch>
          {/* Shop Route */}
          <Route path="/shop">
            {() => <SimpleContainer><ShopPage /></SimpleContainer>}
          </Route>
          
          {/* Loyalty Route */}
          <Route path="/loyalty">
            {() => <SimpleContainer><LoyaltyPage /></SimpleContainer>}
          </Route>
          
          {/* Blog Routes */}
          <Route path="/blog">
            {() => <SimpleContainer><BlogPage /></SimpleContainer>}
          </Route>
          
          <Route path="/blog/:slug">
            {(params) => <SimpleContainer><BlogPostPage slug={params.slug} /></SimpleContainer>}
          </Route>
          
          {/* Home Route */}
          <Route path="/">
            {() => <SimpleContainer><BlogPage /></SimpleContainer>}
          </Route>
          
          {/* Fallback to 404 */}
          <Route>
            {() => <SimpleContainer><NotFound /></SimpleContainer>}
          </Route>
        </Switch>
      </TooltipProvider>
    </LoadingProvider>
  );
}

export default App;
