import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-center panel p-12">
        <h1 className="editorial-heading text-6xl mb-4 text-terracotta">404</h1>
        <p className="mb-6 text-xl text-muted-foreground">Oops! Page not found</p>
        <a href="/" className="btn-outline-editorial">
          Return to Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;
