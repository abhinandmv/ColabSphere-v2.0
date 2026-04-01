import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
    SheetFooter,
} from "@/components/ui/sheet";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Filter, X } from "lucide-react";

const techOptions = [
    "React", "Vue", "Angular", "Node.js", "Python", "Django",
    "Flask", "FastAPI", "PostgreSQL", "MongoDB", "TypeScript",
    "Go", "Rust", "Docker", "AWS", "GraphQL"
];

const difficulties = ["beginner", "intermediate", "advanced"];
const statuses = ["open", "closed"];

export interface FilterOptions {
    difficulty?: string;
    status?: string;
    techStack: string[];
}

interface FilterPanelProps {
    filters: FilterOptions;
    onFilterChange: (filters: FilterOptions) => void;
    activeFilterCount?: number;
}

export function FilterPanel({ filters, onFilterChange, activeFilterCount = 0 }: FilterPanelProps) {
    const [open, setOpen] = useState(false);
    const [localFilters, setLocalFilters] = useState<FilterOptions>(filters);

    const toggleTech = (tech: string) => {
        setLocalFilters(prev => ({
            ...prev,
            techStack: prev.techStack.includes(tech)
                ? prev.techStack.filter(t => t !== tech)
                : [...prev.techStack, tech]
        }));
    };

    const handleApply = () => {
        onFilterChange(localFilters);
        setOpen(false);
    };

    const handleReset = () => {
        const resetFilters: FilterOptions = {
            difficulty: undefined,
            status: undefined,
            techStack: []
        };
        setLocalFilters(resetFilters);
        onFilterChange(resetFilters);
    };

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="outline" className="gap-2 relative">
                    <Filter className="h-4 w-4" />
                    Filters
                    {activeFilterCount > 0 && (
                        <Badge variant="default" className="ml-1 h-5 w-5 rounded-full p-0 flex items-center justify-center">
                            {activeFilterCount}
                        </Badge>
                    )}
                </Button>
            </SheetTrigger>
            <SheetContent className="w-full sm:max-w-md overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>Filter Projects</SheetTitle>
                    <SheetDescription>
                        Narrow down your search with these filters
                    </SheetDescription>
                </SheetHeader>

                <div className="space-y-6 py-6">
                    {/* Difficulty */}
                    <div className="space-y-3">
                        <Label>Difficulty Level</Label>
                        <Select
                            value={localFilters.difficulty}
                            onValueChange={(value) => setLocalFilters({ ...localFilters, difficulty: value })}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Any difficulty" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="">Any difficulty</SelectItem>
                                {difficulties.map((diff) => (
                                    <SelectItem key={diff} value={diff}>
                                        {diff.charAt(0).toUpperCase() + diff.slice(1)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Status */}
                    <div className="space-y-3">
                        <Label>Project Status</Label>
                        <Select
                            value={localFilters.status}
                            onValueChange={(value) => setLocalFilters({ ...localFilters, status: value })}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Any status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="">Any status</SelectItem>
                                {statuses.map((stat) => (
                                    <SelectItem key={stat} value={stat}>
                                        {stat.charAt(0).toUpperCase() + stat.slice(1)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Tech Stack */}
                    <div className="space-y-3">
                        <Label>Tech Stack</Label>
                        <p className="text-sm text-muted-foreground">
                            Select technologies used in the project
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {techOptions.map((tech) => (
                                <Badge
                                    key={tech}
                                    variant={localFilters.techStack.includes(tech) ? "default" : "outline"}
                                    className="cursor-pointer"
                                    onClick={() => toggleTech(tech)}
                                >
                                    {tech}
                                    {localFilters.techStack.includes(tech) && (
                                        <X className="h-3 w-3 ml-1" />
                                    )}
                                </Badge>
                            ))}
                        </div>
                    </div>
                </div>

                <SheetFooter className="gap-2">
                    <Button variant="outline" onClick={handleReset} className="flex-1">
                        Reset
                    </Button>
                    <Button onClick={handleApply} className="flex-1">
                        Apply Filters
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
