# Stage 1: Build React App
FROM node:20-alpine AS builder
WORKDIR /app
# package.json과 package-lock.json을 함께 복사하여 npm ci가 동작하도록 준비
COPY package.json package-lock.json ./
# npm ci: package-lock.json 기준 결정론적 설치 (Docker/CI 환경 권장)
# --legacy-peer-deps: react-quill의 peer dependency 호환성 문제 우회
RUN npm ci --legacy-peer-deps
COPY . .

# Receive VITE_API_BASE_URL from build-arg (passed from Jenkins/CI)
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

RUN npm run build

# Stage 2: Serve with Node.js 'serve' package
# Stage 2: Serve with Node.js 'serve' package
FROM node:20-alpine
WORKDIR /app

# Install 'serve' globally
RUN npm install -g serve

# Copy build artifacts from builder stage
COPY --from=builder /app/dist ./dist

# EXPOSE port 80 (serve defaults to 3000, we can specify -l 80)
EXPOSE 80

# -s: Single Page Application mode (rewrites to index.html)
# -l: Listen port
CMD ["serve", "-s", "dist", "-l", "80"]
