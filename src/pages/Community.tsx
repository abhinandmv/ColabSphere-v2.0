import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, Trophy, Github } from "lucide-react";

const stats = [
  { label: "Members", value: "5,000+" },
  { label: "Projects", value: "1,200+" },
  { label: "Countries", value: "150+" },
];

const communityLinks = [
  {
    icon: MessageSquare,
    color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400",
    title: "Discord Server",
    description:
      "Jump into real-time conversations with developers building cool things. Ask questions, share progress, and find teammates.",
    cta: "Join Discord",
  },
  {
    icon: Github,
    color: "bg-muted text-muted-foreground dark:bg-zinc-800 dark:text-zinc-300",
    title: "GitHub Discussions",
    description:
      "Follow our open source repositories, contribute to the platform itself, and collaborate in the open.",
    cta: "View GitHub",
  },
  {
    icon: Trophy,
    color: "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400",
    title: "Weekly Showcases",
    description:
      "Every Friday the community gathers to share what they've shipped. Get feedback, give encouragement, and celebrate progress.",
    cta: "See Showcases",
  },
];

const Community = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-4xl font-display font-bold mb-4">Join the Community</h1>
            <p className="text-xl text-muted-foreground">
              Connect with thousands of developers building amazing things
            </p>
          </div>

          <div className="grid gap-4 grid-cols-3 mb-12">
            {stats.map((stat) => (
              <Card key={stat.label}>
                <CardContent className="pt-6 text-center">
                  <p className="text-3xl font-display font-bold mb-1">{stat.value}</p>
                  <p className="text-muted-foreground text-sm">{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {communityLinks.map((item) => (
              <Card key={item.title} className="flex flex-col">
                <CardContent className="pt-6 flex flex-col flex-1">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-lg mb-4 ${item.color}`}
                  >
                    <item.icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                  <p className="text-muted-foreground text-sm flex-1 mb-4">{item.description}</p>
                  <a
                    href="#"
                    className="inline-flex items-center justify-center rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-muted-foreground shadow-sm hover:bg-muted hover:text-foreground hover:border-border/80 transition-colors"
                  >
                    {item.cta}
                  </a>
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

export default Community;
