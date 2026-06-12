import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const COOKIE_CONSENT_KEY = "colabsphere-cookie-consent";

const CookieConsent = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Check for existing consent (either accepted or rejected)
    const hasConsent = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!hasConsent) {
      // Small delay to avoid flashing the banner on initial page load
      const timer = setTimeout(() => {
        setVisible(true);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, []);

  const recordConsent = (accepted: boolean) => {
    localStorage.setItem(
      COOKIE_CONSENT_KEY,
      JSON.stringify({
        accepted,
        version: 1,
        timestamp: Date.now(),
      })
    );
    setVisible(false);
  };

  const handleAccept = () => recordConsent(true);
  const handleReject = () => recordConsent(false);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/90"
      role="dialog"
      aria-label="Cookie consent"
    >
      <div className="container py-3.5 sm:py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6 text-sm">
          <p className="text-muted-foreground leading-relaxed flex-1">
            ColabSphere uses essential cookies to keep you logged in and remember your preferences. We don't use tracking or advertising cookies.{" "}
            <Link
              to="/privacy#s12"
              className="text-primary hover:underline underline-offset-2 font-medium"
            >
              See our Privacy Policy
            </Link>.
          </p>

          <div className="flex items-center gap-3 shrink-0 self-start sm:self-auto">
            <button
              onClick={handleReject}
              className="btn-outline-editorial px-5 py-2 text-sm whitespace-nowrap"
            >
              Reject
            </button>
            <button
              onClick={handleAccept}
              className="btn-terracotta px-5 py-2 text-sm whitespace-nowrap"
            >
              Accept
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookieConsent;
