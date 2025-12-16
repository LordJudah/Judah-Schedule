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

function App() {
  const [location] = useLocation();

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
