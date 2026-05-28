import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  Target, 
  Heart, 
  Globe, 
  LockOpen, 
  GraduationCap, 
  Briefcase, 
  Sparkles,
  Check,
  X,
  Mail
} from "lucide-react";

const About = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="container py-20 border-b border-border">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
              <div className="h-px w-8 bg-primary"></div>
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">Our Story</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-display font-bold mb-6 leading-tight">
              Where developers find their{" "}
              <span className="text-primary">people and projects</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed max-w-2xl">
              ColabSphere is a free collaboration platform built for students, junior developers, and tech enthusiasts who want to build real things, with real people, and grow together.
            </p>
            <Link to="/signup">
              <Button size="lg" className="gap-2">
                Get started — it's free
                <span>→</span>
              </Button>
            </Link>
          </div>
        </section>

        {/* Stats Section */}
        <section className="container py-16">
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border rounded-lg overflow-hidden border border-border">
              <div className="bg-card p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-1">Free</div>
                <div className="text-xs text-muted-foreground">Forever, no paywalls</div>
              </div>
              <div className="bg-card p-6 text-center">
                <div className="text-3xl font-bold text-green-600 dark:text-green-500 mb-1">5</div>
                <div className="text-xs text-muted-foreground">Experience levels to earn</div>
              </div>
              <div className="bg-card p-6 text-center">
                <div className="text-3xl font-bold text-purple-600 dark:text-purple-500 mb-1">Global</div>
                <div className="text-xs text-muted-foreground">Community of builders</div>
              </div>
              <div className="bg-card p-6 text-center">
                <div className="text-3xl font-bold mb-1">0</div>
                <div className="text-xs text-muted-foreground">Ads. Ever.</div>
              </div>
            </div>
          </div>
        </section>

        {/* Mission Section */}
        <section className="container py-16">
          <div className="max-w-4xl mx-auto">
            <div className="mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Mission</span>
            </div>
            <h2 className="text-3xl font-bold mb-6">Built for the builder who's just getting started</h2>
            <div className="space-y-4 text-muted-foreground">
              <p className="leading-relaxed">
                Every developer starts somewhere. You've learned the syntax, done the tutorials, maybe built a few things solo — but breaking into real collaborative work feels impossible without prior experience, and you can't get experience without the opportunity.
              </p>
              <p className="leading-relaxed">
                That's the loop ColabSphere is built to break.
              </p>
            </div>

            <Card className="my-8 border-l-4 border-l-primary bg-primary/5">
              <CardContent className="pt-6">
                <p className="text-lg italic leading-relaxed text-foreground">
                  "We exist to connect developers worldwide so they can collaborate on projects, build portfolios that matter, and level up their skills in a community that values growth over credentials."
                </p>
              </CardContent>
            </Card>

            <p className="text-muted-foreground leading-relaxed">
              We're not a job board. We're not a freelance marketplace. ColabSphere is a place to find your collaborators, ship real projects, and build the kind of portfolio that shows what you're actually capable of.
            </p>
          </div>
        </section>

        <div className="container">
          <div className="max-w-4xl mx-auto">
            <Separator />
          </div>
        </div>

        {/* Values Section */}
        <section className="container py-16">
          <div className="max-w-4xl mx-auto">
            <div className="mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Values</span>
            </div>
            <h2 className="text-3xl font-bold mb-8">What we believe in</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="hover:border-primary transition-colors">
                <CardContent className="pt-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 mb-4">
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">Collaboration first</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Real growth happens when you build alongside others. Every feature on ColabSphere is designed to make team collaboration easier and more rewarding.
                  </p>
                </CardContent>
              </Card>

              <Card className="hover:border-green-500 transition-colors">
                <CardContent className="pt-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10 mb-4">
                    <GraduationCap className="h-5 w-5 text-green-600 dark:text-green-500" />
                  </div>
                  <h3 className="font-semibold mb-2">Learning over labels</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Your current skill level doesn't define your potential. We built a system that rewards progress, not just where you start from.
                  </p>
                </CardContent>
              </Card>

              <Card className="hover:border-purple-500 transition-colors">
                <CardContent className="pt-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10 mb-4">
                    <Globe className="h-5 w-5 text-purple-600 dark:text-purple-500" />
                  </div>
                  <h3 className="font-semibold mb-2">Radical inclusivity</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Great ideas come from everywhere. ColabSphere is a global community that welcomes developers regardless of background, location, or experience.
                  </p>
                </CardContent>
              </Card>

              <Card className="hover:border-yellow-500 transition-colors">
                <CardContent className="pt-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-500/10 mb-4">
                    <LockOpen className="h-5 w-5 text-yellow-600 dark:text-yellow-500" />
                  </div>
                  <h3 className="font-semibold mb-2">Open by default</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    No hidden fees, no premium tiers, no data selling. The platform is free because we believe opportunity shouldn't depend on your ability to pay.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <div className="container">
          <div className="max-w-4xl mx-auto">
            <Separator />
          </div>
        </div>

        {/* Who It's For Section */}
        <section className="container py-16">
          <div className="max-w-4xl mx-auto">
            <div className="mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Who it's for</span>
            </div>
            <h2 className="text-3xl font-bold mb-4">Find yourself here</h2>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              ColabSphere is designed for people at the beginning of their journey — and those who want to keep growing alongside them.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <Badge variant="default" className="mb-3 bg-primary/10 text-primary hover:bg-primary/20">Students</Badge>
                  <h3 className="font-semibold mb-2">Learning to code</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    You've finished a course or bootcamp and want to apply your skills to something real. Find projects that match your level and grow with a team.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <Badge variant="default" className="mb-3 bg-green-500/10 text-green-600 dark:text-green-500 hover:bg-green-500/20">Junior devs</Badge>
                  <h3 className="font-semibold mb-2">Building a portfolio</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    You need shipped projects to show employers. ColabSphere helps you contribute to team builds that you can genuinely be proud of.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <Badge variant="default" className="mb-3 bg-purple-500/10 text-purple-600 dark:text-purple-500 hover:bg-purple-500/20">Enthusiasts</Badge>
                  <h3 className="font-semibold mb-2">Exploring new tech</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    You love building things and want to experiment with new stacks, tools, and ideas alongside people who share your curiosity.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <div className="container">
          <div className="max-w-4xl mx-auto">
            <Separator />
          </div>
        </div>

        {/* How It Works Section */}
        <section className="container py-16">
          <div className="max-w-4xl mx-auto">
            <div className="mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">How it works</span>
            </div>
            <h2 className="text-3xl font-bold mb-8">From zero to shipped, together</h2>

            <div className="space-y-8">
              {/* Step 1 */}
              <div className="flex gap-6">
                <div className="flex-shrink-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-card border border-border font-bold text-primary">
                    1
                  </div>
                  <div className="ml-5 mt-2 h-full w-px bg-border"></div>
                </div>
                <div className="pb-8">
                  <h3 className="font-semibold mb-2 mt-2">Build your profile</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Sign up, add your skills and interests, link your GitHub — your public profile is your calling card. Complete onboarding and earn your first 25 XP.
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex gap-6">
                <div className="flex-shrink-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-card border border-border font-bold text-primary">
                    2
                  </div>
                  <div className="ml-5 mt-2 h-full w-px bg-border"></div>
                </div>
                <div className="pb-8">
                  <h3 className="font-semibold mb-2 mt-2">Discover or create a project</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Browse projects filtered by tech stack, difficulty, and status. Found something exciting? Send a join request. Have an idea? Post it and recruit your team.
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex gap-6">
                <div className="flex-shrink-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-card border border-border font-bold text-primary">
                    3
                  </div>
                  <div className="ml-5 mt-2 h-full w-px bg-border"></div>
                </div>
                <div className="pb-8">
                  <h3 className="font-semibold mb-2 mt-2">Collaborate in real time</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Once you're on a team, get access to a real-time team chat, shared file uploads, and a project activity feed. Everyone stays in sync.
                  </p>
                </div>
              </div>

              {/* Step 4 */}
              <div className="flex gap-6">
                <div className="flex-shrink-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-card border border-border font-bold text-primary">
                    4
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2 mt-2">Level up and ship</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Every action earns XP — joining teams, uploading files, collaborating actively. Hit milestones from Rookie all the way to Legend, and close projects for a 100 XP boost.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="container">
          <div className="max-w-4xl mx-auto">
            <Separator />
          </div>
        </div>

        {/* What We Are/Aren't Section */}
        <section className="container py-16">
          <div className="max-w-4xl mx-auto">
            <div className="mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Scope</span>
            </div>
            <h2 className="text-3xl font-bold mb-4">What ColabSphere is — and isn't</h2>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              We've been intentional about what ColabSphere does and doesn't try to be. Clarity here helps everyone get the most out of the platform.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="border-green-500/50">
                <CardContent className="pt-6 flex gap-3">
                  <Check className="h-5 w-5 text-green-600 dark:text-green-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-sm mb-1">A collaboration discovery platform</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Find and join projects that match your skills and interests.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-red-500/50">
                <CardContent className="pt-6 flex gap-3">
                  <X className="h-5 w-5 text-red-600 dark:text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-sm mb-1">Not a job board</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      We don't post job listings or connect employers with candidates.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-green-500/50">
                <CardContent className="pt-6 flex gap-3">
                  <Check className="h-5 w-5 text-green-600 dark:text-green-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-sm mb-1">A portfolio-building community</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Ship real collaborative projects you can show the world.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-red-500/50">
                <CardContent className="pt-6 flex gap-3">
                  <X className="h-5 w-5 text-red-600 dark:text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-sm mb-1">Not a freelance marketplace</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      We don't facilitate paid work or client-contractor engagements.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-green-500/50">
                <CardContent className="pt-6 flex gap-3">
                  <Check className="h-5 w-5 text-green-600 dark:text-green-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-sm mb-1">A gamified learning environment</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      XP, levels, and leaderboards make the journey rewarding.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-red-500/50">
                <CardContent className="pt-6 flex gap-3">
                  <X className="h-5 w-5 text-red-600 dark:text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-sm mb-1">Not an ad platform</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      No ads, ever. We don't sell your data to anyone.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <div className="container">
          <div className="max-w-4xl mx-auto">
            <Separator />
          </div>
        </div>

        {/* Tech Stack Section */}
        <section className="container py-16">
          <div className="max-w-4xl mx-auto">
            <div className="mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Under the hood</span>
            </div>
            <h2 className="text-3xl font-bold mb-4">Built with the tools you know</h2>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              ColabSphere is built on a modern, open tech stack — the same tools you'd use on your own projects. We believe in practicing what we preach.
            </p>

            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="gap-2">
                <span className="h-2 w-2 rounded-full bg-primary"></span>
                React 18 + TypeScript
              </Badge>
              <Badge variant="outline" className="gap-2">
                <span className="h-2 w-2 rounded-full bg-yellow-500"></span>
                FastAPI (Python)
              </Badge>
              <Badge variant="outline" className="gap-2">
                <span className="h-2 w-2 rounded-full bg-green-500"></span>
                Node.js / Express
              </Badge>
              <Badge variant="outline" className="gap-2">
                <span className="h-2 w-2 rounded-full bg-green-500"></span>
                MongoDB Atlas
              </Badge>
              <Badge variant="outline" className="gap-2">
                <span className="h-2 w-2 rounded-full bg-orange-500"></span>
                WebSockets
              </Badge>
              <Badge variant="outline" className="gap-2">
                <span className="h-2 w-2 rounded-full bg-primary"></span>
                Clerk Auth
              </Badge>
              <Badge variant="outline" className="gap-2">
                <span className="h-2 w-2 rounded-full bg-purple-500"></span>
                Vercel + Railway
              </Badge>
              <Badge variant="outline" className="gap-2">
                <span className="h-2 w-2 rounded-full bg-yellow-500"></span>
                Tailwind CSS
              </Badge>
            </div>
          </div>
        </section>

        <div className="container">
          <div className="max-w-4xl mx-auto">
            <Separator />
          </div>
        </div>

        {/* Contact Section */}
        <section className="container py-16">
          <div className="max-w-4xl mx-auto">
            <div className="mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Get in touch</span>
            </div>
            <h2 className="text-3xl font-bold mb-4">We'd love to hear from you</h2>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              Whether you have feedback, a feature idea, a security concern, or just want to say hello — our inbox is open.
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Card className="bg-muted/30">
                <CardContent className="pt-4">
                  <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">General & Support</div>
                  <a href="mailto:info@colabsphere.com" className="text-sm text-primary hover:underline">
                    info@colabsphere.com
                  </a>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="container py-16">
          <div className="max-w-4xl mx-auto">
            <Card className="bg-card border-border">
              <CardContent className="pt-10 pb-10 text-center">
                <h2 className="text-3xl font-bold mb-4">Ready to start building?</h2>
                <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
                  Join a global community of developers. Find your next project, your next collaborator, and your next level.
                </p>
                <div className="flex gap-3 justify-center flex-wrap">
                  <Link to="/signup">
                    <Button size="lg">Create your free account</Button>
                  </Link>
                  <Link to="/projects">
                    <Button size="lg" variant="outline">Browse projects</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default About;
