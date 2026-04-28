import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
    User,
    Code,
    Rocket,
    CheckCircle2,
    ChevronRight,
    X
} from "lucide-react";

const techStack = [
    "React", "Vue", "Angular", "Node.js", "Python", "Django",
    "Flask", "FastAPI", "PostgreSQL", "MongoDB", "MySQL",
    "Docker", "AWS", "TypeScript", "JavaScript", "Go",
    "Rust", "Java", "Spring Boot", "GraphQL", "REST API"
];

const interests = [
    "Web Development", "Mobile Apps", "Machine Learning", "Data Science",
    "DevOps", "Blockchain", "Game Development", "UI/UX Design",
    "Cloud Computing", "Cybersecurity", "IoT", "AR/VR"
];

interface OnboardingWizardProps {
    onComplete: (data: any) => void;
    onSkip: () => void;
}

export function OnboardingWizard({ onComplete, onSkip }: OnboardingWizardProps) {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        bio: "",
        github: "",
        linkedin: "",
        selectedTech: [] as string[],
        selectedInterests: [] as string[],
    });

    const toggleTech = (tech: string) => {
        setFormData(prev => ({
            ...prev,
            selectedTech: prev.selectedTech.includes(tech)
                ? prev.selectedTech.filter(t => t !== tech)
                : [...prev.selectedTech, tech]
        }));
    };

    const toggleInterest = (interest: string) => {
        setFormData(prev => ({
            ...prev,
            selectedInterests: prev.selectedInterests.includes(interest)
                ? prev.selectedInterests.filter(i => i !== interest)
                : [...prev.selectedInterests, interest]
        }));
    };

    const handleNext = () => {
        if (step < 3) {
            setStep(step + 1);
        } else {
            onComplete({
                bio: formData.bio,
                github: formData.github,
                linkedin: formData.linkedin,
                skills: formData.selectedTech,
                interests: formData.selectedInterests
            });
        }
    };

    const handleBack = () => {
        if (step > 1) {
            setStep(step - 1);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
            <Card className="w-full max-w-2xl shadow-xl">
                <CardHeader className="relative">
                    <button
                        onClick={onSkip}
                        className="absolute top-4 right-4 p-2 hover:bg-secondary rounded-lg transition-colors"
                    >
                        <X className="h-5 w-5" />
                    </button>

                    {/* Progress Indicator */}
                    <div className="flex gap-2 mb-4">
                        {[1, 2, 3].map((s) => (
                            <div
                                key={s}
                                className={`h-2 flex-1 rounded-full transition-colors ${s <= step ? 'bg-primary' : 'bg-muted'
                                    }`}
                            />
                        ))}
                    </div>

                    <CardTitle className="text-2xl">
                        {step === 1 && "Complete Your Profile"}
                        {step === 2 && "Select Your Tech Stack"}
                        {step === 3 && "What Interests You?"}
                    </CardTitle>
                    <CardDescription>
                        {step === 1 && "Tell us a bit about yourself"}
                        {step === 2 && "Choose the technologies you know or want to learn"}
                        {step === 3 && "Help us recommend the best projects for you"}
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-6">
                    {/* Step 1: Profile */}
                    {step === 1 && (
                        <div className="space-y-4 animate-fade-in">
                            <div className="flex items-center gap-3 p-4 bg-primary/5 rounded-lg">
                                <User className="h-8 w-8 text-primary" />
                                <div>
                                    <h4 className="font-semibold">Let's get to know you</h4>
                                    <p className="text-sm text-muted-foreground">This helps teammates learn about you</p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="bio">Bio</Label>
                                <Textarea
                                    id="bio"
                                    placeholder="Tell us about yourself, your experience, and what you're passionate about..."
                                    value={formData.bio}
                                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                    rows={4}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="github">GitHub URL (Optional)</Label>
                                <Input
                                    id="github"
                                    type="url"
                                    placeholder="https://github.com/yourusername"
                                    value={formData.github}
                                    onChange={(e) => setFormData({ ...formData, github: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="linkedin">LinkedIn URL (Optional)</Label>
                                <Input
                                    id="linkedin"
                                    type="url"
                                    placeholder="https://linkedin.com/in/yourprofile"
                                    value={formData.linkedin}
                                    onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                                />
                            </div>
                        </div>
                    )}

                    {/* Step 2: Tech Stack */}
                    {step === 2 && (
                        <div className="space-y-4 animate-fade-in">
                            <div className="flex items-center gap-3 p-4 bg-accent/5 rounded-lg">
                                <Code className="h-8 w-8 text-accent" />
                                <div>
                                    <h4 className="font-semibold">Your tech toolkit</h4>
                                    <p className="text-sm text-muted-foreground">Select at least 3 technologies</p>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {techStack.map((tech) => (
                                    <Badge
                                        key={tech}
                                        variant={formData.selectedTech.includes(tech) ? "default" : "outline"}
                                        className="cursor-pointer px-4 py-2 text-sm"
                                        onClick={() => toggleTech(tech)}
                                    >
                                        {formData.selectedTech.includes(tech) && (
                                            <CheckCircle2 className="h-3 w-3 mr-1" />
                                        )}
                                        {tech}
                                    </Badge>
                                ))}
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Selected: {formData.selectedTech.length} technologies
                            </p>
                        </div>
                    )}

                    {/* Step 3: Interests */}
                    {step === 3 && (
                        <div className="space-y-4 animate-fade-in">
                            <div className="flex items-center gap-3 p-4 bg-secondary rounded-lg border border-border">
                                <Rocket className="h-8 w-8" />
                                <div>
                                    <h4 className="font-semibold">What excites you?</h4>
                                    <p className="text-sm text-muted-foreground">Choose areas that interest you</p>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {interests.map((interest) => (
                                    <Badge
                                        key={interest}
                                        variant={formData.selectedInterests.includes(interest) ? "default" : "outline"}
                                        className="cursor-pointer px-4 py-2 text-sm"
                                        onClick={() => toggleInterest(interest)}
                                    >
                                        {formData.selectedInterests.includes(interest) && (
                                            <CheckCircle2 className="h-3 w-3 mr-1" />
                                        )}
                                        {interest}
                                    </Badge>
                                ))}
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Selected: {formData.selectedInterests.length} interests
                            </p>
                        </div>
                    )}

                    {/* Navigation Buttons */}
                    <div className="flex justify-between pt-4">
                        <Button
                            variant="outline"
                            onClick={step === 1 ? onSkip : handleBack}
                        >
                            {step === 1 ? "Skip for now" : "Back"}
                        </Button>
                        <Button
                            onClick={handleNext}
                            disabled={
                                (step === 2 && formData.selectedTech.length < 3) ||
                                (step === 3 && formData.selectedInterests.length < 1)
                            }
                        >
                            {step === 3 ? "Complete" : "Next"}
                            <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
