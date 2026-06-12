import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, X, Plus, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { transformProjectToBackend } from "@/lib/transformers";

const techSuggestions = [
  "React", "TypeScript", "JavaScript", "Python", "Node.js", "Next.js", "Vue",
  "Angular", "FastAPI", "Django", "PostgreSQL", "MongoDB", "Firebase", "AWS",
  "Docker", "Kubernetes", "GraphQL", "Tailwind CSS", "Figma",
];

const roleSuggestions = [
  "Frontend Developer", "Backend Developer", "Full Stack Developer",
  "UI/UX Designer", "Mobile Developer", "DevOps Engineer", "Data Scientist",
  "ML Engineer", "Product Manager", "QA Engineer",
];

const CreateProject = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    techStack: [] as string[],
    rolesNeeded: [] as string[],
    difficulty: "intermediate" as "beginner" | "intermediate" | "advanced",
    duration: "",
    maxTeamSize: 4,
    isBeginnerFriendly: false,
    githubUrl: "",
    figmaUrl: "",
    docsUrl: "",
    notionUrl: "",
    linearUrl: "",
    vercelUrl: "",
    trelloUrl: "",
    slackUrl: "",
    discordUrl: "",
    jiraUrl: "",
    customLinks: [] as Array<{ name: string; url: string }>,
  });
  const [newTech, setNewTech] = useState("");
  const [newRole, setNewRole] = useState("");
  const [newLinkName, setNewLinkName] = useState("");
  const [newLinkUrl, setNewLinkUrl] = useState("");

  if (!user) {
    navigate("/login");
    return null;
  }

  const addTech = (tech: string) => {
    if (tech && !formData.techStack.includes(tech)) {
      setFormData({ ...formData, techStack: [...formData.techStack, tech] });
      setNewTech("");
    }
  };

  const removeTech = (tech: string) => {
    setFormData({ ...formData, techStack: formData.techStack.filter((t) => t !== tech) });
  };

  const addRole = (role: string) => {
    if (role && !formData.rolesNeeded.includes(role)) {
      setFormData({ ...formData, rolesNeeded: [...formData.rolesNeeded, role] });
      setNewRole("");
    }
  };

  const removeRole = (role: string) => {
    setFormData({ ...formData, rolesNeeded: formData.rolesNeeded.filter((r) => r !== role) });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.description || !formData.duration) {
      toast({
        title: "Missing fields",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    if (formData.rolesNeeded.length === 0) {
      toast({
        title: "Roles required",
        description: "Please add at least one role you're looking for.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Transform form data to backend format
      const transformedData = transformProjectToBackend(formData);
      
      // Call API to create project
      const project = await api.createProject(transformedData);

      toast({
        title: "Project created!",
        description: "Your project is now live and open for collaborators.",
      });

      // Navigate to project detail page
      navigate(`/projects/${project.id}`);
    } catch (error) {
      // Display error message from backend
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create project. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 container py-8 max-w-2xl">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to projects
        </Link>

        <div className="panel p-6 md:p-8">
          <div className="mb-6 md:mb-8">
            <h1 className="text-2xl md:text-3xl font-serif">Create a New Project</h1>
            <hr className="divider-rule mt-6" />
          </div>
          <div>
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Title */}
              <div className="space-y-2">
                <label htmlFor="title" className="meta-label mb-2 block">Project Title *</label>
                <Input
                  id="title"
                  placeholder="e.g., EcoTracker - Carbon Footprint App"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <label htmlFor="description" className="meta-label mb-2 block">Description *</label>
                <Textarea
                  id="description"
                  placeholder="Describe your project idea, goals, and what you're building..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  required
                />
              </div>

              {/* Tech Stack */}
              <div className="space-y-2">
                <label className="meta-label mb-2 block">Tech Stack</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.techStack.map((tech) => (
                    <Badge key={tech} variant="secondary" className="gap-1">
                      {tech}
                      <X
                        className="h-3 w-3 cursor-pointer hover:text-destructive"
                        onClick={() => removeTech(tech)}
                      />
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add technology"
                    value={newTech}
                    onChange={(e) => setNewTech(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTech(newTech))}
                  />
                  <button type="button" className="btn-outline-editorial px-4 py-2" onClick={() => addTech(newTech)}>
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {techSuggestions
                    .filter((t) => !formData.techStack.includes(t))
                    .slice(0, 8)
                    .map((tech) => (
                      <Badge
                        key={tech}
                        variant="outline"
                        className="cursor-pointer hover:bg-primary/10"
                        onClick={() => addTech(tech)}
                      >
                        + {tech}
                      </Badge>
                    ))}
                </div>
              </div>

              {/* Roles Needed */}
              <div className="space-y-2">
                <label className="meta-label mb-2 block">Roles You're Looking For *</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.rolesNeeded.map((role) => (
                    <Badge key={role} className="bg-primary/10 text-primary border-0 gap-1">
                      {role}
                      <X
                        className="h-3 w-3 cursor-pointer hover:text-destructive"
                        onClick={() => removeRole(role)}
                      />
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add role"
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addRole(newRole))}
                  />
                  <button type="button" className="btn-outline-editorial px-4 py-2" onClick={() => addRole(newRole)}>
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {roleSuggestions
                    .filter((r) => !formData.rolesNeeded.includes(r))
                    .slice(0, 6)
                    .map((role) => (
                      <Badge
                        key={role}
                        variant="outline"
                        className="cursor-pointer hover:bg-primary/10"
                        onClick={() => addRole(role)}
                      >
                        + {role}
                      </Badge>
                    ))}
                </div>
              </div>

              {/* Difficulty & Duration */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="meta-label mb-2 block">Difficulty Level</label>
                  <Select
                    value={formData.difficulty}
                    onValueChange={(value: "beginner" | "intermediate" | "advanced") =>
                      setFormData({ ...formData, difficulty: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label htmlFor="duration" className="meta-label mb-2 block">Duration *</label>
                  <Input
                    id="duration"
                    placeholder="e.g., 3 months"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    required
                  />
                </div>
              </div>

              {/* Team Size & Beginner Friendly */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="maxTeamSize" className="meta-label mb-2 block">Max Team Size</label>
                  <Select
                    value={formData.maxTeamSize.toString()}
                    onValueChange={(value) => setFormData({ ...formData, maxTeamSize: parseInt(value) })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[2, 3, 4, 5, 6, 7, 8].map((size) => (
                        <SelectItem key={size} value={size.toString()}>
                          {size} members
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="meta-label mb-2 block">Beginner Friendly</label>
                  <div className="flex items-center gap-3 h-10">
                    <Switch
                      checked={formData.isBeginnerFriendly}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, isBeginnerFriendly: checked })
                      }
                    />
                    <span className="text-sm text-muted-foreground">
                      Open to first-time collaborators
                    </span>
                  </div>
                </div>
              </div>

              {/* Common Dev Links */}
              <div className="space-y-3">
                <label className="meta-label block">Common Dev Links <span className="lowercase normal-case font-normal">(optional)</span></label>
                <div className="grid grid-cols-1 gap-3">
                  {[
                    { key: "githubUrl", placeholder: "GitHub repository", icon: "🐙" },
                    { key: "figmaUrl", placeholder: "Figma design file", icon: "🎨" },
                    { key: "docsUrl", placeholder: "Documentation / Wiki", icon: "📄" },
                    { key: "notionUrl", placeholder: "Notion workspace", icon: "📝" },
                    { key: "linearUrl", placeholder: "Linear project board", icon: "📐" },
                    { key: "vercelUrl", placeholder: "Vercel deployment", icon: "▲" },
                    { key: "trelloUrl", placeholder: "Trello board", icon: "📋" },
                    { key: "slackUrl", placeholder: "Slack channel invite", icon: "💬" },
                    { key: "discordUrl", placeholder: "Discord server invite", icon: "🎮" },
                    { key: "jiraUrl", placeholder: "Jira project board", icon: "🔷" },
                  ].map(({ key, placeholder, icon }) => (
                    <div key={key} className="flex items-center gap-2">
                      <span className="w-6 text-center text-base">{icon}</span>
                      <Input
                        placeholder={placeholder}
                        value={(formData as any)[key]}
                        onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Custom Links */}
              <div className="space-y-3">
                <label className="meta-label block">Custom Links <span className="lowercase normal-case font-normal">(optional)</span></label>
                {formData.customLinks.map((link, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-2 bg-muted/40 rounded-lg">
                    <span className="text-sm font-medium truncate flex-1">{link.name}</span>
                    <span className="text-sm text-muted-foreground truncate flex-1">{link.url}</span>
                    <button
                      type="button"
                      className="h-7 w-7 shrink-0 text-muted-foreground hover:text-foreground"
                      onClick={() => setFormData({ ...formData, customLinks: formData.customLinks.filter((_, i) => i !== idx) })}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    placeholder="Link name (e.g. Staging Server)"
                    value={newLinkName}
                    onChange={(e) => setNewLinkName(e.target.value)}
                    className="flex-1"
                  />
                  <Input
                    placeholder="https://..."
                    value={newLinkUrl}
                    onChange={(e) => setNewLinkUrl(e.target.value)}
                    className="flex-1"
                  />
                  <button
                    type="button"
                    className="btn-outline-editorial px-3 py-2 sm:self-end"
                    onClick={() => {
                      if (newLinkName.trim() && newLinkUrl.trim()) {
                        setFormData({ ...formData, customLinks: [...formData.customLinks, { name: newLinkName.trim(), url: newLinkUrl.trim() }] });
                        setNewLinkName("");
                        setNewLinkUrl("");
                      }
                    }}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <button type="submit" className="w-full btn-terracotta mt-8" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Project"
                )}
              </button>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CreateProject;
