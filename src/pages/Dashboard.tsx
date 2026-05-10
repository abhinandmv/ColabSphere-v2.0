import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import { transformProjectFromBackend } from "@/lib/transformers";
import { Project } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";
import { ActivityFeed } from "@/components/activity/ActivityFeed";
import { ActivityItem as IActivityItem } from "@/lib/types";
import { Activity } from "@/components/activity/ActivityItem";
import { Plus, User, FileText, CheckCircle, Upload } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useScrollReveal, useStaggerReveal } from "@/hooks/useScrollReveal";
import GridBackground from "@/components/animations/GridBackground";

// Helper to transform backend activity to frontend component props
const transformActivityToFrontend = (item: IActivityItem): Activity => {
  let icon = FileText; // Default
  let iconColor = "bg-primary";
  let title = item.title;

  switch (item.type) {
    case "project_created":
      icon = Plus;
      iconColor = "bg-blue-100 text-blue-700 dark:bg-blue-900/80 dark:text-blue-300";
      break;
    case "user_joined":
      icon = User;
      iconColor = "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/80 dark:text-emerald-300";
      break;
    case "project_permission":
      icon = CheckCircle;
      iconColor = "bg-violet-100 text-violet-700 dark:bg-violet-900/80 dark:text-violet-300";
      break;
    case "file_uploaded":
      icon = Upload;
      iconColor = "bg-amber-100 text-amber-700 dark:bg-amber-900/80 dark:text-amber-300";
      break;
    default:
      icon = FileText;
      iconColor = "bg-muted text-muted-foreground dark:bg-zinc-800 dark:text-zinc-400";
  }

  return {
    id: item.id,
    type: item.type as any, // Cast to match if needed or update type definition
    title: item.title,
    description: item.description,
    timestamp: formatDistanceToNow(new Date(item.created_at), { addSuffix: true }),
    icon: icon,
    iconColor: iconColor,
    user: {
      name: item.user_name || "User",
    }
  };
};

const Dashboard = () => {
  const { user, isLoading, refreshUser } = useAuth();

  const [ownedProjects, setOwnedProjects] = useState<Project[]>([]);
  const [joinedProjects, setJoinedProjects] = useState<Project[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [loading, setLoading] = useState(true);

  // Animation hooks
  const headerReveal = useScrollReveal({ threshold: 0.1 });
  const activityReveal = useScrollReveal();
  const projectsReveal = useStaggerReveal({ staggerDelay: 100 });

  useEffect(() => {
    if (user && !user.onboarding_completed) {
      setShowOnboarding(true);
    }
  }, [user]);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);

        // Fetch dashboard data in parallel
        // Note: In a real app we would have a dedicated dashboard endpoint
        // or independent loading states
        const [ownedRes, joinedRes, activityRes] = await Promise.all([
          api.getOwnedProjects(),
          api.getJoinedProjects(),
          api.getActivityFeed(10, 0).catch(() => []) // Graceful callback for activity feed
        ]);

        setOwnedProjects(ownedRes.map(transformProjectFromBackend));
        setJoinedProjects(joinedRes.map(transformProjectFromBackend));

        // Transform backend activities
        setActivities(activityRes.map(transformActivityToFrontend));

      } catch (err) {
        console.error("Failed to load dashboard:", err);
      } finally {
        setLoading(false);
      }
    };

    if (user) loadDashboard();
  }, [user]);

  if (!isLoading && !user) {
    return <Navigate to="/login" replace />;
  }

  const handleOnboardingComplete = async (data: any) => {
    try {
      await api.updateProfile({
        ...data,
        name: user?.name,
        avatar: user?.avatar,
        onboarding_completed: true,
      });
      await refreshUser();
      setShowOnboarding(false);
    } catch (error) {
      console.error("Failed to complete onboarding", error);
    }
  };

  const recentProjects = [...ownedProjects, ...joinedProjects].slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      {showOnboarding && (
        <OnboardingWizard
          onComplete={handleOnboardingComplete}
          onSkip={() => setShowOnboarding(false)}
        />
      )}

      <main className="flex-1 container py-10 relative">
        {/* Subtle grid background */}
        <GridBackground className="opacity-50" />

        <div
          ref={headerReveal.ref}
          className={`mb-8 relative reveal ${headerReveal.isVisible ? 'visible' : ''}`}
        >
          <h1 className="text-3xl font-bold">
            Welcome back, {user?.name?.split(" ")[0] ?? "there"}
            <span className="inline-block ml-2 animate-wiggle" style={{ animationIterationCount: 'infinite', animationDuration: '2s' }}>👋</span>
          </h1>
          <p className="text-muted-foreground">
            Recent activity across your projects
          </p>
        </div>

        {/* Recent Activity */}
        <div
          ref={activityReveal.ref}
          className={`mb-10 reveal ${activityReveal.isVisible ? 'visible' : ''}`}
        >
          <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
          <ActivityFeed activities={activities} />
        </div>

        {/* Project Overview */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Your Projects</h2>
            <Link
              to="/my-projects"
              className="text-sm text-violet-600 hover:text-violet-700 dark:text-violet-400 dark:hover:text-violet-300 group flex items-center gap-1"
            >
              View all
              <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
            </Link>
          </div>

          {loading ? (
            <Card className="border-dashed animate-fade-in">
              <CardContent className="py-10 flex justify-center items-center">
                <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
              </CardContent>
            </Card>
          ) : recentProjects.length === 0 ? (
            <Card className="border-dashed animate-fade-in">
              <CardContent className="py-10 text-center">
                <p className="text-muted-foreground">
                  You're not part of any projects yet.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div
              ref={projectsReveal.ref}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              {recentProjects.map((project, index) => (
                <Card
                  key={project.id}
                  className={`hover-lift hover-shine reveal ${projectsReveal.isVisible ? 'visible' : ''}`}
                  style={projectsReveal.getDelay(index)}
                >
                  <CardContent className="py-5">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium line-clamp-1">
                        {project.title}
                      </p>
                      <Badge variant="secondary" className="text-xs">
                        {project.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                      {project.description}
                    </p>
                    <Link
                      to={`/projects/${project.id}`}
                      className="text-sm text-violet-600 hover:text-violet-700 dark:text-violet-400 dark:hover:text-violet-300 group flex items-center gap-1"
                    >
                      Open Project
                      <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Dashboard;
