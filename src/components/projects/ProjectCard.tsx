import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Users, Clock, MapPin, ArrowRight } from "lucide-react";

export interface Project {
  id: string;
  title: string;
  description: string;
  owner: {
    name: string;
    avatar?: string;
    country: string;
  };
  techStack: string[];
  rolesNeeded: string[];
  difficulty: "beginner" | "intermediate" | "advanced";
  duration: string;
  teamSize: number;
  maxTeamSize: number;
  isBeginnerFriendly?: boolean;
  isSeed?: boolean;
  /** Seed project still owned by the community (nobody has adopted it yet) */
  openToAdopt?: boolean;
}

interface ProjectCardProps {
  project: Project;
}

const difficultyColors = {
  beginner:     "text-emerald-700 dark:text-emerald-400",
  intermediate: "text-amber-700 dark:text-amber-400",
  advanced:     "text-red-700 dark:text-red-400",
};

const ProjectCard = ({ project }: ProjectCardProps) => {
  return (
    <article className="panel p-6 flex flex-col h-full group relative transition-transform duration-300 hover:-translate-y-1">
      {/* Open-to-adopt badge (community starter still owned by the community) */}
      {project.isSeed && project.openToAdopt !== false && (
        <div className="absolute -top-3 left-4 z-10 bg-background px-2">
          <span className="meta-label text-terracotta inline-flex items-center gap-1.5">
            🌱 Open to adopt — first joiner becomes owner
          </span>
        </div>
      )}

      {/* Beginner Friendly Badge */}
      {project.isBeginnerFriendly && (
        <div className={`absolute -top-3 z-10 bg-background px-2 ${project.isSeed ? "right-4" : "left-4"}`}>
          <span className="meta-label text-emerald-600 dark:text-emerald-400">
            ✨ Beginner Friendly
          </span>
        </div>
      )}

      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="flex-1">
          <h3 className="font-serif text-xl font-bold group-hover:text-terracotta transition-colors duration-300 line-clamp-1 mb-2">
            {project.title}
          </h3>
          <div className="flex items-center gap-2 text-sm text-muted-foreground font-sans">
            <Avatar className="h-6 w-6">
              <AvatarImage src={project.owner.avatar} />
              <AvatarFallback className="text-xs bg-muted text-muted-foreground">
                {project.owner.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <span>{project.owner.name}</span>
            {project.owner.country && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {project.owner.country}
              </span>
            )}
          </div>
        </div>
        <span className={`meta-label ${difficultyColors[project.difficulty]}`}>
          {project.difficulty}
        </span>
      </div>

      {/* Description */}
      <p className="mb-6 text-sm text-muted-foreground line-clamp-3 flex-grow font-sans leading-relaxed">
        {project.description}
      </p>

      {/* Tech Stack */}
      <div className="mb-6 flex flex-wrap gap-2">
        {project.techStack.slice(0, 4).map((tech, i) => (
          <span
            key={tech}
            className="tag-inline border border-border px-2 py-1 transition-colors group-hover:border-foreground/20"
          >
            {tech}
          </span>
        ))}
        {project.techStack.length > 4 && (
          <span className="tag-inline border border-border px-2 py-1">
            +{project.techStack.length - 4}
          </span>
        )}
      </div>

      {/* Roles Needed */}
      <div className="mb-8">
        <p className="meta-label mb-2">Looking for</p>
        <div className="flex flex-wrap gap-2">
          {project.rolesNeeded.map((role) => (
            <span key={role} className="tag-inline bg-secondary/50 px-2 py-1">
              {role}
            </span>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-auto pt-4 border-t border-border flex items-center justify-between">
        <div className="flex items-center gap-4 text-sm text-muted-foreground font-sans">
          <span className="flex items-center gap-1.5">
            <Users className="h-4 w-4" />
            {project.teamSize}/{project.maxTeamSize}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            {project.duration}
          </span>
        </div>
        <span className="text-sm font-semibold hover-underline group-hover:text-terracotta inline-flex items-center gap-1 uppercase tracking-widest text-foreground transition-colors">
          View
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </article>
  );
};

export default ProjectCard;
