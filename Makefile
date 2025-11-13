.PHONY: help aws azure gcp all validate format lint

help: ## Show this help message
	@echo 'OrbitCloud - Multi-Cloud Landing Zone'
	@echo ''
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Available targets:'
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-20s\033[0m %s\n", $$1, $$2}'

# AWS Targets
aws-init: ## Initialize AWS landing zone
	cd products/landing-zone/aws/terraform/management-account && terraform init

aws-plan: ## Plan AWS landing zone changes
	cd products/landing-zone/aws/terraform/management-account && terraform plan

aws-apply: ## Apply AWS landing zone changes
	cd products/landing-zone/aws/terraform/management-account && terraform apply

# Azure Targets
azure-init: ## Initialize Azure landing zone
	cd products/landing-zone/azure/terraform/management-group && terraform init

azure-plan: ## Plan Azure landing zone changes
	cd products/landing-zone/azure/terraform/management-group && terraform plan

azure-apply: ## Apply Azure landing zone changes
	cd products/landing-zone/azure/terraform/management-group && terraform apply

# GCP Targets
gcp-init: ## Initialize GCP landing zone
	cd products/landing-zone/gcp/terraform/organization && terraform init

gcp-plan: ## Plan GCP landing zone changes
	cd products/landing-zone/gcp/terraform/organization && terraform plan

gcp-apply: ## Apply GCP landing zone changes
	cd products/landing-zone/gcp/terraform/organization && terraform apply

# Validation
validate: ## Validate all Terraform configurations
	@echo "Validating AWS..."
	@find products/landing-zone/aws/terraform -name "*.tf" -exec terraform fmt -check {} \;
	@echo "Validating Azure..."
	@find products/landing-zone/azure/terraform -name "*.tf" -exec terraform fmt -check {} \;
	@echo "Validating GCP..."
	@find products/landing-zone/gcp/terraform -name "*.tf" -exec terraform fmt -check {} \;

format: ## Format all Terraform files
	@echo "Formatting AWS..."
	@find products/landing-zone/aws/terraform -name "*.tf" -exec terraform fmt {} \;
	@echo "Formatting Azure..."
	@find products/landing-zone/azure/terraform -name "*.tf" -exec terraform fmt {} \;
	@echo "Formatting GCP..."
	@find products/landing-zone/gcp/terraform -name "*.tf" -exec terraform fmt {} \;

lint: ## Run linters
	@echo "Linting Terraform files..."
	@terraform fmt -check -recursive products/landing-zone/

clean: ## Clean temporary files
	@find . -name "*.zip" -delete
	@find . -name ".terraform" -type d -exec rm -rf {} + 2>/dev/null || true
	@find . -name "*.tfstate*" -delete
	@find . -name ".terraform.lock.hcl" -delete

# Documentation
docs: ## Generate documentation
	@echo "Documentation is in the docs/ directory"
