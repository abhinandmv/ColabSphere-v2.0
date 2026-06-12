import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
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

      <main className="flex-1 container py-10 sm:py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="editorial-heading text-4xl sm:text-5xl mb-4">Join the Community</h1>
            <p className="text-lg sm:text-xl text-muted-foreground">
              Connect with thousands of developers building amazing things
            </p>
          </div>

          <div className="grid gap-3 sm:gap-4 grid-cols-3 mb-8 sm:mb-12">
            {stats.map((stat) => (
              <div key={stat.label} className="panel p-4 sm:p-6 text-center">
                <p className="editorial-heading text-3xl sm:text-4xl mb-1">{stat.value}</p>
                <p className="meta-label">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {communityLinks.map((item) => (
              <div key={item.title} className="panel p-6 flex flex-col">
                <div className="flex h-10 w-10 items-center justify-center border border-border bg-card mb-4">
                  <item.icon className="h-5 w-5 text-terracotta" />
                </div>
                <h3 className="editorial-heading text-xl mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm flex-1 mb-4">{item.description}</p>
                <a
                  href="#"
                  className="btn-outline-editorial text-sm w-full text-center"
                >
                  {item.cta}
                </a>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Community;
