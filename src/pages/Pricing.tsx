import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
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

      <main className="flex-1 container py-10 sm:py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="editorial-heading text-4xl sm:text-5xl mb-4">Simple, Free Pricing</h1>
            <p className="text-xl text-muted-foreground">
              ColabSphere is completely free. No hidden fees, no paywalls.
            </p>
          </div>

          <div className="flex justify-center mb-10">
            <div className="panel p-8 w-full max-w-sm flex flex-col items-center text-center">
              <span className="meta-label text-terracotta mb-4">
                Free Forever
              </span>
              <div className="mb-6">
                <span className="editorial-heading text-6xl">$0</span>
                <span className="text-muted-foreground text-lg ml-1">/month</span>
              </div>
              <ul className="w-full text-left mb-8">
                {features.map((feature, index) => (
                  <li key={feature} className="ruled-item flex items-center gap-3">
                    <Check className="h-4 w-4 text-terracotta flex-shrink-0" />
                    <span className="text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/signup"
                className="btn-terracotta w-full"
              >
                Get Started Free
              </Link>
            </div>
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
