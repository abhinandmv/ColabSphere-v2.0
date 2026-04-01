import { Button } from "@/components/ui/button";
import ProjectCard, { Project } from "@/components/projects/ProjectCard";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const sampleProjects: Project[] = [
  {
    id: "1",
    title: "AI-Powered Study Buddy App",
    description:
        "Building a mobile app that uses AI to create personalized study plans and flashcards from lecture notes. Looking for motivated learners!",
    owner: {
      name: "Sarah K.",
      country: "USA",
    },
    techStack: ["React Native", "Python", "OpenAI", "Firebase"],
    rolesNeeded: ["Mobile Dev", "Backend Dev", "UI Designer"],
    difficulty: "intermediate",
    duration: "8 weeks",
    teamSize: 2,
    maxTeamSize: 5,
    isBeginnerFriendly: true,
  },
  {
    id: "2",
    title: "Campus Event Discovery Platform",
    description:
        "A web platform to help students discover and organize campus events. Features include event creation, RSVPs, and calendar integration.",
    owner: {
      name: "Marcus L.",
      country: "UK",
    },
    techStack: ["Next.js", "PostgreSQL", "Tailwind CSS", "Prisma"],
    rolesNeeded: ["Frontend Dev", "Backend Dev"],
    difficulty: "beginner",
    duration: "6 weeks",
    teamSize: 1,
    maxTeamSize: 4,
    isBeginnerFriendly: true,
  },
  {
    id: "3",
    title: "Sustainable Fashion Marketplace",
    description:
        "Creating a peer-to-peer platform for students to buy, sell, and trade pre-loved clothing. Focus on sustainability and campus communities.",
    owner: {
      name: "Aisha M.",
      country: "Nigeria",
    },
    techStack: ["Vue.js", "Node.js", "MongoDB", "Stripe"],
    rolesNeeded: ["Full Stack Dev", "Product Manager"],
    difficulty: "intermediate",
    duration: "10 weeks",
    teamSize: 3,
    maxTeamSize: 6,
  },
  {
    id: "4",
    title: "Mental Health Check-in Bot",
    description:
        "A friendly Discord bot that helps students track their mental wellness with daily check-ins, mood tracking, and helpful resources.",
    owner: {
      name: "Jun W.",
      country: "Japan",
    },
    techStack: ["Python", "Discord.py", "SQLite", "NLP"],
    rolesNeeded: ["Python Dev", "UX Researcher"],
    difficulty: "beginner",
    duration: "4 weeks",
    teamSize: 1,
    maxTeamSize: 3,
    isBeginnerFriendly: true,
  },
];

const ProjectsPreview = () => {
  return (
      <section className="py-20 md:py-28 bg-gradient-soft">
        <div className="container">
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12">
            <div>
              <h2 className="font-display text-3xl font-bold text-foreground md:text-4xl mb-2">
                Example Projects
              </h2>
              <p className="text-lg text-muted-foreground">
                Join exciting projects and start building with amazing teammates
              </p>
            </div>

            {/* This button works normally */}
            <Button variant="outline" asChild>
              <Link to="/projects" className="flex items-center gap-2">
                View All Projects
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          {/* Projects Grid — EQUAL HEIGHT FIX */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 items-stretch">
            {sampleProjects.map((project, index) => (
                <div
                    key={project.id}
                    className="animate-fade-in-up h-full flex"
                    style={{ animationDelay: `${index * 0.1}s` }}
                    onClick={(e) => {
                      // Block navigation/actions but keep hover + button feel
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                >
                  <ProjectCard project={project} />
                </div>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-16 text-center">
            <p className="text-muted-foreground mb-4">
              Have an idea of your own?
            </p>
            <Button variant="hero" size="lg" asChild>
              <Link to="/signup" className="flex items-center gap-2">
                Create Your Own Project
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
  );
};

export default ProjectsPreview;
