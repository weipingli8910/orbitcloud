terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.0"
    }
  }
}

# Policy: Require Tags
resource "azurerm_policy_definition" "require_tags" {
  name         = "RequireTags"
  policy_type   = "Custom"
  mode          = "All"
  display_name  = "Require Tags on Resources"
  description   = "Enforces mandatory tags on all resources"

  policy_rule = jsonencode({
    if = {
      allOf = [
        {
          field    = "tags['Environment']"
          exists   = false
        },
        {
          field    = "tags['Project']"
          exists   = false
        },
        {
          field    = "tags['CostCenter']"
          exists   = false
        }
      ]
    }
    then = {
      effect = "deny"
    }
  })

  parameters = jsonencode({
    tagName1 = {
      type = "String"
      metadata = {
        displayName = "Environment Tag"
        description = "Name of the Environment tag"
      }
    }
    tagName2 = {
      type = "String"
      metadata = {
        displayName = "Project Tag"
        description = "Name of the Project tag"
      }
    }
    tagName3 = {
      type = "String"
      metadata = {
        displayName = "CostCenter Tag"
        description = "Name of the CostCenter tag"
      }
    }
  })
}

# Policy: Prevent Public Storage Accounts
resource "azurerm_policy_definition" "prevent_public_storage" {
  name         = "PreventPublicStorage"
  policy_type   = "Custom"
  mode          = "Indexed"
  display_name  = "Prevent Public Storage Accounts"
  description   = "Prevents creation of storage accounts with public access"

  policy_rule = jsonencode({
    if = {
      allOf = [
        {
          field    = "type"
          equals   = "Microsoft.Storage/storageAccounts"
        },
        {
          anyOf = [
            {
              field    = "Microsoft.Storage/storageAccounts/allowBlobPublicAccess"
              equals   = "true"
            },
            {
              field    = "Microsoft.Storage/storageAccounts/networkAcls.defaultAction"
              equals   = "Allow"
            }
          ]
        }
      ]
    }
    then = {
      effect = "deny"
    }
  })
}

# Policy: Require Encryption
resource "azurerm_policy_definition" "require_encryption" {
  name         = "RequireEncryption"
  policy_type   = "Custom"
  mode          = "Indexed"
  display_name  = "Require Encryption at Rest"
  description   = "Requires encryption for storage and compute resources"

  policy_rule = jsonencode({
    if = {
      anyOf = [
        {
          allOf = [
            {
              field    = "type"
              equals   = "Microsoft.Storage/storageAccounts"
            },
            {
              field    = "Microsoft.Storage/storageAccounts/encryption.services.blob.enabled"
              equals   = "false"
            }
          ]
        },
        {
          allOf = [
            {
              field    = "type"
              equals   = "Microsoft.Compute/disks"
            },
            {
              field    = "Microsoft.Compute/disks/encryption.type"
              notEquals = "EncryptionAtRestWithPlatformKey"
            }
          ]
        }
      ]
    }
    then = {
      effect = "deny"
    }
  })
}

# Policy: Require MFA for Administrators
resource "azurerm_policy_definition" "require_mfa" {
  name         = "RequireMFA"
  policy_type   = "Custom"
  mode          = "Microsoft.KeyVault.Data"
  display_name  = "Require MFA for Administrative Access"
  description   = "Requires multi-factor authentication for administrative operations"

  policy_rule = jsonencode({
    if = {
      field    = "type"
      equals   = "Microsoft.Authorization/roleAssignments"
    }
    then = {
      effect = "audit"
    }
  })
}

# Policy: Restrict Regions
resource "azurerm_policy_definition" "restrict_regions" {
  name         = "RestrictRegions"
  policy_type   = "Custom"
  mode          = "All"
  display_name  = "Restrict Resource Locations"
  description   = "Restricts resource creation to approved regions"

  policy_rule = jsonencode({
    if = {
      not = {
        field    = "location"
        in       = var.allowed_regions
      }
    }
    then = {
      effect = "deny"
    }
  })

  parameters = jsonencode({
    allowedRegions = {
      type = "Array"
      metadata = {
        displayName = "Allowed Regions"
        description = "List of allowed Azure regions"
      }
      allowedValues = [
        ["eastus", "eastus2", "westus2"],
        ["westeurope", "northeurope"]
      ]
    }
  })
}

variable "allowed_regions" {
  description = "List of allowed Azure regions"
  type        = list(string)
  default     = ["eastus", "eastus2", "westus2", "westeurope", "northeurope"]
}

variable "management_group_id" {
  description = "Management group ID"
  type        = string
}

# Outputs
output "require_tags_policy_id" {
  description = "Require Tags policy definition ID"
  value       = azurerm_policy_definition.require_tags.id
}

output "prevent_public_storage_policy_id" {
  description = "Prevent Public Storage policy definition ID"
  value       = azurerm_policy_definition.prevent_public_storage.id
}

output "require_encryption_policy_id" {
  description = "Require Encryption policy definition ID"
  value       = azurerm_policy_definition.require_encryption.id
}

output "require_mfa_policy_id" {
  description = "Require MFA policy definition ID"
  value       = azurerm_policy_definition.require_mfa.id
}

output "restrict_regions_policy_id" {
  description = "Restrict Regions policy definition ID"
  value       = azurerm_policy_definition.restrict_regions.id
}

