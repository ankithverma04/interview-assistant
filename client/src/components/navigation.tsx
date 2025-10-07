import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/contexts/theme-context";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Brain, LogOut } from "lucide-react";

export function Navigation() {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const isActive = (path: string) => {
    if (path === "/" && location === "/") return true;
    if (path !== "/" && location.startsWith(path)) return true;
    return false;
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <nav className="bg-card border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <Brain className="text-primary h-8 w-8 mr-3" />
              <span className="text-xl font-bold text-foreground">Interview Assistant</span>
            </div>
            <div className="hidden md:ml-10 md:flex md:space-x-8">
              <Link href="/dashboard">
                <a 
                  className={`px-1 pt-1 pb-4 text-sm font-medium border-b-2 transition-colors ${
                    isActive("/") 
                      ? "text-primary border-primary" 
                      : "text-muted-foreground border-transparent hover:text-foreground hover:border-border"
                  }`}
                  data-testid="link-dashboard"
                >
                  Dashboard
                </a>
              </Link>
              <Link href="/interview">
                <a 
                  className={`px-1 pt-1 pb-4 text-sm font-medium border-b-2 transition-colors ${
                    isActive("/interview") 
                      ? "text-primary border-primary" 
                      : "text-muted-foreground border-transparent hover:text-foreground hover:border-border"
                  }`}
                  data-testid="link-interview"
                >
                  Interview
                </a>
              </Link>
              <Link href="/progress">
                <a 
                  className={`px-1 pt-1 pb-4 text-sm font-medium border-b-2 transition-colors ${
                    isActive("/progress") 
                      ? "text-primary border-primary" 
                      : "text-muted-foreground border-transparent hover:text-foreground hover:border-border"
                  }`}
                  data-testid="link-progress"
                >
                  Progress
                </a>
              </Link>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              className="p-2 text-muted-foreground hover:text-foreground"
              data-testid="button-theme-toggle"
            >
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-muted-foreground hover:text-foreground"
              data-testid="button-logout"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
