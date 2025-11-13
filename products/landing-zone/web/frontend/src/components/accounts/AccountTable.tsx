'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getStatusColor, getProviderColor, formatAccountId } from '@/lib/utils/formatters';
import type { Account } from '@/lib/types';
import Link from 'next/link';
import { Eye, MoreVertical } from 'lucide-react';

interface AccountTableProps {
  accounts: Account[];
}

export function AccountTable({ accounts }: AccountTableProps) {
  if (accounts.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No accounts found. Provision your first account to get started.
      </div>
    );
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Provider</TableHead>
            <TableHead>Account ID</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {accounts.map((account) => (
            <TableRow key={account.id}>
              <TableCell className="font-medium">{account.name}</TableCell>
              <TableCell>
                <Badge
                  className={getProviderColor(account.cloudProvider)}
                  variant="outline"
                >
                  {account.cloudProvider.toUpperCase()}
                </Badge>
              </TableCell>
              <TableCell className="font-mono text-sm">
                {formatAccountId(account.accountId, account.cloudProvider)}
              </TableCell>
              <TableCell>
                <Badge variant="secondary">{account.accountType}</Badge>
              </TableCell>
              <TableCell>
                <Badge className={getStatusColor(account.status)} variant="outline">
                  {account.status}
                </Badge>
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {new Date(account.createdAt).toLocaleDateString()}
              </TableCell>
              <TableCell className="text-right">
                <Link href={`/accounts/${account.id}`}>
                  <Button variant="ghost" size="icon">
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

