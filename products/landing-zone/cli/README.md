# OrbitCloud Landing Zone - CLI

Command-line interface for managing multi-cloud landing zones.

## Installation

```bash
# Install globally
npm install -g @orbitcloud/landing-zone-cli

# Or use with npx
npx @orbitcloud/landing-zone-cli
```

## Usage

```bash
# Login
orbitcloud login

# List accounts
orbitcloud accounts list

# Provision account
orbitcloud accounts provision

# Get account details
orbitcloud accounts get <account-id>

# Delete account
orbitcloud accounts delete <account-id>

# Dashboard summary
orbitcloud dashboard summary

# List policies
orbitcloud policies list

# Create policy
orbitcloud policies create

# Security findings
orbitcloud security findings

# Cost summary
orbitcloud costs summary
```

## Commands

### Authentication

```bash
orbitcloud login                    # Login to API
orbitcloud logout                   # Logout
orbitcloud whoami                   # Show current user
```

### Accounts

```bash
orbitcloud accounts list            # List all accounts
orbitcloud accounts list --provider aws    # Filter by provider
orbitcloud accounts get <id>        # Get account details
orbitcloud accounts provision        # Interactive provisioning
orbitcloud accounts delete <id>     # Delete account
```

### Dashboard

```bash
orbitcloud dashboard summary        # Get dashboard statistics
```

### Policies

```bash
orbitcloud policies list            # List policies
orbitcloud policies get <id>        # Get policy
orbitcloud policies create          # Create policy (interactive)
orbitcloud policies update <id>    # Update policy
orbitcloud policies delete <id>     # Delete policy
```

### Security

```bash
orbitcloud security findings        # List security findings
orbitcloud security compliance      # Get compliance status
```

### Costs

```bash
orbitcloud costs list               # List costs
orbitcloud costs summary            # Cost summary
```

## Configuration

CLI uses `~/.orbitcloud/config.json` for configuration:

```json
{
  "apiUrl": "http://localhost:3001",
  "token": "your-jwt-token"
}
```

## Environment Variables

```bash
ORBITCLOUD_API_URL=http://localhost:3001
ORBITCLOUD_TOKEN=your-jwt-token
```

