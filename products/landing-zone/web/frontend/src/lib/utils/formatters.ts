import { format, formatDistanceToNow } from 'date-fns';

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

export function formatDate(date: string | Date, formatStr = 'MMM dd, yyyy'): string {
  return format(new Date(date), formatStr);
}

export function formatRelativeTime(date: string | Date): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function formatAccountId(accountId: string, provider: string): string {
  // Format account IDs for display
  if (provider === 'aws') {
    return accountId.replace(/(\d{4})(\d{4})(\d{4})/, '$1-$2-$3');
  }
  return accountId;
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    active: 'text-green-600 bg-green-50',
    pending: 'text-yellow-600 bg-yellow-50',
    suspended: 'text-gray-600 bg-gray-50',
    failed: 'text-red-600 bg-red-50',
  };
  return colors[status] || colors.active;
}

export function getProviderColor(provider: string): string {
  const colors: Record<string, string> = {
    aws: 'text-orange-600 bg-orange-50',
    azure: 'text-blue-600 bg-blue-50',
    gcp: 'text-red-600 bg-red-50',
  };
  return colors[provider] || 'text-gray-600 bg-gray-50';
}

