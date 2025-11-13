'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useActivity } from '@/lib/hooks/useDashboard';
import { formatRelativeTime } from '@/lib/utils/formatters';
import { Badge } from '@/components/ui/badge';
import { getProviderColor } from '@/lib/utils/formatters';

export function ActivityFeed() {
  const { data: activities, isLoading } = useActivity(10);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground">Loading...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities && activities.length > 0 ? (
            activities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start justify-between border-b pb-4 last:border-0 last:pb-0"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{activity.type}</span>
                    <Badge
                      className={getProviderColor(activity.cloudProvider)}
                      variant="outline"
                    >
                      {activity.cloudProvider.toUpperCase()}
                    </Badge>
                    {activity.status === 'failed' && (
                      <Badge variant="destructive">Failed</Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {activity.resource} • {activity.user}
                  </p>
                  {activity.message && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {activity.message}
                    </p>
                  )}
                </div>
                <div className="text-xs text-muted-foreground">
                  {formatRelativeTime(activity.timestamp)}
                </div>
              </div>
            ))
          ) : (
            <div className="text-sm text-muted-foreground text-center py-8">
              No recent activity
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

