import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Globe, Users, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import ParticleField from "@/components/animations/ParticleField";
import TypingText from "@/components/animations/TypingText";
import { useScrollReveal, useCountUp } from "@/hooks/useScrollReveal";

const HeroSection = () => {
  const statsReveal = useScrollReveal({ threshold: 0 });
  const countCountries = useCountUp(150, 2000, statsReveal.isVisible);
  const countDevs = useCountUp(10, 2000, statsReveal.isVisible);
  const countProjects = useCountUp(2, 2000, statsReveal.isVisible);

  return (
    <section className="relative overflow-hidden section-hero min-h-[90vh] flex items-center">
      {/* Particle network background */}
      <ParticleField
        particleCount={60}
        color="hsl(var(--foreground))"
        speed={0.25}
        connectionDistance={140}
      />

      {/* Decorative Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="orb orb-primary w-[600px] h-[600px] -top-40 -right-40" />
        <div className="orb orb-accent w-[400px] h-[400px] top-1/2 -left-40" style={{ animationDelay: '3s' }} />
      </div>

      <div className="container relative py-20 md:py-32">
        <div className="mx-auto max-w-4xl text-center">
          {/* Badge */}
          <div className="badge-floating mb-8 animate-fade-in-down hover-lift cursor-default">
            <Sparkles className="h-4 w-4 animate-bounce-subtle" />
            <span>The future of collaboration is here</span>
          </div>

          {/* Headline */}
          <h1 className="mb-6 font-display text-5xl font-bold tracking-tight text-foreground sm:text-6xl md:text-7xl lg:text-8xl animate-fade-in-up">
            Build amazing
            <br />
            <span className="text-foreground">
              <TypingText
                words={["projects together.", "apps that matter.", "your dream team.", "the future."]}
                typingSpeed={70}
                deletingSpeed={40}
                pauseDuration={2500}
              />
            </span>
          </h1>

          {/* Subheadline */}
          <p className="mx-auto mb-12 max-w-2xl text-lg text-muted-foreground md:text-xl animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
            ColabSphere connects developers worldwide to collaborate on real projects,
            grow skills, and build portfolios that stand out.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up" style={{ animationDelay: '0.25s' }}>
            <Link to="/signup">
              <Button variant="gradient" size="lg" className="text-base group animate-glow-pulse hover-lift">
                Get Started Free
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>

            <Button variant="outline" size="lg" className="hover-lift" asChild>
              <Link to="/projects" className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                Browse Projects
              </Link>
            </Button>
          </div>

          {/* Stats with count-up animation */}
          <div
            ref={statsReveal.ref}
            className={`mt-20 grid grid-cols-2 gap-6 md:grid-cols-3 reveal ${statsReveal.isVisible ? 'visible' : ''}`}
          >
            <div className="card-premium p-6 text-center hover-lift hover-shine">
              <div className="flex items-center justify-center gap-2 text-3xl font-bold text-foreground mb-1">
                <Globe className="h-6 w-6 animate-spin-slow" />
                <span>{countCountries}+</span>
              </div>
              <p className="text-sm text-muted-foreground">Countries</p>
            </div>

            <div className="card-premium p-6 text-center hover-lift hover-shine">
              <div className="flex items-center justify-center gap-2 text-3xl font-bold text-foreground mb-1">
                <Users className="h-6 w-6" />
                <span>{countDevs}K+</span>
              </div>
              <p className="text-sm text-muted-foreground">Developers</p>
            </div>

            <div className="col-span-2 md:col-span-1 card-premium p-6 text-center hover-lift hover-shine">
              <div className="flex items-center justify-center gap-2 text-3xl font-bold text-foreground mb-1">
                <Sparkles className="h-6 w-6" />
                <span>{countProjects}K+</span>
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
