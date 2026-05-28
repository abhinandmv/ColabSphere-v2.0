import { useState, useEffect } from "react";
import { SignIn, useUser } from "@clerk/react";
import { Link } from "react-router-dom";
import Logo from "@/components/ui/Logo";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

// ─── Retroactive Consent Banner ───────────────────────────────────────────────
// Shown to users who signed up before the consent requirement was introduced.

const ConsentBanner = ({ onDismiss }: { onDismiss: () => void }) => {
  const [termsChecked, setTermsChecked] = useState(false);
  const [privacyChecked, setPrivacyChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { refreshUser } = useAuth();
  const allChecked = termsChecked && privacyChecked;

  const handleAccept = async () => {
    if (!allChecked) return;
    setSaving(true);
    setError(null);
    try {
      await api.acceptConsent(true, true);
      await refreshUser();
      onDismiss();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-card border border-border rounded-sm shadow-lg p-6 space-y-5">
        {/* Header */}
        <div>
          <h2 className="text-xl font-display font-bold text-foreground mb-1">
            We've updated our policies
          </h2>
          <p className="text-sm text-muted-foreground">
            To continue using ColabSphere, please review and accept our Terms of
            Service and Privacy Policy.
          </p>
        </div>

        {/* Checkboxes */}
        <div className="space-y-3 rounded-sm border border-border bg-background p-4">
          {/* Terms */}
          <label
            htmlFor="banner-terms"
            className="flex items-start gap-3 cursor-pointer group"
          >
            <div className="relative mt-0.5 shrink-0">
              <input
                id="banner-terms"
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
              I agree to the{" "}
              <Link
                to="/terms"
                target="_blank"
                className="text-foreground underline underline-offset-2 hover:text-muted-foreground font-medium transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                Terms of Service
              </Link>
            </span>
          </label>

          {/* Privacy */}
          <label
            htmlFor="banner-privacy"
            className="flex items-start gap-3 cursor-pointer group"
          >
            <div className="relative mt-0.5 shrink-0">
              <input
                id="banner-privacy"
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
              I agree to the{" "}
              <Link
                to="/privacy"
                target="_blank"
                className="text-foreground underline underline-offset-2 hover:text-muted-foreground font-medium transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                Privacy Policy
              </Link>
            </span>
          </label>
        </div>

        {error && (
          <p className="text-sm text-red-500">{error}</p>
        )}

        <button
          id="consent-banner-accept-btn"
          disabled={!allChecked || saving}
          onClick={handleAccept}
          className={`w-full py-2.5 px-4 rounded-sm text-sm font-semibold border transition-all duration-150 ${
            allChecked && !saving
              ? "bg-foreground text-background border-foreground hover:bg-accent hover:border-accent cursor-pointer"
              : "bg-muted text-muted-foreground border-border cursor-not-allowed opacity-50"
          }`}
        >
          {saving ? "Saving…" : "Accept & Continue"}
        </button>
      </div>
    </div>
  );
};

// ─── Consent Gate Wrapper ─────────────────────────────────────────────────────
// After the user is signed in, check if they've accepted. If not, show banner.

const PostLoginConsentCheck = () => {
  const { isSignedIn } = useUser();
  const { user, isLoading } = useAuth();
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    if (!isLoading && isSignedIn && user) {
      const hasAccepted = user.terms_accepted_at && user.privacy_accepted_at;
      if (!hasAccepted) {
        setShowBanner(true);
      }
    }
  }, [isSignedIn, user, isLoading]);

  if (!showBanner) return null;
  return <ConsentBanner onDismiss={() => setShowBanner(false)} />;
};

// ─── Page ────────────────────────────────────────────────────────────────────

const Login = () => (
  <div className="min-h-screen bg-background flex">
    <PostLoginConsentCheck />

    {/* Left — form */}
    <div className="flex-1 flex flex-col justify-center items-center px-4 sm:px-6 lg:px-20 xl:px-24">
      <div className="w-full max-w-sm">
        <div className="mb-8">
          <Logo size="xl" linkTo="/" />
        </div>
        <SignIn
          routing="path"
          path="/login"
          fallbackRedirectUrl="/dashboard"
          signUpUrl="/signup"
        />
      </div>
    </div>

    {/* Right — visual */}
    <div className="hidden lg:flex flex-1 bg-card border-l border-border items-center justify-center p-12">
      <div className="max-w-lg text-center text-foreground">
        <h2 className="editorial-heading text-4xl mb-4">Find your perfect team</h2>
        <p className="text-lg text-muted-foreground">
          Connect with developers worldwide, join exciting projects, and build your portfolio together.
        </p>
      </div>
    </div>
  </div>
);

export default Login;
