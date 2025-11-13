// Mock security service
export const securityService = {
  async getFindings() {
    return [];
  },

  async getCompliance() {
    return {
      score: 87,
      frameworks: ['CIS', 'NIST'],
    };
  },
};

