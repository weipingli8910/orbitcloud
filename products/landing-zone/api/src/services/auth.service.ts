// In a real app, this would use Prisma to query the database
// For now, using mock data

interface User {
  id: string;
  email: string;
  password: string; // Hashed
  name: string;
  role: string;
}

// Mock users (in production, use database)
const mockUsers: User[] = [
  {
    id: '1',
    email: 'admin@example.com',
    password: '$2a$10$rOzJqZqZqZqZqZqZqZqZqO', // password123
    name: 'Admin User',
    role: 'admin',
  },
];

export const authService = {
  async findUserByEmail(email: string): Promise<User | null> {
    // In real app: return await prisma.user.findUnique({ where: { email } });
    return mockUsers.find((u) => u.email === email) || null;
  },

  async findUserById(id: string): Promise<User | null> {
    // In real app: return await prisma.user.findUnique({ where: { id } });
    return mockUsers.find((u) => u.id === id) || null;
  },
};

