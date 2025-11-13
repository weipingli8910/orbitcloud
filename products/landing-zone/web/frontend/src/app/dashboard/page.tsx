'use client';

import { useDashboardStats } from '@/lib/hooks/useDashboard';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { CloudProviderCard } from '@/components/dashboard/CloudProviderCard';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';
import { TrendingUp, Server, Shield, DollarSign } from 'lucide-react';

export default function DashboardPage() {
  const { data: stats, isLoading, error } = useDashboardStats();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg text-red-600">Error loading dashboard</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your multi-cloud landing zone
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Accounts"
          value={stats?.totalAccounts || 0}
          icon={Server}
          description="Across all cloud providers"
        />
        <StatsCard
          title="Total Cost"
          value={stats?.totalCost ? `$${stats.totalCost.toLocaleString()}` : '$0'}
          icon={DollarSign}
          description="This month"
        />
        <StatsCard
          title="Security Findings"
          value={
            stats?.securityFindings
              ? stats.securityFindings.critical + stats.securityFindings.high
              : 0
          }
          icon={Shield}
          description="Critical & High severity"
        />
        <StatsCard
          title="Compliance Score"
          value={stats?.complianceScore ? `${stats.complianceScore}%` : '0%'}
          icon={TrendingUp}
          description="Overall compliance"
        />
      </div>

      {/* Cloud Provider Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <CloudProviderCard
          provider="aws"
          accountCount={stats?.accountsByProvider?.aws || 0}
          status="healthy"
          lastSync={new Date()}
        />
        <CloudProviderCard
          provider="azure"
          accountCount={stats?.accountsByProvider?.azure || 0}
          status="healthy"
          lastSync={new Date()}
        />
        <CloudProviderCard
          provider="gcp"
          accountCount={stats?.accountsByProvider?.gcp || 0}
          status="healthy"
          lastSync={new Date()}
        />
      </div>

      {/* Activity Feed */}
      <div className="grid gap-4 md:grid-cols-2">
        <ActivityFeed />
      </div>
    </div>
  );
}

