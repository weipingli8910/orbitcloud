terraform {
  required_version = ">= 1.0"
  
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.0"
    }
    azapi = {
      source  = "azure/azapi"
      version = "~> 1.0"
    }
  }
}

provider "azurerm" {
  features {}
}

# Function App for Subscription Provisioning
resource "azurerm_resource_group" "factory" {
  name     = "${var.organization_name}-subscription-factory-rg"
  location = var.location
  
  tags = {
    Environment = "Management"
    ManagedBy   = "Terraform"
    Project     = "LandingZone"
  }
}

resource "azurerm_storage_account" "factory" {
  name                     = "${var.organization_name}factory"
  resource_group_name      = azurerm_resource_group.factory.name
  location                 = var.location
  account_tier            = "Standard"
  account_replication_type = "LRS"
}

resource "azurerm_service_plan" "factory" {
  name                = "${var.organization_name}-subscription-factory-plan"
  resource_group_name = azurerm_resource_group.factory.name
  location            = var.location
  os_type             = "Linux"
  sku_name            = "Y1"
}

resource "azurerm_linux_function_app" "subscription_provisioner" {
  name                = "${var.organization_name}-subscription-provisioner"
  resource_group_name = azurerm_resource_group.factory.name
  location            = var.location
  service_plan_id     = azurerm_service_plan.factory.id
  storage_account_name = azurerm_storage_account.factory.name
  storage_account_access_key = azurerm_storage_account.factory.primary_access_key

  site_config {
    application_stack {
      python_version = "3.11"
    }
  }

  app_settings = {
    ORGANIZATION_NAME = var.organization_name
    SECURITY_MG_ID    = var.security_management_group_id
    WORKLOADS_MG_ID  = var.workloads_management_group_id
    SANDBOX_MG_ID     = var.sandbox_management_group_id
  }

  identity {
    type = "SystemAssigned"
  }
}

# Managed Identity Permissions
resource "azurerm_role_assignment" "factory_billing" {
  scope                = "/providers/Microsoft.Billing/billingAccounts/${var.billing_account_id}"
  role_definition_name = "Billing Account Contributor"
  principal_id         = azurerm_linux_function_app.subscription_provisioner.identity[0].principal_id
}

resource "azurerm_role_assignment" "factory_management" {
  scope                = var.root_management_group_id
  role_definition_name = "Management Group Contributor"
  principal_id         = azurerm_linux_function_app.subscription_provisioner.identity[0].principal_id
}

# API Management (Optional - for REST API)
resource "azurerm_api_management" "factory" {
  count               = var.enable_api_management ? 1 : 0
  name                = "${var.organization_name}-subscription-factory-api"
  location            = var.location
  resource_group_name = azurerm_resource_group.factory.name
  publisher_name      = var.organization_name
  publisher_email     = var.publisher_email

  sku_name = "Consumption_0"
}

# Variables
variable "organization_name" {
  description = "Name of the organization"
  type        = string
  default     = "my-org"
}

variable "location" {
  description = "Azure region"
  type        = string
  default     = "eastus"
}

variable "billing_account_id" {
  description = "Azure billing account ID"
  type        = string
}

variable "root_management_group_id" {
  description = "Root management group ID"
  type        = string
}

variable "security_management_group_id" {
  description = "Security management group ID"
  type        = string
}

variable "workloads_management_group_id" {
  description = "Workloads management group ID"
  type        = string
}

variable "sandbox_management_group_id" {
  description = "Sandbox management group ID"
  type        = string
}

variable "enable_api_management" {
  description = "Enable API Management for REST API"
  type        = bool
  default     = false
}

variable "publisher_email" {
  description = "Publisher email for API Management"
  type        = string
  default     = ""
}

# Outputs
output "function_app_name" {
  description = "Function App name"
  value       = azurerm_linux_function_app.subscription_provisioner.name
}

output "function_app_url" {
  description = "Function App URL"
  value       = "https://${azurerm_linux_function_app.subscription_provisioner.default_hostname}"
}

output "api_management_url" {
  description = "API Management URL"
  value       = var.enable_api_management ? azurerm_api_management.factory[0].gateway_url : null
}

