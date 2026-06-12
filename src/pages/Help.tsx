import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { Mail } from "lucide-react";

const faqs = [
  {
    question: "How do I create a project?",
    answer:
      'Click "Create Project" from your dashboard or the projects page, fill in the project details — name, description, tech stack, and roles needed — then post it for others to discover.',
  },
  {
    question: "How do I join a project?",
    answer:
      'Browse the projects page, find one that interests you, and click "Request to Join". Select the role you want to fill and send a short message to the project owner explaining why you\'d be a good fit.',
  },
  {
    question: "Is ColabSphere free to use?",
    answer:
      "Yes, completely free — no credit card required, no hidden costs, and no paywalls. Every feature on the platform is available to all users.",
  },
  {
    question: "How does the XP and leaderboard system work?",
    answer:
      "You earn XP by completing actions on the platform: creating a project (+20 XP), joining a team (+15 XP), completing a project (+100 XP), and more. Accumulate XP to level up through ranks from Rookie all the way to Legend.",
  },
  {
    question: "Can I leave a project?",
    answer:
      "Yes. Reach out to the project owner via the in-app chat to be removed from the project. If you're unable to contact them, use the Help contact below and we'll sort it out.",
  },
  {
    question: "How do I report a user?",
    answer:
      "Use our contact page to report any user conduct that violates our community guidelines. Provide as much detail as possible and our team will review it promptly.",
  },
  {
    question: "What happens when a project is completed?",
    answer:
      "The project owner marks it as closed. All active members earn XP for the completion milestone, and the project remains visible on the platform as a showcase of what the team built.",
  },
  {
    question: "Can I have multiple projects?",
    answer:
      "Yes — you can create up to 10 projects yourself and join unlimited others as a collaborator. There's no cap on how many teams you can be part of.",
  },
];

const Help = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container py-10 sm:py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="editorial-heading text-4xl sm:text-5xl mb-4">Help Center</h1>
            <p className="text-xl text-muted-foreground">Find answers to common questions</p>
          </div>

          <div className="panel mb-10">
            <div className="p-6">
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((faq, index) => (
                  <AccordionItem key={index} value={`item-${index}`} className="border-border">
                    <AccordionTrigger className="text-left font-serif text-lg">{faq.question}</AccordionTrigger>
                    <AccordionContent>
                      <p className="text-muted-foreground">{faq.answer}</p>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>

          <div className="panel">
            <div className="p-6 flex flex-col items-center text-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center border border-border bg-card">
                <Mail className="h-6 w-6 text-terracotta" />
              </div>
              <div>
                <h3 className="editorial-heading text-2xl mb-1">Still need help?</h3>
                <p className="text-muted-foreground text-sm mb-3">
                  Can't find what you're looking for? Reach out and we'll get back to you.
                </p>
                <a
                  href="mailto:info@colabsphere.com"
                  className="hover-underline-accent text-foreground font-medium"
                >
                  info@colabsphere.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Help;
