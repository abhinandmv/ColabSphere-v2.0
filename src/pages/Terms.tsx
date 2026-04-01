import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/card";

const sections = [
  {
    title: "1. Acceptance",
    body: "By accessing or using ColabSphere you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this platform.",
  },
  {
    title: "2. Use of the Platform",
    body: "You must be at least 13 years old to use ColabSphere. You agree to use the platform respectfully and in good faith. Spam, harassment, hate speech, and any form of abusive behaviour are strictly prohibited and may result in immediate account suspension.",
  },
  {
    title: "3. User Content",
    body: "You retain ownership of all content you post on ColabSphere, including project descriptions, messages, and profile information. By posting content you grant ColabSphere a non-exclusive, royalty-free license to display and distribute that content within the platform.",
  },
  {
    title: "4. Projects & Collaboration",
    body: "ColabSphere is a connection and discovery platform only. We facilitate introductions between collaborators but are not a party to any agreements formed between users. We are not responsible for project outcomes, deliverables, compensation disputes, or intellectual property disputes that arise between collaborators.",
  },
  {
    title: "5. Account Termination",
    body: "We reserve the right to suspend or permanently terminate accounts that violate these terms, without prior notice. You may delete your own account at any time through the Settings page. Upon deletion, your profile and associated data will be removed from the platform.",
  },
  {
    title: "6. Limitation of Liability",
    body: "ColabSphere is provided on an as-is and as-available basis without warranties of any kind, express or implied. We do not guarantee uninterrupted or error-free operation of the platform and are not liable for any damages arising from your use of or inability to use the service.",
  },
  {
    title: "7. Contact",
    body: "For questions about these Terms of Service, please contact us at legal@colabsphere.dev.",
  },
];

const Terms = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-4xl font-display font-bold mb-4">
              Terms of Service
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

export default Terms;
