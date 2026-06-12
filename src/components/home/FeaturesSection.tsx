import { useScrollReveal } from "@/hooks/useScrollReveal";

const features = [
  {
    num: "01",
    title: "Smart Matching",
    description: "Our algorithm finds projects that perfectly align with your tech stack, experience level, and interests.",
  },
  {
    num: "02",
    title: "Global Teams",
    description: "Collaborate across borders. Build with talented developers from over 150 countries in specialized squads.",
  },
  {
    num: "03",
    title: "Real-time Chat",
    description: "Coordinate seamlessly with built-in team communication. No need to context switch between tools.",
  },
  {
    num: "04",
    title: "Portfolio Builder",
    description: "Every completed project automatically becomes a verified entry in your professional developer portfolio.",
  },
];

const FeaturesSection = () => {
  const { ref, isVisible } = useScrollReveal({ threshold: 0.1 });

  return (
    <section className="section-band relative bg-background" ref={ref}>
      <div className="container">
        
        <div className="mb-8 sm:mb-16 flex flex-col md:flex-row md:items-end justify-between gap-6 sm:gap-8">
          <div>
            <span className="meta-label mb-4 block">02 — The Process</span>
            <h2 className="font-display text-4xl md:text-5xl lg:text-6xl text-foreground">
              How it works
            </h2>
          </div>
          <p className="text-muted-foreground font-serif max-w-md text-lg">
            A structured approach to finding the right people and shipping quality code.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0 border-t border-border">
          {features.map((feature, i) => (
            <div 
              key={i}
              className={`p-6 sm:p-8 lg:p-10 border-b lg:border-b-0 border-border transition-all duration-700
                ${i !== features.length - 1 ? 'lg:border-r' : ''}
                ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}
              `}
              style={{ transitionDelay: `${i * 150}ms` }}
            >
              <div className="text-3xl font-light text-muted-foreground mb-8 sm:mb-12 font-sans tracking-tighter">
                {feature.num}
              </div>
              <h3 className="font-display text-xl mb-4 text-foreground">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default FeaturesSection;
