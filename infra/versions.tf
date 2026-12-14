terraform {
  required_version = ">= 1.9.0, < 2.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.75"
    }
  }

  # Local backend: state stored in infra/terraform.tfstate.
  # In CI the state is persisted between runs as a GitHub Actions artifact.
  # For production workloads, migrate to an S3 backend.
}
