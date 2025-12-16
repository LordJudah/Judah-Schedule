import { Switch, Route, useLocation } from "wouter";
import { Sidebar } from "@/components/Sidebar";
import { QueueDashboard } from "@/components/QueueDashboard";
import { CalendarView } from "@/components/CalendarView";
import { AddContentForm } from "@/components/AddContentForm";
import { Analytics } from "@/components/Analytics";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth";
import { useState, useEffect } from "react";
import { api } from "@/services/api";
import { Loader2 } from "lucide-react";

function App() {
  const [location, setLocation] = useLocation();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const data = await api.checkAuth();
        if (data.authenticated) {
          setUser(data.user);
        } else {
          // If not authenticated and not on auth page, redirect
          if (location !== "/auth") {
             // For prototype, we don't force redirect yet to allow UI inspection
             // setLocation("/auth");
          }
        }
      } catch (error) {
        console.error("Auth check failed:", error);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // If not authenticated and not on auth page, render AuthPage
  // (In real app, we'd use redirects, but here we conditionally render)
  if (!user && location !== "/auth") {
    // Ideally we redirect, but for now let's just show auth page
    // setLocation("/auth");
    // Returning AuthPage directly to enforce auth
    return (
      <TooltipProvider>
        <AuthPage />
        <Toaster />
      </TooltipProvider>
    );
  }

  if (location === "/auth") {
    return (
      <TooltipProvider>
        <AuthPage />
        <Toaster />
      </TooltipProvider>
    );
  }

  return (
    <TooltipProvider>
      <div className="flex min-h-screen bg-background text-foreground font-sans">
        <Sidebar />
        <main className="flex-1 p-8 overflow-y-auto h-screen">
          <div className="max-w-6xl mx-auto">
            <Switch>
              <Route path="/" component={QueueDashboard} />
              <Route path="/calendar" component={CalendarView} />
              <Route path="/create" component={AddContentForm} />
              <Route path="/analytics" component={Analytics} />
              <Route path="/auth" component={AuthPage} />
              <Route component={NotFound} />
            </Switch>
          </div>
        </main>
      </div>
      <Toaster />
    </TooltipProvider>
  );
}

export default App;
