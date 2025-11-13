import axios, { AxiosInstance } from 'axios';
import { configStore } from './config';

class ApiClient {
  private client: AxiosInstance;
  private baseURL: string;

  constructor() {
    this.baseURL = process.env.ORBITCLOUD_API_URL || configStore.get('apiUrl') || 'http://localhost:3001';
    
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add auth token to requests
    this.client.interceptors.request.use((config) => {
      const token = process.env.ORBITCLOUD_TOKEN || configStore.get('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  async login(email: string, password: string) {
    return this.client.post('/api/v1/auth/login', { email, password });
  }

  async getAccounts(provider?: string) {
    return this.client.get('/api/v1/accounts', {
      params: provider ? { provider } : undefined,
    });
  }

  async getAccount(id: string) {
    return this.client.get(`/api/v1/accounts/${id}`);
  }

  async provisionAccount(data: any) {
    return this.client.post('/api/v1/provision', data);
  }

  async deleteAccount(id: string) {
    return this.client.delete(`/api/v1/accounts/${id}`);
  }

  async getDashboardStats() {
    return this.client.get('/api/v1/dashboard/summary');
  }

  async getPolicies() {
    return this.client.get('/api/v1/policies');
  }

  async getPolicy(id: string) {
    return this.client.get(`/api/v1/policies/${id}`);
  }

  async getSecurityFindings() {
    return this.client.get('/api/v1/security/findings');
  }

  async getCompliance() {
    return this.client.get('/api/v1/security/compliance');
  }

  async getCostSummary() {
    return this.client.get('/api/v1/costs/summary');
  }
}

export const apiClient = new ApiClient();

