# SevaPath Frontend Dockerfile
FROM node:18-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci && npm cache clean --force

# Copy source code
COPY . .

# Build application
RUN npm run build

# Production stage with Nginx
FROM nginx:alpine AS production

# Copy custom nginx config
COPY nginx.conf /etc/nginx/nginx.conf

# Copy built application
COPY --from=builder /app/build /usr/share/nginx/html

# Copy government assets
COPY public/images /usr/share/nginx/html/images

# Create non-root user
RUN addgroup -g 1001 -S nginx
RUN adduser -S sevapath -u 1001 -G nginx

# Set permissions
RUN chown -R sevapath:nginx /usr/share/nginx/html
RUN chown -R sevapath:nginx /var/cache/nginx
RUN chown -R sevapath:nginx /var/log/nginx
RUN chown -R sevapath:nginx /etc/nginx/conf.d
RUN touch /var/run/nginx.pid
RUN chown -R sevapath:nginx /var/run/nginx.pid

# Switch to non-root user
USER sevapath

# Expose port
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:80/ || exit 1

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]