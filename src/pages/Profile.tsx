import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { X, Plus, Loader2, MapPin, Clock, Github, Linkedin } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

const skillSuggestions = [
  "React", "TypeScript", "JavaScript", "Python", "Node.js", "Java", "C++",
  "UI/UX Design", "Figma", "CSS", "Tailwind", "Machine Learning", "Data Science",
  "Mobile Development", "Flutter", "Swift", "Kotlin", "Go", "Rust", "DevOps",
];

const interestSuggestions = [
  "Web Development", "AI/ML", "Open Source", "Game Development", "Mobile Apps",
  "Cloud Computing", "Cybersecurity", "Blockchain", "IoT", "AR/VR",
  "Education Tech", "Health Tech", "Fintech", "E-commerce", "Social Impact",
];

const Profile = () => {
  const { user, isLoading: authLoading, refreshUser } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    bio: user?.bio || "",
    skills: user?.skills || [],
    interests: user?.interests || [],
    github: user?.github || "",
    linkedin: user?.linkedin || "",
  });
  const [newSkill, setNewSkill] = useState("");
  const [newInterest, setNewInterest] = useState("");

  // Sync user data into form when user first loads (useState initializer only runs once on mount)
  useEffect(() => {
    if (user && !isEditing) {
      setFormData({
        name: user.name || "",
        bio: user.bio || "",
        skills: user.skills || [],
        interests: user.interests || [],
        github: user.github || "",
        linkedin: user.linkedin || "",
      });
    }
  }, [user]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login");
    }
  }, [user, authLoading, navigate]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const addSkill = (skill: string) => {
    if (skill && !formData.skills.includes(skill)) {
      setFormData({ ...formData, skills: [...formData.skills, skill] });
      setNewSkill("");
    }
  };

  const removeSkill = (skill: string) => {
    setFormData({ ...formData, skills: formData.skills.filter((s) => s !== skill) });
  };

  const addInterest = (interest: string) => {
    if (interest && !formData.interests.includes(interest)) {
      setFormData({ ...formData, interests: [...formData.interests, interest] });
      setNewInterest("");
    }
  };

  const removeInterest = (interest: string) => {
    setFormData({ ...formData, interests: formData.interests.filter((i) => i !== interest) });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await api.updateProfile(formData);
      await refreshUser();
      toast({
        title: "Profile updated",
        description: "Your changes have been saved.",
      });
      setIsEditing(false);
    } catch (error) {
      toast({
        title: "Update failed",
        description: error instanceof Error ? error.message : "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 container py-8 max-w-4xl">
        <Card>
          <CardHeader className="border-b border-border">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={user.avatar} />
                  <AvatarFallback className="text-2xl bg-primary/10 text-primary">
                    {user.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  {isEditing ? (
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="text-2xl font-display font-bold h-auto py-1 mb-1"
                    />
                  ) : (
                    <h1 className="text-2xl font-display font-bold text-foreground">
                      {user.name}
                    </h1>
                  )}
                  <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {user.country}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {user.timezone}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                {isEditing ? (
                  <>
                    <Button variant="outline" onClick={() => setIsEditing(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={isSaving}>
                      {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                      Save
                    </Button>
                  </>
                ) : (
                  <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-6 space-y-6">
            {/* Bio */}
            <div>
              <Label className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Bio
              </Label>
              {isEditing ? (
                <Textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Tell others about yourself..."
                  className="mt-2"
                  rows={3}
                />
              ) : (
                <p className="mt-2 text-foreground">
                  {user.bio || "No bio yet. Click edit to add one!"}
                </p>
              )}
            </div>

            {/* Skills */}
            <div>
              <Label className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Skills
              </Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {formData.skills.map((skill) => (
                  <Badge key={skill} variant="secondary" className="gap-1">
                    {skill}
                    {isEditing && (
                      <X
                        className="h-3 w-3 cursor-pointer hover:text-destructive"
                        onClick={() => removeSkill(skill)}
                      />
                    )}
                  </Badge>
                ))}
                {isEditing && (
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add skill"
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill(newSkill))}
                      className="h-7 w-32"
                    />
                    <Button size="sm" variant="outline" className="h-7" onClick={() => addSkill(newSkill)}>
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </div>
              {isEditing && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {skillSuggestions
                    .filter((s) => !formData.skills.includes(s))
                    .slice(0, 6)
                    .map((skill) => (
                      <Badge
                        key={skill}
                        variant="outline"
                        className="cursor-pointer hover:bg-primary/10"
                        onClick={() => addSkill(skill)}
                      >
                        + {skill}
                      </Badge>
                    ))}
                </div>
              )}
            </div>

            {/* Interests */}
            <div>
              <Label className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Interests
              </Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {formData.interests.map((interest) => (
                  <Badge key={interest} className="bg-primary/10 text-primary border-0 gap-1">
                    {interest}
                    {isEditing && (
                      <X
                        className="h-3 w-3 cursor-pointer hover:text-destructive"
                        onClick={() => removeInterest(interest)}
                      />
                    )}
                  </Badge>
                ))}
                {isEditing && (
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add interest"
                      value={newInterest}
                      onChange={(e) => setNewInterest(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addInterest(newInterest))}
                      className="h-7 w-32"
                    />
                    <Button size="sm" variant="outline" className="h-7" onClick={() => addInterest(newInterest)}>
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </div>
              {isEditing && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {interestSuggestions
                    .filter((i) => !formData.interests.includes(i))
                    .slice(0, 6)
                    .map((interest) => (
                      <Badge
                        key={interest}
                        variant="outline"
                        className="cursor-pointer hover:bg-primary/10"
                        onClick={() => addInterest(interest)}
                      >
                        + {interest}
                      </Badge>
                    ))}
                </div>
              )}
            </div>

            {/* Links */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                  <Github className="h-4 w-4" /> GitHub
                </Label>
                {isEditing ? (
                  <Input
                    value={formData.github}
                    onChange={(e) => setFormData({ ...formData, github: e.target.value })}
                    placeholder="https://github.com/username"
                    className="mt-2"
                  />
                ) : (
                  <p className="mt-2 text-foreground">
                    {user.github ? (
                      <a href={user.github} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                        {user.github}
                      </a>
                    ) : (
                      <span className="text-muted-foreground">Not set</span>
                    )}
                  </p>
                )}
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                  <Linkedin className="h-4 w-4" /> LinkedIn
                </Label>
                {isEditing ? (
                  <Input
                    value={formData.linkedin}
                    onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                    placeholder="https://linkedin.com/in/username"
                    className="mt-2"
                  />
                ) : (
                  <p className="mt-2 text-foreground">
                    {user.linkedin ? (
                      <a href={user.linkedin} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                        {user.linkedin}
                      </a>
                    ) : (
                      <span className="text-muted-foreground">Not set</span>
                    )}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
};

export default Profile;
