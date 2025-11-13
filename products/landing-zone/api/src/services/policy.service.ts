// Mock policy service
// In real app, would use Prisma to query database

export const policyService = {
  async listPolicies() {
    return [];
  },

  async createPolicy(data: any) {
    return { id: '1', ...data };
  },

  async getPolicy(id: string) {
    return { id, name: 'Sample Policy' };
  },

  async updatePolicy(id: string, updates: any) {
    return { id, ...updates };
  },

  async deletePolicy(id: string) {
    return;
  },
};

