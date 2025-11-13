# OrbitCloud Landing Zone - CI/CD Workflows

This directory contains GitHub Actions workflows for automated deployment of the OrbitCloud Landing Zone across AWS, Azure, and GCP.

## Workflows

### AWS Landing Zone (`aws-deploy.yml`)
- **Triggers**: Push to `main` branch or PRs affecting AWS landing zone code
- **Jobs**:
  - `terraform-plan`: Runs `terraform plan` on PRs and pushes
  - `terraform-apply`: Runs `terraform apply` on pushes to `main` branch only

### Azure Landing Zone (`azure-deploy.yml`)
- **Triggers**: Push to `main` branch or PRs affecting Azure landing zone code
- **Jobs**:
  - `terraform-plan`: Runs `terraform plan` on PRs and pushes
  - `terraform-apply`: Runs `terraform apply` on pushes to `main` branch only

### GCP Landing Zone (`gcp-deploy.yml`)
- **Triggers**: Push to `main` branch or PRs affecting GCP landing zone code
- **Jobs**:
  - `terraform-plan`: Runs `terraform plan` on PRs and pushes
  - `terraform-apply`: Runs `terraform apply` on pushes to `main` branch only

## Setup

### Required GitHub Secrets

#### AWS
- `AWS_ACCESS_KEY_ID`: AWS access key ID
- `AWS_SECRET_ACCESS_KEY`: AWS secret access key

#### Azure
- `AZURE_CREDENTIALS`: Azure service principal credentials (JSON)
  ```json
  {
    "clientId": "...",
    "clientSecret": "...",
    "subscriptionId": "...",
    "tenantId": "..."
  }
  ```

#### GCP
- `GCP_SA_KEY`: GCP service account key (JSON)

### How to Add Secrets

1. Go to your GitHub repository
2. Navigate to **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**
4. Add each secret with the name and value above

## Workflow Behavior

### On Pull Request
- Runs `terraform plan` only
- Shows plan output in PR comments
- **Does NOT** apply changes

### On Push to Main
- Runs `terraform plan` first
- If plan succeeds, runs `terraform apply`
- **Automatically deploys** changes

## Customization

### Environment Variables
Edit the `env` section in each workflow file:
- `AWS_REGION`: Default AWS region
- `AZURE_LOCATION`: Default Azure location
- `GCP_REGION`: Default GCP region
- `TF_VERSION`: Terraform version to use

### Working Directories
Each workflow targets specific Terraform directories:
- AWS: `products/landing-zone/aws/terraform/`
- Azure: `products/landing-zone/azure/terraform/`
- GCP: `products/landing-zone/gcp/terraform/`

### Manual Approval (Optional)

To require manual approval before applying, add this step before `terraform-apply`:

```yaml
- name: Wait for approval
  uses: trstringer/manual-approval@v1
  with:
    secret: ${{ github.TOKEN }}
    approvers: user1,user2
    minimum-approvals: 1
```

## Security Best Practices

1. **Use OIDC** (recommended): Replace access keys with OIDC for better security
2. **Limit permissions**: Use least-privilege IAM roles
3. **Enable branch protection**: Require PR reviews before merging
4. **Use environment secrets**: For production deployments
5. **Audit logs**: Review GitHub Actions logs regularly

## Troubleshooting

### Workflow not triggering
- Check that file paths match the `paths` filter in workflow
- Verify branch name matches (default is `main`)

### Authentication errors
- Verify secrets are correctly set in GitHub
- Check IAM/service principal permissions
- Ensure credentials have not expired

### Terraform errors
- Check Terraform state file access
- Verify backend configuration
- Review Terraform logs in Actions output

## Next Steps

1. Add secrets to GitHub repository
2. Test with a small change in a PR
3. Review plan output
4. Merge to trigger deployment
5. Monitor deployment in Actions tab

