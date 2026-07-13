import { useState, useEffect } from "react";
import { SignUp, useUser } from "@clerk/react";
import { Link, useLocation } from "react-router-dom";
import Logo from "@/components/ui/Logo";
import { api } from "@/lib/api";

// ─── Consent Gate ────────────────────────────────────────────────────────────

interface ConsentGateProps {
  onAccepted: () => void;
}

const ConsentGate = ({ onAccepted }: ConsentGateProps) => {
  const [termsChecked, setTermsChecked] = useState(false);
  const [privacyChecked, setPrivacyChecked] = useState(false);
  const allChecked = termsChecked && privacyChecked;

  return (
    <div className="w-full">
      {/* Consent card */}
      <div className="rounded-sm border border-border bg-card p-5 mb-5 space-y-4">
        <p className="text-sm font-semibold text-foreground">
          Before creating your account, please review and accept our policies:
        </p>

        {/* Terms checkbox */}
        <label
          htmlFor="consent-terms"
          className="flex items-start gap-3 cursor-pointer group"
        >
          <div className="relative mt-0.5 shrink-0">
            <input
              id="consent-terms"
              type="checkbox"
              checked={termsChecked}
              onChange={(e) => setTermsChecked(e.target.checked)}
              className="sr-only"
            />
            <div
              className={`w-5 h-5 rounded-sm border-2 flex items-center justify-center transition-all duration-150 ${
                termsChecked
                  ? "bg-foreground border-foreground"
                  : "bg-transparent border-border group-hover:border-foreground"
              }`}
            >
              {termsChecked && (
                <svg
                  className="w-3 h-3 text-background"
                  fill="none"
                  viewBox="0 0 12 12"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2 6l3 3 5-5"
                  />
                </svg>
              )}
            </div>
          </div>
          <span className="text-sm text-muted-foreground leading-relaxed">
            I have read and agree to the{" "}
            <Link
              to="/terms"
              target="_blank"
              className="text-foreground underline underline-offset-2 hover:text-muted-foreground transition-colors font-medium"
              onClick={(e) => e.stopPropagation()}
            >
              Terms of Service
            </Link>
          </span>
        </label>

        {/* Privacy checkbox */}
        <label
          htmlFor="consent-privacy"
          className="flex items-start gap-3 cursor-pointer group"
        >
          <div className="relative mt-0.5 shrink-0">
            <input
              id="consent-privacy"
              type="checkbox"
              checked={privacyChecked}
              onChange={(e) => setPrivacyChecked(e.target.checked)}
              className="sr-only"
            />
            <div
              className={`w-5 h-5 rounded-sm border-2 flex items-center justify-center transition-all duration-150 ${
                privacyChecked
                  ? "bg-foreground border-foreground"
                  : "bg-transparent border-border group-hover:border-foreground"
              }`}
            >
              {privacyChecked && (
                <svg
                  className="w-3 h-3 text-background"
                  fill="none"
                  viewBox="0 0 12 12"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2 6l3 3 5-5"
                  />
                </svg>
              )}
            </div>
          </div>
          <span className="text-sm text-muted-foreground leading-relaxed">
            I have read and agree to the{" "}
            <Link
              to="/privacy"
              target="_blank"
              className="text-foreground underline underline-offset-2 hover:text-muted-foreground transition-colors font-medium"
              onClick={(e) => e.stopPropagation()}
            >
              Privacy Policy
            </Link>
          </span>
        </label>
      </div>

      {/* CTA */}
      <button
        id="consent-continue-btn"
        disabled={!allChecked}
        onClick={onAccepted}
        className={`w-full py-2.5 px-4 rounded-sm text-sm font-semibold border transition-all duration-150 ${
          allChecked
            ? "bg-foreground text-background border-foreground hover:bg-accent hover:border-accent cursor-pointer"
            : "bg-muted text-muted-foreground border-border cursor-not-allowed opacity-50"
        }`}
      >
        Continue to Sign Up
      </button>

      <p className="mt-4 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          to="/login"
          className="text-foreground underline underline-offset-2 hover:text-muted-foreground font-medium transition-colors"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
};

// ─── Post-Signup Consent Sync ────────────────────────────────────────────────
// Once Clerk finishes signup and the user is authenticated, record consent in DB.

const ConsentSync = () => {
  const { isSignedIn } = useUser();

  useEffect(() => {
    if (isSignedIn) {
      api.acceptConsent(true, true).catch(() => {});
      localStorage.removeItem("colabsphere_consent");
    }
  }, [isSignedIn]);

  return null;
};

// ─── Page ────────────────────────────────────────────────────────────────────

const Signup = () => {
  const [consentAccepted, setConsentAccepted] = useState(
    () => localStorage.getItem("colabsphere_consent") === "true"
  );
  const { pathname } = useLocation();
  const isClerkSubRoute = pathname !== "/signup";

  const handleConsentAccepted = () => {
    localStorage.setItem("colabsphere_consent", "true");
    setConsentAccepted(true);
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left — visual */}
      <div className="hidden lg:flex flex-1 bg-card border-r border-border items-center justify-center p-12">
        <div className="max-w-lg text-center text-foreground">
          <h2 className="editorial-heading text-4xl mb-4">Start your journey</h2>
          <p className="text-lg text-muted-foreground">
            Join thousands of developers building real projects and gaining valuable experience together.
          </p>
        </div>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex flex-col justify-center items-center px-4 sm:px-6 lg:px-20 xl:px-24 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <Logo size="xl" linkTo="/" />
          </div>

          {!consentAccepted && !isClerkSubRoute ? (
            <>
              <div className="mb-6">
                <h1 className="text-2xl font-display font-bold text-foreground mb-1">
                  Create your account
                </h1>
                <p className="text-sm text-muted-foreground">
                  Review our policies to get started
                </p>
              </div>
              <ConsentGate onAccepted={handleConsentAccepted} />
            </>
          ) : (
            <>
              <ConsentSync />
              <SignUp
                routing="path"
                path="/signup"
                fallbackRedirectUrl="/dashboard"
                signInUrl="/login"
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Signup;
