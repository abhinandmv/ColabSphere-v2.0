import { useState } from "react";
import { Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface BookmarkButtonProps {
    projectId: string;
    isBookmarked?: boolean;
    onToggle?: (projectId: string, isBookmarked: boolean) => void;
    className?: string;
}

export function BookmarkButton({
    projectId,
    isBookmarked: initialBookmarked = false,
    onToggle,
    className
}: BookmarkButtonProps) {
    const [isBookmarked, setIsBookmarked] = useState(initialBookmarked);
    const [isLoading, setIsLoading] = useState(false);

    const handleClick = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        setIsLoading(true);
        const newState = !isBookmarked;
        setIsBookmarked(newState);

        if (onToggle) {
            onToggle(projectId, newState);
        }

        // Simulate API call
        setTimeout(() => setIsLoading(false), 300);
    };

    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={handleClick}
            disabled={isLoading}
            className={cn(
                "hover:bg-primary/10 transition-all",
                isBookmarked && "text-primary",
                className
            )}
        >
            <Bookmark
                className={cn(
                    "h-5 w-5 transition-all",
                    isBookmarked && "fill-current"
                )}
            />
        </Button>
    );
}
