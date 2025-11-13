import { create } from 'zustand';
import type { Account, CloudProvider } from '../types';

interface AccountStore {
  accounts: Account[];
  selectedAccount: Account | null;
  filter: {
    cloudProvider?: CloudProvider;
    status?: string;
    accountType?: string;
  };
  setAccounts: (accounts: Account[]) => void;
  selectAccount: (account: Account | null) => void;
  addAccount: (account: Account) => void;
  updateAccount: (accountId: string, updates: Partial<Account>) => void;
  removeAccount: (accountId: string) => void;
  setFilter: (filter: AccountStore['filter']) => void;
  getFilteredAccounts: () => Account[];
}

export const useAccountStore = create<AccountStore>((set, get) => ({
  accounts: [],
  selectedAccount: null,
  filter: {},

  setAccounts: (accounts) => set({ accounts }),

  selectAccount: (account) => set({ selectedAccount: account }),

  addAccount: (account) =>
    set((state) => ({
      accounts: [...state.accounts, account],
    })),

  updateAccount: (accountId, updates) =>
    set((state) => ({
      accounts: state.accounts.map((acc) =>
        acc.id === accountId ? { ...acc, ...updates } : acc
      ),
      selectedAccount:
        state.selectedAccount?.id === accountId
          ? { ...state.selectedAccount, ...updates }
          : state.selectedAccount,
    })),

  removeAccount: (accountId) =>
    set((state) => ({
      accounts: state.accounts.filter((acc) => acc.id !== accountId),
      selectedAccount:
        state.selectedAccount?.id === accountId ? null : state.selectedAccount,
    })),

  setFilter: (filter) => set({ filter }),

  getFilteredAccounts: () => {
    const { accounts, filter } = get();
    return accounts.filter((account) => {
      if (filter.cloudProvider && account.cloudProvider !== filter.cloudProvider) {
        return false;
      }
      if (filter.status && account.status !== filter.status) {
        return false;
      }
      if (filter.accountType && account.accountType !== filter.accountType) {
        return false;
      }
      return true;
    });
  },
}));

