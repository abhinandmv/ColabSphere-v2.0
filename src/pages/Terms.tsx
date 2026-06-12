import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { AlertCircle, Scale, Calendar, MapPin } from "lucide-react";

const Terms = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container py-10 sm:py-16">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <span className="meta-label border border-border px-2 py-1 mb-4 gap-1.5">
              <Scale className="h-3 w-3" />
              Legal Document
            </span>
            <h1 className="editorial-heading text-5xl mb-4">
              Terms of Service
            </h1>
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                Effective: June 1, 2026
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                Last updated: June 13, 2026
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                ColabSphere
              </span>
            </div>
          </div>

          {/* Important Notice */}
          <Alert className="mb-8 border-primary/50 bg-primary/5">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Please read carefully</AlertTitle>
            <AlertDescription>
              These Terms of Service ("Terms") constitute a legally binding agreement between you and ColabSphere ("we," "us," or "our"). By accessing or using our platform, you agree to be bound by these Terms. If you do not agree, please do not use ColabSphere.
            </AlertDescription>
          </Alert>

          {/* Table of Contents */}
          <div className="panel mb-8">
            <div className="p-6">
              <h3 className="meta-label text-muted-foreground mb-4">
                Contents
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                <a href="#s1" className="text-muted-foreground hover:text-foreground transition-colors">01. Acceptance of Terms</a>
                <a href="#s2" className="text-muted-foreground hover:text-foreground transition-colors">02. Eligibility</a>
                <a href="#s3" className="text-muted-foreground hover:text-foreground transition-colors">03. Account & Authentication</a>
                <a href="#s4" className="text-muted-foreground hover:text-foreground transition-colors">04. Permitted Use</a>
                <a href="#s5" className="text-muted-foreground hover:text-foreground transition-colors">05. Prohibited Conduct</a>
                <a href="#s6" className="text-muted-foreground hover:text-foreground transition-colors">06. User-Generated Content</a>
                <a href="#s7" className="text-muted-foreground hover:text-foreground transition-colors">07. Projects, Teams & Collaboration</a>
                <a href="#s8" className="text-muted-foreground hover:text-foreground transition-colors">08. Gamification & XP System</a>
                <a href="#s9" className="text-muted-foreground hover:text-foreground transition-colors">09. Intellectual Property</a>
                <a href="#s10" className="text-muted-foreground hover:text-foreground transition-colors">10. Third-Party Services</a>
                <a href="#s11" className="text-muted-foreground hover:text-foreground transition-colors">11. Disclaimers & No Warranties</a>
                <a href="#s12" className="text-muted-foreground hover:text-foreground transition-colors">12. Limitation of Liability</a>
                <a href="#s13" className="text-muted-foreground hover:text-foreground transition-colors">13. Indemnification</a>
                <a href="#s14" className="text-muted-foreground hover:text-foreground transition-colors">14. Termination</a>
                <a href="#s15" className="text-muted-foreground hover:text-foreground transition-colors">15. Governing Law & Dispute Resolution</a>
                <a href="#s16" className="text-muted-foreground hover:text-foreground transition-colors">16. Changes to These Terms</a>
                <a href="#s17" className="text-muted-foreground hover:text-foreground transition-colors">17. Contact Us</a>
              </div>
            </div>
          </div>

          {/* Section 1: Acceptance */}
          <section id="s1" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">01</span>
              <h2 className="editorial-heading text-3xl">Acceptance of Terms</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  By creating an account, accessing, or using ColabSphere (the "Platform," "Service," or "Website") at{" "}
                  <a href="https://colabsphere.com" className="text-primary hover:underline">colabsphere.com</a> or any associated domain, you acknowledge that you have read, understood, and agree to be bound by these Terms, along with our Privacy Policy, which is incorporated herein by reference.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  If you are using ColabSphere on behalf of an organization or entity, you represent and warrant that you are authorized to bind that organization to these Terms, and all references to "you" shall include that organization.
                </p>
              </div>
            </div>
          </section>

          {/* Section 2: Eligibility */}
          <section id="s2" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">02</span>
              <h2 className="editorial-heading text-3xl">Eligibility</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  ColabSphere is intended solely for users aged <strong className="text-foreground">18 and above</strong>. By using the Platform, you represent and warrant that:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                  <li>You are at least 18 years old;</li>
                  <li>You have the legal capacity to enter into a binding contract;</li>
                  <li>You are not barred from receiving services under applicable law;</li>
                  <li>You will comply with these Terms at all times.</li>
                </ul>
                <p className="text-muted-foreground leading-relaxed">
                  We do not knowingly collect data from anyone under 18. If we become aware that a user is under 18, we will promptly terminate that account and delete associated data.
                </p>
              </div>
            </div>
          </section>

          {/* Section 3: Account Registration */}
          <section id="s3" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">03</span>
              <h2 className="editorial-heading text-3xl">Account Registration & Authentication</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  Accounts on ColabSphere are created and managed through <strong className="text-foreground">Clerk</strong>, our third-party authentication provider. You may register using Google, GitHub, or a valid email address and password.
                </p>
                <div>
                  <h3 className="editorial-heading text-xl mb-2">Your Responsibilities</h3>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                    <li>You are responsible for maintaining the confidentiality of your login credentials.</li>
                    <li>You agree to notify us immediately at <a href="mailto:info@colabsphere.com" className="text-primary hover:underline">info@colabsphere.com</a> if you suspect any unauthorized access to your account.</li>
                    <li>You are responsible for all activity that occurs under your account.</li>
                    <li>You may not share your account, sell it, or transfer it to another person.</li>
                    <li>You must provide accurate, current, and complete information when registering.</li>
                  </ul>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  We reserve the right to disable any account at our sole discretion if we believe it has been compromised or used in violation of these Terms.
                </p>
              </div>
            </div>
          </section>

          {/* Section 4: Permitted Use */}
          <section id="s4" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">04</span>
              <h2 className="editorial-heading text-3xl">Permitted Use</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  ColabSphere is a <strong className="text-foreground">professional collaboration platform</strong> designed to help developers and tech enthusiasts discover projects, form teams, build portfolios, and grow their skills. You may use the Platform to:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                  <li>Create and post developer project listings;</li>
                  <li>Discover and request to join open projects;</li>
                  <li>Communicate with team members via real-time team chat;</li>
                  <li>Upload files relevant to your project work;</li>
                  <li>Build and display your professional profile and portfolio;</li>
                  <li>Participate in the XP and leveling system;</li>
                  <li>Bookmark and track projects of interest.</li>
                </ul>
                <Alert className="border-yellow-500/50 bg-yellow-500/5">
                  <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-500" />
                  <AlertTitle className="text-yellow-600 dark:text-yellow-500">Important</AlertTitle>
                  <AlertDescription className="text-muted-foreground">
                    ColabSphere is <strong>not</strong> a job board, a freelance marketplace, or a platform for soliciting paid work. Any commercial solicitation, recruitment offers, or paid engagement arranged through the Platform is done entirely at your own risk and outside the scope of our service.
                  </AlertDescription>
                </Alert>
              </div>
            </div>
          </section>

          {/* Section 5: Prohibited Conduct */}
          <section id="s5" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">05</span>
              <h2 className="editorial-heading text-3xl">Pro hibited Conduct</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  You agree <strong className="text-foreground">not</strong> to engage in any of the following:
                </p>
                
                <div>
                  <h3 className="editorial-heading text-xl mb-2">Abuse & Harmful Behavior</h3>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                    <li>Harassing, threatening, bullying, or intimidating other users;</li>
                    <li>Posting hate speech, discriminatory content, or material that promotes violence;</li>
                    <li>Sharing pornographic, obscene, or sexually explicit content;</li>
                    <li>Impersonating another person, organization, or ColabSphere itself;</li>
                    <li>Engaging in any form of doxxing or sharing others' private information without consent.</li>
                  </ul>
                </div>

                <div>
                  <h3 className="editorial-heading text-xl mb-2">Platform Integrity</h3>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                    <li>Creating fake, duplicate, or bot accounts;</li>
                    <li>Sending unsolicited messages or spam to other users;</li>
                    <li>Manipulating the XP or leaderboard system through fraudulent means;</li>
                    <li>Scraping, crawling, or automated data extraction without prior written permission;</li>
                    <li>Attempting to reverse-engineer, decompile, or hack any part of the Platform;</li>
                    <li>Circumventing rate limits, authentication, or other security controls;</li>
                    <li>Uploading malicious files, malware, or code designed to harm the Platform or its users.</li>
                  </ul>
                </div>
                   
                <div>
                  <h3 className="editorial-heading text-xl mb-2">Legal Violations</h3>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                    <li>Using the Platform for any illegal activity;</li>
                    <li>Posting content that infringes upon the intellectual property rights of any third party;</li>
                    <li>Violating any applicable local, national, or international law or regulation.</li>
                  </ul>
                </div>

                <p className="text-muted-foreground leading-relaxed">
                  We reserve the right to investigate, suspend, or terminate accounts engaged in prohibited conduct, and to report illegal activities to relevant authorities.
                </p>
              </div>
            </div>
          </section>

          {/* Section 6: User-Generated Content */}
          <section id="s6" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">06</span>
              <h2 className="editorial-heading text-3xl">User-Generated Content</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  "User Content" refers to any information, text, files, messages, profile data, or other materials you submit to ColabSphere, including project descriptions, chat messages, profile bios, and uploaded files.
                </p>

                <div>
                  <h3 className="editorial-heading text-xl mb-2">Your Ownership</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    You retain full ownership of any intellectual property rights you hold in the User Content you submit. ColabSphere does not claim ownership over your original work.
                  </p>
                </div>

                <div>
                  <h3 className="editorial-heading text-xl mb-2">License to ColabSphere</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    By submitting User Content to the Platform, you grant ColabSphere a <strong className="text-foreground">worldwide, non-exclusive, royalty-free, sublicensable license</strong> to use, host, store, display, reproduce, and distribute that content solely for the purposes of operating and improving the Platform. This license terminates when you delete the content or your account.
                  </p>
                </div>

                <div>
                  <h3 className="editorial-heading text-xl mb-2">Your Representations</h3>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                    <li>You own or have the necessary rights to the content you submit;</li>
                    <li>Your content does not violate any third-party rights;</li>
                    <li>Your content complies with these Terms and applicable law.</li>
                  </ul>
                </div>

                <div>
                  <h3 className="editorial-heading text-xl mb-2">Visibility of Content</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Project listings, profiles, and public activity may be visible to all users. Chat messages are visible to all members of the relevant project team. By posting content, you understand and accept this visibility.
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    We reserve the right (but not the obligation) to review, moderate, or remove any User Content that violates these Terms.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Section 7: Projects, Teams & Collaboration */}
          <section id="s7" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">07</span>
              <h2 className="editorial-heading text-3xl">Projects, Teams & Collaboration</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <div>
                  <h3 className="editorial-heading text-xl mb-2">Project Ownership & Responsibility</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    As a project owner, you are solely responsible for the projects you create, including their content, the roles you advertise, the team members you accept, and the management of your project. ColabSphere is a discovery and communication platform — we are not a party to any collaboration arrangement between users.
                  </p>
                </div>

                <div>
                  <h3 className="editorial-heading text-xl mb-2">Join Requests</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Project owners have full discretion to accept or decline join requests. Declining a request does not constitute discrimination. ColabSphere is not responsible for any join request decisions.
                  </p>
                </div>

                <div>
                  <h3 className="editorial-heading text-xl mb-2">Team Member Removal</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Project owners may remove team members. Removed members retain access to the project chat for a <strong className="text-foreground">3-day retention period</strong> after removal before full access is revoked. ColabSphere is not liable for any disputes arising from removal decisions.
                  </p>
                </div>

                <div>
                  <h3 className="editorial-heading text-xl mb-2">Project Deletion</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Projects with active teams require a consensus-based deletion process. Project owners must initiate a deletion request, and the process is subject to platform-defined procedures. ColabSphere reserves the right to remove any project at any time for violation of these Terms.
                  </p>
                </div>

                <div>
                  <h3 className="editorial-heading text-xl mb-2">Disputes Between Users</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Any disputes between project owners and team members, including intellectual property disagreements, attribution disputes, or interpersonal conflicts, are the sole responsibility of the parties involved. ColabSphere will not mediate, arbitrate, or be held liable for such disputes.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Section 8: Gamification & XP System */}
          <section id="s8" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">08</span>
              <h2 className="editorial-heading text-3xl">Gamification & XP System</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  ColabSphere operates an experience points (XP) and leveling system designed to reward engagement and collaboration. XP, levels, and leaderboard rankings are virtual, non-monetary rewards with no cash value.
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                  <li>XP awards are determined solely by ColabSphere at our discretion;</li>
                  <li>We reserve the right to modify, reset, or discontinue the XP system at any time without notice or compensation;</li>
                  <li>Attempting to artificially inflate XP through fraudulent activity (e.g., spam messaging, fake projects, bot accounts) is a violation of these Terms and may result in account termination;</li>
                  <li>Leaderboard rankings are publicly visible. If you do not wish to appear on the leaderboard, you may opt out in your account settings;</li>
                  <li>XP and levels are non-transferable and hold no real-world monetary value.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section 9: Intellectual Property */}
          <section id="s9" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">09</span>
              <h2 className="editorial-heading text-3xl">Intellectual Property</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <div>
                  <h3 className="editorial-heading text-xl mb-2">ColabSphere's IP</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    The ColabSphere name, logo, brand, design, codebase, and all platform-level content are the exclusive intellectual property of ColabSphere and are protected by copyright, trademark, and other applicable laws. You may not copy, reproduce, or use any of our brand assets without prior written consent.
                  </p>
                </div>

                <div>
                  <h3 className="editorial-heading text-xl mb-2">User Project IP</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    ColabSphere does not adjudicate intellectual property ownership of projects created or worked on through the Platform. Any arrangement regarding IP ownership of collaborative work is strictly between the users involved. We strongly recommend that collaborators establish clear written agreements regarding IP ownership outside of ColabSphere.
                  </p>
                </div>

                <div>
                  <h3 className="editorial-heading text-xl mb-2">DMCA / Copyright Infringement</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    If you believe content on ColabSphere infringes your copyright, please contact us at{" "}
                    <a href="mailto:info@colabsphere.com" className="text-primary hover:underline">info@colabsphere.com</a> with a detailed DMCA takedown notice including: (1) identification of the copyrighted work; (2) identification of the infringing material and its location; (3) your contact information; (4) a statement of good-faith belief; and (5) a statement of accuracy under penalty of perjury.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Section 10: Third-Party Services */}
          <section id="s10" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">10</span>
              <h2 className="editorial-heading text-3xl">Third-Party Services</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  ColabSphere integrates with third-party services including Clerk (authentication), MongoDB Atlas (database), and Google Cloud Platform (hosting and infrastructure in the Mumbai, India region). Your use of these services is governed by their respective terms of service and privacy policies. Google Cloud processes and stores data in accordance with its Cloud Data Processing Addendum.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  The Platform may contain links to external websites or resources. We do not control, endorse, or accept responsibility for any third-party content, products, or services. Accessing third-party links is at your own risk.
                </p>
              </div>
            </div>
          </section>

          {/* Section 11: Disclaimers */}
          <section id="s11" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">11</span>
              <h2 className="editorial-heading text-3xl">Disclaimers & No Warranties</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <Alert className="border-yellow-500/50 bg-yellow-500/5">
                  <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-500" />
                  <AlertTitle className="text-yellow-600 dark:text-yellow-500">Disclaimer of Warranties</AlertTitle>
                  <AlertDescription className="text-muted-foreground">
                    THE PLATFORM IS PROVIDED ON AN "AS IS" AND "AS AVAILABLE" BASIS WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, NON-INFRINGEMENT, OR CONTINUOUS AVAILABILITY.
                  </AlertDescription>
                </Alert>

                <p className="text-muted-foreground leading-relaxed">
                  ColabSphere does not warrant that:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                  <li>The Platform will be uninterrupted, error-free, or secure at all times;</li>
                  <li>Any data stored on the Platform will be preserved indefinitely or free from loss;</li>
                  <li>Project collaborations will result in any particular outcome;</li>
                  <li>Information provided by other users is accurate, complete, or reliable;</li>
                  <li>The Platform will meet your specific requirements or expectations.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section 12: Limitation of Liability */}
          <section id="s12" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">12</span>
              <h2 className="editorial-heading text-3xl">Limitation of Liability</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  To the fullest extent permitted by applicable law, ColabSphere, its founders, employees, contractors, and affiliates shall not be liable for any:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                  <li>Indirect, incidental, special, consequential, or punitive damages;</li>
                  <li>Loss of profits, data, goodwill, or business opportunities;</li>
                  <li>Damages arising from your use of or inability to use the Platform;</li>
                  <li>Damages arising from unauthorized access to your account or data;</li>
                  <li>Damages arising from disputes between users;</li>
                  <li>Damages arising from intellectual property disputes between collaborators.</li>
                </ul>
                <p className="text-muted-foreground leading-relaxed">
                  In jurisdictions where limitations of liability are not permitted for certain damages, our liability shall be limited to the maximum extent allowed by law. In all cases, our total aggregate liability to you shall not exceed <strong className="text-foreground">USD $100</strong>.
                </p>
              </div>
            </div>
          </section>

          {/* Section 13: Indemnification */}
          <section id="s13" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">13</span>
              <h2 className="editorial-heading text-3xl">Indemnification</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  You agree to defend, indemnify, and hold harmless ColabSphere, its founders, employees, contractors, and affiliates from and against any claims, liabilities, damages, losses, costs, and expenses (including reasonable legal fees) arising out of or in connection with:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                  <li>Your use of the Platform;</li>
                  <li>Your User Content;</li>
                  <li>Your violation of these Terms;</li>
                  <li>Your violation of any third-party rights, including intellectual property or privacy rights;</li>
                  <li>Any dispute between you and another user.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section 14: Termination */}
          <section id="s14" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">14</span>
              <h2 className="editorial-heading text-3xl">Termination</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <div>
                  <h3 className="editorial-heading text-xl mb-2">By You</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    You may delete your account at any time from your Settings page. Chat messages you sent will be deleted or anonymized (shown as 'Deleted User') within 30 days of account deletion. Project content you created will be handled per the project deletion process. Your personal data will be removed within 30 days as described in our Privacy Policy.
                  </p>
                </div>

                <div>
                  <h3 className="editorial-heading text-xl mb-2">By ColabSphere</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    We reserve the right to suspend or permanently terminate your account, with or without notice, if we reasonably believe you have violated these Terms, if required by law, or if continued operation of your account poses a risk to the Platform or other users.
                  </p>
                </div>

                <div>
                  <h3 className="editorial-heading text-xl mb-2">Effect of Termination</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Upon termination, your right to access and use the Platform immediately ceases. All licenses granted to you under these Terms are revoked. Sections that by their nature should survive termination (including Sections 9, 11, 12, 13, and 15) will continue to apply.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Section 15: Governing Law */}
          <section id="s15" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">15</span>
              <h2 className="editorial-heading text-3xl">Governing Law & Dispute Resolution</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  These Terms shall be governed by and construed in accordance with the laws of India. Any disputes arising under these Terms shall be subject to the exclusive jurisdiction of the courts of Ghaziabad, India.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  We encourage users to resolve disputes amicably by contacting us at{" "}
                  <a href="mailto:info@colabsphere.com" className="text-primary hover:underline">info@colabsphere.com</a> before initiating any formal legal proceedings. If a dispute cannot be resolved informally, it shall be subject to the courts of Ghaziabad, India.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Users in India are additionally protected under the Digital Personal Data Protection Act, 2023. Indian users may exercise their rights as described in our Privacy Policy.
                </p>
              </div>
            </div>
          </section>

          {/* Section 16: Changes to Terms */}
          <section id="s16" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">16</span>
              <h2 className="editorial-heading text-3xl">Changes to These Terms</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  We may update these Terms from time to time. When we do, we will revise the "Last updated" date at the top of this page. For significant changes, we will notify users via the Platform's notification system or email.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Your continued use of ColabSphere after any changes take effect constitutes your acceptance of the revised Terms. If you do not agree to the updated Terms, you must stop using the Platform and may delete your account.
                </p>
              </div>
            </div>
          </section>

          {/* Section 17: Contact */}
          <section id="s17" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">17</span>
              <h2 className="editorial-heading text-3xl">Contact Us</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  If you have any questions about these Terms, please contact us:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <div className="panel bg-muted/30">
                    <div className="p-6 pt-4">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">General & Support</div>
                      <a href="mailto:info@colabsphere.com" className="text-sm text-primary hover:underline">
                        info@colabsphere.com
                      </a>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-border">
                  <h4 className="editorial-heading text-lg mb-3">Grievance Officer</h4>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    In accordance with the Information Technology Act, 2000 and the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021, ColabSphere has designated a Grievance Officer to address complaints and concerns raised by users.
                  </p>
                  <div className="space-y-3 text-sm">
                    <div>
                      <div className="text-muted-foreground">Name: <span className="text-foreground">Abhinand Meethele Valappil</span></div>
                      <div className="text-muted-foreground">Email: <a href="mailto:abhinandmv@colabsphere.com" className="text-primary hover:underline">abhinandmv@colabsphere.com</a></div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Name: <span className="text-foreground">Garv Randhar</span></div>
                      <div className="text-muted-foreground">Email: <a href="mailto:garvr@colabsphere.com" className="text-primary hover:underline">garvr@colabsphere.com</a></div>
                    </div>
                  </div>
                  <p className="text-muted-foreground leading-relaxed mt-4">
                    <strong className="text-foreground">Response Time:</strong> We will acknowledge your grievance within 24 hours and resolve it within 15 days of receipt.
                  </p>
                  <p className="text-muted-foreground leading-relaxed mt-2">
                    If you are unsatisfied with the resolution, you may escalate your complaint to the relevant authorities under applicable Indian law.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Footer */}
          <Separator className="my-8" />
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <span>© 2026 ColabSphere. All rights reserved.</span>
            <span>Effective: June 1, 2026</span>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Terms;
