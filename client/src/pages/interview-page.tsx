import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Navigation } from "@/components/navigation";
import { VoiceRecorder } from "@/components/voice-recorder";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { HelpCircle, ArrowRight, Square, Trash2, Save, Clock, Pause, X } from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function InterviewPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionTime, setSessionTime] = useState(0);

  // Fetch questions
  const { data: questionsData, isLoading } = useQuery({
    queryKey: ["/api/connect/questions"],
    queryFn: api.getQuestions,
  });

  // Create session mutation
  const createSessionMutation = useMutation({
    mutationFn: api.createSession,
    onSuccess: (session) => {
      setSessionId(session.id);
    },
  });

  // Submit answer mutation
  const submitAnswerMutation = useMutation({
    mutationFn: ({ sessionId, questionId, answer }: { sessionId: string; questionId: string; answer: string }) =>
      api.submitAnswer(sessionId, questionId, answer),
  });

  const questions = questionsData?.questions || [];
  const currentQuestion = questions[currentQuestionIndex];
  const totalQuestions = questions.length;
  const progressPercentage = totalQuestions > 0 ? ((currentQuestionIndex + 1) / totalQuestions) * 100 : 0;

  // Create session on component mount
  useEffect(() => {
    if (!sessionId) {
      createSessionMutation.mutate();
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

  const handleNextQuestion = () => {
    if (!sessionId || !currentQuestion) return;

    // Save current answer
    if (userAnswer.trim()) {
      submitAnswerMutation.mutate({
        sessionId,
        questionId: currentQuestion.id,
        answer: userAnswer,
      });
    }

    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setUserAnswer("");
    } else {
      handleEndSession();
    }
  };

  const handleEndSession = () => {
    if (!sessionId) return;

    // Save final answer if exists
    if (userAnswer.trim() && currentQuestion) {
      submitAnswerMutation.mutate({
        sessionId,
        questionId: currentQuestion.id,
        answer: userAnswer,
      });
    }

    setLocation(`/feedback/${sessionId}`);
  };

  const handleClearAnswer = () => {
    setUserAnswer("");
  };

  const handleSaveAnswer = () => {
    if (!sessionId || !currentQuestion || !userAnswer.trim()) return;

    submitAnswerMutation.mutate({
      sessionId,
      questionId: currentQuestion.id,
      answer: userAnswer,
    });

    toast({
      title: "Answer saved",
      description: "Your answer has been saved as a draft.",
    });
  };

  const handleCancelSession = () => {
    setLocation("/");
  };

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

  if (!questions.length) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center min-h-[80vh]">
          <Card className="max-w-md">
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground mb-4">No questions available. Please try again later.</p>
              <Button onClick={() => setLocation("/")} data-testid="button-back-dashboard">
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
                Question <span data-testid="text-current-question">{currentQuestionIndex + 1}</span> of <span data-testid="text-total-questions">{totalQuestions}</span>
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
                <Button
                  onClick={handleNextQuestion}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  data-testid="button-next-question"
                >
                  {currentQuestionIndex < totalQuestions - 1 ? (
                    <>
                      Next Question <ArrowRight className="h-4 w-4 ml-2" />
                    </>
                  ) : (
                    <>
                      Finish Interview <Square className="h-4 w-4 ml-2" />
                    </>
                  )}
                </Button>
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
