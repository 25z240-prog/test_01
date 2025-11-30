"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { UtensilsCrossed } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, signup, error: authError } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isSignup) {
        await signup(email, password);
        toast({
          title: "Success!",
          description: "Account created successfully. Redirecting...",
        });
      } else {
        await login(email, password);
        toast({
          title: "Welcome!",
          description: "Logged in successfully. Redirecting...",
        });
      }
      // Redirect to home after brief delay to show toast
      setTimeout(() => router.push("/"), 500);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Authentication failed";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="mb-8 flex items-center justify-center gap-3">
          <UtensilsCrossed className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold font-headline text-primary">
            Hostel Chow
          </h1>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline">
              {isSignup ? "Create Account" : "Login"}
            </CardTitle>
            <CardDescription>
              {isSignup
                ? "Sign up to start voting for your favorite dishes"
                : "Login to vote for your favorite hostel menu items"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium">
                  Password
                </label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  disabled={loading}
                />
              </div>

              {authError && (
                <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                  {authError}
                </div>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <span className="inline-block animate-spin mr-2">⏳</span>
                    Loading...
                  </>
                ) : isSignup ? (
                  "Create Account"
                ) : (
                  "Login"
                )}
              </Button>
            </form>

            <div className="mt-6 border-t pt-6 text-center">
              <p className="text-sm text-muted-foreground">
                {isSignup
                  ? "Already have an account?"
                  : "Don't have an account?"}
              </p>
              <button
                onClick={() => setIsSignup(!isSignup)}
                className="mt-2 text-sm font-semibold text-primary hover:underline transition-colors"
                disabled={loading}
              >
                {isSignup ? "Sign In Instead" : "Create One Now"}
              </button>
            </div>
          </CardContent>
        </Card>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          By using this app, you agree to vote fairly and have fun!
        </p>
      </div>
    </div>
  );
}
