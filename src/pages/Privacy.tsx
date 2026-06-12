import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Shield, Calendar, MapPin, Eye, Edit, Trash2, Package, BellOff, Mail } from "lucide-react";

const Privacy = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container py-10 sm:py-16">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <span className="meta-label border border-border px-2 py-1 mb-4 gap-1.5 border-green-500/50 text-green-600 dark:text-green-500">
              <Shield className="h-3 w-3" />
              Privacy Document
            </span>
            <h1 className="editorial-heading text-5xl mb-4">
              Privacy Policy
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

          {/* Commitment Notice */}
          <Alert className="mb-8 border-green-500/50 bg-green-500/5">
            <Shield className="h-4 w-4 text-green-600 dark:text-green-500" />
            <AlertTitle className="text-green-600 dark:text-green-500">Our commitment to your privacy</AlertTitle>
            <AlertDescription>
              ColabSphere is built for developers, by developers. We collect only what we need to operate the platform, we never sell your data, and we give you full control over your information. This policy explains exactly what we collect, why, and how you can control it.
            </AlertDescription>
          </Alert>

          {/* Table of Contents */}
          <div className="panel mb-8">
            <div className="p-6">
              <h3 className="meta-label text-muted-foreground mb-4">
                Contents
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                <a href="#s1" className="text-muted-foreground hover:text-foreground transition-colors">01. Who We Are & Scope</a>
                <a href="#s2" className="text-muted-foreground hover:text-foreground transition-colors">02. Data We Collect</a>
                <a href="#s3" className="text-muted-foreground hover:text-foreground transition-colors">03. How We Use Your Data</a>
                <a href="#s4" className="text-muted-foreground hover:text-foreground transition-colors">04. Data Sharing & Disclosure</a>
                <a href="#s5" className="text-muted-foreground hover:text-foreground transition-colors">05. Third-Party Services</a>
                <a href="#s6" className="text-muted-foreground hover:text-foreground transition-colors">06. Data Security</a>
                <a href="#s7" className="text-muted-foreground hover:text-foreground transition-colors">07. Data Retention</a>
                <a href="#s8" className="text-muted-foreground hover:text-foreground transition-colors">08. Your Rights & Choices</a>
                <a href="#s9" className="text-muted-foreground hover:text-foreground transition-colors">09. DPDP Act (India)</a>
                <a href="#s10" className="text-muted-foreground hover:text-foreground transition-colors">10. GDPR (EU Users)</a>
                <a href="#s11" className="text-muted-foreground hover:text-foreground transition-colors">11. CCPA (California)</a>
                <a href="#s12" className="text-muted-foreground hover:text-foreground transition-colors">12. Children's Privacy</a>
                <a href="#s13" className="text-muted-foreground hover:text-foreground transition-colors">13. Cookies & Local Storage</a>
                <a href="#s14" className="text-muted-foreground hover:text-foreground transition-colors">14. Changes to This Policy</a>
                <a href="#s15" className="text-muted-foreground hover:text-foreground transition-colors">15. Contact, Data Requests &amp; Grievance Officer</a>
              </div>
            </div>
          </div>

          {/* Section 1: Overview */}
          <section id="s1" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">01</span>
              <h2 className="editorial-heading text-3xl">Who We Are & Scope</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  ColabSphere ("we," "us," or "our") operates the platform available at{" "}
                  <a href="https://colabsphere.com" className="text-primary hover:underline">colabsphere.com</a>. We are the data controller for personal information processed through the Platform.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  This Privacy Policy applies to all users of ColabSphere globally. It describes how we collect, use, store, share, and protect your personal data when you use our services. By using ColabSphere, you agree to the practices described in this policy.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  For questions or concerns, contact us at{" "}
                  <a href="mailto:info@colabsphere.com" className="text-primary hover:underline">info@colabsphere.com</a>.
                </p>
              </div>
            </div>
          </section>

          {/* Section 2: Data We Collect */}
          <section id="s2" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">02</span>
              <h2 className="editorial-heading text-3xl">Data We Collect</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-6">
                <p className="text-muted-foreground leading-relaxed">
                  We collect data in three ways: information you provide directly, information generated by your activity on the platform, and limited technical data from service infrastructure.
                </p>

                <div>
                  <h3 className="editorial-heading text-xl mb-3">Information You Provide</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm border-collapse">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left p-3 font-semibold text-muted-foreground">Data Type</th>
                          <th className="text-left p-3 font-semibold text-muted-foreground">Examples</th>
                          <th className="text-left p-3 font-semibold text-muted-foreground">Required</th>
                        </tr>
                      </thead>
                      <tbody className="text-muted-foreground">
                        <tr className="border-b border-border hover:bg-muted/30">
                          <td className="p-3">Authentication data</td>
                          <td className="p-3">Email address, name, avatar (via Clerk)</td>
                          <td className="p-3"><span className="text-xs font-medium px-2 py-1 bg-green-500/15 text-green-600 dark:text-green-500 hover:bg-green-500/20">Required</span></td>
                        </tr>
                        <tr className="border-b border-border hover:bg-muted/30">
                          <td className="p-3">Profile information</td>
                          <td className="p-3">Country, timezone, bio</td>
                          <td className="p-3"><span className="text-xs font-medium px-2 py-1 bg-green-500/15 text-green-600 dark:text-green-500 hover:bg-green-500/20">Required</span></td>
                        </tr>
                        <tr className="border-b border-border hover:bg-muted/30">
                          <td className="p-3">Skills & interests</td>
                          <td className="p-3">React, Python, AI, Web3</td>
                          <td className="p-3"><span className="text-xs font-medium px-2 py-1 bg-green-500/15 text-green-600 dark:text-green-500 hover:bg-green-500/20">Required</span></td>
                        </tr>
                        <tr className="border-b border-border hover:bg-muted/30">
                          <td className="p-3">External links</td>
                          <td className="p-3">GitHub URL, LinkedIn URL</td>
                          <td className="p-3"><span className="meta-label border border-border px-2 py-1 border-yellow-500/50 text-yellow-600 dark:text-yellow-500">Optional</span></td>
                        </tr>
                        <tr className="border-b border-border hover:bg-muted/30">
                          <td className="p-3">Project content</td>
                          <td className="p-3">Project title, description, tech stack, roles</td>
                          <td className="p-3"><span className="text-xs font-medium px-2 py-1 bg-green-500/15 text-green-600 dark:text-green-500 hover:bg-green-500/20">Required to create projects</span></td>
                        </tr>
                        <tr className="border-b border-border hover:bg-muted/30">
                          <td className="p-3">Chat messages</td>
                          <td className="p-3">Text messages sent in team chats</td>
                          <td className="p-3"><span className="text-xs font-medium px-2 py-1 bg-green-500/15 text-green-600 dark:text-green-500 hover:bg-green-500/20">Required to use team chat</span></td>
                        </tr>
                        <tr className="border-b border-border hover:bg-muted/30">
                          <td className="p-3">Uploaded files</td>
                          <td className="p-3">Documents, images uploaded to projects</td>
                          <td className="p-3"><span className="meta-label border border-border px-2 py-1 border-yellow-500/50 text-yellow-600 dark:text-yellow-500">Optional</span></td>
                        </tr>
                        <tr className="hover:bg-muted/30">
                          <td className="p-3">Join request messages</td>
                          <td className="p-3">Message to project owner when requesting to join</td>
                          <td className="p-3"><span className="meta-label border border-border px-2 py-1 border-yellow-500/50 text-yellow-600 dark:text-yellow-500">Optional</span></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <h3 className="editorial-heading text-xl mb-3">Platform Activity Data (Automatically Generated)</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm border-collapse">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left p-3 font-semibold text-muted-foreground">Data Type</th>
                          <th className="text-left p-3 font-semibold text-muted-foreground">Purpose</th>
                        </tr>
                      </thead>
                      <tbody className="text-muted-foreground">
                        <tr className="border-b border-border hover:bg-muted/30">
                          <td className="p-3">XP events & level history</td>
                          <td className="p-3">Operating the gamification system</td>
                        </tr>
                        <tr className="border-b border-border hover:bg-muted/30">
                          <td className="p-3">Project memberships & join requests</td>
                          <td className="p-3">Managing team collaboration</td>
                        </tr>
                        <tr className="border-b border-border hover:bg-muted/30">
                          <td className="p-3">Bookmarked projects</td>
                          <td className="p-3">Providing saved project functionality</td>
                        </tr>
                        <tr className="border-b border-border hover:bg-muted/30">
                          <td className="p-3">Activity feed events</td>
                          <td className="p-3">Displaying project activity logs</td>
                        </tr>
                        <tr className="border-b border-border hover:bg-muted/30">
                          <td className="p-3">Notification records</td>
                          <td className="p-3">Delivering in-platform notifications</td>
                        </tr>
                        <tr className="hover:bg-muted/30">
                          <td className="p-3">Timestamps of actions</td>
                          <td className="p-3">Platform operation and security</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <h3 className="editorial-heading text-xl mb-3">What We Do NOT Collect</h3>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                    <li><strong className="text-foreground">Passwords</strong> — handled entirely by Clerk; we never see or store them</li>
                    <li><strong className="text-foreground">Payment information</strong> — ColabSphere has no paid features</li>
                    <li><strong className="text-foreground">Precise location</strong> — we collect country and timezone only if you provide them</li>
                    <li><strong className="text-foreground">Browsing history</strong> outside of the Platform</li>
                    <li><strong className="text-foreground">Device identifiers</strong> or persistent tracking identifiers</li>
                    <li><strong className="text-foreground">IP addresses stored long-term</strong> — IPs are used transiently for rate limiting only</li>
                    <li><strong className="text-foreground">Financial or government-issued ID data</strong></li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Section 3: How We Use Data */}
          <section id="s3" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">03</span>
              <h2 className="editorial-heading text-3xl">How We Use Your Data</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  We use the data we collect strictly to operate and improve ColabSphere. The legal bases for processing (under GDPR) are noted where applicable.
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left p-3 font-semibold text-muted-foreground">Purpose</th>
                        <th className="text-left p-3 font-semibold text-muted-foreground">Data Used</th>
                        <th className="text-left p-3 font-semibold text-muted-foreground">Legal Basis (GDPR)</th>
                      </tr>
                    </thead>
                    <tbody className="text-muted-foreground">
                      <tr className="border-b border-border hover:bg-muted/30">
                        <td className="p-3">Authenticate your account and maintain sessions</td>
                        <td className="p-3">Email, Clerk user ID</td>
                        <td className="p-3">Contract performance</td>
                      </tr>
                      <tr className="border-b border-border hover:bg-muted/30">
                        <td className="p-3">Display your profile to other users</td>
                        <td className="p-3">Name, avatar, bio, skills, links</td>
                        <td className="p-3">Contract performance</td>
                      </tr>
                      <tr className="border-b border-border hover:bg-muted/30">
                        <td className="p-3">Operate project creation and team collaboration</td>
                        <td className="p-3">Project data, team memberships</td>
                        <td className="p-3">Contract performance</td>
                      </tr>
                      <tr className="border-b border-border hover:bg-muted/30">
                        <td className="p-3">Deliver real-time team chat</td>
                        <td className="p-3">Chat messages, user IDs</td>
                        <td className="p-3">Contract performance</td>
                      </tr>
                      <tr className="border-b border-border hover:bg-muted/30">
                        <td className="p-3">Operate the XP and leaderboard system</td>
                        <td className="p-3">XP events, level, activity logs</td>
                        <td className="p-3">Legitimate interests</td>
                      </tr>
                      <tr className="border-b border-border hover:bg-muted/30">
                        <td className="p-3">Send notifications about platform activity</td>
                        <td className="p-3">Email, notification records</td>
                        <td className="p-3">Contract performance</td>
                      </tr>
                      <tr className="border-b border-border hover:bg-muted/30">
                        <td className="p-3">Rate limiting and abuse prevention</td>
                        <td className="p-3">IP address (transient)</td>
                        <td className="p-3">Legitimate interests</td>
                      </tr>
                      <tr className="border-b border-border hover:bg-muted/30">
                        <td className="p-3">Improve the platform</td>
                        <td className="p-3">Aggregated, anonymized usage data</td>
                        <td className="p-3">Legitimate interests</td>
                      </tr>
                      <tr className="hover:bg-muted/30">
                        <td className="p-3">Comply with legal obligations</td>
                        <td className="p-3">As required by law</td>
                        <td className="p-3">Legal obligation</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  We do not use your data for advertising, profiling for third-party purposes, or any automated decision-making that significantly affects you.
                </p>
              </div>
            </div>
          </section>

          {/* Section 4: Data Sharing */}
          <section id="s4" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">04</span>
              <h2 className="editorial-heading text-3xl">Data Sharing & Disclosure</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <Alert className="border-green-500/50 bg-green-500/5">
                  <Shield className="h-4 w-4 text-green-600 dark:text-green-500" />
                  <AlertTitle className="text-green-600 dark:text-green-500">We do not sell your data</AlertTitle>
                  <AlertDescription className="text-muted-foreground">
                    ColabSphere has never sold, and will never sell, your personal information to third parties, advertisers, or data brokers.
                  </AlertDescription>
                </Alert>

                <div>
                  <h3 className="editorial-heading text-xl mb-2">Visibility Within the Platform</h3>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                    <li><strong className="text-foreground">Public profile</strong> (name, avatar, bio, skills, links, XP level) is visible to all registered users.</li>
                    <li><strong className="text-foreground">Project listings</strong> are visible to all users in the discovery feed.</li>
                    <li><strong className="text-foreground">Team chat messages</strong> are visible to all current members of that project team.</li>
                    <li><strong className="text-foreground">Leaderboard</strong> displays your username and XP ranking publicly. You may opt out in settings.</li>
                  </ul>
                </div>

                <div>
                  <h3 className="editorial-heading text-xl mb-2">Sharing With Service Providers</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    We share data with third-party service providers strictly as necessary to operate the Platform. These providers act as data processors and are contractually prohibited from using your data for any other purpose. See Section 5 for full details.
                  </p>
                </div>

                <div>
                  <h3 className="editorial-heading text-xl mb-2">Legal Disclosures</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    We may disclose your information if required to do so by law, court order, or government authority, or if we believe in good faith that disclosure is necessary to protect the rights or safety of ColabSphere, our users, or the public.
                  </p>
                </div>

                <div>
                  <h3 className="editorial-heading text-xl mb-2">Business Transfers</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    If ColabSphere is involved in a merger, acquisition, or sale of assets, your data may be transferred as part of that transaction. We will notify you via the Platform or email before your data is transferred and becomes subject to a different privacy policy.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Section 5: Third-Party Services */}
          <section id="s5" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">05</span>
              <h2 className="editorial-heading text-3xl">Third-Party Services</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  ColabSphere relies on the following trusted third-party services. Each is contractually bound to handle your data in accordance with applicable privacy law.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Clerk */}
                  <div className="panel bg-muted/30">
                    <div className="p-6 pt-4 space-y-2">
                      <h4 className="editorial-heading text-xl">Clerk</h4>
                      <p className="text-xs text-muted-foreground">Authentication & identity management</p>
                      <p className="text-xs text-muted-foreground">
                        Data: Email, name, avatar, user ID. Handles all passwords.
                      </p>
                      <div className="flex gap-2 flex-wrap">
                        <span className="text-xs font-medium px-2 py-1 bg-green-500/15 text-green-600 dark:text-green-500 hover:bg-green-500/20 text-xs">SOC 2 Type II</span>
                        <span className="text-xs font-medium px-2 py-1 bg-green-500/15 text-green-600 dark:text-green-500 hover:bg-green-500/20 text-xs">GDPR</span>
                      </div>
                      <a href="https://clerk.com/privacy" target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline inline-block">
                        Privacy Policy ↗
                      </a>
                    </div>
                  </div>

                  {/* MongoDB Atlas */}
                  <div className="panel bg-muted/30">
                    <div className="p-6 pt-4 space-y-2">
                      <h4 className="editorial-heading text-xl">MongoDB Atlas</h4>
                      <p className="text-xs text-muted-foreground">Database (all platform data)</p>
                      <p className="text-xs text-muted-foreground">
                        Database only — US data centers. Note: Free tier data is not encrypted at rest. (Application services run separately on Google Cloud Mumbai.)
                      </p>
                      <div className="flex gap-2 flex-wrap">
                        <span className="text-xs font-medium px-2 py-1 bg-green-500/15 text-green-600 dark:text-green-500 hover:bg-green-500/20 text-xs">SOC 2</span>
                        <span className="text-xs font-medium px-2 py-1 bg-green-500/15 text-green-600 dark:text-green-500 hover:bg-green-500/20 text-xs">ISO 27001</span>
                        <span className="text-xs font-medium px-2 py-1 bg-green-500/15 text-green-600 dark:text-green-500 hover:bg-green-500/20 text-xs">GDPR</span>
                      </div>
                      <a href="https://www.mongodb.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline inline-block">
                        Privacy Policy ↗
                      </a>
                    </div>
                  </div>

                  {/* Google Cloud Platform */}
                  <div className="panel bg-muted/30">
                    <div className="p-6 pt-4 space-y-2">
                      <h4 className="editorial-heading text-xl">Google Cloud Platform</h4>
                      <p className="text-xs text-muted-foreground">Frontend, Backend API & WebSocket hosting (Mumbai region - asia-south1)</p>
                      <p className="text-xs text-muted-foreground">
                        Application services run on Google Cloud in India (Mumbai). Subject to Google's Cloud Data Processing Addendum and privacy policies.
                      </p>
                      <div className="flex gap-2 flex-wrap">
                        <span className="text-xs font-medium px-2 py-1 bg-green-500/15 text-green-600 dark:text-green-500 hover:bg-green-500/20 text-xs">ISO 27001</span>
                        <span className="text-xs font-medium px-2 py-1 bg-green-500/15 text-green-600 dark:text-green-500 hover:bg-green-500/20 text-xs">SOC 2 Type II</span>
                        <span className="text-xs font-medium px-2 py-1 bg-green-500/15 text-green-600 dark:text-green-500 hover:bg-green-500/20 text-xs">GDPR</span>
                      </div>
                      <a href="https://cloud.google.com/terms" target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline inline-block">
                        Google Cloud Privacy & Terms ↗
                      </a>
                    </div>
                  </div>

                  {/* Redis */}
                  <div className="panel bg-muted/30">
                    <div className="p-6 pt-4 space-y-2">
                      <h4 className="editorial-heading text-xl">Redis</h4>
                      <p className="text-xs text-muted-foreground">Rate limiting cache</p>
                      <p className="text-xs text-muted-foreground">
                        Stores transient IP data for rate limiting only. Not retained.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Section 6: Data Security */}
          <section id="s6" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">06</span>
              <h2 className="editorial-heading text-3xl">Data Security</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  We implement industry-standard security measures to protect your data. Below is a transparent overview of our current security posture:
                </p>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left p-3 font-semibold text-muted-foreground">Measure</th>
                        <th className="text-left p-3 font-semibold text-muted-foreground">Status</th>
                        <th className="text-left p-3 font-semibold text-muted-foreground">Details</th>
                      </tr>
                    </thead>
                    <tbody className="text-muted-foreground">
                      <tr className="border-b border-border hover:bg-muted/30">
                        <td className="p-3">Encryption in transit</td>
                        <td className="p-3"><span className="text-xs font-medium px-2 py-1 bg-green-500/15 text-green-600 dark:text-green-500 hover:bg-green-500/20">✓ Active</span></td>
                        <td className="p-3">TLS/SSL for all connections</td>
                      </tr>
                      <tr className="border-b border-border hover:bg-muted/30">
                        <td className="p-3">Authentication security</td>
                        <td className="p-3"><span className="text-xs font-medium px-2 py-1 bg-green-500/15 text-green-600 dark:text-green-500 hover:bg-green-500/20">✓ Active</span></td>
                        <td className="p-3">Clerk JWT with RS256 signing</td>
                      </tr>
                      <tr className="border-b border-border hover:bg-muted/30">
                        <td className="p-3">Rate limiting</td>
                        <td className="p-3"><span className="text-xs font-medium px-2 py-1 bg-green-500/15 text-green-600 dark:text-green-500 hover:bg-green-500/20">✓ Active</span></td>
                        <td className="p-3">60 requests/minute per IP via SlowAPI + Redis</td>
                      </tr>
                      <tr className="border-b border-border hover:bg-muted/30">
                        <td className="p-3">Input validation</td>
                        <td className="p-3"><span className="text-xs font-medium px-2 py-1 bg-green-500/15 text-green-600 dark:text-green-500 hover:bg-green-500/20">✓ Active</span></td>
                        <td className="p-3">Pydantic schemas with sanitization</td>
                      </tr>
                      <tr className="border-b border-border hover:bg-muted/30">
                        <td className="p-3">Security headers</td>
                        <td className="p-3"><span className="text-xs font-medium px-2 py-1 bg-green-500/15 text-green-600 dark:text-green-500 hover:bg-green-500/20">✓ Active</span></td>
                        <td className="p-3">CSP, HSTS, X-Frame-Options</td>
                      </tr>
                      <tr className="border-b border-border hover:bg-muted/30">
                        <td className="p-3">CORS protection</td>
                        <td className="p-3"><span className="text-xs font-medium px-2 py-1 bg-green-500/15 text-green-600 dark:text-green-500 hover:bg-green-500/20">✓ Active</span></td>
                        <td className="p-3">Whitelist-based origin control</td>
                      </tr>
                      <tr className="border-b border-border hover:bg-muted/30">
                        <td className="p-3">File upload security</td>
                        <td className="p-3"><span className="text-xs font-medium px-2 py-1 bg-green-500/15 text-green-600 dark:text-green-500 hover:bg-green-500/20">✓ Active</span></td>
                        <td className="p-3">File type validation, size limits</td>
                      </tr>
                      <tr className="border-b border-border hover:bg-muted/30">
                        <td className="p-3">XSS protection</td>
                        <td className="p-3"><span className="text-xs font-medium px-2 py-1 bg-green-500/15 text-green-600 dark:text-green-500 hover:bg-green-500/20">✓ Active</span></td>
                        <td className="p-3">React auto-escaping + CSP headers</td>
                      </tr>
                      <tr className="hover:bg-muted/30">
                        <td className="p-3">Encryption at rest</td>
                        <td className="p-3"><span className="meta-label border border-border px-2 py-1 border-yellow-500/50 text-yellow-600 dark:text-yellow-500">⚠ Planned</span></td>
                        <td className="p-3">Not available on MongoDB free tier; planned for M10+</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <Alert className="border-yellow-500/50 bg-yellow-500/5">
                  <Shield className="h-4 w-4 text-yellow-600 dark:text-yellow-500" />
                  <AlertTitle className="text-yellow-600 dark:text-yellow-500">Transparency notice — Encryption at rest</AlertTitle>
                  <AlertDescription className="text-muted-foreground">
                    We are currently on MongoDB Atlas's free tier, which does not provide encryption at rest. This means data stored in the database is not encrypted on disk at the infrastructure level. All data is protected in transit by TLS. We plan to upgrade to an encrypted tier as the platform grows. We wanted to be fully transparent about this limitation.
                  </AlertDescription>
                </Alert>

                <p className="text-muted-foreground leading-relaxed">
                  Despite our best efforts, no system is 100% secure. If you discover a security vulnerability, please report it responsibly to{" "}
                  <a href="mailto:info@colabsphere.com" className="text-primary hover:underline">info@colabsphere.com</a>.
                </p>
              </div>
            </div>
          </section>

          {/* Section 7: Data Retention */}
          <section id="s7" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">07</span>
              <h2 className="editorial-heading text-3xl">Data Retention</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left p-3 font-semibold text-muted-foreground">Data Type</th>
                        <th className="text-left p-3 font-semibold text-muted-foreground">Retention Period</th>
                      </tr>
                    </thead>
                    <tbody className="text-muted-foreground">
                      <tr className="border-b border-border hover:bg-muted/30">
                        <td className="p-3">Active account data (profile, projects, XP)</td>
                        <td className="p-3">Retained while account is active</td>
                      </tr>
                      <tr className="border-b border-border hover:bg-muted/30">
                        <td className="p-3">Team chat messages</td>
                        <td className="p-3">Retained while associated project exists</td>
                      </tr>
                      <tr className="border-b border-border hover:bg-muted/30">
                        <td className="p-3">Activity logs & XP events</td>
                        <td className="p-3">Retained while account is active</td>
                      </tr>
                      <tr className="border-b border-border hover:bg-muted/30">
                        <td className="p-3">Notification records</td>
                        <td className="p-3">Retained while account is active</td>
                      </tr>
                      <tr className="border-b border-border hover:bg-muted/30">
                        <td className="p-3">All data after account deletion</td>
                        <td className="p-3">Purged within <strong className="text-foreground">30 days</strong></td>
                      </tr>
                      <tr className="border-b border-border hover:bg-muted/30">
                        <td className="p-3">IP addresses (rate limiting)</td>
                        <td className="p-3">Transient; not stored persistently</td>
                      </tr>
                      <tr className="hover:bg-muted/30">
                        <td className="p-3">Legal/compliance records</td>
                        <td className="p-3">As required by applicable law</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <p className="text-muted-foreground leading-relaxed">
                  When you delete your account, all personal data associated with it — including your profile, bookmarks, join requests, activity logs, and XP history — will be permanently deleted within 30 days. For projects you own with active teams, the project will either be transferred to another member or deleted based on team consensus prior to deletion.
                </p>
              </div>
            </div>
          </section>

          {/* Section 8: Your Rights */}
          <section id="s8" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">08</span>
              <h2 className="editorial-heading text-3xl">Your Rights & Choices</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  You have meaningful control over your personal data on ColabSphere:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="panel bg-muted/30">
                    <div className="p-6 pt-4 space-y-2">
                      <Eye className="h-6 w-6 text-primary mb-2" />
                      <h4 className="font-semibold text-sm">Access</h4>
                      <p className="text-xs text-muted-foreground">
                        View all your profile data and activity directly from your account dashboard at any time.
                      </p>
                    </div>
                  </div>

                  <div className="panel bg-muted/30">
                    <div className="p-6 pt-4 space-y-2">
                      <Edit className="h-6 w-6 text-primary mb-2" />
                      <h4 className="font-semibold text-sm">Correction</h4>
                      <p className="text-xs text-muted-foreground">
                        Edit your profile information, skills, bio, and links at any time from Settings.
                      </p>
                    </div>
                  </div>

                  <div className="panel bg-muted/30">
                    <div className="p-6 pt-4 space-y-2">
                      <Trash2 className="h-6 w-6 text-primary mb-2" />
                      <h4 className="font-semibold text-sm">Deletion</h4>
                      <p className="text-xs text-muted-foreground">
                        Delete your account from Settings. All data removed within 30 days.
                      </p>
                    </div>
                  </div>

                  <div className="panel bg-muted/30">
                    <div className="p-6 pt-4 space-y-2">
                      <Package className="h-6 w-6 text-primary mb-2" />
                      <h4 className="font-semibold text-sm">Portability</h4>
                      <p className="text-xs text-muted-foreground">
                        Request a copy of your data by emailing info@colabsphere.com.
                      </p>
                    </div>
                  </div>

                  <div className="panel bg-muted/30">
                    <div className="p-6 pt-4 space-y-2">
                      <BellOff className="h-6 w-6 text-primary mb-2" />
                      <h4 className="font-semibold text-sm">Opt-Out</h4>
                      <p className="text-xs text-muted-foreground">
                        Disable email notifications or opt out of the public leaderboard in Settings.
                      </p>
                    </div>
                  </div>

                  <div className="panel bg-muted/30">
                    <div className="p-6 pt-4 space-y-2">
                      <Mail className="h-6 w-6 text-primary mb-2" />
                      <h4 className="font-semibold text-sm">Contact Us</h4>
                      <p className="text-xs text-muted-foreground">
                        For any data request, email info@colabsphere.com and we'll respond within 30 days.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Section 9: DPDP Act */}
          <section id="s9" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">09</span>
              <h2 className="editorial-heading text-3xl">DPDP Act — Rights of Indian Users</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  If you are located in India, the Digital Personal Data Protection Act, 2023 applies to your data. You have the right to:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                  <li><strong className="text-foreground">Access information about your personal data being processed</strong></li>
                  <li><strong className="text-foreground">Correct inaccurate or incomplete personal data</strong></li>
                  <li><strong className="text-foreground">Erase your personal data (right to be forgotten)</strong></li>
                  <li><strong className="text-foreground">Nominate another person to exercise rights on your behalf in case of death or incapacity</strong></li>
                  <li><strong className="text-foreground">Raise a grievance with our Grievance Officer (see Section 15)</strong></li>
                  <li><strong className="text-foreground">Lodge a complaint with the Data Protection Board of India if your grievance is unresolved</strong></li>
                </ul>
                <p className="text-muted-foreground leading-relaxed">
                  To exercise these rights, contact: <a href="mailto:info@colabsphere.com" className="text-primary hover:underline">info@colabsphere.com</a>
                </p>
              </div>
            </div>
          </section>

          {/* Section 10: GDPR */}
          <section id="s10" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">10</span>
              <h2 className="editorial-heading text-3xl">GDPR — Rights of EU/EEA Users</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  If you are located in the European Union or European Economic Area, the General Data Protection Regulation (GDPR) provides you with additional rights. In addition to the rights in Section 8, you have the right to:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                  <li><strong className="text-foreground">Right to restriction of processing</strong> — You may request that we limit how we use your data in certain circumstances;</li>
                  <li><strong className="text-foreground">Right to object</strong> — You may object to processing based on legitimate interests;</li>
                  <li><strong className="text-foreground">Right not to be subject to solely automated decisions</strong> — We do not engage in automated profiling or decision-making with legal or significant effects;</li>
                  <li><strong className="text-foreground">Right to withdraw consent</strong> — Where processing is based on consent, you may withdraw it at any time.</li>
                </ul>
                <p className="text-muted-foreground leading-relaxed">
                  Our legal bases for processing your personal data are: <strong className="text-foreground">contract performance</strong> (providing the service), <strong className="text-foreground">legitimate interests</strong> (platform security, XP system), and <strong className="text-foreground">legal obligation</strong> (compliance with applicable law). We do not process special category data.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Application services and compute run on Google Cloud Platform in the <strong className="text-foreground">Mumbai, India</strong> region (asia-south1). Database data is stored on MongoDB Atlas servers in the <strong className="text-foreground">United States</strong>. Google Cloud processes data in accordance with its Cloud Data Processing Addendum. International transfers are protected by appropriate safeguards including MongoDB's Standard Contractual Clauses (SCCs).
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  You have the right to lodge a complaint with your local supervisory authority (e.g., your national Data Protection Authority) if you believe your rights have been violated. We encourage you to contact us first at{" "}
                  <a href="mailto:info@colabsphere.com" className="text-primary hover:underline">info@colabsphere.com</a> so we can resolve your concern directly.
                </p>
              </div>
            </div>
          </section>

          {/* Section 11: CCPA */}
          <section id="s11" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">11</span>
              <h2 className="editorial-heading text-3xl">CCPA — Rights of California Residents</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  If you are a California resident, the California Consumer Privacy Act (CCPA) / California Privacy Rights Act (CPRA) grants you the following rights:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                  <li><strong className="text-foreground">Right to Know</strong> — You may request disclosure of the categories and specific pieces of personal information we have collected about you, and the purposes for which we use it.</li>
                  <li><strong className="text-foreground">Right to Delete</strong> — You may request deletion of your personal information (subject to certain exceptions).</li>
                  <li><strong className="text-foreground">Right to Correct</strong> — You may request correction of inaccurate personal information we hold about you.</li>
                  <li><strong className="text-foreground">Right to Opt-Out of Sale/Sharing</strong> — We <strong className="text-foreground">do not sell or share</strong> your personal information for cross-context behavioral advertising. No opt-out is required, but you may contact us to confirm this.</li>
                  <li><strong className="text-foreground">Right to Non-Discrimination</strong> — We will not discriminate against you for exercising any of these rights.</li>
                </ul>
                <p className="text-muted-foreground leading-relaxed">
                  Categories of personal information collected: identifiers (name, email, user ID), profile/usage data, internet activity (in-platform), and professional information (skills, GitHub/LinkedIn). All purposes are described in Section 3.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  To exercise your CCPA rights, contact us at{" "}
                  <a href="mailto:info@colabsphere.com" className="text-primary hover:underline">info@colabsphere.com</a> with "CCPA Request" in the subject line.
                </p>
              </div>
            </div>
          </section>

          {/* Section 12: Children's Privacy */}
          <section id="s12" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">12</span>
              <h2 className="editorial-heading text-3xl">Children's Privacy</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  ColabSphere is intended solely for users aged <strong className="text-foreground">18 and above</strong>. We do not knowingly collect data from anyone under 18. If you are under 18, please do not use our Platform.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  If we learn that we have inadvertently collected personal information from anyone under 18, we will promptly delete that information and terminate the associated account. If you are a parent or guardian and believe we have collected information from your child, please contact us immediately at{" "}
                  <a href="mailto:info@colabsphere.com" className="text-primary hover:underline">info@colabsphere.com</a>.
                </p>
              </div>
            </div>
          </section>

          {/* Section 13: Cookies */}
          <section id="s13" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">13</span>
              <h2 className="editorial-heading text-3xl">Cookies & Local Storage</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  ColabSphere uses minimal cookies and browser storage, primarily for authentication and platform functionality:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                  <li><strong className="text-foreground">Authentication cookies</strong> — Set by Clerk to maintain your login session. These are strictly necessary and cannot be disabled.</li>
                  <li><strong className="text-foreground">Preference storage</strong> — Local storage may be used to remember your theme preference (dark/light mode).</li>
                </ul>
                <p className="text-muted-foreground leading-relaxed">
                  We do not use cookies for advertising, tracking, or analytics beyond what is strictly necessary to operate the Platform. We do not use third-party tracking pixels or ad network cookies.
                </p>
              </div>
            </div>
          </section>

          {/* Section 14: Changes */}
          <section id="s14" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">14</span>
              <h2 className="editorial-heading text-3xl">Changes to This Policy</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  We may update this Privacy Policy from time to time to reflect changes in our practices, legal requirements, or Platform features. When we make material changes, we will:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                  <li>Update the "Last updated" date at the top of this page;</li>
                  <li>Notify active users via the in-platform notification system or email where required by law.</li>
                </ul>
                <p className="text-muted-foreground leading-relaxed">
                  Your continued use of ColabSphere after any changes take effect constitutes your acceptance of the revised Privacy Policy. We encourage you to review this policy periodically.
                </p>
              </div>
            </div>
          </section>

          {/* Section 15: Contact */}
          <section id="s15" className="mb-12 scroll-mt-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="meta-label bg-foreground/5 px-2 py-1">15</span>
              <h2 className="editorial-heading text-3xl">Contact, Data Requests &amp; Grievance Officer</h2>
            </div>
            <div className="panel">
              <div className="p-6 space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  For any privacy-related inquiries, data access or deletion requests, contact us at <a href="mailto:info@colabsphere.com" className="text-primary hover:underline">info@colabsphere.com</a>. We commit to responding within <strong className="text-foreground">30 days</strong>.
                </p>

                <div className="mt-6 pt-6 border-t border-border">
                  <h4 className="editorial-heading text-lg mb-3">Grievance Officer (IT Rules 2021)</h4>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    In compliance with Indian IT Rules 2021, our designated Grievance Officer is:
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
                    <strong className="text-foreground">Response Time:</strong> Acknowledgement within 24 hours, resolution within 15 days.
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

export default Privacy;
