import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Globe, Users, Zap } from "lucide-react";
import { Link } from "react-router-dom";

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden section-hero min-h-[90vh] flex items-center">
      {/* Decorative Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="orb orb-primary w-[600px] h-[600px] -top-40 -right-40" />
        <div className="orb orb-accent w-[400px] h-[400px] top-1/2 -left-40" style={{ animationDelay: '3s' }} />
        <div className="orb orb-pink w-[300px] h-[300px] bottom-20 right-1/4" style={{ animationDelay: '6s' }} />
      </div>

      <div className="container relative py-20 md:py-32">
        <div className="mx-auto max-w-4xl text-center">
          {/* Badge */}
          <div className="badge-floating text-primary mb-8 animate-fade-in">
            <Sparkles className="h-4 w-4" />
            <span>The future of collaboration is here</span>
          </div>

          {/* Headline */}
          <h1 className="mb-6 font-display text-5xl font-bold tracking-tight text-foreground sm:text-6xl md:text-7xl lg:text-8xl animate-fade-in-up">
            Build amazing
            <br />
            <span className="text-gradient">
              projects together.
            </span>
          </h1>

          {/* Subheadline */}
          <p className="mx-auto mb-12 max-w-2xl text-lg text-muted-foreground md:text-xl animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            ColabSphere connects developers worldwide to collaborate on real projects,
            grow skills, and build portfolios that stand out.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <Link to="/signup">
              <button className="btn-gradient flex items-center gap-2 text-lg">
                Get Started Free
                <ArrowRight className="h-5 w-5" />
              </button>
            </Link>

            <Button variant="outline" size="lg" className="border-2 hover:bg-secondary" asChild>
              <Link to="/projects" className="flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Browse Projects
              </Link>
            </Button>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-2 gap-6 md:grid-cols-3 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <div className="card-premium p-6 text-center">
              <div className="flex items-center justify-center gap-2 text-3xl font-bold text-foreground mb-1">
                <Globe className="h-6 w-6 text-primary" />
                <span>150+</span>
              </div>
              <p className="text-sm text-muted-foreground">Countries</p>
            </div>

            <div className="card-premium p-6 text-center">
              <div className="flex items-center justify-center gap-2 text-3xl font-bold text-foreground mb-1">
                <Users className="h-6 w-6 text-accent" />
                <span>10K+</span>
              </div>
              <p className="text-sm text-muted-foreground">Developers</p>
            </div>

            <div className="col-span-2 md:col-span-1 card-premium p-6 text-center">
              <div className="flex items-center justify-center gap-2 text-3xl font-bold text-foreground mb-1">
                <Sparkles className="h-6 w-6 text-pink-500" />
                <span>2K+</span>
              </div>
              <p className="text-sm text-muted-foreground">Projects Created</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
