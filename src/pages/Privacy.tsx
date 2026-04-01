import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/card";

const sections = [
  {
    title: "1. Information We Collect",
    body: "We collect account information provided by Clerk during sign-up, including your email, name, and avatar. We also collect profile data you choose to provide such as your bio, skills, and links, along with project data and activity logs generated through your use of the platform.",
  },
  {
    title: "2. How We Use Your Information",
    body: "Your information is used to provide and improve the ColabSphere platform, match you with relevant projects and collaborators, and send notifications you have opted into. We do not use your data for advertising purposes.",
  },
  {
    title: "3. Data Storage",
    body: "All platform data is stored securely on MongoDB Atlas servers located in the United States. Authentication and identity management is handled by Clerk, which maintains its own security certifications and data practices.",
  },
  {
    title: "4. Third-Party Services",
    body: "ColabSphere integrates with Clerk for authentication and MongoDB Atlas for data storage. These are the only third-party services with access to your data. We do not sell, rent, or trade your personal information to any third parties.",
  },
  {
    title: "5. Your Rights",
    body: "You can delete your account at any time from the Settings page, which will remove your profile and associated data. To request a full export of your data, contact us at privacy@colabsphere.dev and we will respond within 30 days.",
  },
  {
    title: "6. Contact",
    body: "For any questions or concerns about this privacy policy or how your data is handled, please reach out to us at privacy@colabsphere.dev.",
  },
];

const Privacy = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-4xl font-display font-bold mb-4">
              Privacy Policy
            </h1>
            <p className="text-xl text-muted-foreground">
              Last updated: January 2025
            </p>
          </div>

          <div className="flex flex-col gap-6">
            {sections.map((section) => (
              <Card key={section.title}>
                <CardContent className="pt-6">
                  <h2 className="font-semibold text-lg mb-3">
                    {section.title}
                  </h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {section.body}
                  </p>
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

export default Privacy;
