# ----------- Stage 1: Build React-Vite App -------------
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files first for dependency caching
COPY package.json package-lock.json ./
RUN npm install

# Copy project files
COPY . .

# Build the production app
RUN npm run build

# ----------- Stage 2: Serve with NGINX ------------------
FROM nginx:alpine

# Copy built assets from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Custom nginx config (optional)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

ENTRYPOINT ["nginx", "-g", "daemon off;"]