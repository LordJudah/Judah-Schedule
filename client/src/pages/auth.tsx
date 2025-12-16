import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

// Get API base from environment or default to localhost:3000 for dev
const API_BASE = import.meta.env.PROD ? '' : 'http://localhost:3000';

export default function AuthPage() {
  const handleSignIn = () => {
    // Redirect to the real backend Google OAuth endpoint
    window.location.href = `${API_BASE}/auth/google`;
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8 bg-card p-8 rounded-2xl border border-border shadow-lg">
        <div className="text-center space-y-2">
          <div className="h-12 w-12 bg-primary rounded-xl flex items-center justify-center text-primary-foreground mx-auto mb-6">
            <Sparkles size={24} fill="currentColor" />
          </div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Welcome Back</h1>
          <p className="text-muted-foreground">Sign in to manage your Lord Judah content calendar.</p>
        </div>

        <div className="space-y-4 pt-4">
          <Button 
            className="w-full h-12 text-base font-medium relative overflow-hidden" 
            onClick={handleSignIn}
          >
            <div className="absolute inset-0 bg-white/10 opacity-0 hover:opacity-100 transition-opacity" />
            <svg className="mr-2 h-5 w-5" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
              <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
            </svg>
            Sign in with Google
          </Button>
          
          <p className="text-center text-xs text-muted-foreground">
            By signing in, you grant access to your Google Sheets and Drive.
          </p>
        </div>
      </div>
    </div>
  );
}
