import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Users, Search, MessageSquare, Rocket } from "lucide-react";

const HowItWorks = () => {
  const steps = [
    {
      icon: Search,
      title: "Browse Projects",
      description: "Explore a wide range of projects across different technologies and difficulty levels. Filter by tech stack, difficulty, or search for specific topics."
    },
    {
      icon: Users,
      title: "Join a Team",
      description: "Found an interesting project? Submit a join request explaining your skills and why you'd be a great fit. Project owners will review and accept qualified members."
    },
    {
      icon: MessageSquare,
      title: "Collaborate",
      description: "Once accepted, use the built-in chat to communicate with your team, share ideas, and coordinate your work on the project."
    },
    {
      icon: Rocket,
      title: "Build Together",
      description: "Work together to bring the project to life. Share code, learn from each other, and build something amazing as a team."
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container py-10 sm:py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="editorial-heading text-4xl sm:text-5xl mb-4">How It Works</h1>
            <p className="text-xl text-muted-foreground">
              Join ColabSphere and start building amazing projects with talented developers worldwide
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            {steps.map((step, index) => (
              <div key={index} className="panel p-8 relative">
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-4xl font-display font-bold text-foreground">
                    0{index + 1}
                  </div>
                  <div className="divider-rule flex-1"></div>
                  <div className="flex h-10 w-10 items-center justify-center border border-border bg-card">
                    <step.icon className="h-5 w-5 text-terracotta" />
                  </div>
                </div>
                <h3 className="editorial-heading text-2xl mb-2">{step.title}</h3>
                <p className="text-base text-muted-foreground">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default HowItWorks;
