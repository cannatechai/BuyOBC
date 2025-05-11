import { Route, Switch } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LoadingProvider } from "@/context/LoadingContext";
import LoadingOverlay from "@/components/LoadingOverlay";

// Blog pages and essentials
import BlogPage from "@/pages/BlogPage";
import BlogPostPage from "@/pages/BlogPostPage";
import NotFound from "@/pages/not-found";

// Create a simple container component without auth dependencies
const SimpleContainer = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen pb-20 bg-neutral-50">
      <header className="sticky top-0 z-10 bg-white shadow-sm px-4 py-3 flex justify-between items-center">
        <div className="flex items-center">
          <img 
            src="https://oklahomas.best/wp-content/uploads/2023/09/oklahomas-best-logo-1-200x200.jpg" 
            alt="Oklahoma's Best" 
            className="h-10 w-10 mr-2"
          />
          <h1 className="text-lg font-bold">Oklahoma's Best</h1>
        </div>
      </header>
      
      <main>{children}</main>
      
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral flex justify-around items-center py-2 px-6 max-w-md mx-auto">
        <a href="/" className="flex flex-col items-center py-1">
          <span className="material-icons text-primary">home</span>
          <span className="text-xs mt-1 text-primary font-medium">Home</span>
        </a>
        
        <a href="/blog" className="flex flex-col items-center py-1">
          <span className="material-icons text-primary">article</span>
          <span className="text-xs mt-1 text-primary font-medium">Blog</span>
        </a>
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
          {/* Blog Routes */}
          <Route path="/">
            {() => <SimpleContainer><BlogPage /></SimpleContainer>}
          </Route>
          
          <Route path="/blog">
            {() => <SimpleContainer><BlogPage /></SimpleContainer>}
          </Route>
          
          <Route path="/blog/:slug">
            {(params) => <SimpleContainer><BlogPostPage /></SimpleContainer>}
          </Route>
          
          {/* Fallback to 404 */}
          <Route>
            {() => <NotFound />}
          </Route>
        </Switch>
      </TooltipProvider>
    </LoadingProvider>
  );
}

export default App;
