# OrbitCloud CI/CD

This directory contains GitHub Actions workflows for automated deployment of OrbitCloud products.

## Structure

```
.github/
├── workflows/          # GitHub Actions workflow files
│   ├── aws-deploy.yml
│   ├── azure-deploy.yml
│   ├── gcp-deploy.yml
│   └── README.md
└── README.md          # This file
```

## Quick Start

1. **Add Secrets**: Configure cloud provider credentials in GitHub Secrets
2. **Push Code**: Workflows trigger automatically on push to `main`
3. **Review Plans**: Check `terraform plan` output in PRs
4. **Auto Deploy**: Changes to `main` branch are automatically applied

See [workflows/README.md](workflows/README.md) for detailed documentation.

