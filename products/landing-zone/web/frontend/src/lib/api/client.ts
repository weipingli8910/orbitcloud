import axios, { AxiosInstance, AxiosError } from 'axios';
import type { ApiResponse, ApiError } from '../types';

class ApiClient {
  private client: AxiosInstance;
  private baseURL: string;

  constructor() {
    // When mocking is enabled, use relative URLs so MSW can intercept them
    // Otherwise, use the configured API URL
    const useMocking = process.env.NEXT_PUBLIC_ENABLE_MOCKING === 'true';
    this.baseURL = useMocking 
      ? '' // Empty baseURL = relative URLs, MSW will intercept
      : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001');
    
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });

    // Request interceptor for auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = this.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Handle unauthorized - redirect to login
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('auth_token');
  }

  private setToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token);
    }
  }

  private removeToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }
  }

  async request<T>(config: {
    method: 'get' | 'post' | 'put' | 'delete' | 'patch';
    url: string;
    data?: any;
    params?: any;
  }): Promise<T> {
    try {
      const response = await this.client.request<ApiResponse<T>>(config);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error(response.data.error?.message || 'Request failed');
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data as ApiResponse<any>;
        throw new Error(apiError?.error?.message || error.message);
      }
      throw error;
    }
  }

  // Auth methods
  async login(email: string, password: string) {
    const response = await this.client.post<ApiResponse<{ token: string; user: any }>>(
      '/api/v1/auth/login',
      { email, password }
    );
    if (response.data.success && response.data.data) {
      this.setToken(response.data.data.token);
      return response.data.data;
    }
    throw new Error('Login failed');
  }

  async logout() {
    this.removeToken();
  }

  // Account methods
  async getAccounts(cloudProvider?: string) {
    return this.request({
      method: 'get',
      url: '/api/v1/accounts',
      params: cloudProvider ? { provider: cloudProvider } : undefined,
    });
  }

  async getAccount(accountId: string) {
    return this.request({
      method: 'get',
      url: `/api/v1/accounts/${accountId}`,
    });
  }

  async provisionAccount(data: any) {
    return this.request({
      method: 'post',
      url: '/api/v1/provision',
      data,
    });
  }

  async deleteAccount(accountId: string) {
    return this.request({
      method: 'delete',
      url: `/api/v1/accounts/${accountId}`,
    });
  }

  // Dashboard methods
  async getDashboardStats() {
    return this.request({
      method: 'get',
      url: '/api/v1/dashboard/summary',
    });
  }

  // Policy methods
  async getPolicies(cloudProvider?: string) {
    return this.request({
      method: 'get',
      url: '/api/v1/policies',
      params: cloudProvider ? { provider: cloudProvider } : undefined,
    });
  }

  async createPolicy(data: any) {
    return this.request({
      method: 'post',
      url: '/api/v1/policies',
      data,
    });
  }

  async updatePolicy(policyId: string, data: any) {
    return this.request({
      method: 'put',
      url: `/api/v1/policies/${policyId}`,
      data,
    });
  }

  // Security methods
  async getSecurityFindings(accountId?: string) {
    return this.request({
      method: 'get',
      url: '/api/v1/security/findings',
      params: accountId ? { accountId } : undefined,
    });
  }

  async getComplianceStatus() {
    return this.request({
      method: 'get',
      url: '/api/v1/security/compliance',
    });
  }

  // Cost methods
  async getCosts(period?: string, accountId?: string) {
    return this.request({
      method: 'get',
      url: '/api/v1/costs',
      params: {
        ...(period && { period }),
        ...(accountId && { accountId }),
      },
    });
  }

  // Activity methods
  async getActivity(limit = 50) {
    return this.request({
      method: 'get',
      url: '/api/v1/activity',
      params: { limit },
    });
  }
}

export const apiClient = new ApiClient();

