import { Button } from "@/components/ui/button";
import { ArrowRight, Heart, Rocket } from "lucide-react";
import { Link } from "react-router-dom";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import ParticleField from "@/components/animations/ParticleField";


const CTASection = () => {
  const reveal = useScrollReveal();

  return (
  <section className="py-24 md:py-32 relative overflow-hidden bg-secondary/80 dark:bg-zinc-900/80 border-y border-border">
      {/* Particle background */}
      <ParticleField
        particleCount={35}
        color="hsl(var(--foreground))"
        speed={0.15}
        connectionDistance={100}
      />

      {/* Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-foreground/20 blur-3xl animate-float" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-foreground/20 blur-3xl animate-float-slow" />
        </div>
      </div>

      <div className="container relative">
        <div
          ref={reveal.ref}
          className={`mx-auto max-w-3xl text-center reveal ${reveal.isVisible ? 'visible' : ''}`}
        >
          {/* Badge */}
          <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-card/90 dark:bg-zinc-900/90 border border-border dark:border-zinc-700 backdrop-blur-sm px-5 py-2.5 text-sm font-medium text-muted-foreground hover-lift">
            <Heart className="h-4 w-4 animate-bounce-subtle text-violet-600 dark:text-violet-400" />
            <span>Join 10,000+ developers worldwide</span>
          </div>

          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-foreground">
            Ready to find your
            <br />
            dream team?
          </h2>

          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Stop building alone. Join ColabSphere today and start collaborating
            with passionate developers from around the world.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button variant="gradient" size="lg" className="px-8 py-6 text-lg font-semibold hover-lift animate-glow-pulse" asChild>
              <Link to="/signup" className="flex items-center gap-2 group">
                <Rocket className="h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:rotate-[-15deg]" />
                Start Building Today
              </Link>
            </Button>
            <Button variant="outline" size="lg" className="border-2 px-8 py-6 text-lg hover-lift" asChild>
              <Link to="/projects" className="flex items-center gap-2 group">
                Explore Projects
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </div>

          <p className="mt-8 text-sm text-muted-foreground">
            Free forever • No credit card required • Join in 30 seconds
          </p>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
