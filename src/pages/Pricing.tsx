import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Check } from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  "Browse all projects",
  "Create up to 10 projects",
  "Join unlimited teams",
  "Real-time team chat",
  "Leaderboard & XP system",
  "Notifications",
];

const Pricing = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-4xl font-display font-bold mb-4">Simple, Free Pricing</h1>
            <p className="text-xl text-muted-foreground">
              ColabSphere is completely free. No hidden fees, no paywalls.
            </p>
          </div>

          <div className="flex justify-center mb-10">
            <Card className="w-full max-w-sm border-primary/40 shadow-lg">
              <CardContent className="pt-8 pb-8 flex flex-col items-center text-center">
                <span className="text-sm font-semibold uppercase tracking-widest text-primary mb-4">
                  Free Forever
                </span>
                <div className="mb-6">
                  <span className="text-6xl font-display font-bold">$0</span>
                  <span className="text-muted-foreground text-lg">/month</span>
                </div>
                <ul className="space-y-3 mb-8 w-full text-left">
                  {features.map((feature) => (
                    <li key={feature} className="flex items-center gap-3">
                      <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 flex-shrink-0">
                        <Check className="h-3 w-3 text-primary" />
                      </div>
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to="/signup"
                  className="w-full inline-flex items-center justify-center rounded-md bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow hover:bg-primary/90 transition-colors"
                >
                  Get Started Free
                </Link>
              </CardContent>
            </Card>
          </div>

          <p className="text-center text-muted-foreground text-sm">
            We're funded by passion, not profit. ColabSphere is a community-first platform.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Pricing;
