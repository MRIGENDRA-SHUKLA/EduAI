.PHONY: run test seed docker-build docker-run deploy clean

run:
	@echo "Starting EduAI Server at http://localhost:8000..."
	python3 src/backend/server.py

test:
	@echo "Running EduAI backend test suite..."
	python3 src/backend/tests/test_backend.py

seed:
	@echo "Seeding EduAI database with longitudinal student records..."
	python3 src/backend/db.py

docker-build:
	@echo "Building Docker container for Cloud Run..."
	docker build -t eduai-app .

docker-run:
	@echo "Running Docker container on port 8000..."
	docker run -p 8000:8080 --env-file .env eduai-app

deploy-cloud-run:
	@echo "Deploying to Google Cloud Run via deploy.sh..."
	./deploy.sh
