import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
}

interface ProjectCardProps {
  project: Project;
}

const difficultyColors = {
  beginner: "bg-success/10 text-success border-success/20",
  intermediate: "bg-warning/10 text-warning border-warning/20",
  advanced: "bg-destructive/10 text-destructive border-destructive/20",
};

const ProjectCard = ({ project }: ProjectCardProps) => {
  return (
    <article className="group relative flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-2 hover-shine overflow-visible">
      {/* Animated top accent line — only visible on hover */}
      <div className="absolute top-0 left-4 right-4 h-0.5 rounded-full overflow-hidden">
        <div className="h-full w-0 bg-primary/80 transition-all duration-500 ease-out group-hover:w-full" />
      </div>

      {/* Beginner Friendly Badge */}
      {project.isBeginnerFriendly && (
        <div className="absolute -top-3 left-4 z-10">
          <Badge className="bg-success text-success-foreground shadow-md transition-transform duration-300 group-hover:scale-105">
            ✨ Beginner Friendly
          </Badge>
        </div>
      )}

      {/* Header */}
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="flex-1">
          <h3 className="font-display text-lg font-semibold text-foreground group-hover:text-primary transition-colors duration-300 line-clamp-1">
            {project.title}
          </h3>
          <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
            <Avatar className="h-5 w-5 transition-transform duration-300 group-hover:scale-110">
              <AvatarImage src={project.owner.avatar} />
              <AvatarFallback className="text-xs bg-primary/10 text-primary">
                {project.owner.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <span>{project.owner.name}</span>
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {project.owner.country}
            </span>
          </div>
        </div>
        <Badge variant="outline" className={`${difficultyColors[project.difficulty]} transition-transform duration-300 group-hover:scale-105`}>
          {project.difficulty}
        </Badge>
      </div>

      {/* Description */}
      <p className="mb-4 text-sm text-muted-foreground line-clamp-2 flex-grow">
        {project.description}
      </p>

      {/* Tech Stack */}
      <div className="mb-4 flex flex-wrap gap-1.5">
        {project.techStack.slice(0, 4).map((tech, i) => (
          <Badge
            key={tech}
            variant="secondary"
            className="text-xs font-normal transition-all duration-300 hover:bg-primary/10 hover:text-primary"
            style={{ transitionDelay: `${i * 30}ms` }}
          >
            {tech}
          </Badge>
        ))}
        {project.techStack.length > 4 && (
          <Badge variant="secondary" className="text-xs font-normal">
            +{project.techStack.length - 4}
          </Badge>
        )}
      </div>

      {/* Roles Needed */}
      <div className="mb-4">
        <p className="mb-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Looking for
        </p>
        <div className="flex flex-wrap gap-1.5">
          {project.rolesNeeded.map((role) => (
            <Badge key={role} className="bg-primary/10 text-primary border-0 text-xs transition-all duration-200 hover:bg-primary/20">
              {role}
            </Badge>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-auto flex items-center justify-between pt-4 border-t border-border">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Users className="h-4 w-4" />
            {project.teamSize}/{project.maxTeamSize}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            {project.duration}
          </span>
        </div>
        <Button size="sm" className="gap-1 group-hover:gap-2 transition-all duration-300 group-hover:shadow-md">
          View
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </Button>
      </div>
    </article>
  );
};

export default ProjectCard;
