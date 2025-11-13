// Mock cost service
export const costService = {
  async getCosts() {
    return [];
  },

  async getSummary() {
    return {
      total: 125000,
      byProvider: {
        aws: 75000,
        azure: 35000,
        gcp: 15000,
      },
    };
  },
};

