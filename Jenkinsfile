pipeline {
    agent any

    environment {
        FRONTEND_IMAGE_NAME = "ctso-frontend"
        VITE_API_BASE_URL = "https://ctsoserver.ttcc.co.kr/api/v1"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                echo 'Frontend Checkout Complete'
            }
        }



        stage('Docker Build Frontend') {
            steps {
                script {
                    docker.build("${FRONTEND_IMAGE_NAME}:${BUILD_NUMBER}", "--build-arg VITE_API_BASE_URL=${VITE_API_BASE_URL} .")
                    docker.build("${FRONTEND_IMAGE_NAME}:latest", "--build-arg VITE_API_BASE_URL=${VITE_API_BASE_URL} .")
                }
            }
        }
        
        stage('Deploy') {
            steps {
                script {
                    // Stop and remove existing container if running
                    sh 'docker stop ctso-frontend || true'
                    sh 'docker rm ctso-frontend || true'
                    
                    // Run new container
                    // Map Host Port 9014 -> Container Port 80 (serve)
                    sh "docker run -d --restart unless-stopped --name ctso-frontend -p 9014:80 ${FRONTEND_IMAGE_NAME}:latest"
                }
            }
        }
    }

    post {
        always {
            cleanWs()
        }
    }
}
