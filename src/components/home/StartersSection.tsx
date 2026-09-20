import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import ProjectCard, { Project } from "@/components/projects/ProjectCard";
import Reveal from "@/components/animations/Reveal";
import { api } from "@/lib/api";
import { transformProjectFromBackend } from "@/lib/transformers";
import { useScrollReveal } from "@/hooks/useScrollReveal";

// Shown when the backend is unreachable (e.g. asleep on shared hosting)
const SAMPLE_STARTERS: Project[] = [
  {
    id: "sample-starter-1",
    title: "Dev Portfolio Generator",
    description:
      "Turn any GitHub username into a beautiful deployable portfolio in minutes. Clean React components, instant visual results — and the first person to join becomes the owner.",
    owner: { name: "ColabSphere Community", country: "", avatar: "/avatars/community.svg" },
    techStack: ["Next.js", "TailwindCSS", "GitHub API"],
    rolesNeeded: ["React Developer", "UI Designer", "Content Writer"],
    difficulty: "beginner",
    duration: "3 weeks",
    teamSize: 1,
    maxTeamSize: 4,
    isBeginnerFriendly: true,
    isSeed: true,
  },
  {
    id: "sample-starter-2",
    title: "Habit Tracker Mobile App",
    description:
      "A calm, offline-first habit tracker built with React Native and Expo. Simple scope, real users — the first person to join takes ownership and leads the build.",
    owner: { name: "ColabSphere Community", country: "", avatar: "/avatars/community.svg" },
    techStack: ["React Native", "Expo", "SQLite"],
    rolesNeeded: ["Mobile Developer", "UI Designer", "QA Tester"],
    difficulty: "beginner",
    duration: "1 month",
    teamSize: 1,
    maxTeamSize: 4,
    isBeginnerFriendly: true,
    isSeed: true,
  },
  {
    id: "sample-starter-3",
    title: "Productivity Browser Extension",
    description:
      "Tame tab chaos: session saving, focus mode and a daily plan panel. Small codebase, fast shipping cadence, and a great first open-source credit for a new owner.",
    owner: { name: "ColabSphere Community", country: "", avatar: "/avatars/community.svg" },
    techStack: ["JavaScript", "Chrome Extension API", "Vue"],
    rolesNeeded: ["JavaScript Developer", "UX Designer"],
    difficulty: "beginner",
    duration: "3 weeks",
    teamSize: 1,
    maxTeamSize: 3,
    isBeginnerFriendly: true,
    isSeed: true,
  },
];

const StartersSection = () => {
  const [starters, setStarters] = useState<Project[]>(SAMPLE_STARTERS);
  const { ref, isVisible } = useScrollReveal({ threshold: 0.1 });

  useEffect(() => {
    let cancelled = false;
    api
      .getProjects({ page: 1, limit: 12, status: "open", is_seed: true })
      .then((res) => {
        if (cancelled) return;
        const live = res.projects
          .map(transformProjectFromBackend)
          .filter((p) => p.isSeed)
          .slice(0, 3);
        if (live.length > 0) setStarters(live);
      })
      .catch(() => {
        /* keep samples */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="relative py-20 md:py-32 bg-card/40 border-b border-border overflow-hidden" ref={ref}>
      {/* Soft terracotta wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-0 h-[420px] w-[420px] rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(closest-side, hsl(18 62% 50% / 0.4), transparent)" }}
      />

      <div className="container relative">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
            <div className="max-w-2xl">
              <span className="meta-label mb-4 flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-terracotta" />
                03 — Adopt a project
              </span>
              <h2 className="font-display text-4xl md:text-5xl text-foreground leading-[1.1]">
                No project to join?
                <br />
                <span className="italic text-terracotta">Take one over.</span>
              </h2>
              <p className="text-muted-foreground font-serif text-lg mt-5 leading-relaxed">
                These community starters are looking for a leader. The first person
                to join becomes the owner — with a +20 XP head start — and builds
                the team from there.
              </p>
            </div>
            <Link
              to="/projects?is_seed=true"
              className="flex items-center gap-2 text-sm font-semibold text-foreground hover-underline pb-1 shrink-0"
            >
              Browse all starters <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </Reveal>

        <div
          className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 border-t border-border pt-10 transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          {starters.map((project, idx) =>
            project.id.startsWith("sample-") ? (
              // Sample placeholders (backend not seeded yet) lead to the browse page
              <Link
                key={project.id}
                to="/projects"
                className="block transition-all duration-700"
                style={{ transitionDelay: `${idx * 120}ms` }}
              >
                <ProjectCard project={project} />
              </Link>
            ) : (
              <Link
                key={project.id}
                to={`/projects/${project.id}`}
                className="block transition-all duration-700"
                style={{ transitionDelay: `${idx * 120}ms` }}
              >
                <ProjectCard project={project} />
              </Link>
            )
          )}
        </div>
      </div>
    </section>
  );
};

export default StartersSection;
