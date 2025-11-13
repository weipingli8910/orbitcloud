output "api_gateway_url" {
  description = "API Gateway endpoint URL"
  value       = "${aws_api_gateway_deployment.account_provisioner.invoke_url}/accounts"
}

output "lambda_function_arn" {
  description = "Lambda function ARN"
  value       = aws_lambda_function.account_provisioner.arn
}

output "lambda_function_name" {
  description = "Lambda function name"
  value       = aws_lambda_function.account_provisioner.function_name
}

