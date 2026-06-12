import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

interface Story {
  title: string;
  badge: string;
  description: string;
  tech: string[];
  quote: string;
  attribution: string;
}

const stories: Story[] = [
  {
    title: "BuildBuddy — From Idea to 500 Users",
    badge: "500 users",
    description:
      "A team of 4 developers met on ColabSphere, built a collaborative study tool from scratch, and launched it publicly within 3 months. The app now serves hundreds of students across multiple universities.",
    tech: ["React", "Node.js"],
    quote: "ColabSphere gave me a team when I had just an idea.",
    attribution: "Priya S., founder",
  },
  {
    title: "OpenWeather Dashboard",
    badge: "Open Source",
    description:
      "Two developers from different countries connected on ColabSphere and built an open-source weather visualization tool together. The project demonstrates what remote collaboration can achieve.",
    tech: ["Vue", "Python"],
    quote:
      "We've never met in person but shipped something we're proud of.",
    attribution: "Marco T.",
  },
  {
    title: "DevPath — Coding Roadmap App",
    badge: "200+ stars",
    description:
      "A 5-person team assembled entirely through ColabSphere built DevPath, an interactive coding roadmap application. The project was open-sourced and quickly gained traction in the developer community.",
    tech: ["Next.js", "FastAPI"],
    quote: "The best side project experience I've ever had.",
    attribution: "Aiden K.",
  },
];

const SuccessStories = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container py-10 sm:py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="editorial-heading text-4xl sm:text-5xl mb-4">
              Success Stories
            </h1>
            <p className="text-xl text-muted-foreground">
              Real projects, real teams, real impact
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-1 mb-16">
            {stories.map((story) => (
              <div key={story.title} className="panel p-8">
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <h2 className="editorial-heading text-3xl">{story.title}</h2>
                  <span className="meta-label bg-foreground/5 px-2 py-1">{story.badge}</span>
                </div>

                <p className="text-muted-foreground mb-4">
                  {story.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-6">
                  {story.tech.map((t) => (
                    <span key={t} className="text-xs font-mono text-terracotta border border-border px-2 py-1">
                      {t}
                    </span>
                  ))}
                </div>

                <blockquote className="border-l-[3px] border-terracotta pl-5">
                  <p className="font-serif italic text-lg text-foreground mb-2">
                    "{story.quote}"
                  </p>
                  <p className="text-sm font-medium text-muted-foreground">
                    — {story.attribution}
                  </p>
                </blockquote>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="text-center">
            <div className="panel-ruled p-12">
              <h2 className="editorial-heading text-3xl mb-3">
                Your project could be next
              </h2>
              <p className="text-muted-foreground mb-6">
                Join thousands of developers building together on ColabSphere.
              </p>
              <Link to="/projects/new" className="btn-editorial">
                Start a Project
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SuccessStories;
