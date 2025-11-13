import type { Activity } from '../types';

// Mock activity service
// In real app, would use Prisma to query database

const mockActivities: Activity[] = [
  {
    id: '1',
    type: 'provision',
    resource: 'dev-workload-02',
    resourceId: '6',
    cloudProvider: 'aws',
    user: 'admin@example.com',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    status: 'success',
    message: 'Account provisioned successfully',
  },
];

export const activityService = {
  async getRecentActivity(limit: number): Promise<Activity[]> {
    return mockActivities.slice(0, limit);
  },
};

