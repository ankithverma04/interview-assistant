import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Navigation } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Trophy, Target, CheckCircle, TrendingUp, RotateCcw, BarChart3, Home, Lightbulb } from "lucide-react";
import { api } from "@/lib/api";

interface FeedbackPageProps {
  params: {
    sessionId: string;
  };
}

export default function FeedbackPage({ params }: FeedbackPageProps) {
  const [, setLocation] = useLocation();
  const { sessionId } = params;

  const { data: feedbackData, isLoading } = useQuery({
    queryKey: ["/api/connect/feedback", sessionId],
    queryFn: () => api.submitFeedback(sessionId),
    enabled: !!sessionId,
  });

  const handleStartNewInterview = () => {
    setLocation("/interview");
  };

  const handleViewProgress = () => {
    setLocation("/progress");
  };

  const handleBackToDashboard = () => {
    setLocation("/");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center min-h-[80vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Analyzing your performance...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!feedbackData) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center min-h-[80vh]">
          <Card className="max-w-md">
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground mb-4">Feedback not available. Please try again.</p>
              <Button onClick={handleBackToDashboard} data-testid="button-back-dashboard">
                Back to Dashboard
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const { overallScore, feedback } = feedbackData;

  // Mock strengths and weaknesses for demo
  const strengths = [
    { title: "Technical Knowledge", description: "Strong understanding of core concepts" },
    { title: "Communication", description: "Clear verbal expression and confidence" },
    { title: "Problem Approach", description: "Systematic thinking process" }
  ];

  const improvements = [
    { title: "Answer Structure", description: "Organize responses with clear framework" },
    { title: "Time Management", description: "Practice concise yet complete answers" },
    { title: "Examples", description: "Include more specific examples and use cases" }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Overall Score Header */}
        <div className="text-center mb-8">
          <div className="bg-gradient-to-r from-accent/20 to-primary/20 rounded-lg p-8 mb-6">
            <Trophy className="text-accent h-20 w-20 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-foreground mb-2">Interview Complete!</h1>
            <p className="text-muted-foreground">Here's how you performed</p>

            <div className="mt-6">
              <div className="text-6xl font-bold text-accent mb-2" data-testid="text-overall-score">{overallScore}</div>
              <div className="text-xl text-muted-foreground">Overall Score</div>
            </div>
          </div>
        </div>

        {/* Detailed Feedback Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {feedback.map((criteriaFeedback, index) => {
            const getScoreColor = (score: number) => {
              if (score >= 80) return "text-accent";
              if (score >= 70) return "text-primary";
              return "text-secondary-foreground";
            };

            const getProgressColor = (score: number) => {
              if (score >= 80) return "bg-accent";
              if (score >= 70) return "bg-primary";
              return "bg-secondary";
            };

            return (
              <Card key={index} data-testid={`card-feedback-${criteriaFeedback.criteria.toLowerCase()}`}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-card-foreground flex items-center">
                      <Target className="text-primary h-5 w-5 mr-2" />
                      {criteriaFeedback.criteria}
                    </h3>
                    <div className={`text-2xl font-bold ${getScoreColor(criteriaFeedback.score)}`} data-testid={`text-score-${criteriaFeedback.criteria.toLowerCase()}`}>
                      {criteriaFeedback.score}
                    </div>
                  </div>

                  <Progress value={criteriaFeedback.score} className="mb-4" />

                  <div className="bg-primary/10 p-3 rounded-lg">
                    <p className="text-sm text-card-foreground">
                      <Lightbulb className="text-primary h-4 w-4 mr-1 inline" />
                      {criteriaFeedback.tip}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Detailed Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Strengths */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <CheckCircle className="text-accent h-6 w-6 mr-3" />
                Your Strengths
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {strengths.map((strength, index) => (
                  <div key={index} className="flex items-center p-3 bg-accent/10 rounded-lg" data-testid={`item-strength-${index}`}>
                    <CheckCircle className="text-accent h-5 w-5 mr-3 flex-shrink-0" />
                    <div>
                      <div className="font-medium text-card-foreground">{strength.title}</div>
                      <div className="text-sm text-muted-foreground">{strength.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Areas for Improvement */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="text-primary h-6 w-6 mr-3" />
                Areas for Improvement
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {improvements.map((improvement, index) => (
                  <div key={index} className="flex items-center p-3 bg-primary/10 rounded-lg" data-testid={`item-improvement-${index}`}>
                    <TrendingUp className="text-primary h-5 w-5 mr-3 flex-shrink-0" />
                    <div>
                      <div className="font-medium text-card-foreground">{improvement.title}</div>
                      <div className="text-sm text-muted-foreground">{improvement.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="text-center space-x-4">
          <Button
            onClick={handleStartNewInterview}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            data-testid="button-start-new-interview"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Try Another Interview
          </Button>
          <Button
            onClick={handleViewProgress}
            variant="outline"
            data-testid="button-view-progress"
          >
            <BarChart3 className="h-4 w-4 mr-2" />
            View Progress
          </Button>
          <Button
            onClick={handleBackToDashboard}
            variant="outline"
            data-testid="button-back-to-dashboard"
          >
            <Home className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
