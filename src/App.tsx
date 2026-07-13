import React, { Suspense, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import { ClerkProvider, useAuth as useClerkAuth } from "@clerk/react";
import { AuthProvider } from "@/contexts/AuthContext";
import { setTokenGetter } from "@/lib/api";
import { ThemeProvider } from "next-themes";
import CookieConsent from "@/components/layout/CookieConsent";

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
const Pricing       = React.lazy(() => import("./pages/Pricing"));
const Blog          = React.lazy(() => import("./pages/Blog"));
const BlogPost      = React.lazy(() => import("./pages/BlogPost"));
const Guides        = React.lazy(() => import("./pages/Guides"));
const Community     = React.lazy(() => import("./pages/Community"));
const Help          = React.lazy(() => import("./pages/Help"));
const Contact       = React.lazy(() => import("./pages/Contact"));
const Privacy       = React.lazy(() => import("./pages/Privacy"));
const Terms         = React.lazy(() => import("./pages/Terms"));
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

/** Shown when VITE_CLERK_PUBLISHABLE_KEY is missing or still the placeholder */
const SetupScreen = () => (
  <div style={{
    minHeight: '100vh',
    background: '#09090b',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'Inter, system-ui, sans-serif',
    color: '#f4f4f5',
    padding: '2rem',
    gap: '1rem',
    textAlign: 'center',
  }}>
    <div style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.04em' }}>
      ColabSphere
    </div>
    <div style={{
      background: '#18181b',
      border: '1px solid #3f3f46',
      borderRadius: '0.75rem',
      padding: '1.5rem 2rem',
      maxWidth: '540px',
      textAlign: 'left',
    }}>
      <p style={{ color: '#f87171', fontWeight: 600, marginBottom: '0.75rem' }}>
        ⚠️ Missing Clerk API Key
      </p>
      <p style={{ color: '#a1a1aa', fontSize: '0.9rem', lineHeight: 1.7 }}>
        Open <code style={{ color: '#c4b5fd' }}>.env.local</code> in the project root
        and replace <code style={{ color: '#c4b5fd' }}>VITE_CLERK_PUBLISHABLE_KEY</code> with
        your real publishable key from{' '}
        <a href="https://dashboard.clerk.com" target="_blank" rel="noreferrer"
          style={{ color: '#818cf8' }}>dashboard.clerk.com</a>.
        Then restart the dev server (<code style={{ color: '#c4b5fd' }}>npm run dev</code>).
      </p>
      <pre style={{
        marginTop: '1rem',
        background: '#09090b',
        border: '1px solid #27272a',
        borderRadius: '0.5rem',
        padding: '0.75rem 1rem',
        fontSize: '0.8rem',
        color: '#86efac',
        overflowX: 'auto',
      }}>
        {`# .env.local\nVITE_CLERK_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxx`}
      </pre>
    </div>
  </div>
);

const CLERK_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string;

const isMissingKey =
  !CLERK_KEY ||
  CLERK_KEY === 'pk_test_placeholder_replace_me' ||
  CLERK_KEY.includes('your_clerk') ||
  CLERK_KEY.includes('placeholder');

function ClerkProviderWithRouter({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  return (
    <ClerkProvider
      publishableKey={CLERK_KEY}
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to, { replace: true })}
      appearance={{
        baseTheme: undefined,
        variables: {
          colorPrimary: '#B7552E',
          borderRadius: '2px',
          fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
          colorBackground: '#FAF8F5',
          colorText: '#1C1917',
          colorInputBackground: '#FAF8F5',
          colorInputText: '#1C1917',
        },
        elements: {
          rootBox: 'bg-transparent',
          card: 'bg-card border border-border text-card-foreground shadow-sm rounded-sm',
          formButtonPrimary: 'bg-foreground text-background font-semibold hover:bg-accent transition-all border border-foreground rounded-sm',
          formButtonSecondary: 'bg-transparent text-foreground border border-border hover:border-foreground transition-all rounded-sm',
          formFieldInput: 'bg-input border border-border text-foreground placeholder:text-muted-foreground rounded-sm focus:ring-ring focus:border-ring',
          formFieldLabel: 'text-foreground font-medium',
          footerActionLink: 'text-terracotta hover:text-accent font-medium',
          footerActionText: 'text-muted-foreground',
          socialButtonsBlockButton: 'bg-transparent border border-border text-foreground hover:border-foreground transition-all rounded-sm',
          socialButtonsBlockButtonText: 'text-foreground font-medium',
          dividerLine: 'bg-border',
          dividerText: 'text-muted-foreground',
          headerTitle: 'text-foreground font-display text-2xl',
          headerSubtitle: 'text-muted-foreground',
          identityPreviewText: 'text-foreground',
          identityPreviewEditButton: 'text-terracotta hover:text-accent',
        },
      }}
    >
      <TokenBridge />
      {children}
    </ClerkProvider>
  );
}

const App = () => {
  if (isMissingKey) {
    return <SetupScreen />;
  }

  return (
    <BrowserRouter>
      <ClerkProviderWithRouter>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          storageKey="colabsphere-theme"
          disableTransitionOnChange
        >
          <QueryClientProvider client={queryClient}>
            <AuthProvider>
              <TooltipProvider>
                <Toaster />
                <Sonner />
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    <Route path="/"                  element={<Index />} />
                    <Route path="/login/*"           element={<Login />} />
                    <Route path="/signup/*"          element={<Signup />} />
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
                    <Route path="/pricing"           element={<Pricing />} />
                    <Route path="/blog"              element={<Blog />} />
                    <Route path="/blog/:slug"        element={<BlogPost />} />
                    <Route path="/guides"            element={<Guides />} />
                    <Route path="/community"         element={<Community />} />
                    <Route path="/help"              element={<Help />} />
                    <Route path="/contact"           element={<Contact />} />
                    <Route path="/privacy"           element={<Privacy />} />
                    <Route path="/terms"             element={<Terms />} />
                    <Route path="/success-stories"   element={<SuccessStories />} />
                    <Route path="*"                  element={<NotFound />} />
                  </Routes>
                </Suspense>
                <CookieConsent />
              </TooltipProvider>
            </AuthProvider>
          </QueryClientProvider>
        </ThemeProvider>
      </ClerkProviderWithRouter>
    </BrowserRouter>
  );
};

export default App;
