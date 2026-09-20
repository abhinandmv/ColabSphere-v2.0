import { Compass, Globe2, MessagesSquare, Award } from "lucide-react";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const features = [
  {
    num: "01",
    icon: Compass,
    title: "Smart Matching",
    description:
      "Our algorithm finds projects that perfectly align with your tech stack, experience level, and interests.",
  },
  {
    num: "02",
    icon: Globe2,
    title: "Global Teams",
    description:
      "Collaborate across borders. Build with talented developers from over 150 countries in specialized squads.",
  },
  {
    num: "03",
    icon: MessagesSquare,
    title: "Real-time Chat",
    description:
      "Coordinate seamlessly with built-in team communication. No need to context switch between tools.",
  },
  {
    num: "04",
    icon: Award,
    title: "Portfolio Builder",
    description:
      "Every completed project automatically becomes a verified entry in your professional developer portfolio.",
  },
];

const FeaturesSection = () => {
  const { ref, isVisible } = useScrollReveal({ threshold: 0.1 });

  return (
    <section id="how-it-works" className="section-band relative bg-background scroll-mt-20" ref={ref}>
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
              className={`group p-6 sm:p-8 lg:p-10 border-b lg:border-b-0 border-border transition-all duration-700 hover:bg-foreground/[0.02]
                ${i !== features.length - 1 ? "lg:border-r" : ""}
                ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}
              `}
              style={{ transitionDelay: `${i * 150}ms` }}
            >
              <div className="flex items-start justify-between mb-8 sm:mb-12">
                <div className="flex h-11 w-11 items-center justify-center border border-border bg-card transition-colors duration-300 group-hover:border-terracotta/50 group-hover:bg-terracotta/5">
                  <feature.icon className="h-5 w-5 text-terracotta" />
                </div>
                <span className="text-3xl font-light text-muted-foreground/60 font-sans tracking-tighter transition-colors duration-300 group-hover:text-terracotta/70">
                  {feature.num}
                </span>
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
