variable "project" {
  description = "Project identifier used as a name prefix for all resources"
  type        = string
  default     = "lab17"
}

variable "environment" {
  description = "Deployment environment (dev, staging, prod)"
  type        = string
  default     = "dev"
}

variable "region" {
  description = "AWS region"
  type        = string
  default     = "eu-west-1"
}

variable "container_image" {
  description = "Full Docker image URI for the ECS task (e.g. <account>.dkr.ecr.<region>.amazonaws.com/lab17:sha)"
  type        = string
}

variable "execution_role_arn" {
  description = "ARN of an existing IAM role used as the ECS task execution role (e.g. arn:aws:iam::<account>:role/ecsTaskExecutionRole). The role must allow ecr:GetDownloadUrlForLayer, ecr:BatchGetImage, logs:CreateLogStream and logs:PutLogEvents."
  type        = string
}

variable "container_port" {
  description = "Port the container listens on"
  type        = number
  default     = 8080
}

variable "task_cpu" {
  description = "ECS task CPU units (256 = 0.25 vCPU)"
  type        = number
  default     = 256
}

variable "task_memory" {
  description = "ECS task memory in MiB"
  type        = number
  default     = 512
}

variable "log_retention_days" {
  description = "CloudWatch log group retention period in days"
  type        = number
  default     = 7
}
