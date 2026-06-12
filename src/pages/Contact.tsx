import { useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Mail, MessageSquare, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const Contact = () => {
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Message sent!",
      description: "We'll be in touch soon.",
    });
    setForm({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container py-10 sm:py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="editorial-heading text-4xl sm:text-5xl mb-4">Contact Us</h1>
            <p className="text-xl text-muted-foreground">
              We'd love to hear from you
            </p>
          </div>

          <div className="grid gap-10 md:grid-cols-2">
            {/* Left: Contact info lists */}
            <div className="flex flex-col border-t border-border">
              <div className="ruled-item">
                <div className="flex items-start gap-4">
                  <Mail className="h-5 w-5 text-terracotta mt-1" />
                  <div>
                    <h3 className="font-semibold text-lg mb-1">Email</h3>
                    <p className="text-muted-foreground">
                      info@colabsphere.com
                    </p>
                  </div>
                </div>
              </div>

              <div className="ruled-item">
                <div className="flex items-start gap-4">
                  <MessageSquare className="h-5 w-5 text-terracotta mt-1" />
                  <div>
                    <h3 className="font-semibold text-lg mb-1">
                      Community Discord
                    </h3>
                    <p className="text-muted-foreground">
                      Join our Discord for faster replies
                    </p>
                  </div>
                </div>
              </div>

              <div className="ruled-item">
                <div className="flex items-start gap-4">
                  <Clock className="h-5 w-5 text-terracotta mt-1" />
                  <div>
                    <h3 className="font-semibold text-lg mb-1">
                      Response Time
                    </h3>
                    <p className="text-muted-foreground">
                      Usually within 24 hours
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Contact form */}
            <div className="panel p-6 md:p-8">
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div>
                  <Input
                    name="name"
                    placeholder="Name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    className="rounded-none border-border"
                  />
                </div>
                <div>
                  <Input
                    name="email"
                    type="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    className="rounded-none border-border"
                  />
                </div>
                <div>
                  <Input
                    name="subject"
                    placeholder="Subject"
                    value={form.subject}
                    onChange={handleChange}
                    required
                    className="rounded-none border-border"
                  />
                </div>
                <div>
                  <Textarea
                    name="message"
                    placeholder="Message"
                    rows={5}
                    value={form.message}
                    onChange={handleChange}
                    required
                    className="rounded-none border-border"
                  />
                </div>
                <Button type="submit" className="btn-terracotta w-full rounded-none">
                  Send Message
                </Button>
              </form>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Contact;
