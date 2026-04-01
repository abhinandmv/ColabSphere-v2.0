import { ActivityItem, Activity } from "./ActivityItem";
import { EmptyState } from "@/components/ui/empty-state";
import { Bell } from "lucide-react";

interface ActivityFeedProps {
    activities: Activity[];
}

export function ActivityFeed({ activities }: ActivityFeedProps) {
    if (activities.length === 0) {
        return (
            <EmptyState
                icon={Bell}
                title="No activity yet"
                description="When things happen on your projects, you'll see updates here."
            />
        );
    }

    return (
        <div className="space-y-4">
            {activities.map((activity) => (
                <ActivityItem key={activity.id} activity={activity} />
            ))}
        </div>
    );
}
