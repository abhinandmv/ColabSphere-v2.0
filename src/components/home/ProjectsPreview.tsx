import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import ProjectCard, { Project } from "@/components/projects/ProjectCard";
import { api } from "@/lib/api";
import { transformProjectFromBackend } from "@/lib/transformers";
import { useScrollReveal } from "@/hooks/useScrollReveal";

// Fallback samples — shown when the API is unreachable (e.g. backend asleep on shared hosting)
const SAMPLE_PROJECTS: Project[] = [
  {
    id: "1",
    title: "AI Writing Assistant",
    description:
      "Building an open-source alternative to Grammarly using LLMs. Looking for frontend experts to build the text editor interface and backend devs for the inference API.",
    owner: {
      name: "Alex Chen",
      country: "Canada",
      avatar: "https://i.pravatar.cc/150?u=1",
    },
    techStack: ["React", "TypeScript", "Python", "FastAPI"],
    rolesNeeded: ["Frontend Dev", "AI Engineer"],
    difficulty: "advanced",
    duration: "2 months",
    teamSize: 2,
    maxTeamSize: 4,
  },
  {
    id: "2",
    title: "Dev Portfolio Generator",
    description:
      "A simple tool that generates a beautiful developer portfolio from a GitHub username. Great project for beginners to learn React and API integration.",
    owner: {
      name: "Sarah Jenkins",
      country: "UK",
      avatar: "https://i.pravatar.cc/150?u=2",
    },
    techStack: ["Next.js", "TailwindCSS", "GitHub API"],
    rolesNeeded: ["React Developer", "UI Designer"],
    difficulty: "beginner",
    duration: "3 weeks",
    teamSize: 1,
    maxTeamSize: 3,
    isBeginnerFriendly: true,
  },
];

const ProjectsPreview = () => {
  const [projects, setProjects] = useState<Project[]>(SAMPLE_PROJECTS);
  const { ref, isVisible } = useScrollReveal({ threshold: 0.1 });

  // Try to load real open projects; keep samples on failure
  useEffect(() => {
    let cancelled = false;
    api
      .getProjects({ page: 1, limit: 4, status: "open" })
      .then((res) => {
        if (cancelled) return;
        const live = res.projects.map(transformProjectFromBackend);
        if (live.length > 0) setProjects(live.slice(0, 4));
      })
      .catch(() => {
        /* keep sample projects */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="py-12 sm:py-16 md:py-32 bg-background relative" ref={ref}>
      <div className="container">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-16 gap-6">
          <div>
            <span className="meta-label mb-4 block">03 — Featured Work</span>
            <h2 className="font-display text-4xl md:text-5xl text-foreground">
              Recent Projects
            </h2>
          </div>
          <Link
            to="/projects"
            className="flex items-center gap-2 text-sm font-semibold text-foreground hover-underline pb-1"
          >
            Explore all projects <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div
          className={`grid grid-cols-1 lg:grid-cols-2 gap-8 border-t border-border pt-8 transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          {projects.map((project, idx) => (
            <div
              key={project.id}
              className="transition-all duration-700"
              style={{ transitionDelay: `${Math.min(idx, 3) * 150}ms` }}
            >
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProjectsPreview;
