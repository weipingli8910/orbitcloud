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

  backend "azurerm" {
    # Configure backend for state management
    # resource_group_name  = "terraform-state-rg"
    # storage_account_name = "terraformstate"
    # container_name       = "landing-zone"
    # key                  = "management-group/terraform.tfstate"
  }
}

provider "azurerm" {
  features {
    resource_group {
      prevent_deletion_if_contains_resources = false
    }
  }
}

# Management Group Hierarchy
resource "azurerm_management_group" "root" {
  display_name = var.organization_name
  name         = var.organization_name
}

resource "azurerm_management_group" "security" {
  display_name               = "Security"
  parent_management_group_id = azurerm_management_group.root.id
}

resource "azurerm_management_group" "shared_services" {
  display_name               = "SharedServices"
  parent_management_group_id = azurerm_management_group.root.id
}

resource "azurerm_management_group" "workloads" {
  display_name               = "Workloads"
  parent_management_group_id = azurerm_management_group.root.id
}

resource "azurerm_management_group" "sandbox" {
  display_name               = "Sandbox"
  parent_management_group_id = azurerm_management_group.root.id
}

# Azure Policy Definitions
module "policy_definitions" {
  source = "../modules/policy-definitions"
  
  management_group_id = azurerm_management_group.root.id
}

# Policy Assignments
resource "azurerm_management_group_policy_assignment" "require_tags" {
  name                 = "RequireTags"
  management_group_id  = azurerm_management_group.root.id
  policy_definition_id = module.policy_definitions.require_tags_policy_id
  display_name         = "Require Tags on Resources"
  description          = "Enforces mandatory tags on all resources"
  
  parameters = jsonencode({
    tagName1 = {
      value = "Environment"
    }
    tagName2 = {
      value = "Project"
    }
    tagName3 = {
      value = "CostCenter"
    }
  })
}

resource "azurerm_management_group_policy_assignment" "prevent_public_storage" {
  name                 = "PreventPublicStorage"
  management_group_id  = azurerm_management_group.root.id
  policy_definition_id = module.policy_definitions.prevent_public_storage_policy_id
  display_name         = "Prevent Public Storage Accounts"
  description          = "Prevents creation of public storage accounts"
}

resource "azurerm_management_group_policy_assignment" "require_encryption" {
  name                 = "RequireEncryption"
  management_group_id  = azurerm_management_group.root.id
  policy_definition_id = module.policy_definitions.require_encryption_policy_id
  display_name         = "Require Encryption at Rest"
  description          = "Requires encryption for storage and compute resources"
}

# Log Analytics Workspace for Activity Logs
resource "azurerm_log_analytics_workspace" "management" {
  name                = "${var.organization_name}-management-logs"
  location            = var.location
  resource_group_name = azurerm_resource_group.management.name
  sku                 = "PerGB2018"
  retention_in_days   = var.log_retention_days
}

resource "azurerm_resource_group" "management" {
  name     = "${var.organization_name}-management-rg"
  location = var.location
  
  tags = {
    Environment = "Management"
    ManagedBy   = "Terraform"
    Project     = "LandingZone"
  }
}

# Activity Log Diagnostic Settings
resource "azurerm_monitor_diagnostic_setting" "activity_log" {
  name                       = "activity-log-diagnostics"
  target_resource_id         = "/subscriptions/${data.azurerm_client_config.current.subscription_id}"
  log_analytics_workspace_id = azurerm_log_analytics_workspace.management.id

  enabled_log {
    category = "Administrative"
  }

  enabled_log {
    category = "Security"
  }

  enabled_log {
    category = "ServiceHealth"
  }

  enabled_log {
    category = "Alert"
  }

  enabled_log {
    category = "Recommendation"
  }

  enabled_log {
    category = "Policy"
  }

  enabled_log {
    category = "Autoscale"
  }

  enabled_log {
    category = "ResourceHealth"
  }
}

data "azurerm_client_config" "current" {}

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

# Outputs
output "root_management_group_id" {
  description = "Root management group ID"
  value       = azurerm_management_group.root.id
}

output "security_management_group_id" {
  description = "Security management group ID"
  value       = azurerm_management_group.security.id
}

output "shared_services_management_group_id" {
  description = "Shared Services management group ID"
  value       = azurerm_management_group.shared_services.id
}

output "workloads_management_group_id" {
  description = "Workloads management group ID"
  value       = azurerm_management_group.workloads.id
}

output "sandbox_management_group_id" {
  description = "Sandbox management group ID"
  value       = azurerm_management_group.sandbox.id
}

output "log_analytics_workspace_id" {
  description = "Log Analytics workspace ID"
  value       = azurerm_log_analytics_workspace.management.id
}

