import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import Reveal from "@/components/animations/Reveal";
import { Link } from "react-router-dom";

const FAQS = [
  {
    q: "What is ColabSphere, exactly?",
    a: "A global platform where developers find each other and build real projects together. Browse projects by tech stack and difficulty, request to join a team — or adopt a community starter and lead one yourself.",
  },
  {
    q: "How does 'Open to adopt' work?",
    a: "Starter projects are posted by the community for anyone to take over. The first person to join a starter project automatically becomes its owner (with a +20 XP bonus), sets the direction, and accepts the members who follow.",
  },
  {
    q: "Is it free?",
    a: "Yes. Creating an account, joining projects, team chat, XP and leaderboards — all free. There are no paid tiers and no ads.",
  },
  {
    q: "I'm a beginner. Can I still contribute?",
    a: "Absolutely. Filter projects by 'beginner' difficulty or look for the 'Beginner Friendly' badge. Starter projects are also a safe place to learn — small scope, welcoming teams.",
  },
  {
    q: "How does the XP system work?",
    a: "You earn XP for real contributions: creating projects (+20), joining teams (+15), adopting a starter (+20), and completing projects (+100). XP maps to ranks from Rookie to Legend, shown on your profile and the leaderboard.",
  },
  {
    q: "Who owns what we build?",
    a: "You do. ColabSphere is the meeting place, not the landlord — your code, your IP. We recommend collaborators agree on ownership terms early; our Terms cover the basics.",
  },
];

const FaqSection = () => {
  return (
    <section className="py-20 md:py-32 bg-background">
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <Reveal direction="left">
            <div className="lg:sticky lg:top-28">
              <span className="meta-label mb-4 block">06 — Questions</span>
              <h2 className="font-display text-4xl md:text-5xl text-foreground leading-[1.1]">
                Good to
                <br />
                <span className="italic text-terracotta">know.</span>
              </h2>
              <p className="text-muted-foreground font-serif text-lg mt-5 leading-relaxed">
                Can't find your answer?{" "}
                <Link to="/help" className="text-foreground hover-underline hover-underline-accent font-medium">
                  Visit the help center
                </Link>
                .
              </p>
            </div>
          </Reveal>

          <Reveal direction="up" delay={150} className="lg:col-span-2">
            <Accordion type="single" collapsible className="border-t border-border">
              {FAQS.map((item, i) => (
                <AccordionItem key={i} value={`faq-${i}`} className="border-b border-border">
                  <AccordionTrigger className="font-serif text-lg text-foreground hover:no-underline hover:text-terracotta py-6 text-left">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground font-sans leading-relaxed pb-6">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default FaqSection;
