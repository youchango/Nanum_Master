pipeline {
    agent any

    environment {
        // [변경] ctso-frontend -> nanum-master (Nanum 브랜드 통일)
        FRONTEND_IMAGE_NAME = "nanum-master"

        // [변경] API URL: ctsoserver.ttcc.co.kr -> nanum-server.ttcc.co.kr
        VITE_API_BASE_URL = "https://nanum-server.ttcc.co.kr/api/v1"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                echo 'Nanum Master Frontend Checkout Complete'
            }
        }

        stage('Docker Build Frontend') {
            steps {
                script {
                    // VITE_API_BASE_URL을 빌드 인자로 주입하여 이미지 생성
                    // 빌드 번호 태그 및 latest 태그로 이중 태깅
                    docker.build("${FRONTEND_IMAGE_NAME}:${BUILD_NUMBER}", "--build-arg VITE_API_BASE_URL=${VITE_API_BASE_URL} .")
                    docker.build("${FRONTEND_IMAGE_NAME}:latest", "--build-arg VITE_API_BASE_URL=${VITE_API_BASE_URL} .")
                }
            }
        }

        stage('Deploy') {
            steps {
                script {
                    // [변경] 컨테이너명: ctso-frontend -> nanum-master
                    sh 'docker stop nanum-master || true'
                    sh 'docker rm nanum-master || true'

                    // [변경] 포트: 9014:80 -> 9022:80
                    // NPM Proxy Manager: nanum-master.ttcc.co.kr -> localhost:9022
                    sh """
                        docker run -d \
                            --restart unless-stopped \
                            --name nanum-master \
                            -p 9022:80 \
                            ${FRONTEND_IMAGE_NAME}:latest
                    """
                }
            }
        }
    }

    post {
        always {
            cleanWs()
        }
        success {
            echo "nanum-master 배포 성공 (포트: 9022, API: ${VITE_API_BASE_URL})"
        }
        failure {
            echo "nanum-master 빌드/배포 실패"
        }
    }
}
