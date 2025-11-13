#!/bin/bash

# AWS Landing Zone Setup Script
# This script sets up the initial landing zone infrastructure

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
REGION="us-east-1"
ORGANIZATION_NAME="my-org"

# Function to print usage
usage() {
    echo "Usage: $0 [OPTIONS]"
    echo ""
    echo "Options:"
    echo "  --region REGION         AWS region (default: us-east-1)"
    echo "  --org-name NAME         Organization name (default: my-org)"
    echo "  -h, --help              Show this help message"
    echo ""
    exit 1
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --region)
            REGION="$2"
            shift 2
            ;;
        --org-name)
            ORGANIZATION_NAME="$2"
            shift 2
            ;;
        -h|--help)
            usage
            ;;
        *)
            echo -e "${RED}Unknown option: $1${NC}"
            usage
            ;;
    esac
done

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  AWS Landing Zone Setup${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""
echo "Region: $REGION"
echo "Organization: $ORGANIZATION_NAME"
echo ""

# Check prerequisites
echo -e "${YELLOW}Checking prerequisites...${NC}"

if ! command -v terraform &> /dev/null; then
    echo -e "${RED}Error: Terraform is not installed${NC}"
    exit 1
fi

if ! command -v aws &> /dev/null; then
    echo -e "${RED}Error: AWS CLI is not installed${NC}"
    exit 1
fi

# Check AWS credentials
if ! aws sts get-caller-identity &> /dev/null; then
    echo -e "${RED}Error: AWS credentials not configured${NC}"
    exit 1
fi

echo -e "${GREEN}Prerequisites check passed${NC}"
echo ""

# Step 1: Setup Management Account
echo -e "${YELLOW}Step 1: Setting up Management Account...${NC}"
cd terraform/management-account

terraform init
terraform plan \
    -var="aws_region=$REGION" \
    -var="organization_name=$ORGANIZATION_NAME"

read -p "Apply these changes? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    terraform apply \
        -var="aws_region=$REGION" \
        -var="organization_name=$ORGANIZATION_NAME"
    
    # Get outputs
    ORG_ID=$(terraform output -raw organization_id)
    ROOT_ID=$(terraform output -raw root_id)
    SECURITY_OU_ID=$(terraform output -raw security_ou_id)
    WORKLOADS_OU_ID=$(terraform output -raw workloads_ou_id)
    SANDBOX_OU_ID=$(terraform output -raw sandbox_ou_id)
    
    echo -e "${GREEN}Management account setup complete${NC}"
    echo "Organization ID: $ORG_ID"
    echo "Root ID: $ROOT_ID"
    echo ""
else
    echo -e "${YELLOW}Skipping management account setup${NC}"
    exit 0
fi

cd ../..

# Step 2: Setup Security Account
echo -e "${YELLOW}Step 2: Setting up Security Account...${NC}"
echo -e "${YELLOW}Note: You need to manually create the Security account first${NC}"
echo -e "${YELLOW}Then run: cd terraform/security-account && terraform init && terraform apply${NC}"
echo ""

# Step 3: Setup Account Factory
echo -e "${YELLOW}Step 3: Setting up Account Factory...${NC}"
cd terraform/account-factory

# Create Lambda deployment package
echo "Creating Lambda deployment package..."
zip -q account_provisioner.zip account_provisioner.py

terraform init
terraform plan \
    -var="aws_region=$REGION" \
    -var="organization_id=$ORG_ID" \
    -var="security_ou_id=$SECURITY_OU_ID" \
    -var="workloads_ou_id=$WORKLOADS_OU_ID" \
    -var="sandbox_ou_id=$SANDBOX_OU_ID"

read -p "Apply Account Factory changes? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    terraform apply \
        -var="aws_region=$REGION" \
        -var="organization_id=$ORG_ID" \
        -var="security_ou_id=$SECURITY_OU_ID" \
        -var="workloads_ou_id=$WORKLOADS_OU_ID" \
        -var="sandbox_ou_id=$SANDBOX_OU_ID"
    
    API_ENDPOINT=$(terraform output -raw api_gateway_url)
    echo -e "${GREEN}Account Factory setup complete${NC}"
    echo "API Endpoint: $API_ENDPOINT"
    echo ""
fi

cd ../..

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  Landing Zone Setup Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo "Next steps:"
echo "1. Create the Security account manually in AWS Organizations"
echo "2. Run terraform/security-account setup"
echo "3. Test account provisioning using:"
echo "   ./scripts/provision-account.sh --account-name test-account --email test@example.com --api-endpoint $API_ENDPOINT"
echo ""

