terraform {
  required_version = ">= 1.5.0"

 
  cloud {
    organization = "stephenoni"

    workspaces {
      name = "oniport-infra" 
    }
  }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.6"
    }
  }
}

provider "aws" {
  region = var.aws_region

  # ---------------------------------------------------------------------------
  # COMPANY & PROJECT BRANDING (Global Tags)
  # Automatically attaches these tags to EVERY resource across all modules.
  # ---------------------------------------------------------------------------
  default_tags {
    tags = {
      Company     = var.company_name # Set in root variables.tf / terraform.tfvars
      Project     = var.project_name
      Environment = var.environment
      Owner       = var.owner_email
      ManagedBy   = "Terraform"
    }
  }
}

