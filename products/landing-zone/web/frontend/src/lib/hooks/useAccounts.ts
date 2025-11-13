import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { useAccountStore } from '../store/accountStore';
import type { Account, CloudProvider, ProvisionRequest } from '../types';

export function useAccounts(cloudProvider?: CloudProvider) {
  const { setAccounts } = useAccountStore();

  return useQuery({
    queryKey: ['accounts', cloudProvider],
    queryFn: async () => {
      const accounts = await apiClient.getAccounts(cloudProvider) as Account[];
      setAccounts(accounts);
      return accounts;
    },
    staleTime: 30000, // 30 seconds
  });
}

export function useAccount(accountId: string) {
  return useQuery({
    queryKey: ['account', accountId],
    queryFn: () => apiClient.getAccount(accountId) as Promise<Account>,
    enabled: !!accountId,
  });
}

export function useProvisionAccount() {
  const queryClient = useQueryClient();
  const { addAccount } = useAccountStore();

  return useMutation({
    mutationFn: (data: ProvisionRequest) =>
      apiClient.provisionAccount(data) as Promise<any>,
    onSuccess: (response) => {
      // Invalidate accounts query to refetch
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      
      // If account was created, add to store
      if (response.accountId) {
        // The account will be fetched on next query
      }
    },
  });
}

export function useDeleteAccount() {
  const queryClient = useQueryClient();
  const { removeAccount } = useAccountStore();

  return useMutation({
    mutationFn: (accountId: string) => apiClient.deleteAccount(accountId),
    onSuccess: (_, accountId) => {
      removeAccount(accountId);
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
    },
  });
}

