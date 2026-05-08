#!/bin/bash
# Deploy Next.js frontend to Google Cloud Run

set -e

PROJECT_ID="sahara-495712"
REGION="asia-southeast1"
SERVICE_NAME="sahara-frontend"
IMAGE="gcr.io/${PROJECT_ID}/${SERVICE_NAME}"
SERVICE_ACCOUNT="sahara@${PROJECT_ID}.iam.gserviceaccount.com"
BACKEND_URL="https://sahara-backend-${PROJECT_ID}.asia-southeast1.run.app"

echo "Deploying ${SERVICE_NAME} to Cloud Run..."

gcloud run deploy ${SERVICE_NAME} \
  --image ${IMAGE} \
  --platform managed \
  --region ${REGION} \
  --project ${PROJECT_ID} \
  --service-account ${SERVICE_ACCOUNT} \
  --allow-unauthenticated=false \
  --port 3000 \
  --memory 512Mi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 10 \
  --concurrency 80 \
  --timeout 60s \
  --set-env-vars "NEXT_PUBLIC_API_URL=${BACKEND_URL}" \
  --set-env-vars "NEXT_PUBLIC_APP_ENV=production"

echo "Frontend deployed successfully!"
FRONTEND_URL=$(gcloud run services describe ${SERVICE_NAME} --region ${REGION} --format "value(status.url)")
echo "Frontend URL: ${FRONTEND_URL}"