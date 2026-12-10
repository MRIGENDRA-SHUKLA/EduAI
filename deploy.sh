#!/bin/bash
set -e

# Auto-detect gcloud in home directory if not in PATH
if ! command -v gcloud &> /dev/null; then
  if [ -f "$HOME/google-cloud-sdk/bin/gcloud" ]; then
    export PATH="$HOME/google-cloud-sdk/bin:$PATH"
    export CLOUDSDK_PYTHON="$HOME/.local/python311/bin/python3"
  fi
fi

# ==============================================================================
# EduAI — Google Cloud Run Deployment Script
# ==============================================================================

PROJECT_ID=${1:-$(gcloud config get-value project 2>/dev/null)}
REGION=${2:-"me-central1"} # UAE/Middle East region for Buildathon / Hub71, or us-central1 / asia-south1
SERVICE_NAME="eduai"

echo "=================================================="
echo " Deploying EduAI to Google Cloud Run"
echo "=================================================="

if [ -z "$PROJECT_ID" ]; then
  echo "Error: No Google Cloud Project ID specified."
  echo "Usage: ./deploy.sh [PROJECT_ID] [REGION]"
  echo "Example: ./deploy.sh eduai-project me-central1"
  exit 1
fi

echo ">> Active Project: $PROJECT_ID"
echo ">> Target Region: $REGION"
echo ">> Cloud Run Service: $SERVICE_NAME"
echo ""

# 1. Set current gcloud project
echo "Step 1: Setting gcloud project..."
gcloud config set project "$PROJECT_ID"

# 2. Enable required GCP APIs
echo "Step 2: Enabling required Google Cloud APIs (Cloud Run, Cloud Build, Artifact Registry, AlloyDB, VPC Access)..."
gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  artifactregistry.googleapis.com \
  alloydb.googleapis.com \
  vpcaccess.googleapis.com

# 3. Read optional environment variables from .env if present
ENV_VARS="ENVIRONMENT=production"
if [ -f .env ]; then
  echo "Reading .env configuration..."
  if grep -q "GEMINI_API_KEY" .env; then
    G_KEY=$(grep "GEMINI_API_KEY" .env | cut -d '=' -f2- | tr -d '"' | tr -d "'" | tr -d ' ')
    if [ -n "$G_KEY" ] && [ "$G_KEY" != "your_gemini_api_key_here" ]; then
      ENV_VARS="$ENV_VARS,GEMINI_API_KEY=$G_KEY"
    fi
  fi
  if grep -q "DATABASE_URL" .env; then
    DB_URL=$(grep "DATABASE_URL" .env | cut -d '=' -f2- | tr -d '"' | tr -d "'" | tr -d ' ')
    if [ -n "$DB_URL" ] && [[ "$DB_URL" != *"YOUR_ALLOYDB_PASSWORD"* ]]; then
      ENV_VARS="$ENV_VARS,DATABASE_URL=$DB_URL"
    fi
  fi
fi

# 4. Deploy directly from source (Builds via Cloud Build automatically)
echo "Step 3: Deploying container to Cloud Run via Cloud Build..."
DEPLOY_CMD="gcloud run deploy \"$SERVICE_NAME\" \
  --source . \
  --project \"$PROJECT_ID\" \
  --region \"$REGION\" \
  --platform managed \
  --allow-unauthenticated \
  --port 8080 \
  --memory 1Gi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 10 \
  --set-env-vars \"$ENV_VARS\" \
  --quiet"

eval $DEPLOY_CMD

echo ""
echo "=================================================="
echo " Deployment Complete!"
echo " Service URL:"
gcloud run services describe "$SERVICE_NAME" --project "$PROJECT_ID" --region "$REGION" --format 'value(status.url)'
echo "=================================================="
