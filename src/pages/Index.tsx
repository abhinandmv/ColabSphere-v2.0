import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import HeroSection from "@/components/home/HeroSection";
import FeaturesSection from "@/components/home/FeaturesSection";
import ProjectsPreview from "@/components/home/ProjectsPreview";
import CTASection from "@/components/home/CTASection";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const Index = () => {
    const { user, isLoading } = useAuth();

    if (isLoading) return null;

    // Logged-in users should not see landing page
    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-grow">
                <HeroSection />
                <FeaturesSection />
                <ProjectsPreview />
                <CTASection />
            </main>
            <Footer />
        </div>
    );
};

export default Index;
