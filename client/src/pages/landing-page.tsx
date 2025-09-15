import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Brain, Mic, Trophy, TrendingUp, Users, Zap, ArrowRight, Play } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5 dark:from-primary/10 dark:to-accent/10">
      {/* Navigation */}
      <nav className="flex items-center justify-between p-6 lg:px-8">
        <div className="flex items-center space-x-2">
          <Brain className="h-8 w-8 text-primary" />
          <span className="text-xl font-bold">TechInterview AI</span>
        </div>
        <div className="flex items-center space-x-4">
          <Link href="/auth">
            <Button variant="ghost" data-testid="button-signin">
              Sign In
            </Button>
          </Link>
          <Link href="/auth">
            <Button data-testid="button-get-started">
              Get Started
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative overflow-hidden py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
              Master Your{" "}
              <span className="text-primary">Tech Interviews</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Practice with AI-powered mock interviews that adapt to your skill level. 
              Get instant feedback, track your progress, and land your dream tech job.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link href="/auth">
                <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-start-practicing">
                  <Play className="mr-2 h-5 w-5" />
                  Start Practicing
                </Button>
              </Link>
              <Button variant="outline" size="lg" data-testid="button-learn-more">
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Why Choose TechInterview AI?
            </h2>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Our adaptive AI creates personalized interview experiences that help you improve faster.
            </p>
          </div>
          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
            <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
              <Card className="bg-card/50 backdrop-blur" data-testid="card-adaptive-questions">
                <CardHeader>
                  <Brain className="h-12 w-12 text-primary mb-4" />
                  <CardTitle className="text-xl">Adaptive Questions</CardTitle>
                  <CardDescription>
                    AI-powered questions that adjust to your skill level and performance in real-time.
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="bg-card/50 backdrop-blur" data-testid="card-voice-answers">
                <CardHeader>
                  <Mic className="h-12 w-12 text-primary mb-4" />
                  <CardTitle className="text-xl">Voice & Text Answers</CardTitle>
                  <CardDescription>
                    Practice speaking your answers out loud or type them out - just like real interviews.
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="bg-card/50 backdrop-blur" data-testid="card-instant-feedback">
                <CardHeader>
                  <Trophy className="h-12 w-12 text-primary mb-4" />
                  <CardTitle className="text-xl">Instant Feedback</CardTitle>
                  <CardDescription>
                    Get detailed analysis and improvement tips after each answer to learn faster.
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="bg-card/50 backdrop-blur" data-testid="card-progress-tracking">
                <CardHeader>
                  <TrendingUp className="h-12 w-12 text-primary mb-4" />
                  <CardTitle className="text-xl">Progress Tracking</CardTitle>
                  <CardDescription>
                    Monitor your improvement over time with detailed analytics and performance trends.
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="bg-card/50 backdrop-blur" data-testid="card-real-scenarios">
                <CardHeader>
                  <Users className="h-12 w-12 text-primary mb-4" />
                  <CardTitle className="text-xl">Real Interview Scenarios</CardTitle>
                  <CardDescription>
                    Practice with questions from top tech companies and common interview patterns.
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="bg-card/50 backdrop-blur" data-testid="card-fast-improvement">
                <CardHeader>
                  <Zap className="h-12 w-12 text-primary mb-4" />
                  <CardTitle className="text-xl">Fast Improvement</CardTitle>
                  <CardDescription>
                    See measurable progress in just a few practice sessions with targeted feedback.
                  </CardDescription>
                </CardHeader>
              </Card>
            </dl>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-primary py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-primary-foreground sm:text-4xl">
              Ready to Ace Your Next Interview?
            </h2>
            <p className="mt-6 text-lg leading-8 text-primary-foreground/90">
              Join thousands of developers who have improved their interview skills with TechInterview AI.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link href="/auth">
                <Button 
                  size="lg" 
                  variant="secondary"
                  className="bg-primary-foreground text-primary hover:bg-primary-foreground/90"
                  data-testid="button-start-free"
                >
                  <Play className="mr-2 h-5 w-5" />
                  Start Free Practice
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-muted/30">
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
          <div className="flex items-center justify-center">
            <div className="flex items-center space-x-2">
              <Brain className="h-6 w-6 text-primary" />
              <span className="text-sm text-muted-foreground">
                © 2024 TechInterview AI. Helping developers succeed.
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}