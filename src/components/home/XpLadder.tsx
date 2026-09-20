import { Sprout, Hammer, Users, Landmark, Trophy, Plus } from "lucide-react";
import Reveal from "@/components/animations/Reveal";
import { useScrollReveal, useCountUp } from "@/hooks/useScrollReveal";

const RANKS = [
  { name: "Rookie", min: 0, icon: Sprout },
  { name: "Builder", min: 100, icon: Hammer },
  { name: "Collaborator", min: 300, icon: Users },
  { name: "Architect", min: 600, icon: Landmark },
  { name: "Legend", min: 1000, icon: Trophy },
];

const EARN_CHIPS = [
  { label: "Create a project", xp: 20 },
  { label: "Adopt a starter", xp: 20 },
  { label: "Join a team", xp: 15 },
  { label: "Accept a member", xp: 10 },
  { label: "Complete a project", xp: 100 },
];

const XpLadder = () => {
  const { ref, isVisible } = useScrollReveal({ threshold: 0.2 });
  const animatedTop = useCountUp(RANKS[RANKS.length - 1].min, 1800, isVisible);

  return (
    <section className="py-20 md:py-32 bg-background border-b border-border" ref={ref}>
      <div className="container">
        <Reveal>
          <div className="mb-16 max-w-2xl">
            <span className="meta-label mb-4 block">04 — Level up</span>
            <h2 className="font-display text-4xl md:text-5xl text-foreground leading-[1.1]">
              Every action moves you up.
            </h2>
            <p className="text-muted-foreground font-serif text-lg mt-5 leading-relaxed">
              XP is earned by building, not browsing. Climb the ranks from Rookie
              to Legend and let your profile do the talking.
            </p>
          </div>
        </Reveal>

        {/* Rank rail */}
        <div className="relative">
          {/* Rail */}
          <div className="absolute left-0 right-0 top-[26px] h-px bg-border" aria-hidden="true">
            <div
              className="h-full bg-terracotta origin-left transition-transform duration-[1600ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ transform: isVisible ? "scaleX(1)" : "scaleX(0)" }}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-y-10 gap-x-4">
            {RANKS.map((rank, i) => (
              <Reveal key={rank.name} delay={i * 140} duration={600}>
                <div className="relative flex flex-col items-start lg:items-center text-left lg:text-center">
                  <div
                    className={`relative z-10 flex h-[52px] w-[52px] items-center justify-center border bg-background transition-colors duration-500 ${
                      isVisible ? "border-terracotta/60 text-terracotta" : "border-border text-muted-foreground"
                    }`}
                  >
                    <rank.icon className="h-5 w-5" />
                  </div>
                  <p className="mt-4 font-display text-lg text-foreground">{rank.name}</p>
                  <p className="meta-label mt-1">
                    <span className="tabular-nums">
                      {i === RANKS.length - 1 ? animatedTop.toLocaleString() : rank.min}
                    </span>
                    {" "}XP
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Earn chips */}
        <Reveal delay={300}>
          <div className="mt-14 flex flex-wrap items-center justify-center gap-3">
            <span className="meta-label flex items-center gap-1.5 text-muted-foreground">
              <Plus className="h-3.5 w-3.5 text-terracotta" /> How to earn:
            </span>
            {EARN_CHIPS.map((chip) => (
              <span
                key={chip.label}
                className="inline-flex items-center gap-2 border border-border bg-card px-3 py-1.5 text-sm font-sans text-muted-foreground hover:border-terracotta/40 hover:text-foreground transition-colors cursor-default"
              >
                {chip.label}
                <span className="text-terracotta font-semibold tabular-nums">+{chip.xp}</span>
              </span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default XpLadder;
