import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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

      <main className="flex-1 container py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-4xl font-display font-bold mb-4">How It Works</h1>
            <p className="text-xl text-muted-foreground">
              Join ColabSphere and start building amazing projects with talented developers worldwide
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            {steps.map((step, index) => (
              <Card key={index} className="relative">
                <CardHeader>
                  <div className="flex items-center gap-4 mb-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      <step.icon className="h-6 w-6 text-primary" />
                    </div>
                    <div className="text-3xl font-bold text-muted-foreground/20">
                      {index + 1}
                    </div>
                  </div>
                  <CardTitle>{step.title}</CardTitle>
                  <CardDescription className="text-base">
                    {step.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default HowItWorks;
