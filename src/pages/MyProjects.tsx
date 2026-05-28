import { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ProjectCard from "@/components/projects/ProjectCard";
import { api } from "@/lib/api";
import { transformProjectFromBackend } from "@/lib/transformers";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

const MyProjects = () => {
    const { user, isLoading } = useAuth();

    const [ownedProjects, setOwnedProjects] = useState<any[]>([]);
    const [joinedProjects, setJoinedProjects] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMyProjects = async () => {
            try {
                setLoading(true);

                const owned = await api.getOwnedProjects();
                const joined = await api.getJoinedProjects();

                setOwnedProjects(owned.map(transformProjectFromBackend));
                setJoinedProjects(joined.map(transformProjectFromBackend));
            } catch (error) {
                console.error("Failed to load my projects:", error);
            } finally {
                setLoading(false);
            }
        };

        if (user) fetchMyProjects();
    }, [user]);

    if (!isLoading && !user) {
        return <Navigate to="/login" replace />;
    }


    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Header />

            <main className="flex-1 container py-10">
                {/* Header */}
                <div className="mb-10">
                    <h1 className="text-3xl font-bold">My Projects</h1>
                    <p className="text-muted-foreground mt-1">
                        Projects you’ve created or are collaborating on
                    </p>
                </div>

                {loading ? (
                    <div className="flex justify-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : (
                    <>
                        {/* Created Projects */}
                        <section className="mb-16">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold">Created by You</h2>
                                <Link to="/projects/new">
                                    <Button size="sm" className="btn-editorial">Create Project</Button>
                                </Link>
                            </div>

                            {ownedProjects.length === 0 ? (
                                <div className="panel p-8 text-center">
                                    <p className="text-muted-foreground mb-4">
                                        You haven’t created any projects yet.
                                    </p>
                                    <Link to="/projects/new">
                                        <Button className="btn-editorial">Create your first project</Button>
                                    </Link>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-4">
                                    {ownedProjects.map((project) => (
                                        <Link
                                            key={project.id}
                                            to={`/projects/${project.id}`}
                                            className="block"
                                        >
                                            <ProjectCard project={project} />
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </section>

                        {/* Joined Projects */}
                        <section>
                            <h2 className="text-xl font-bold mb-4">
                                Joined Projects
                            </h2>

                            {joinedProjects.length === 0 ? (
                                <div className="panel p-8 text-center">
                                    <p className="text-muted-foreground mb-4">
                                        You haven’t joined any projects yet.
                                    </p>
                                    <Link to="/projects">
                                        <Button className="btn-outline-editorial">
                                            Browse projects to join
                                        </Button>
                                    </Link>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-4">
                                    {joinedProjects.map((project) => (
                                        <Link
                                            key={project.id}
                                            to={`/projects/${project.id}`}
                                            className="block"
                                        >
                                            <ProjectCard project={project} />
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </section>
                    </>
                )}
            </main>

            <Footer />
        </div>
    );
};

export default MyProjects;
