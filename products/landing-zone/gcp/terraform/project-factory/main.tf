terraform {
  required_version = ">= 1.0"
  
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
  }
}

provider "google" {
  region = var.region
}

# Cloud Function for Project Provisioning
resource "google_project" "factory" {
  name            = "${var.organization_name}-project-factory"
  project_id      = "${var.organization_name}-factory-${random_id.project_suffix.hex}"
  folder_id       = var.organization_id
  billing_account = var.billing_account_id
  
  labels = {
    environment = "management"
    managed-by  = "terraform"
    project     = "landing-zone"
  }
}

resource "random_id" "project_suffix" {
  byte_length = 4
}

# Enable Required APIs
resource "google_project_service" "factory_apis" {
  for_each = toset([
    "cloudfunctions.googleapis.com",
    "cloudbuild.googleapis.com",
    "run.googleapis.com",
    "cloudresourcemanager.googleapis.com",
    "iam.googleapis.com",
  ])

  project = google_project.factory.project_id
  service = each.value

  disable_dependent_services = false
}

# Cloud Storage Bucket for Function Code
resource "google_storage_bucket" "function_code" {
  name          = "${var.organization_name}-project-factory-code-${random_id.bucket_suffix.hex}"
  location      = var.region
  force_destroy = false
  
  uniform_bucket_level_access = true
}

resource "random_id" "bucket_suffix" {
  byte_length = 4
}

# Upload Function Code
resource "google_storage_bucket_object" "function_code" {
  name   = "project_provisioner.zip"
  bucket = google_storage_bucket.function_code.name
  source = "${path.module}/project_provisioner.zip"
}

# Cloud Function
resource "google_cloudfunctions_function" "project_provisioner" {
  name        = "project-provisioner"
  description = "Provisions new GCP projects with baseline configurations"
  runtime     = "python311"
  project     = google_project.factory.project_id
  region      = var.region

  available_memory_mb   = 512
  source_archive_bucket = google_storage_bucket.function_code.name
  source_archive_object  = google_storage_bucket_object.function_code.name
  trigger {
    http_trigger {
      security_level = "SECURE_ALWAYS"
    }
  }

  entry_point = "provision_project"
  
  environment_variables = {
    ORGANIZATION_ID           = var.organization_id
    SECURITY_FOLDER_ID        = var.security_folder_id
    WORKLOADS_FOLDER_ID      = var.workloads_folder_id
    SANDBOX_FOLDER_ID         = var.sandbox_folder_id
    BILLING_ACCOUNT_ID        = var.billing_account_id
  }

  service_account_email = google_service_account.function.email
}

# Service Account for Cloud Function
resource "google_service_account" "function" {
  account_id   = "project-provisioner-function"
  display_name = "Project Provisioner Function"
  project      = google_project.factory.project_id
}

# IAM Permissions for Function
resource "google_project_iam_member" "function_permissions" {
  for_each = toset([
    "roles/resourcemanager.projectCreator",
    "roles/resourcemanager.folderAdmin",
    "roles/iam.serviceAccountAdmin",
    "roles/serviceusage.serviceUsageAdmin",
  ])

  project = google_project.factory.project_id
  role    = each.value
  member  = "serviceAccount:${google_service_account.function.email}"
}

# Cloud Run Service (Alternative to Cloud Functions)
resource "google_cloud_run_service" "project_provisioner" {
  count    = var.use_cloud_run ? 1 : 0
  name     = "project-provisioner"
  location = var.region
  project  = google_project.factory.project_id

  template {
    spec {
      containers {
        image = "gcr.io/${google_project.factory.project_id}/project-provisioner:latest"
        
        env {
          name  = "ORGANIZATION_ID"
          value = var.organization_id
        }
        env {
          name  = "SECURITY_FOLDER_ID"
          value = var.security_folder_id
        }
        env {
          name  = "WORKLOADS_FOLDER_ID"
          value = var.workloads_folder_id
        }
        env {
          name  = "SANDBOX_FOLDER_ID"
          value = var.sandbox_folder_id
        }
      }
      
      service_account_name = google_service_account.function.email
    }
  }

  traffic {
    percent         = 100
    latest_revision = true
  }
}

# Variables
variable "organization_name" {
  description = "Name of the organization"
  type        = string
  default     = "my-org"
}

variable "organization_id" {
  description = "GCP Organization ID"
  type        = string
}

variable "billing_account_id" {
  description = "GCP billing account ID"
  type        = string
}

variable "security_folder_id" {
  description = "Security folder ID"
  type        = string
}

variable "workloads_folder_id" {
  description = "Workloads folder ID"
  type        = string
}

variable "sandbox_folder_id" {
  description = "Sandbox folder ID"
  type        = string
}

variable "region" {
  description = "GCP region"
  type        = string
  default     = "us-central1"
}

variable "use_cloud_run" {
  description = "Use Cloud Run instead of Cloud Functions"
  type        = bool
  default     = false
}

# Outputs
output "function_url" {
  description = "Cloud Function URL"
  value       = google_cloudfunctions_function.project_provisioner.https_trigger_url
}

output "cloud_run_url" {
  description = "Cloud Run URL"
  value       = var.use_cloud_run ? google_cloud_run_service.project_provisioner[0].status[0].url : null
}

