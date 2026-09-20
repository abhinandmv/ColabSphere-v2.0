import Reveal from "@/components/animations/Reveal";

const TESTIMONIALS = [
  {
    quote:
      "I joined ColabSphere with a tutorial-level portfolio. Six months and two shipped projects later, I lead a team of five and my GitHub has never looked better.",
    name: "Priya Sharma",
    role: "Frontend Developer · India",
  },
  {
    quote:
      "Finding people who actually finish what they start is the hard part. Here, everyone is earning XP by shipping — the incentives just work.",
    name: "Marcus Oyelaran",
    role: "Backend Engineer · Nigeria",
  },
  {
    quote:
      "The starter projects are genius. I adopted one on my second day, became its owner instantly, and recruited two members that same week.",
    name: "Elena Kovács",
    role: "Full-stack Developer · Hungary",
  },
];

const TestimonialsSection = () => {
  return (
    <section className="py-20 md:py-32 bg-card/40 border-b border-border">
      <div className="container">
        <Reveal>
          <div className="mb-14 max-w-2xl">
            <span className="meta-label mb-4 block">05 — Builders</span>
            <h2 className="font-display text-4xl md:text-5xl text-foreground leading-[1.1]">
              Built by people
              <br />
              <span className="italic text-terracotta">who shipped.</span>
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-border pt-10">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} delay={i * 140} direction="up">
              <figure className="flex h-full flex-col justify-between border-l-2 border-terracotta/50 pl-6 py-2 group">
                <blockquote className="font-serif text-lg text-foreground leading-relaxed">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-8">
                  <p className="font-sans font-semibold text-foreground text-sm">{t.name}</p>
                  <p className="meta-label mt-1">{t.role}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
