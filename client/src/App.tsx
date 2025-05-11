import { Route, Switch } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LoadingProvider } from "@/context/LoadingContext";
import LoadingOverlay from "@/components/LoadingOverlay";

// Blog pages
import BlogPage from "@/pages/BlogPage";
import BlogPostPage from "@/pages/BlogPostPage";

// Testing page
import NotFound from "@/pages/not-found";

function App() {
  return (
    <LoadingProvider>
      <TooltipProvider>
        <LoadingOverlay />
        <Toaster />
        <Switch>
          {/* Blog Routes - accessible to all users */}
          <Route path="/" component={BlogPage} />
          <Route path="/blog" component={BlogPage} />
          <Route path="/blog/:slug" component={BlogPostPage} />
          
          {/* Fallback to 404 */}
          <Route component={NotFound} />
        </Switch>
      </TooltipProvider>
    </LoadingProvider>
  );
}

export default App;
