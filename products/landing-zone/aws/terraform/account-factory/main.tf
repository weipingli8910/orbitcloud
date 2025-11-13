terraform {
  required_version = ">= 1.0"
  
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      ManagedBy   = "Terraform"
      Project     = "LandingZone"
      Component   = "AccountFactory"
    }
  }
}

# Lambda function for account provisioning
resource "aws_lambda_function" "account_provisioner" {
  filename         = "${path.module}/account_provisioner.zip"
  function_name    = "landing-zone-account-provisioner"
  role            = aws_iam_role.lambda_account_provisioner.arn
  handler         = "account_provisioner.handler"
  runtime         = "python3.11"
  timeout         = 900
  memory_size     = 512

  environment {
    variables = {
      ORGANIZATION_ID = var.organization_id
      SECURITY_OU_ID  = var.security_ou_id
      WORKLOADS_OU_ID = var.workloads_ou_id
      SANDBOX_OU_ID   = var.sandbox_ou_id
    }
  }

  depends_on = [
    aws_iam_role_policy_attachment.lambda_account_provisioner,
    aws_cloudwatch_log_group.lambda_account_provisioner
  ]
}

# CloudWatch Log Group for Lambda
resource "aws_cloudwatch_log_group" "lambda_account_provisioner" {
  name              = "/aws/lambda/landing-zone-account-provisioner"
  retention_in_days = 30
}

# IAM Role for Lambda
resource "aws_iam_role" "lambda_account_provisioner" {
  name = "LandingZoneAccountProvisionerRole"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "lambda.amazonaws.com"
        }
      }
    ]
  })
}

resource "aws_iam_role_policy_attachment" "lambda_account_provisioner" {
  role       = aws_iam_role.lambda_account_provisioner.name
  policy_arn = aws_iam_policy.lambda_account_provisioner.arn
}

resource "aws_iam_role_policy_attachment" "lambda_basic_execution" {
  role       = aws_iam_role.lambda_account_provisioner.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

# IAM Policy for Lambda
resource "aws_iam_policy" "lambda_account_provisioner" {
  name        = "LandingZoneAccountProvisionerPolicy"
  description = "Policy for account provisioning Lambda function"

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "organizations:CreateAccount",
          "organizations:DescribeAccount",
          "organizations:DescribeCreateAccountStatus",
          "organizations:ListAccounts",
          "organizations:ListParents",
          "organizations:MoveAccount",
          "organizations:TagResource",
          "organizations:ListOrganizationalUnitsForParent",
          "organizations:ListRoots"
        ]
        Resource = "*"
      },
      {
        Effect = "Allow"
        Action = [
          "iam:CreateRole",
          "iam:AttachRolePolicy",
          "iam:PutRolePolicy",
          "iam:GetRole",
          "iam:PassRole",
          "iam:CreateUser",
          "iam:AttachUserPolicy",
          "iam:PutUserPolicy",
          "iam:TagUser",
          "iam:TagRole"
        ]
        Resource = "*"
      },
      {
        Effect = "Allow"
        Action = [
          "sts:AssumeRole"
        ]
        Resource = "arn:aws:iam::*:role/OrganizationAccountAccessRole"
      },
      {
        Effect = "Allow"
        Action = [
          "cloudformation:CreateStack",
          "cloudformation:DescribeStacks",
          "cloudformation:UpdateStack",
          "cloudformation:DeleteStack",
          "cloudformation:DescribeStackEvents",
          "cloudformation:DescribeStackResources",
          "cloudformation:GetTemplate",
          "cloudformation:ValidateTemplate"
        ]
        Resource = "*"
      },
      {
        Effect = "Allow"
        Action = [
          "s3:CreateBucket",
          "s3:PutBucketPolicy",
          "s3:PutBucketVersioning",
          "s3:PutBucketEncryption",
          "s3:PutBucketPublicAccessBlock",
          "s3:PutBucketLogging",
          "s3:PutBucketTagging"
        ]
        Resource = "*"
      }
    ]
  })
}

# API Gateway for account provisioning
resource "aws_api_gateway_rest_api" "account_provisioner" {
  name        = "landing-zone-account-provisioner"
  description = "API for provisioning new AWS accounts"
}

resource "aws_api_gateway_resource" "accounts" {
  rest_api_id = aws_api_gateway_rest_api.account_provisioner.id
  parent_id   = aws_api_gateway_rest_api.account_provisioner.root_resource_id
  path_part   = "accounts"
}

resource "aws_api_gateway_method" "create_account" {
  rest_api_id   = aws_api_gateway_rest_api.account_provisioner.id
  resource_id   = aws_api_gateway_resource.accounts.id
  http_method   = "POST"
  authorization = "AWS_IAM"
}

resource "aws_api_gateway_integration" "lambda" {
  rest_api_id = aws_api_gateway_rest_api.account_provisioner.id
  resource_id = aws_api_gateway_resource.accounts.id
  http_method = aws_api_gateway_method.create_account.http_method

  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri                     = aws_lambda_function.account_provisioner.invoke_arn
}

resource "aws_api_gateway_deployment" "account_provisioner" {
  depends_on = [
    aws_api_gateway_integration.lambda
  ]

  rest_api_id = aws_api_gateway_rest_api.account_provisioner.id
  stage_name  = "prod"
}

resource "aws_lambda_permission" "api_gateway" {
  statement_id  = "AllowExecutionFromAPIGateway"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.account_provisioner.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.account_provisioner.execution_arn}/*/*"
}

# Variables
variable "aws_region" {
  description = "AWS region"
  type        = string
  default     = "us-east-1"
}

variable "organization_id" {
  description = "AWS Organizations ID"
  type        = string
}

variable "security_ou_id" {
  description = "Security OU ID"
  type        = string
}

variable "workloads_ou_id" {
  description = "Workloads OU ID"
  type        = string
}

variable "sandbox_ou_id" {
  description = "Sandbox OU ID"
  type        = string
}

# Outputs
output "api_gateway_url" {
  description = "API Gateway endpoint URL"
  value       = aws_api_gateway_deployment.account_provisioner.invoke_url
}

output "lambda_function_arn" {
  description = "Lambda function ARN"
  value       = aws_lambda_function.account_provisioner.arn
}

