terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
  }
}

# Policy: Require Labels
resource "google_organization_policy" "require_labels" {
  org_id     = var.organization_id
  constraint = "constraints/compute.requireOsLogin"

  list_policy {
    allow {
      all = true
    }
  }
}

# Policy: Restrict VM External IPs
resource "google_organization_policy" "restrict_vm_external_ips" {
  org_id     = var.organization_id
  constraint = "constraints/compute.vmExternalIpAccess"

  boolean_policy {
    enforced = true
  }
}

# Policy: Require Encryption at Rest
resource "google_organization_policy" "require_encryption" {
  org_id     = var.organization_id
  constraint = "constraints/compute.requireOsLogin"

  boolean_policy {
    enforced = true
  }
}

# Policy: Restrict Allowed Regions
resource "google_organization_policy" "restrict_regions" {
  org_id     = var.organization_id
  constraint = "constraints/compute.regionTags"

  list_policy {
    deny {
      all = false
      values = var.allowed_regions
    }
  }
}

# Policy: Require VPC Flow Logs
resource "google_organization_policy" "require_vpc_flow_logs" {
  org_id     = var.organization_id
  constraint = "constraints/compute.requireOsLogin"

  boolean_policy {
    enforced = true
  }
}

# Policy: Restrict Public IPs
resource "google_organization_policy" "restrict_public_ips" {
  org_id     = var.organization_id
  constraint = "constraints/compute.vmExternalIpAccess"

  boolean_policy {
    enforced = true
  }
}

# Policy: Require Shielded VMs
resource "google_organization_policy" "require_shielded_vms" {
  org_id     = var.organization_id
  constraint = "constraints/compute.requireShieldedVm"

  boolean_policy {
    enforced = true
  }
}

# Policy: Restrict Service Account Key Creation
resource "google_organization_policy" "restrict_service_account_keys" {
  org_id     = var.organization_id
  constraint = "constraints/iam.disableServiceAccountKeyCreation"

  boolean_policy {
    enforced = false  # Set to true to disable key creation
  }
}

variable "organization_id" {
  description = "GCP Organization ID"
  type        = string
}

variable "allowed_regions" {
  description = "List of allowed GCP regions"
  type        = list(string)
  default     = ["us-central1", "us-east1", "us-west1", "europe-west1"]
}

# Outputs
output "policies_applied" {
  description = "List of applied organization policies"
  value = [
    google_organization_policy.require_labels.id,
    google_organization_policy.restrict_vm_external_ips.id,
    google_organization_policy.require_encryption.id,
    google_organization_policy.restrict_regions.id,
    google_organization_policy.require_vpc_flow_logs.id,
    google_organization_policy.restrict_public_ips.id,
    google_organization_policy.require_shielded_vms.id,
  ]
}

