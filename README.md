# OrbitCloud

A comprehensive multi-cloud platform providing enterprise-grade solutions for cloud infrastructure management, security, and governance.

## 🌟 Overview

OrbitCloud is designed to simplify and automate multi-cloud operations, starting with the **Landing Zone** product. It provides a unified interface and API for managing cloud accounts, subscriptions, and projects across AWS, Azure, and GCP.

## 🏗️ Architecture

OrbitCloud follows a modular, product-based architecture:

```
orbitcloud/
├── products/                    # OrbitCloud products
│   └── landing-zone/          # Landing Zone product
│       ├── aws/               # AWS implementation (Terraform)
│       ├── azure/             # Azure implementation (Terraform)
│       ├── gcp/               # GCP implementation (Terraform)
│       ├── common/            # Shared components
│       ├── api/               # REST API (Node.js + Express)
│       ├── cli/               # Command-line interface
│       └── web/               # Web frontend (React + Next.js)
├── docs/                       # Product documentation
├── scripts/                    # Shared automation scripts
└── shared/                     # Shared utilities
```

## 📦 Products

### Landing Zone

The Landing Zone product provides automated, secure, and compliant cloud environment provisioning across multiple cloud providers.

#### Features

- ✅ **Multi-Cloud Support**: AWS, Azure, and GCP
- ✅ **Automated Provisioning**: Create accounts/subscriptions/projects via API or CLI
- ✅ **Security Baseline**: Pre-configured security controls and compliance
- ✅ **Governance**: Policies, SCPs, and organizational controls
- ✅ **Centralized Management**: Unified dashboard and API
- ✅ **Infrastructure as Code**: Terraform modules for all providers

#### Components

1. **Infrastructure (Terraform)**
   - AWS: Organizations, SCPs, Account Factory, Security Baseline
   - Azure: Management Groups, Policies, Subscription Factory
   - GCP: Organization, Folders, Project Factory, Organization Policies

2. **REST API** (`products/landing-zone/api/`)
   - Node.js + Express + TypeScript
   - JWT authentication
   - Full cloud provider SDK integration (AWS, Azure, GCP)
   - RESTful endpoints for all operations
   - See [API README](products/landing-zone/api/README.md)

3. **CLI Tool** (`products/landing-zone/cli/`)
   - Command-line interface for all operations
   - Interactive provisioning
   - Account management
   - Dashboard and reporting
   - See [CLI README](products/landing-zone/cli/README.md)

4. **Web Frontend** (`products/landing-zone/web/frontend/`)
   - React + Next.js 14
   - TypeScript
   - Modern UI with Tailwind CSS
   - Mock API support for UI development
   - See [Frontend README](products/landing-zone/web/frontend/README.md)

## 🚀 Quick Start

### Prerequisites

- **Terraform** >= 1.0
- **Node.js** 18+ (for API, CLI, and Frontend)
- **Python** 3.8+ (for automation scripts)
- **Cloud Provider CLIs**: AWS CLI, Azure CLI, gcloud
- **PostgreSQL** 14+ (for API database, optional)

### 1. Infrastructure Setup

Choose your cloud provider:

#### AWS
```bash
cd products/landing-zone/aws/terraform/management-account
terraform init
terraform plan
terraform apply
```
See [AWS README](products/landing-zone/aws/README.md) for details.

#### Azure
```bash
cd products/landing-zone/azure/terraform/management-group
terraform init
terraform plan
terraform apply
```
See [Azure README](products/landing-zone/azure/README.md) for details.

#### GCP
```bash
cd products/landing-zone/gcp/terraform/organization
terraform init
terraform plan
terraform apply
```
See [GCP README](products/landing-zone/gcp/README.md) for details.

### 2. API Setup

```bash
cd products/landing-zone/api
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
# API runs on http://localhost:3001
```

See [API README](products/landing-zone/api/README.md) for detailed setup.

### 3. CLI Setup

```bash
cd products/landing-zone/cli
npm install
npm run build
npm link  # Install globally
orbitcloud login
orbitcloud accounts list
```

See [CLI README](products/landing-zone/cli/README.md) for usage.

### 4. Frontend Setup

```bash
cd products/landing-zone/web/frontend
npm install
cp .env.example .env.local
# Set NEXT_PUBLIC_ENABLE_MOCKING=true for UI development
npm run dev
# Frontend runs on http://localhost:3000
```

See [Frontend README](products/landing-zone/web/frontend/README.md) for details.

## 📚 Documentation

### Product Documentation

- [Landing Zone Overview](docs/landing-zone-overview.md)
- [Architecture](docs/architecture.md)
- [Provisioning Guide](docs/provisioning-guide.md)
- [Security Baseline](docs/security-baseline.md)

### Cloud Provider Documentation

- [AWS Landing Zone](products/landing-zone/aws/README.md)
- [Azure Landing Zone](products/landing-zone/azure/README.md)
- [GCP Landing Zone](products/landing-zone/gcp/README.md)
- [Common Components](products/landing-zone/common/README.md)

### API & Tools Documentation

- [REST API](products/landing-zone/api/README.md)
- [Cloud Provider SDK Integration](products/landing-zone/api/CLOUD_PROVIDERS.md)
- [CLI Tool](products/landing-zone/cli/README.md)
- [Frontend](products/landing-zone/web/frontend/README.md)
- [Frontend Design](products/landing-zone/web/FRONTEND_DESIGN.md)

## 🛠️ Tech Stack

### Infrastructure
- **Terraform**: Infrastructure as Code
- **Python**: Automation scripts
- **Cloud Provider SDKs**: Native SDKs for provisioning

### Backend
- **Node.js** + **Express**: REST API
- **TypeScript**: Type safety
- **PostgreSQL** + **Prisma**: Database (optional)
- **JWT**: Authentication
- **Zod**: Validation

### Frontend
- **React** + **Next.js 14**: Web application
- **TypeScript**: Type safety
- **Tailwind CSS**: Styling
- **TanStack Query**: Data fetching
- **Zustand**: State management
- **MSW**: API mocking for development

### CLI
- **Node.js** + **TypeScript**: CLI application
- **Commander.js**: Command parsing
- **Inquirer**: Interactive prompts
- **Axios**: API client

## 🔑 Key Features

### Multi-Cloud Management
- Unified interface for AWS, Azure, and GCP
- Consistent patterns across providers
- Cross-cloud visibility and reporting

### Automated Provisioning
- **API**: RESTful endpoints for programmatic access
- **CLI**: Command-line interface for operations
- **Web UI**: Interactive provisioning wizard
- **Terraform**: Infrastructure as Code

### Security & Compliance
- Security baseline on all accounts/subscriptions/projects
- Centralized logging and monitoring
- Compliance frameworks (CIS, NIST, SOC 2)
- Policy enforcement

### Governance
- **AWS**: Service Control Policies (SCPs)
- **Azure**: Azure Policy
- **GCP**: Organization Policies
- Centralized policy management

## 📊 Project Status

### ✅ Completed
- AWS Landing Zone (Terraform)
- Azure Landing Zone (Terraform)
- GCP Landing Zone (Terraform)
- REST API with cloud provider SDKs
- CLI tool
- Web frontend with mock API
- Documentation

### 🚧 In Progress
- Database integration (Prisma)
- Authentication & authorization
- Policy management UI
- Security dashboard
- Cost management features

### 📋 Planned
- Real-time updates (WebSocket)
- Advanced reporting
- Multi-region support
- Backup and disaster recovery
- Additional compliance frameworks

## 🔐 Security

- JWT-based authentication
- Role-based access control (RBAC)
- Encrypted secrets management
- Audit logging
- Security baseline enforcement
- Network isolation

## 🤝 Contributing

1. Review the project structure
2. Follow established patterns
3. Update documentation
4. Test across all cloud providers
5. Submit pull requests

## 📝 License

[Add your license here]

## 🔗 Links

- [Project Structure](PROJECT_STRUCTURE.md)
- [Quick Start Guide](QUICKSTART.md)
- [Summary](SUMMARY.md)

## 💡 Getting Help

- Check provider-specific README files
- Review API documentation
- See troubleshooting guides in each component
- Check [CLOUD_PROVIDERS.md](products/landing-zone/api/CLOUD_PROVIDERS.md) for SDK setup

---

**OrbitCloud** - Simplifying multi-cloud operations 🚀
