import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, GitFork, Target, Users } from "lucide-react";

const guides = [
  {
    icon: MessageSquare,
    color: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
    title: "Communication Best Practices",
    description:
      "Async communication is the lifeblood of remote teams. Learn how to write clear updates, use threads effectively, and keep everyone aligned without constant meetings.",
  },
  {
    icon: GitFork,
    color: "bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400",
    title: "Git Workflow for Teams",
    description:
      "Avoid merge conflicts and chaos with a solid branching strategy. Covers feature branches, pull request etiquette, and code review best practices for collaborative projects.",
  },
  {
    icon: Target,
    color: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
    title: "Defining Project Scope",
    description:
      "Scope creep kills side projects. Discover how to write a clear problem statement, break work into milestones, and keep your team focused on shipping.",
  },
  {
    icon: Users,
    color: "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400",
    title: "Onboarding New Team Members",
    description:
      "A warm onboarding experience sets the tone for the whole project. Learn how to write a great README, assign starter tasks, and make new collaborators feel welcome.",
  },
];

const Guides = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-4xl font-display font-bold mb-4">Collaboration Guides</h1>
            <p className="text-xl text-muted-foreground">
              Everything you need to know to collaborate effectively
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {guides.map((guide) => (
              <Card key={guide.title}>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-lg flex-shrink-0 ${guide.color}`}
                    >
                      <guide.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-2">{guide.title}</h3>
                      <p className="text-muted-foreground text-sm">{guide.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Guides;
