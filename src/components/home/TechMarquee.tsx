import Reveal from "@/components/animations/Reveal";

const TECHS = [
  "React",
  "TypeScript",
  "Next.js",
  "Node.js",
  "Python",
  "FastAPI",
  "TailwindCSS",
  "MongoDB",
  "PostgreSQL",
  "Docker",
  "GraphQL",
  "React Native",
  "Vue",
  "Stripe",
];

const TechMarquee = () => {
  // Two identical lists → seamless -50% translate loop
  const row = [...TECHS, ...TECHS];

  return (
    <section
      aria-label="Technologies used by the community"
      className="py-10 border-b border-border bg-background overflow-hidden"
    >
      <Reveal direction="none" duration={600}>
        <p className="meta-label text-center mb-6">The stack of our community</p>
      </Reveal>

      <div
        className="group relative"
        style={{
          maskImage:
            "linear-gradient(90deg, transparent, black 12%, black 88%, transparent)",
          WebkitMaskImage:
            "linear-gradient(90deg, transparent, black 12%, black 88%, transparent)",
        }}
      >
        <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
          {row.map((tech, i) => (
            <span
              key={`${tech}-${i}`}
              aria-hidden={i >= TECHS.length}
              className="mx-6 font-display text-xl md:text-2xl text-muted-foreground/70 hover:text-terracotta transition-colors duration-300 whitespace-nowrap cursor-default"
            >
              {tech}
              <span className="ml-12 text-terracotta/50 select-none">·</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TechMarquee;
