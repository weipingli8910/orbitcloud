'use client';

import { useState } from 'react';
import { useAccounts } from '@/lib/hooks/useAccounts';
import { AccountTable } from '@/components/accounts/AccountTable';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import Link from 'next/link';

export default function AccountsPage() {
  const [selectedProvider, setSelectedProvider] = useState<string | undefined>();
  const { data: accounts, isLoading } = useAccounts(selectedProvider as any);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Accounts</h1>
          <p className="text-muted-foreground">
            Manage your cloud accounts, subscriptions, and projects
          </p>
        </div>
        <Link href="/provision">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Provision Account
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        <select
          value={selectedProvider || ''}
          onChange={(e) =>
            setSelectedProvider(e.target.value || undefined)
          }
          className="px-3 py-2 border rounded-md"
        >
          <option value="">All Providers</option>
          <option value="aws">AWS</option>
          <option value="azure">Azure</option>
          <option value="gcp">GCP</option>
        </select>
      </div>

      {/* Account Table */}
      {isLoading ? (
        <div className="text-center py-8">Loading accounts...</div>
      ) : (
        <AccountTable accounts={accounts || []} />
      )}
    </div>
  );
}

