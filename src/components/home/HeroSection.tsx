import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import TextReveal from "@/components/animations/TextReveal";

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden bg-background py-12 sm:py-16 md:py-32 border-b border-foreground">
      <div className="container">
        <div className="flex flex-col items-center justify-center text-center max-w-4xl mx-auto">
          
          {/* Centered Content */}
          <div className="relative z-10">
            <h1 className="font-display text-4xl sm:text-5xl md:text-7xl lg:text-8xl text-foreground leading-[1.05] mb-6 sm:mb-8">
              <div className="overflow-hidden">
                <TextReveal text="Build together." delay={100} />
              </div>
              <div className="overflow-hidden text-terracotta italic">
                <TextReveal text="Ship what matters." delay={300} />
              </div>
            </h1>
            
            <div className="max-w-2xl mx-auto">
              <p className="text-base sm:text-lg md:text-xl text-muted-foreground mb-8 sm:mb-10 font-serif leading-relaxed reveal visible" style={{ transitionDelay: "500ms" }}>
                ColabSphere connects builders worldwide to collaborate on real projects, grow skills, and create portfolios with impact.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 reveal visible" style={{ transitionDelay: "700ms" }}>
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
          </div>
          
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
