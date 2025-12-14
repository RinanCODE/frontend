# Frontend (Angular) Dockerfile
# 1) Build stage
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# ensure API base URL is set via environment.prod.ts in repo before build
RUN npm run build --configuration production

# 2) Runtime stage
FROM nginx:1.25-alpine
COPY --from=build /app/dist/frontend_angular/ /usr/share/nginx/html/
# default nginx will serve; custom conf mounted by compose
EXPOSE 80
