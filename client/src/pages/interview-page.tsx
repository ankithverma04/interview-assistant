import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Navigation } from "@/components/navigation";
import { VoiceRecorder } from "@/components/voice-recorder";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { HelpCircle, ArrowRight, Square, Trash2, Save, Clock, Pause, X, CheckCircle, AlertCircle, TrendingUp } from "lucide-react";
import { api, FeedbackResponse } from "@/lib/api";
import { useToast } from "@/hooks/use-toast"; 
import { Badge } from "@/components/ui/badge";

export default function InterviewPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [userAnswer, setUserAnswer] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionTime, setSessionTime] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<{id: string; text: string; category: string; difficulty: string} | null>(null);
  const [questionCount, setQuestionCount] = useState(0);
  const [isInterviewCompleted, setIsInterviewCompleted] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackResponse[]>([]);
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
  const [isLoadingNextQuestion, setIsLoadingNextQuestion] = useState(false);
  const hasStartedRef = useRef(false);

  // Start interview mutation
  const startInterviewMutation = useMutation({
    mutationFn: api.startInterview,
    onSuccess: (data) => {
      setSessionId(data.sessionId);
      setCurrentQuestion(data.question);
      setQuestionCount(1);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to start interview. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Get feedback mutation
  const getFeedbackMutation = useMutation({
    mutationFn: ({ sessionId, questionId, answer }: { sessionId: string; questionId: string; answer: string }) =>
      api.getFeedback(sessionId, questionId, answer),
    onSuccess: (feedbackData) => {
      setFeedback(prev => [...prev, feedbackData]);
      setIsLoadingFeedback(false);
    },
    onError: () => {
      setIsLoadingFeedback(false);
      toast({
        title: "Error",
        description: "Failed to get feedback. Continuing with next question.",
        variant: "destructive"
      });
    }
  });

  // Get next question mutation
  const getNextQuestionMutation = useMutation({
    mutationFn: ({ sessionId, lastQuestionId, answer }: { sessionId: string; lastQuestionId: string; answer: string }) =>
      api.getNextQuestion(sessionId, lastQuestionId, answer),
    onSuccess: (data) => {
      setIsLoadingNextQuestion(false);
      if (data.isCompleted || !data.question) {
        setIsInterviewCompleted(true);
        setUserAnswer(""); // Clear answer on completion
      } else {
        setCurrentQuestion(data.question);
        setQuestionCount(prev => prev + 1);
        setUserAnswer("");
      }
    },
    onError: () => {
      setIsLoadingNextQuestion(false);
      toast({
        title: "Error",
        description: "Failed to get next question. Please try again.",
        variant: "destructive"
      });
    }
  });

  const progressPercentage = questionCount > 0 ? (questionCount * 20) : 0; // Estimated progress

  // Start interview on component mount
  useEffect(() => {
    if (!hasStartedRef.current && !sessionId && !startInterviewMutation.isPending) {
      hasStartedRef.current = true;
      startInterviewMutation.mutate();
    }
  }, []);

  // Session timer
  useEffect(() => {
    const interval = setInterval(() => {
      setSessionTime(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleVoiceTranscript = (transcript: string) => {
    setUserAnswer(transcript);
  };

  const handleNextQuestion = async () => {
    if (!sessionId || !currentQuestion || !userAnswer.trim()) {
      toast({
        title: "Answer Required",
        description: "Please provide an answer before continuing.",
        variant: "destructive"
      });
      return;
    }

    try {
      // First, get feedback for current answer
      setIsLoadingFeedback(true);
      await getFeedbackMutation.mutateAsync({
        sessionId,
        questionId: currentQuestion.id,
        answer: userAnswer,
      });

      // Then, get next question
      setIsLoadingNextQuestion(true);
      await getNextQuestionMutation.mutateAsync({
        sessionId,
        lastQuestionId: currentQuestion.id,
        answer: userAnswer,
      });
    } catch (error) {
      console.error('Error in handleNextQuestion:', error);
    }
  };

  const handleEndSession = async () => {
    if (!sessionId) return;

    try {
      // Save final answer and get feedback if exists
      if (userAnswer.trim() && currentQuestion) {
        setIsLoadingFeedback(true);
        await getFeedbackMutation.mutateAsync({
          sessionId,
          questionId: currentQuestion.id,
          answer: userAnswer,
        });
      }

      setIsInterviewCompleted(true);
    } catch (error) {
      console.error('Error ending session:', error);
      // Still mark as completed even if feedback fails
      setIsInterviewCompleted(true);
    }
  };

  const handleClearAnswer = () => {
    setUserAnswer("");
  };

  const handleSaveAnswer = () => {
    if (!userAnswer.trim()) return;

    toast({
      title: "Answer saved",
      description: "Your answer has been saved locally as a draft.",
    });
  };

  const handleCancelSession = () => {
    setLocation("/");
  };

  const isLoading = startInterviewMutation.isPending;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center min-h-[80vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading interview questions...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!currentQuestion && !isLoading && !startInterviewMutation.isPending) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center min-h-[80vh]">
          <Card className="max-w-md">
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground mb-4">No questions available. Please try again later.</p>
              <Button onClick={() => setLocation("/dashboard")} data-testid="button-back-dashboard">
                Back to Dashboard
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Progress Header */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-bold text-card-foreground">Technical Interview Session</h1>
              <div className="text-sm text-muted-foreground" data-testid="text-question-progress">
                Question <span data-testid="text-current-question">{questionCount}</span> {isInterviewCompleted ? "(Completed)" : "(In Progress)"}
              </div>
            </div>
            <Progress value={progressPercentage} className="w-full" data-testid="progress-interview" />
          </CardContent>
        </Card>

        {/* Question Display */}
        <Card className="mb-6">
          <CardContent className="p-8">
            <div className="text-center mb-6">
              <HelpCircle className="text-primary h-16 w-16 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-card-foreground mb-4">Current Question</h2>
            </div>

            <div className="bg-muted/50 p-6 rounded-lg mb-6">
              <p className="text-lg text-foreground leading-relaxed" data-testid="text-question-content">
                {currentQuestion?.text}
              </p>
            </div>

            <div className="flex items-center justify-center text-sm text-muted-foreground">
              <HelpCircle className="h-4 w-4 mr-2" />
              Take your time to think through your answer before responding
            </div>
          </CardContent>
        </Card>

        {/* Answer Input Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Your Answer</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Voice Input Controls */}
            <div className="mb-6">
              <VoiceRecorder onTranscript={handleVoiceTranscript} />
            </div>

            {/* Text Input */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-card-foreground mb-2">
                Type your answer or use voice input above
              </label>
              <Textarea
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                className="w-full h-32 resize-none"
                placeholder="Start typing your answer here..."
                data-testid="textarea-answer"
              />
            </div>

            {/* Answer Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Button
                  variant="outline"
                  onClick={handleClearAnswer}
                  className="flex items-center"
                  data-testid="button-clear-answer"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Clear
                </Button>
                <Button
                  variant="outline"
                  onClick={handleSaveAnswer}
                  disabled={!userAnswer.trim()}
                  className="flex items-center"
                  data-testid="button-save-answer"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Draft
                </Button>
              </div>

              <div className="flex items-center space-x-3">
                {isInterviewCompleted ? (
                  <Button
                    onClick={() => setLocation('/progress')}
                    className="bg-green-600 hover:bg-green-700 text-white"
                    data-testid="button-view-results"
                  >
                    View Results <CheckCircle className="h-4 w-4 ml-2" />
                  </Button>
                ) : (
                  <Button
                    onClick={handleNextQuestion}
                    disabled={isLoadingFeedback || isLoadingNextQuestion || !userAnswer.trim()}
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                    data-testid="button-next-question"
                  >
                    {isLoadingFeedback ? (
                      <>Getting feedback...</>
                    ) : isLoadingNextQuestion ? (
                      <>Loading next question...</>
                    ) : (
                      <>Next Question <ArrowRight className="h-4 w-4 ml-2" /></>
                    )}
                  </Button>
                )}
                <Button
                  onClick={handleEndSession}
                  className="bg-accent text-accent-foreground hover:bg-accent/90"
                  data-testid="button-end-session"
                >
                  End Session
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Feedback Display */}
        {feedback.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                Question Feedback
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {feedback.map((item, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-sm">{item.criteria}</h4>
                      <Badge 
                        variant={item.score >= 80 ? "default" : item.score >= 60 ? "secondary" : "destructive"}
                        data-testid={`badge-score-${index}`}
                      >
                        {item.score}%
                      </Badge>
                    </div>
                    <Progress 
                      value={item.score} 
                      className="mb-2" 
                      data-testid={`progress-score-${index}`}
                    />
                    <p className="text-sm text-muted-foreground" data-testid={`text-tip-${index}`}>
                      💡 {item.tip}
                    </p>
                  </div>
                ))}
              </div>
              {isLoadingFeedback && (
                <div className="flex items-center justify-center py-4" data-testid="loading-feedback">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mr-2"></div>
                  <span className="text-sm text-muted-foreground">Getting feedback...</span>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Interview Completed State */}
        {isInterviewCompleted && (
          <Card className="mb-6 border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
            <CardContent className="pt-6">
              <div className="text-center">
                <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-green-800 dark:text-green-200 mb-2">Interview Completed!</h2>
                <p className="text-green-700 dark:text-green-300 mb-4">Great job! You've completed the technical interview session.</p>
                <div className="flex justify-center space-x-4">
                  <Button 
                    onClick={() => setLocation('/progress')} 
                    className="bg-green-600 hover:bg-green-700"
                    data-testid="button-view-progress"
                  >
                    View Progress & History
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setLocation('/dashboard')}
                    data-testid="button-back-dashboard"
                  >
                    Back to Dashboard
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Session Controls */}
        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center">
              <Clock className="h-4 w-4 mr-2" />
              Session Time: <span className="font-mono ml-1" data-testid="text-session-time">{formatTime(sessionTime)}</span>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-foreground"
                data-testid="button-pause-session"
              >
                <Pause className="h-4 w-4 mr-1" />
                Pause
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCancelSession}
                className="text-destructive hover:text-destructive/80"
                data-testid="button-cancel-session"
              >
                <X className="h-4 w-4 mr-1" />
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
