import { Search, UserPlus, MessageSquare, Rocket } from "lucide-react";
import { useScrollReveal, useStaggerReveal } from "@/hooks/useScrollReveal";
import GridBackground from "@/components/animations/GridBackground";
import MagneticCard from "@/components/animations/MagneticCard";

const features = [
  {
    icon: Search,
    title: "Discover Projects",
    description: "Browse hundreds of projects by skill, technology, or time zone. Find the perfect match for your interests.",
  },
  {
    icon: UserPlus,
    title: "Request to Join",
    description: "Send a quick request explaining your skills. Project owners review and accept in just a few clicks.",
  },
  {
    icon: MessageSquare,
    title: "Collaborate Easily",
    description: "Join your team's private space with real-time chat, shared resources, and task management.",
  },
  {
    icon: Rocket,
    title: "Build Your Portfolio",
    description: "Complete projects, earn endorsements, and showcase your work for future opportunities.",
  },
];

const FeaturesSection = () => {
  const headerReveal = useScrollReveal();
  const gridReveal = useStaggerReveal({ staggerDelay: 120 });

  return (
    <section className="py-24 md:py-32 bg-background/60 dark:bg-zinc-950/60 relative">
      {/* Animated grid background */}
      <GridBackground />

      {/* Subtle background pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(hsl(0_0%_100%/0.03)_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

      <div className="container relative">
        {/* Section Header */}
        <div
          ref={headerReveal.ref}
          className={`mx-auto max-w-2xl text-center mb-20 reveal ${headerReveal.isVisible ? 'visible' : ''}`}
        >
          <div className="badge-floating mb-6 mx-auto w-fit hover-lift">
            <span>Simple Process</span>
          </div>
          <h2 className="font-display text-4xl font-bold text-foreground md:text-5xl mb-6">
            How it works
          </h2>
          <p className="text-lg text-muted-foreground">
            From idea to team in minutes. We've made collaboration simple for developers worldwide.
          </p>
        </div>

        {/* Features Grid */}
        <div
          ref={gridReveal.ref}
          className="grid gap-8 md:grid-cols-2 lg:grid-cols-4"
        >
          {features.map((feature, index) => (
            <MagneticCard
              key={feature.title}
              className={`group relative reveal ${gridReveal.isVisible ? 'visible' : ''}`}
              style={gridReveal.getDelay(index)}
              intensity={6}
            >
              {/* Card */}
              <div className="card-premium p-8 h-full relative overflow-hidden hover-shine">
                {/* Step Number */}
                <div className="absolute -top-2 -right-2 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-blue-600 text-white text-sm font-bold shadow-[0_0_16px_-2px_hsl(270_80%_65%/0.5)] transition-transform group-hover:scale-110 group-hover:rotate-12">
                  {index + 1}
                </div>

                {/* Icon */}
                <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary dark:bg-zinc-800 transition-all duration-300 group-hover:bg-violet-100 dark:group-hover:bg-violet-950/60 group-hover:scale-110">
                  <feature.icon className="h-7 w-7 text-foreground transition-colors group-hover:text-violet-600 dark:group-hover:text-violet-300" />
                </div>

                {/* Content */}
                <h3 className="mb-3 font-display text-xl font-semibold text-foreground">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>

                {/* Bottom border animation on hover */}
                <div className="absolute bottom-0 left-0 h-0.5 w-0 bg-gradient-to-r from-violet-500 to-blue-500 transition-all duration-500 group-hover:w-full" />
              </div>
            </MagneticCard>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
