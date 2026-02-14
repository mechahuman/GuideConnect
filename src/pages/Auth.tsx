import { useState, useEffect } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Globe, Eye, EyeOff, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const Auth = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { signUp, signIn, user, role, loading: authLoading } = useAuth();
  const [isSignup, setIsSignup] = useState(searchParams.get("signup") === "true");
  const [roleState, setRoleState] = useState<"tourist" | "guide" | "admin">(
    (searchParams.get("role") as "tourist" | "guide" | "admin") || "tourist"
  );
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [secretKey, setSecretKey] = useState("");

  // Update local role state if url param changes or defaults
  // We use roleState for the form, but 'role' from useAuth is the authenticated user's role

  // Auto-redirect if logged in
  useEffect(() => {
    if (!authLoading && user && role) {
      toast.success("Verification successful! Logging you in...");
      if (role === "admin") navigate("/admin-dashboard");
      else navigate(role === "guide" ? "/guide-dashboard" : "/explore");
    }
  }, [user, role, authLoading, navigate]);

  const ADMIN_SECRET = "admin123"; // Simple secret key for admin signup


  const [verificationPending, setVerificationPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (isSignup) {
      if (roleState === "admin" && secretKey !== ADMIN_SECRET) {
        toast.error("Invalid Admin Secret Key");
        setLoading(false);
        return;
      }
      const { data, error } = await signUp(email, password, name, roleState, phone);
      if (error) {
        toast.error(error.message);
      } else {
        // If session is null, email confirmation is enabled and required
        if (!data.session) {
          setVerificationPending(true);
          toast.success("Account created! Please check your email.");
        } else {
          toast.success("Account created! Logging in...");
        }
      }
    } else {
      const { error } = await signIn(email, password);
      if (error) {
        toast.error(error.message);
      }
    }
    setLoading(false);
  };

  if (verificationPending) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8">
        <motion.div
          className="w-full max-w-md bg-card border rounded-xl p-8 text-center shadow-sm"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Globe className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold mb-4">Check your email</h2>
          <p className="text-muted-foreground mb-6">
            We've sent a verification link to <strong>{email}</strong>.<br />
            Please click the link to activate your account.
          </p>
          <Button variant="outline" onClick={() => setVerificationPending(false)} className="w-full">
            Back to Sign In
          </Button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8">
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <Globe className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold">GuideConnect</span>
          </Link>
          <h1 className="text-2xl font-bold mb-2">
            {isSignup ? "Create your account" : "Welcome back"}
          </h1>
          <p className="text-muted-foreground text-sm">
            {isSignup ? "Join India's trusted guide community" : "Sign in to continue your journey"}
          </p>
        </div>

        <div className="bg-card rounded-xl border p-6 shadow-sm">
          {isSignup && (
            <div className="flex rounded-lg bg-muted p-1 mb-6">
              <button
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${roleState === "tourist" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground"}`}
                onClick={() => setRoleState("tourist")}
                type="button"
              >
                🏔️ Tourist
              </button>
              <button
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${roleState === "guide" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground"}`}
                onClick={() => setRoleState("guide")}
                type="button"
              >
                🧭 Guide
              </button>
              <button
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${roleState === "admin" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground"}`}
                onClick={() => setRoleState("admin")}
                type="button"
              >
                🛡️ Admin
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" placeholder="Your full name" className="mt-1" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
            )}
            {isSignup && (
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" type="tel" placeholder="+91 9876543210" className="mt-1" value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </div>
            )}
            {isSignup && roleState === "admin" && (
              <div>
                <Label htmlFor="secretKey">Admin Secret Key</Label>
                <Input id="secretKey" type="password" placeholder="Enter secret key" className="mt-1" value={secretKey} onChange={(e) => setSecretKey(e.target.value)} required />
              </div>
            )}
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" className="mt-1" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative mt-1">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button className="w-full" type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSignup ? "Create Account" : "Sign In"}
            </Button>
          </form>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-6">
          {isSignup ? "Already have an account?" : "Don't have an account?"}{" "}
          <button
            className="text-primary font-medium hover:underline"
            onClick={() => setIsSignup(!isSignup)}
          >
            {isSignup ? "Sign In" : "Sign Up"}
          </button>
        </p>
      </motion.div>
    </div>
  );
};

export default Auth;
