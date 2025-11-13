'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getProviderColor } from '@/lib/utils/formatters';
import type { CloudProvider } from '@/lib/types';
import { cn } from '@/lib/utils/cn';

interface CloudProviderCardProps {
  provider: CloudProvider;
  accountCount: number;
  status: 'healthy' | 'warning' | 'error';
  lastSync: Date;
  onClick?: () => void;
}

const providerNames: Record<CloudProvider, string> = {
  aws: 'Amazon Web Services',
  azure: 'Microsoft Azure',
  gcp: 'Google Cloud Platform',
};

const providerIcons: Record<CloudProvider, string> = {
  aws: '☁️',
  azure: '🔷',
  gcp: '🔴',
};

export function CloudProviderCard({
  provider,
  accountCount,
  status,
  lastSync,
  onClick,
}: CloudProviderCardProps) {
  const statusColors = {
    healthy: 'bg-green-500',
    warning: 'bg-yellow-500',
    error: 'bg-red-500',
  };

  return (
    <Card
      className={cn(
        'cursor-pointer transition-all hover:shadow-lg',
        onClick && 'hover:border-primary'
      )}
      onClick={onClick}
    >
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{providerIcons[provider]}</span>
            <CardTitle>{providerNames[provider]}</CardTitle>
          </div>
          <div className={cn('w-3 h-3 rounded-full', statusColors[status])} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Accounts</span>
            <span className="text-2xl font-bold">{accountCount}</span>
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Last sync</span>
            <span>{new Date(lastSync).toLocaleDateString()}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

