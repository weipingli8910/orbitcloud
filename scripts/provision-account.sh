#!/bin/bash

# AWS Account Provisioning Script
# This script provisions a new AWS account using the Account Factory API

set -e

# Default values
ACCOUNT_NAME=""
EMAIL=""
ACCOUNT_TYPE="workload"
OU_ID=""
API_ENDPOINT=""
REGION="us-east-1"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print usage
usage() {
    echo "Usage: $0 [OPTIONS]"
    echo ""
    echo "Options:"
    echo "  --account-name NAME     Account name (required)"
    echo "  --email EMAIL           Email address for account (required)"
    echo "  --account-type TYPE     Account type: security, shared-services, workload, sandbox (default: workload)"
    echo "  --ou-id ID              Organizational Unit ID (optional, will use default for account type)"
    echo "  --api-endpoint URL      API Gateway endpoint URL (required)"
    echo "  --region REGION         AWS region (default: us-east-1)"
    echo "  -h, --help              Show this help message"
    echo ""
    echo "Example:"
    echo "  $0 --account-name dev-workload-01 --email dev-workload-01@example.com --api-endpoint https://xxxxx.execute-api.us-east-1.amazonaws.com/prod"
    exit 1
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --account-name)
            ACCOUNT_NAME="$2"
            shift 2
            ;;
        --email)
            EMAIL="$2"
            shift 2
            ;;
        --account-type)
            ACCOUNT_TYPE="$2"
            shift 2
            ;;
        --ou-id)
            OU_ID="$2"
            shift 2
            ;;
        --api-endpoint)
            API_ENDPOINT="$2"
            shift 2
            ;;
        --region)
            REGION="$2"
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

# Validate required parameters
if [[ -z "$ACCOUNT_NAME" ]]; then
    echo -e "${RED}Error: --account-name is required${NC}"
    usage
fi

if [[ -z "$EMAIL" ]]; then
    echo -e "${RED}Error: --email is required${NC}"
    usage
fi

if [[ -z "$API_ENDPOINT" ]]; then
    echo -e "${RED}Error: --api-endpoint is required${NC}"
    usage
fi

# Validate email format
if [[ ! "$EMAIL" =~ ^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$ ]]; then
    echo -e "${RED}Error: Invalid email format${NC}"
    exit 1
fi

echo -e "${GREEN}Provisioning AWS Account...${NC}"
echo "Account Name: $ACCOUNT_NAME"
echo "Email: $EMAIL"
echo "Account Type: $ACCOUNT_TYPE"
echo "API Endpoint: $API_ENDPOINT"
echo ""

# Prepare request payload
PAYLOAD=$(jq -n \
    --arg account_name "$ACCOUNT_NAME" \
    --arg email "$EMAIL" \
    --arg account_type "$ACCOUNT_TYPE" \
    '{account_name: $account_name, email: $email, account_type: $account_type}')

# Make API call
echo -e "${YELLOW}Sending provisioning request...${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
    -H "Content-Type: application/json" \
    -H "Authorization: AWS4-HMAC-SHA256 Credential=$(aws configure get aws_access_key_id)/$(date +%Y%m%d)/${REGION}/execute-api/aws4_request" \
    -d "$PAYLOAD" \
    "${API_ENDPOINT}/accounts")

HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')

# Check response
if [[ "$HTTP_CODE" -eq 200 ]]; then
    echo -e "${GREEN}Account provisioned successfully!${NC}"
    echo ""
    echo "Response:"
    echo "$BODY" | jq '.'
    
    ACCOUNT_ID=$(echo "$BODY" | jq -r '.account_id')
    if [[ "$ACCOUNT_ID" != "null" && -n "$ACCOUNT_ID" ]]; then
        echo ""
        echo -e "${GREEN}Account ID: $ACCOUNT_ID${NC}"
        echo ""
        echo "Next steps:"
        echo "1. Access the account using: aws sts assume-role --role-arn arn:aws:iam::${ACCOUNT_ID}:role/OrganizationAccountAccessRole --role-session-name session"
        echo "2. Review the security baseline configuration"
        echo "3. Set up network connectivity if needed"
    fi
else
    echo -e "${RED}Error: Account provisioning failed${NC}"
    echo "HTTP Code: $HTTP_CODE"
    echo "Response: $BODY"
    exit 1
fi

