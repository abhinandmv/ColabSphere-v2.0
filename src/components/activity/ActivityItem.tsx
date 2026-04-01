import { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

export interface Activity {
    id: string;
    type: "project_created" | "user_joined" | "project_completed" | "member_added";
    title: string;
    description: string;
    timestamp: string;
    icon: LucideIcon;
    iconColor: string;
    user?: {
        name: string;
        avatar?: string;
    };
}

interface ActivityItemProps {
    activity: Activity;
}

export function ActivityItem({ activity }: ActivityItemProps) {
    const Icon = activity.icon;

    return (
        <Card className="p-4 hover:shadow-md transition-shadow">
            <div className="flex gap-4">
                <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${activity.iconColor}`}>
                    <Icon className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground">{activity.title}</p>
                    <p className="text-sm text-muted-foreground mt-1">{activity.description}</p>
                    <p className="text-xs text-muted-foreground mt-2">{activity.timestamp}</p>
                </div>
            </div>
        </Card>
    );
}
