import React, { Suspense, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ClerkProvider, useAuth as useClerkAuth } from "@clerk/react";
import { AuthProvider } from "@/contexts/AuthContext";
import { setTokenGetter } from "@/lib/api";
import { ThemeProvider } from "next-themes";

// Lazy-loaded pages
const Index         = React.lazy(() => import("./pages/Index"));
const Login         = React.lazy(() => import("./pages/Login"));
const Signup        = React.lazy(() => import("./pages/Signup"));
const Dashboard     = React.lazy(() => import("./pages/Dashboard"));
const Profile       = React.lazy(() => import("./pages/Profile"));
const MyProjects    = React.lazy(() => import("./pages/MyProjects"));
const SavedProjects = React.lazy(() => import("./pages/SavedProjects"));
const Projects      = React.lazy(() => import("./pages/Projects"));
const CreateProject = React.lazy(() => import("./pages/CreateProject"));
const ProjectDetail = React.lazy(() => import("./pages/ProjectDetail"));
const TeamChat      = React.lazy(() => import("./pages/TeamChat"));
const Leaderboard   = React.lazy(() => import("./pages/Leaderboard"));
const Notifications = React.lazy(() => import("./pages/Notifications"));
const Settings      = React.lazy(() => import("./pages/Settings"));
const HowItWorks    = React.lazy(() => import("./pages/HowItWorks"));
const About         = React.lazy(() => import("./pages/About"));
const Pricing        = React.lazy(() => import("./pages/Pricing"));
const Blog           = React.lazy(() => import("./pages/Blog"));
const Guides         = React.lazy(() => import("./pages/Guides"));
const Community      = React.lazy(() => import("./pages/Community"));
const Help           = React.lazy(() => import("./pages/Help"));
const Contact        = React.lazy(() => import("./pages/Contact"));
const Privacy        = React.lazy(() => import("./pages/Privacy"));
const Terms          = React.lazy(() => import("./pages/Terms"));
const SuccessStories = React.lazy(() => import("./pages/SuccessStories"));
const NotFound      = React.lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, retry: 1 } },
});

/** Wire Clerk's getToken into the API client — must be inside ClerkProvider */
function TokenBridge() {
  const { getToken } = useClerkAuth();
  useEffect(() => {
    setTokenGetter(() => getToken());
  }, [getToken]);
  return null;
}

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
  </div>
);

const CLERK_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string;

const App = () => (
  <ClerkProvider 
    publishableKey={CLERK_KEY}
    appearance={{
      baseTheme: undefined,
      variables: {
        colorPrimary: 'hsl(var(--primary))',
        colorBackground: 'hsl(var(--card))',
        colorText: 'hsl(var(--foreground))',
      },
      elements: {
        rootBox: 'bg-transparent',
        card: 'bg-card border border-border text-foreground shadow-md',
        formButtonPrimary: 'bg-primary text-primary-foreground hover:opacity-90',
        formFieldInput: 'bg-background border border-input text-foreground',
        footerActionLink: 'text-muted-foreground hover:text-foreground',
      }
    }}
  >
    <TokenBridge />
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/"                  element={<Index />} />
                  <Route path="/login"             element={<Login />} />
                  <Route path="/signup"            element={<Signup />} />
                  <Route path="/dashboard"         element={<Dashboard />} />
                  <Route path="/profile"           element={<Profile />} />
                  <Route path="/my-projects"       element={<MyProjects />} />
                  <Route path="/saved-projects"    element={<SavedProjects />} />
                  <Route path="/projects"          element={<Projects />} />
                  <Route path="/projects/new"      element={<CreateProject />} />
                  <Route path="/projects/:id"      element={<ProjectDetail />} />
                  <Route path="/projects/:id/chat" element={<TeamChat />} />
                  <Route path="/leaderboard"       element={<Leaderboard />} />
                  <Route path="/notifications"     element={<Notifications />} />
                  <Route path="/settings/*"        element={<Settings />} />
                  <Route path="/how-it-works"      element={<HowItWorks />} />
                  <Route path="/about"             element={<About />} />
                  <Route path="/pricing"          element={<Pricing />} />
                  <Route path="/blog"             element={<Blog />} />
                  <Route path="/guides"           element={<Guides />} />
                  <Route path="/community"        element={<Community />} />
                  <Route path="/help"             element={<Help />} />
                  <Route path="/contact"          element={<Contact />} />
                  <Route path="/privacy"          element={<Privacy />} />
                  <Route path="/terms"            element={<Terms />} />
                  <Route path="/success-stories"  element={<SuccessStories />} />
                  <Route path="*"                  element={<NotFound />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  </ClerkProvider>
);

export default App;
