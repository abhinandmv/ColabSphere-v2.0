import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const CTASection = () => {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section className="section-band border-b border-foreground bg-card overflow-hidden relative" ref={ref}>
      <div className="container relative z-10">
        <div className={`max-w-3xl mx-auto text-center transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}>
          <span className="meta-label mb-6 block">Ready to start?</span>
          <h2 className="font-display text-4xl sm:text-5xl md:text-7xl mb-6 sm:mb-8 text-foreground leading-[1.1]">
            Stop building alone. <br />
            <span className="italic text-terracotta">Start collaborating.</span>
          </h2>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8 sm:mt-10">
            <Link to="/signup">
              <Button variant="terracotta" size="lg" className="w-full sm:w-auto px-10">
                Join ColabSphere
              </Button>
            </Link>
            <Link to="/projects">
              <Button variant="outline-editorial" size="lg" className="w-full sm:w-auto px-10">
                Browse Projects
              </Button>
            </Link>
          </div>
        </div>
      </div>
      
      {/* Decorative large section number */}
      <div className="absolute left-4 bottom-4 sm:left-8 sm:bottom-8 text-[60px] sm:text-[80px] md:text-[120px] section-number pointer-events-none opacity-40">
        04
      </div>
    </section>
  );
};

export default CTASection;
