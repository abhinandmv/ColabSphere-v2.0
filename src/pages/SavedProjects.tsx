import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Bookmark, Search } from "lucide-react";
import { Loader2 } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { BookmarkButton } from "@/components/projects/BookmarkButton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { api } from "@/lib/api";
import { transformProjectFromBackend } from "@/lib/transformers";
import type { Project } from "@/lib/types";

export default function SavedProjects() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        api.getBookmarkedProjects()
            .then((data) => {
                setProjects(data.map(transformProjectFromBackend));
            })
            .catch((err) => {
                setError(err.message || "Failed to load bookmarked projects");
            })
            .finally(() => setLoading(false));
    }, []);

    const filteredProjects = projects.filter((project) =>
        project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleUnbookmark = async (projectId: string) => {
        try {
            await api.unbookmarkProject(projectId);
            setProjects((prev) => prev.filter((p) => p.id !== projectId));
        } catch {
            // ignore — bookmark button handles its own state
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex flex-col">
                <Header />
                <div className="flex-1 flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
                <Footer />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-background flex flex-col">
                <Header />
                <div className="flex-1 container py-12 flex flex-col items-center justify-center">
                    <p className="text-destructive mb-4">{error}</p>
                    <Button onClick={() => window.location.reload()}>Retry</Button>
                </div>
                <Footer />
            </div>
        );
    }

    if (projects.length === 0) {
        return (
            <div className="min-h-screen bg-background flex flex-col">
                <Header />
                <div className="flex-1 container py-12">
                    <EmptyState
                        icon={Bookmark}
                        title="No saved projects yet"
                        description="Projects you bookmark will appear here for easy access later."
                        action={{
                            label: "Browse Projects",
                            onClick: () => navigate("/projects"),
                        }}
                    />
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Header />

            <main className="flex-1 container py-12">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold mb-2">Saved Projects</h1>
                    <p className="text-muted-foreground">
                        Projects you've bookmarked ({projects.length})
                    </p>
                </div>

                {/* Search */}
                <div className="mb-6 relative max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search saved projects..."
                        className="pl-10 rounded-none border-border"
                    />
                </div>

                {/* Projects Grid */}
                <div className="flex flex-col gap-4">
                    {filteredProjects.map((project) => (
                        <Card key={project.id} className="panel">
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <CardTitle className="text-xl font-bold">{project.title}</CardTitle>
                                    <BookmarkButton
                                        projectId={project.id}
                                        isBookmarked={true}
                                        onToggle={() => handleUnbookmark(project.id)}
                                    />
                                </div>
                                <CardDescription className="line-clamp-2">
                                    {project.description}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex flex-wrap gap-2">
                                        {project.techStack.map((tech) => (
                                            <Badge key={tech} variant="outline" className="rounded-none bg-transparent">
                                                {tech}
                                            </Badge>
                                        ))}
                                    </div>

                                    <div className="divider-rule mt-4 mb-2" />
                                    <div className="flex items-center justify-between">
                                        <div className="text-sm text-muted-foreground">
                                            {project.teamSize}/{project.maxTeamSize} members
                                        </div>
                                        <Button
                                            className="btn-outline-editorial"
                                            onClick={() => navigate(`/projects/${project.id}`)}
                                        >
                                            View Project
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {filteredProjects.length === 0 && searchQuery && (
                    <div className="text-center py-12">
                        <p className="text-muted-foreground">
                            No projects match "{searchQuery}"
                        </p>
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
}
