# OrbitCloud Landing Zone - REST API

RESTful API backend for managing multi-cloud landing zones (AWS, Azure, GCP).

## Tech Stack

- **Framework**: Node.js with Express
- **Language**: TypeScript
- **Database**: PostgreSQL (with Prisma ORM)
- **Authentication**: JWT
- **Validation**: Zod
- **Testing**: Jest + Supertest

## Project Structure

```
api/
├── src/
│   ├── controllers/      # Request handlers
│   ├── services/        # Business logic
│   ├── models/          # Data models
│   ├── routes/          # API routes
│   ├── middleware/      # Auth, validation, etc.
│   ├── utils/           # Utilities
│   ├── types/           # TypeScript types
│   └── config/          # Configuration
├── prisma/              # Database schema
├── tests/               # Test files
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Installation

```bash
cd api
npm install
```

### Database Setup

```bash
# Create .env file
cp .env.example .env

# Update database connection in .env
DATABASE_URL="postgresql://user:password@localhost:5432/orbitcloud_landing_zone"

# Run migrations
npx prisma migrate dev

# Generate Prisma client
npx prisma generate
```

### Development

```bash
# Start development server
npm run dev

# Server runs on http://localhost:3001
```

## API Endpoints

### Authentication

- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/logout` - Logout
- `GET /api/v1/auth/me` - Get current user

### Accounts

- `GET /api/v1/accounts` - List accounts
- `GET /api/v1/accounts/:id` - Get account details
- `POST /api/v1/provision` - Provision new account
- `DELETE /api/v1/accounts/:id` - Delete account
- `PATCH /api/v1/accounts/:id` - Update account

### Dashboard

- `GET /api/v1/dashboard/summary` - Dashboard statistics

### Policies

- `GET /api/v1/policies` - List policies
- `POST /api/v1/policies` - Create policy
- `GET /api/v1/policies/:id` - Get policy
- `PUT /api/v1/policies/:id` - Update policy
- `DELETE /api/v1/policies/:id` - Delete policy

### Security

- `GET /api/v1/security/findings` - Security findings
- `GET /api/v1/security/compliance` - Compliance status

### Costs

- `GET /api/v1/costs` - Cost data
- `GET /api/v1/costs/summary` - Cost summary

### Activity

- `GET /api/v1/activity` - Activity log

## Environment Variables

See `.env.example` for complete configuration. Key variables:

```env
# Server
PORT=3001
NODE_ENV=development

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/orbitcloud_landing_zone

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

# Cloud Provider Credentials (required for actual provisioning)
# See CLOUD_PROVIDERS.md for detailed setup instructions
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=us-east-1

AZURE_CLIENT_ID=
AZURE_CLIENT_SECRET=
AZURE_TENANT_ID=
AZURE_BILLING_ACCOUNT_ID=

GCP_PROJECT_ID=
GCP_ORGANIZATION_ID=
GCP_SERVICE_ACCOUNT_KEY=
```

## Cloud Provider SDK Integration

The API includes full SDK integrations for AWS, Azure, and GCP. See [CLOUD_PROVIDERS.md](./CLOUD_PROVIDERS.md) for:
- Setup instructions
- Required permissions
- Configuration details
- Usage examples

## Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

## API Documentation

API documentation is available at `/api/docs` when running in development mode.

