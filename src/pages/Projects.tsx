import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ProjectCard from "@/components/projects/ProjectCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { SearchBar } from "@/components/search/SearchBar";
import { FilterPanel } from "@/components/search/FilterPanel";
import { Plus, X } from "lucide-react";
import { api } from "@/lib/api";
import { transformProjectFromBackend } from "@/lib/transformers";
import { useAuth } from "@/contexts/AuthContext";
import { useScrollReveal, useStaggerReveal } from "@/hooks/useScrollReveal";

const techOptions = [
  "React", "TypeScript", "Python", "Node.js", "Next.js", "Vue", "Angular",
  "FastAPI", "Django", "PostgreSQL", "MongoDB", "Firebase", "AWS",
];

const Projects = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  // /projects?is_seed=true — show only community starter projects
  const seedOnly = searchParams.get("is_seed") === "true";
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");
  const [selectedTech, setSelectedTech] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [projects, setProjects] = useState<any[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProjects, setTotalProjects] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Animation hooks
  const headerReveal = useScrollReveal({ threshold: 0.1 });
  const gridReveal = useStaggerReveal({ staggerDelay: 60 });

  // Fetch projects from API when filters change
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Build query parameters
        const params: any = {
          page: currentPage,
          limit: 12,
        };

        if (difficultyFilter !== "all") {
          params.difficulty = difficultyFilter;
        }

        if (statusFilter !== "all") {
          params.status = statusFilter;
        }

        if (searchQuery) {
          params.search = searchQuery;
        }

        if (selectedTech.length > 0) {
          params.tech_stack = selectedTech;
        }

        if (seedOnly) {
          params.is_seed = true;
        }

        // Call API
        const response = await api.getProjects(params);

        // Transform projects from backend format
        const transformedProjects = response.projects.map(transformProjectFromBackend);

        setProjects(transformedProjects);
        setTotalPages(response.total_pages);
        setTotalProjects(response.total);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch projects");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjects();
  }, [searchQuery, difficultyFilter, selectedTech, statusFilter, currentPage, seedOnly]);

  const toggleTech = (tech: string) => {
    if (selectedTech.includes(tech)) {
      setSelectedTech(selectedTech.filter((t) => t !== tech));
    } else {
      setSelectedTech([...selectedTech, tech]);
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setDifficultyFilter("all");
    setSelectedTech([]);
    setStatusFilter("all");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchQuery !== "" ||
    difficultyFilter !== "all" ||
    selectedTech.length > 0 ||
    statusFilter !== "all";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 container py-8">
        {/* Header */}
        <div
          ref={headerReveal.ref}
          className={`flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-8 sm:mb-12 reveal ${headerReveal.isVisible ? 'visible' : ''}`}
        >
          <div>
            <h1 className="mb-4">{seedOnly ? "Community Starters" : "Browse Projects"}</h1>
            <hr className="divider-rule-strong w-24 mb-4" />
            <p className="text-lg sm:text-xl text-muted-foreground font-serif">
              {seedOnly
                ? "Open to adopt — the first person to join each becomes its owner"
                : "Find your next team and build something amazing"}
            </p>
          </div>
          {user && (
            <Link to="/projects/new">
              <button className="btn-editorial flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Create Project
              </button>
            </Link>
          )}
        </div>

        {/* Filters */}
        <div className="mb-4 sm:mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <SearchBar
            onSearch={setSearchQuery}
            placeholder="Search projects, skills, or topics..."
            className="w-full sm:flex-1"
          />
          <div className="flex items-center gap-3">
            <FilterPanel
              filters={{
                difficulty: difficultyFilter === "all" ? undefined : difficultyFilter,
                status: statusFilter === "all" ? undefined : statusFilter,
                techStack: selectedTech
              }}
              onFilterChange={(newFilters) => {
                setDifficultyFilter(newFilters.difficulty || "all");
                setStatusFilter(newFilters.status || "all");
                setSelectedTech(newFilters.techStack);
              }}
              activeFilterCount={
                (difficultyFilter !== "all" ? 1 : 0) +
                (statusFilter !== "all" ? 1 : 0) +
                selectedTech.length
              }
            />

            {hasActiveFilters && !isLoading && (
              <Button variant="ghost" onClick={clearFilters} className="h-10 sm:h-12 px-3 sm:px-4 hover-lift whitespace-nowrap">
                <X className="h-4 w-4 mr-2" />
                Clear
              </Button>
            )}
          </div>
        </div>

        {/* Projects Grid */}
        {error ? (
          <div className="panel p-8 sm:p-16 text-center animate-fade-in">
            <p className="text-destructive mb-6 font-sans">{error}</p>
            <button className="btn-outline-editorial" onClick={() => window.location.reload()}>
              Retry
            </button>
          </div>
        ) : isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="panel p-4 sm:p-6 space-y-6 animate-shimmer" style={{ animationDelay: `${i * 100}ms` }}>
                <div className="space-y-3">
                  <div className="h-7 w-3/4 bg-muted rounded" />
                  <div className="h-4 w-full bg-muted/50 rounded" />
                  <div className="h-4 w-full bg-muted/50 rounded" />
                </div>
                <div className="flex gap-2">
                  <div className="h-6 w-16 bg-muted/50 rounded" />
                  <div className="h-6 w-16 bg-muted/50 rounded" />
                  <div className="h-6 w-16 bg-muted/50 rounded" />
                </div>
                <div className="h-10 w-full bg-muted/30 rounded mt-auto" />
              </div>
            ))}
          </div>
        ) : projects.length > 0 ? (
          <>
            <div
              ref={gridReveal.ref}
              className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {projects.map((project, index) => (
                <Link
                  key={project.id}
                  to={`/projects/${project.id}`}
                  className={`reveal ${gridReveal.isVisible ? 'visible' : ''}`}
                  style={gridReveal.getDelay(index)}
                >
                  <ProjectCard project={project} />
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 animate-fade-in">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                        className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer hover-lift"}
                      />
                    </PaginationItem>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                      // Show first page, last page, current page, and pages around current
                      const showPage =
                        page === 1 ||
                        page === totalPages ||
                        (page >= currentPage - 1 && page <= currentPage + 1);

                      if (!showPage) {
                        // Show ellipsis for skipped pages
                        if (page === currentPage - 2 || page === currentPage + 2) {
                          return (
                            <PaginationItem key={page}>
                              <span className="px-2">...</span>
                            </PaginationItem>
                          );
                        }
                        return null;
                      }

                      return (
                        <PaginationItem key={page}>
                          <PaginationLink
                            onClick={() => setCurrentPage(page)}
                            isActive={currentPage === page}
                            className="cursor-pointer"
                          >
                            {page}
                          </PaginationLink>
                        </PaginationItem>
                      );
                    })}

                    <PaginationItem>
                      <PaginationNext
                        onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                        className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer hover-lift"}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </>
        ) : (
          <div className="panel p-8 sm:p-16 text-center animate-fade-in">
            <p className="text-muted-foreground mb-6 font-serif text-lg">
              {seedOnly
                ? "No starter projects are available right now — check back soon, or create your own."
                : "No projects found matching your criteria."}
            </p>
            {seedOnly ? (
              <Link to="/projects/new">
                <button className="btn-editorial">Create the first one</button>
              </Link>
            ) : (
              <button className="btn-outline-editorial" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Projects;
