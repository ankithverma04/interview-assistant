import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, Mail, User, Lock, Shield } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { registerSchema, loginSchema, verifyOtpSchema, type RegisterData, type LoginData, type VerifyOtpData } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

type AuthMode = "signin" | "signup" | "otp";

export default function AuthPage() {
  const [, setLocation] = useLocation();
  const { user, loginMutation, registerMutation } = useAuth();
  const [authMode, setAuthMode] = useState<AuthMode>("signin");
  const [registrationEmail, setRegistrationEmail] = useState("");
  const { toast } = useToast();

  const signInForm = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const signUpForm = useForm<RegisterData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const otpForm = useForm<VerifyOtpData>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: {
      email: registrationEmail,
      code: "",
    },
  });

  // Redirect if already authenticated
  if (user) {
    setLocation("/dashboard");
    return null;
  }

  const onSignIn = async (data: LoginData) => {
    loginMutation.mutate(data);
  };

  const onSignUp = async (data: RegisterData) => {
    try {
      await registerMutation.mutateAsync(data);
      setRegistrationEmail(data.email);
      setAuthMode("otp");
      toast({
        title: "Registration successful",
        description: "Please check your email for the verification code.",
      });
    } catch (error) {
      // Error handling is done in the mutation
    }
  };

  const onVerifyOtp = async (data: VerifyOtpData) => {
    try {
      await api.verifyOtp(data.email, data.code);
      toast({
        title: "Email verified",
        description: "Your account has been verified successfully.",
      });
      setLocation("/dashboard");
    } catch (error) {
      toast({
        title: "Verification failed",
        description: "Invalid or expired OTP code.",
        variant: "destructive",
      });
    }
  };

  const handleResendOtp = async () => {
    try {
      await api.resendOtp(registrationEmail);
      toast({
        title: "OTP resent",
        description: "A new verification code has been sent to your email.",
      });
    } catch (error) {
      toast({
        title: "Failed to resend OTP",
        description: "Please try again later.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {authMode === "signup" && (
          <Card className="bg-card shadow-lg" data-testid="card-signup">
            <CardHeader className="text-center">
              <Brain className="text-primary h-12 w-12 mx-auto mb-4" />
              <CardTitle className="text-3xl font-bold">Create Account</CardTitle>
              <CardDescription>Join Interview Assistant to start your journey</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...signUpForm}>
                <form onSubmit={signUpForm.handleSubmit(onSignUp)} className="space-y-6">
                  <FormField
                    control={signUpForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address</FormLabel>
                        <FormControl>
                          <Input 
                            type="email" 
                            placeholder="Enter your email here" 
                            {...field}
                            data-testid="input-email"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={signUpForm.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Username</FormLabel>
                        <FormControl>
                          <Input 
                            type="text" 
                            placeholder="Your username" 
                            {...field}
                            data-testid="input-username"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={signUpForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <Input 
                            type="password" 
                            placeholder="Enter your password here" 
                            {...field}
                            data-testid="input-password"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={signUpForm.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Confirm Password</FormLabel>
                        <FormControl>
                          <Input 
                            type="password" 
                            placeholder="Re enter your password here" 
                            {...field}
                            data-testid="input-confirm-password"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button 
                    type="submit" 
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                    disabled={registerMutation.isPending}
                    data-testid="button-signup"
                  >
                    {registerMutation.isPending ? "Creating Account..." : "Sign Up"}
                  </Button>
                </form>
              </Form>
              <div className="mt-6 text-center">
                <p className="text-muted-foreground">
                  Already have an account?{" "}
                  <Button 
                    variant="link" 
                    onClick={() => setAuthMode("signin")}
                    className="text-primary hover:text-primary/90 p-0"
                    data-testid="button-switch-signin"
                  >
                    Sign In
                  </Button>
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {authMode === "otp" && (
          <Card className="bg-card shadow-lg" data-testid="card-otp">
            <CardHeader className="text-center">
              <Mail className="text-primary h-12 w-12 mx-auto mb-4" />
              <CardTitle className="text-3xl font-bold">Verify Email</CardTitle>
              <CardDescription>Enter the 6-digit code sent to your email</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...otpForm}>
                <form onSubmit={otpForm.handleSubmit(onVerifyOtp)} className="space-y-6">
                  <FormField
                    control={otpForm.control}
                    name="code"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Verification Code</FormLabel>
                        <FormControl>
                          <Input 
                            type="text" 
                            maxLength={6}
                            placeholder="Enter the 6-digit code" 
                            {...field}
                            className="text-center text-2xl tracking-widest font-mono"
                            data-testid="input-otp"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button 
                    type="submit" 
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                    data-testid="button-verify-otp"
                  >
                    Verify & Continue
                  </Button>
                </form>
              </Form>
              <div className="mt-6 text-center">
                <p className="text-muted-foreground">
                  Didn't receive the code?{" "}
                  <Button 
                    variant="link" 
                    onClick={handleResendOtp}
                    className="text-primary hover:text-primary/90 p-0"
                    data-testid="button-resend-otp"
                  >
                    Resend
                  </Button>
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {authMode === "signin" && (
          <Card className="bg-card shadow-lg" data-testid="card-signin">
            <CardHeader className="text-center">
              <Brain className="text-primary h-12 w-12 mx-auto mb-4" />
              <CardTitle className="text-3xl font-bold">Welcome Back</CardTitle>
              <CardDescription>Sign in to continue your interview practice</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...signInForm}>
                <form onSubmit={signInForm.handleSubmit(onSignIn)} className="space-y-6">
                  <FormField
                    control={signInForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input 
                            type="email" 
                            placeholder="Enter your email here" 
                            {...field}
                            data-testid="input-email"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={signInForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <Input 
                            type="password" 
                            placeholder="Enter Password" 
                            {...field}
                            data-testid="input-signin-password"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button 
                    type="submit" 
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                    disabled={loginMutation.isPending}
                    data-testid="button-signin"
                  >
                    {loginMutation.isPending ? "Signing In..." : "Sign In"}
                  </Button>
                </form>
              </Form>
              <div className="mt-6 text-center">
                <p className="text-muted-foreground">
                  Don't have an account?{" "}
                  <Button 
                    variant="link" 
                    onClick={() => setAuthMode("signup")}
                    className="text-primary hover:text-primary/90 p-0"
                    data-testid="button-switch-signup"
                  >
                    Sign Up
                  </Button>
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
