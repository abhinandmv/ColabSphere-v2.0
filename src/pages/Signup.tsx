import { SignUp } from "@clerk/react";
import { Link } from "react-router-dom";
import { Users } from "lucide-react";

const Signup = () => (
  <div className="min-h-screen bg-background flex">
    {/* Left — visual */}
    <div className="hidden lg:flex flex-1 bg-card/50 dark:bg-zinc-900/50 backdrop-blur-sm border-r border-border dark:border-zinc-800 items-center justify-center p-12">
      <div className="max-w-lg text-center text-foreground">
        <h2 className="text-3xl font-display font-bold mb-4">Start your journey</h2>
        <p className="text-lg text-muted-foreground">
          Join thousands of developers building real projects and gaining valuable experience together.
        </p>
      </div>
    </div>

    {/* Right — form */}
    <div className="flex-1 flex flex-col justify-center items-center px-4 sm:px-6 lg:px-20 xl:px-24 py-12">
      <div className="w-full max-w-sm">
        <Link to="/" className="flex items-center gap-2 mb-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 shadow-[0_0_16px_-2px_hsl(270_80%_65%/0.5)]">
            <Users className="h-6 w-6 text-white" />
          </div>
          <span className="font-display text-2xl font-bold text-foreground">ColabSphere</span>
        </Link>
        <SignUp
          routing="path"
          path="/signup"
          fallbackRedirectUrl="/dashboard"
          signInUrl="/login"
        />
      </div>
    </div>
  </div>
);

export default Signup;
