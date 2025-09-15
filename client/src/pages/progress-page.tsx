import { useQuery } from "@tanstack/react-query";
import { Navigation } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { 
  Trophy, 
  Clock, 
  TrendingUp, 
  Flame, 
  AreaChart,
  Star,
  Target,
  Download,
  Eye,
  ArrowUp,
  ArrowDown,
  Lightbulb
} from "lucide-react";
import { api } from "@/lib/api";

export default function ProgressPage() {
  const { data: progressData, isLoading } = useQuery({
    queryKey: ["/api/connect/progress"],
    queryFn: api.getProgress,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center min-h-[80vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading your progress data...</p>
          </div>
        </div>
      </div>
    );
  }

  const sessions = progressData?.sessions || [];
  const strengths = progressData?.strengths || [];
  const weaknesses = progressData?.weaknesses || [];

  const averageScore = sessions.length > 0 
    ? Math.round(sessions.reduce((sum, session) => sum + session.score, 0) / sessions.length)
    : 0;

  const totalSessions = sessions.length;
  const averageSessionTime = "15m"; // Mock data
  const currentStreak = 7; // Mock data

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Progress Analytics</h1>
            <p className="text-muted-foreground mt-1">Track your interview performance over time</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" data-testid="button-export-data">
              <Download className="h-4 w-4 mr-2" />
              Export Data
            </Button>
            <Select defaultValue="30days">
              <SelectTrigger className="w-40" data-testid="select-time-period">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30days">Last 30 days</SelectItem>
                <SelectItem value="3months">Last 3 months</SelectItem>
                <SelectItem value="year">Last year</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="bg-primary/10 p-3 rounded-lg mr-4">
                  <Trophy className="text-primary h-6 w-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground" data-testid="text-average-score">{averageScore}%</div>
                  <div className="text-sm text-muted-foreground">Average Score</div>
                  <div className="text-xs text-accent mt-1">↑ 5% from last month</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="bg-accent/10 p-3 rounded-lg mr-4">
                  <Clock className="text-accent h-6 w-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground" data-testid="text-total-sessions">{totalSessions}</div>
                  <div className="text-sm text-muted-foreground">Total Sessions</div>
                  <div className="text-xs text-accent mt-1">+{Math.max(0, totalSessions - 16)} this month</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="bg-secondary/10 p-3 rounded-lg mr-4">
                  <TrendingUp className="text-secondary-foreground h-6 w-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">{averageSessionTime}</div>
                  <div className="text-sm text-muted-foreground">Avg. Session</div>
                  <div className="text-xs text-muted-foreground mt-1">Optimal length</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="bg-destructive/10 p-3 rounded-lg mr-4">
                  <Flame className="text-destructive h-6 w-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground" data-testid="text-streak">{currentStreak}</div>
                  <div className="text-sm text-muted-foreground">Day Streak</div>
                  <div className="text-xs text-accent mt-1">Keep it up!</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Performance Chart */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <AreaChart className="text-primary h-6 w-6 mr-3" />
              Score Progression
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-muted/20 rounded-lg flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <AreaChart className="h-16 w-16 mx-auto mb-4" />
                <div className="text-lg font-medium">Interactive Chart Area</div>
                <div className="text-sm">Performance data visualization will be rendered here</div>
                {sessions.length > 0 && (
                  <div className="text-xs mt-2 opacity-75">
                    Data points: {sessions.map((s, i) => `${s.date} (${s.score}%)`).join(", ")}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Strengths & Weaknesses Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Strengths */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Star className="text-accent h-6 w-6 mr-3" />
                Top Strengths
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {strengths.map((strength, index) => {
                  const score = 85 - (index * 5); // Mock decreasing scores
                  return (
                    <div key={index} className="flex items-center justify-between" data-testid={`item-strength-${index}`}>
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-accent rounded-full mr-3"></div>
                        <span className="text-card-foreground">{strength}</span>
                      </div>
                      <div className="flex items-center">
                        <Progress value={score} className="w-24 mr-3" />
                        <span className="text-sm text-muted-foreground w-8">{score}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Areas for Improvement */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="text-primary h-6 w-6 mr-3" />
                Focus Areas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {weaknesses.map((weakness, index) => {
                  const score = 60 + (index * 5); // Mock increasing scores
                  return (
                    <div key={index} className="flex items-center justify-between" data-testid={`item-weakness-${index}`}>
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-primary rounded-full mr-3"></div>
                        <span className="text-card-foreground">{weakness}</span>
                      </div>
                      <div className="flex items-center">
                        <Progress value={score} className="w-24 mr-3" />
                        <span className="text-sm text-muted-foreground w-8">{score}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 p-4 bg-primary/10 rounded-lg">
                <p className="text-sm text-card-foreground">
                  <Lightbulb className="text-primary h-4 w-4 mr-2 inline" />
                  <strong>Tip:</strong> Focus on structured answers with clear examples to improve these areas.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Sessions Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="text-secondary-foreground h-6 w-6 mr-3" />
              Session History
            </CardTitle>
          </CardHeader>
          <CardContent>
            {sessions.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No interview sessions yet. Start your first interview to see your progress!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/30">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Duration</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Questions</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Score</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Trend</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {sessions.map((session, index) => {
                      const prevSession = sessions[index + 1];
                      const trend = prevSession ? session.score - prevSession.score : 0;
                      const isImprovement = trend > 0;

                      return (
                        <tr key={index} className="hover:bg-muted/20 transition-colors" data-testid={`row-session-${index}`}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{session.date}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">15m 32s</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">5 questions</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              session.score >= 80 ? 'bg-accent/20 text-accent' : 
                              session.score >= 70 ? 'bg-primary/20 text-primary' : 
                              'bg-secondary/20 text-secondary-foreground'
                            }`}>
                              {session.score}%
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            {trend !== 0 && (
                              <>
                                {isImprovement ? (
                                  <ArrowUp className="text-accent h-4 w-4 mr-1 inline" />
                                ) : (
                                  <ArrowDown className="text-destructive h-4 w-4 mr-1 inline" />
                                )}
                                <span className={isImprovement ? "text-accent" : "text-destructive"}>
                                  {Math.abs(trend)}%
                                </span>
                              </>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                <div className="p-6 border-t border-border text-center">
                  <Button variant="link" className="text-primary hover:text-primary/90" data-testid="button-load-more">
                    Load More Sessions <ArrowDown className="h-4 w-4 ml-2" />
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
