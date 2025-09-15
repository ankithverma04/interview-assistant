import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Navigation } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Play, TrendingUp, History, Rocket } from "lucide-react";
import { api } from "@/lib/api";

export default function DashboardPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: progressData } = useQuery({
    queryKey: ["/api/connect/progress"],
    queryFn: () => api.getProgress(),
  });

  const recentSessions = progressData?.sessions?.slice(0, 3) || [];
  const averageScore = recentSessions.length > 0 
    ? Math.round(recentSessions.reduce((sum, session) => sum + session.score, 0) / recentSessions.length)
    : 0;

  const handleStartInterview = () => {
    setLocation("/interview");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Welcome back, <span className="text-primary" data-testid="text-username">{user?.username}</span>! 👋
              </h1>
              <p className="text-muted-foreground">Ready to ace your next technical interview?</p>
            </div>
            <div className="hidden md:block">
              <Rocket className="text-primary h-16 w-16" />
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Start Interview Card */}
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center mb-4">
                <div className="bg-primary/10 p-3 rounded-lg mr-4">
                  <Play className="text-primary h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-card-foreground">Start Interview</h3>
                  <p className="text-sm text-muted-foreground">Begin a new practice session</p>
                </div>
              </div>
              <Button 
                onClick={handleStartInterview}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-start-interview"
              >
                Start Now
              </Button>
            </CardContent>
          </Card>

          {/* Performance Stats */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center mb-4">
                <div className="bg-accent/10 p-3 rounded-lg mr-4">
                  <TrendingUp className="text-accent h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-card-foreground">Performance</h3>
                  <p className="text-sm text-muted-foreground">Average score</p>
                </div>
              </div>
              <div className="text-3xl font-bold text-accent" data-testid="text-average-score">{averageScore}%</div>
              <p className="text-sm text-muted-foreground mt-1">Based on recent sessions</p>
            </CardContent>
          </Card>

          {/* Total Sessions */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center mb-4">
                <div className="bg-secondary/10 p-3 rounded-lg mr-4">
                  <History className="text-secondary-foreground h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-card-foreground">Total Sessions</h3>
                  <p className="text-sm text-muted-foreground">Practice interviews completed</p>
                </div>
              </div>
              <div className="text-3xl font-bold text-foreground" data-testid="text-total-sessions">{progressData?.sessions?.length || 0}</div>
              <p className="text-sm text-muted-foreground mt-1">Keep practicing!</p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Interview Attempts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <History className="text-muted-foreground h-5 w-5 mr-3" />
              Recent Interview Attempts
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentSessions.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No interview sessions yet. Start your first interview to see your progress!</p>
                <Button 
                  onClick={handleStartInterview}
                  className="mt-4"
                  data-testid="button-start-first-interview"
                >
                  Start Your First Interview
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {recentSessions.map((session, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg" data-testid={`row-session-${index}`}>
                    <div className="flex items-center">
                      <div className="bg-accent/20 p-2 rounded-full mr-4">
                        <Play className="text-accent h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground">Technical Interview Session</h4>
                        <p className="text-sm text-muted-foreground" data-testid={`text-session-date-${index}`}>{session.date}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-accent" data-testid={`text-session-score-${index}`}>{session.score}%</div>
                      <p className="text-sm text-muted-foreground">Score</p>
                    </div>
                  </div>
                ))}
                
                <div className="text-center mt-6">
                  <Button 
                    variant="link" 
                    onClick={() => setLocation("/progress")}
                    className="text-primary hover:text-primary/90"
                    data-testid="button-view-all-attempts"
                  >
                    View All Attempts →
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
