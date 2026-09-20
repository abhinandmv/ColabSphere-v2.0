import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import TextReveal from "@/components/animations/TextReveal";
import { Globe, FolderGit2, Users, ChevronDown } from "lucide-react";

const stats = [
  { icon: Users, value: "5,000+", label: "Builders" },
  { icon: FolderGit2, value: "1,200+", label: "Projects" },
  { icon: Globe, value: "150+", label: "Countries" },
];

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden bg-background py-12 sm:py-16 md:py-28 border-b border-foreground">
      {/* Editorial background: fine grid + soft terracotta glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(hsl(var(--foreground) / 0.045) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground) / 0.045) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse 90% 80% at 50% 40%, black 30%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 90% 80% at 50% 40%, black 30%, transparent 75%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[480px] w-[720px] -translate-x-1/2 -translate-y-1/3 rounded-full opacity-25 blur-3xl"
        style={{
          background:
            "radial-gradient(closest-side, hsl(18 62% 50% / 0.35), transparent)",
        }}
      />

      <div className="container relative">
        <div className="flex flex-col items-center justify-center text-center max-w-4xl mx-auto">
          <div className="relative z-10">
            <span
              className="meta-label mb-6 inline-flex items-center gap-2 border border-border bg-card/60 px-3 py-1.5 backdrop-blur-sm reveal visible"
              style={{ transitionDelay: "0ms" }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
              For developers who ship together
            </span>

            <h1 className="font-display text-4xl sm:text-5xl md:text-7xl lg:text-8xl text-foreground leading-[1.05] mb-6 sm:mb-8">
              <div className="overflow-hidden">
                <TextReveal text="Build together." delay={100} />
              </div>
              <div className="overflow-hidden text-terracotta italic">
                <TextReveal text="Ship what matters." delay={300} />
              </div>
            </h1>

            <div className="max-w-2xl mx-auto">
              <p
                className="text-base sm:text-lg md:text-xl text-muted-foreground mb-8 sm:mb-10 font-serif leading-relaxed reveal visible"
                style={{ transitionDelay: "500ms" }}
              >
                ColabSphere connects builders worldwide to collaborate on real
                projects, grow skills, and create portfolios with impact.
              </p>

              <div
                className="flex flex-col sm:flex-row items-center justify-center gap-4 reveal visible"
                style={{ transitionDelay: "700ms" }}
              >
                <Link to="/signup">
                  <Button variant="terracotta" size="lg" className="w-full sm:w-auto">
                    Get Started
                  </Button>
                </Link>
                <Link to="/projects">
                  <Button variant="outline-editorial" size="lg" className="w-full sm:w-auto">
                    Browse Work
                  </Button>
                </Link>
              </div>
            </div>

            {/* Stat strip */}
            <div
              className="mt-16 grid grid-cols-3 max-w-xl mx-auto border-t border-border pt-8 reveal visible"
              style={{ transitionDelay: "900ms" }}
            >
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col items-center gap-1 px-2">
                  <stat.icon className="h-4 w-4 text-terracotta mb-1" />
                  <span className="font-display text-2xl md:text-3xl text-foreground leading-none">
                    {stat.value}
                  </span>
                  <span className="meta-label mt-1">{stat.label}</span>
                </div>
              ))}
            </div>

            {/* Scroll cue */}
            <div
              className="mt-16 flex justify-center reveal visible"
              style={{ transitionDelay: "1100ms" }}
            >
              <a
                href="#how-it-works"
                aria-label="Scroll to how it works"
                className="flex flex-col items-center gap-2 text-muted-foreground hover:text-terracotta transition-colors"
              >
                <span className="meta-label">Scroll</span>
                <ChevronDown className="h-4 w-4 animate-float" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
