terraform {
  required_version = ">= 1.0"
  
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.0"
    }
  }
}

provider "azurerm" {
  features {}
}

# Resource Group for Security Resources
resource "azurerm_resource_group" "security" {
  name     = "${var.organization_name}-security-rg"
  location = var.location
  
  tags = {
    Environment = "Security"
    ManagedBy   = "Terraform"
    Project     = "LandingZone"
  }
}

# Log Analytics Workspace for Centralized Logging
resource "azurerm_log_analytics_workspace" "centralized" {
  name                = "${var.organization_name}-centralized-logs"
  location            = var.location
  resource_group_name = azurerm_resource_group.security.name
  sku                 = "PerGB2018"
  retention_in_days   = var.log_retention_days
}

# Azure Security Center
resource "azurerm_security_center_subscription_pricing" "security_center" {
  tier          = "Standard"
  resource_type = "VirtualMachines"
}

resource "azurerm_security_center_subscription_pricing" "security_center_storage" {
  tier          = "Standard"
  resource_type = "StorageAccounts"
}

resource "azurerm_security_center_subscription_pricing" "security_center_sql" {
  tier          = "Standard"
  resource_type = "SqlServers"
}

# Azure Sentinel
resource "azurerm_sentinel_data_connector_azure_active_directory" "aad" {
  name                       = "AzureActiveDirectory"
  log_analytics_workspace_id = azurerm_log_analytics_workspace.centralized.id
}

resource "azurerm_sentinel_data_connector_azure_security_center" "asc" {
  name                       = "AzureSecurityCenter"
  log_analytics_workspace_id = azurerm_log_analytics_workspace.centralized.id
}

resource "azurerm_sentinel_data_connector_microsoft_cloud_app_security" "mcas" {
  name                       = "MicrosoftCloudAppSecurity"
  log_analytics_workspace_id = azurerm_log_analytics_workspace.centralized.id
}

# Storage Account for Centralized Logs
resource "azurerm_storage_account" "centralized_logs" {
  name                     = "${var.organization_name}centrallogs"
  resource_group_name      = azurerm_resource_group.security.name
  location                 = var.location
  account_tier           = "Standard"
  account_replication_type = "GRS"
  min_tls_version          = "TLS1_2"
  
  blob_properties {
    delete_retention_policy {
      days = var.log_retention_days
    }
  }

  tags = {
    Environment = "Security"
    ManagedBy   = "Terraform"
  }
}

# Key Vault for Centralized Secrets
resource "azurerm_key_vault" "security" {
  name                = "${var.organization_name}-security-kv"
  location            = var.location
  resource_group_name = azurerm_resource_group.security.name
  tenant_id           = data.azurerm_client_config.current.tenant_id
  sku_name            = "standard"

  enabled_for_deployment          = true
  enabled_for_template_deployment = true
  enabled_for_disk_encryption     = true

  network_acls {
    default_action = "Deny"
    bypass         = "AzureServices"
  }

  tags = {
    Environment = "Security"
    ManagedBy   = "Terraform"
  }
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

variable "log_retention_days" {
  description = "Number of days to retain logs"
  type        = number
  default     = 90
}

data "azurerm_client_config" "current" {}

# Outputs
output "log_analytics_workspace_id" {
  description = "Log Analytics workspace ID"
  value       = azurerm_log_analytics_workspace.centralized.id
}

output "log_analytics_workspace_name" {
  description = "Log Analytics workspace name"
  value       = azurerm_log_analytics_workspace.centralized.name
}

output "key_vault_id" {
  description = "Key Vault ID"
  value       = azurerm_key_vault.security.id
}

output "storage_account_name" {
  description = "Storage account name for centralized logs"
  value       = azurerm_storage_account.centralized_logs.name
}

