# SevaPath Deployment Guide

## 🚀 Production Deployment

This guide covers deploying SevaPath in a production environment with high availability, security, and scalability.

## Prerequisites

### System Requirements

**Minimum Production Setup:**
- 3 servers (4 CPU cores, 8GB RAM each)
- 200GB SSD storage
- 1Gbps network bandwidth
- Ubuntu 20.04 LTS or CentOS 8

**Recommended Production Setup:**
- 5 servers (8 CPU cores, 16GB RAM each)
- 1TB SSD + 500GB file storage
- 10Gbps network bandwidth
- Load balancer with SSL termination

### Software Requirements

- Docker 20.10+
- Docker Compose 2.0+
- Node.js 18+ (for development)
- Python 3.9+ (for AI service)
- PostgreSQL 14+
- Redis 7+
- Nginx 1.20+

## Quick Start (Development)

```bash
# Clone the repository
git clone <repository-url>
cd sevapath

# Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Update environment variables
nano backend/.env
nano frontend/.env

# Start all services
docker-compose up -d

# Check service status
docker-compose ps

# View logs
docker-compose logs -f
```

## Production Deployment

### 1. Environment Setup

```bash
# Create production environment files
cp backend/.env.example backend/.env.production
cp frontend/.env.example frontend/.env.production

# Update production configurations
nano backend/.env.production
nano frontend/.env.production
```

### 2. Database Setup

```bash
# Initialize database with schema
docker-compose exec postgres psql -U sevapath_user -d sevapath -f /docker-entrypoint-initdb.d/01-schema.sql

# Load seed data
docker-compose exec postgres psql -U sevapath_user -d sevapath -f /docker-entrypoint-initdb.d/02-seed.sql

# Verify database
docker-compose exec postgres psql -U sevapath_user -d sevapath -c "\dt"
```

### 3. SSL Certificate Setup

```bash
# Create SSL directory
mkdir -p deployment/nginx/ssl

# Generate self-signed certificate (for testing)
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout deployment/nginx/ssl/sevapath.key \
  -out deployment/nginx/ssl/sevapath.crt

# For production, use Let's Encrypt
certbot certonly --standalone -d sevapath.gov.in
cp /etc/letsencrypt/live/sevapath.gov.in/fullchain.pem deployment/nginx/ssl/
cp /etc/letsencrypt/live/sevapath.gov.in/privkey.pem deployment/nginx/ssl/
```

### 4. Production Deployment

```bash
# Build and start production services
docker-compose --profile production up -d

# Verify all services are running
docker-compose ps

# Check health status
curl http://localhost:3001/health
curl http://localhost:5000/health
curl http://localhost:3000
```

## Kubernetes Deployment

### 1. Prerequisites

```bash
# Install kubectl
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl

# Verify cluster access
kubectl cluster-info
```

### 2. Deploy to Kubernetes

```bash
# Create namespace
kubectl create namespace sevapath

# Apply configurations
kubectl apply -f deployment/kubernetes/ -n sevapath

# Check deployment status
kubectl get pods -n sevapath
kubectl get services -n sevapath
kubectl get ingress -n sevapath
```

### 3. Configure Ingress

```yaml
# deployment/kubernetes/ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: sevapath-ingress
  annotations:
    kubernetes.io/ingress.class: nginx
    cert-manager.io/cluster-issuer: letsencrypt-prod
spec:
  tls:
  - hosts:
    - sevapath.gov.in
    secretName: sevapath-tls
  rules:
  - host: sevapath.gov.in
    http:
      paths:
      - path: /api
        pathType: Prefix
        backend:
          service:
            name: sevapath-backend
            port:
              number: 3001
      - path: /
        pathType: Prefix
        backend:
          service:
            name: sevapath-frontend
            port:
              number: 80
```

## Monitoring Setup

### 1. Prometheus & Grafana

```bash
# Start monitoring stack
docker-compose --profile monitoring up -d

# Access Grafana
open http://localhost:3001
# Login: admin / sevapath_grafana_2024

# Import SevaPath dashboard
# Dashboard ID: 12345 (custom dashboard)
```

### 2. Log Management (ELK Stack)

```bash
# Start logging stack
docker-compose --profile logging up -d

# Access Kibana
open http://localhost:5601

# Configure index patterns
# Index: sevapath-*
# Time field: @timestamp
```

### 3. Health Checks

```bash
# Backend health
curl http://localhost:3001/health

# AI service health
curl http://localhost:5000/health

# Database health
docker-compose exec postgres pg_isready -U sevapath_user

# Redis health
docker-compose exec redis redis-cli ping
```

## Backup & Recovery

### 1. Database Backup

```bash
# Manual backup
docker-compose exec postgres pg_dump -U sevapath_user sevapath > backup_$(date +%Y%m%d_%H%M%S).sql

# Automated backup (cron job)
0 2 * * * /path/to/sevapath/deployment/scripts/backup.sh
```

### 2. File Backup

```bash
# Backup uploaded files
tar -czf uploads_backup_$(date +%Y%m%d).tar.gz backend/uploads/

# Backup to S3 (if configured)
aws s3 sync backend/uploads/ s3://sevapath-backups/uploads/
```

### 3. Recovery

```bash
# Restore database
docker-compose exec -T postgres psql -U sevapath_user sevapath < backup_20240101_020000.sql

# Restore files
tar -xzf uploads_backup_20240101.tar.gz -C backend/
```

## Security Configuration

### 1. Firewall Setup

```bash
# Ubuntu/Debian
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable

# CentOS/RHEL
sudo firewall-cmd --permanent --add-service=ssh
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload
```

### 2. SSL/TLS Configuration

```nginx
# deployment/nginx/nginx.conf
server {
    listen 443 ssl http2;
    server_name sevapath.gov.in;
    
    ssl_certificate /etc/nginx/ssl/sevapath.crt;
    ssl_certificate_key /etc/nginx/ssl/sevapath.key;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
    ssl_prefer_server_ciphers off;
    
    # Security headers
    add_header Strict-Transport-Security "max-age=63072000" always;
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
}
```

### 3. Database Security

```sql
-- Create read-only user for monitoring
CREATE USER sevapath_monitor WITH PASSWORD 'monitor_password';
GRANT CONNECT ON DATABASE sevapath TO sevapath_monitor;
GRANT USAGE ON SCHEMA public TO sevapath_monitor;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO sevapath_monitor;

-- Enable row-level security
ALTER TABLE grievances ENABLE ROW LEVEL SECURITY;
CREATE POLICY citizen_grievances ON grievances FOR ALL TO citizen_role USING (citizen_id = current_user_id());
```

## Performance Optimization

### 1. Database Optimization

```sql
-- Create additional indexes
CREATE INDEX CONCURRENTLY idx_grievances_status_created ON grievances(status, created_at);
CREATE INDEX CONCURRENTLY idx_grievances_department_status ON grievances(assigned_department_id, status);
CREATE INDEX CONCURRENTLY idx_grievances_location ON grievances(state, district, city);

-- Update statistics
ANALYZE;

-- Configure PostgreSQL
-- postgresql.conf
shared_buffers = 256MB
effective_cache_size = 1GB
work_mem = 4MB
maintenance_work_mem = 64MB
```

### 2. Redis Configuration

```redis
# redis.conf
maxmemory 512mb
maxmemory-policy allkeys-lru
save 900 1
save 300 10
save 60 10000
```

### 3. Application Optimization

```javascript
// Backend optimization
app.use(compression());
app.use(helmet());

// Connection pooling
const pool = new Pool({
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});
```

## Scaling

### 1. Horizontal Scaling

```yaml
# docker-compose.scale.yml
version: '3.8'
services:
  backend:
    deploy:
      replicas: 3
  ai-service:
    deploy:
      replicas: 2
```

```bash
# Scale services
docker-compose -f docker-compose.yml -f docker-compose.scale.yml up -d
```

### 2. Load Balancing

```nginx
# nginx load balancer
upstream backend_servers {
    server backend1:3001;
    server backend2:3001;
    server backend3:3001;
}

server {
    location /api {
        proxy_pass http://backend_servers;
    }
}
```

### 3. Database Scaling

```yaml
# Read replicas
postgres-master:
  image: postgres:14-alpine
  environment:
    POSTGRES_REPLICATION_MODE: master

postgres-slave:
  image: postgres:14-alpine
  environment:
    POSTGRES_REPLICATION_MODE: slave
    POSTGRES_MASTER_SERVICE: postgres-master
```

## Troubleshooting

### Common Issues

1. **Database Connection Issues**
```bash
# Check database status
docker-compose exec postgres pg_isready

# Check logs
docker-compose logs postgres

# Reset database
docker-compose down -v
docker-compose up -d postgres
```

2. **Redis Connection Issues**
```bash
# Check Redis status
docker-compose exec redis redis-cli ping

# Clear cache
docker-compose exec redis redis-cli FLUSHALL
```

3. **AI Service Issues**
```bash
# Check AI service logs
docker-compose logs ai-service

# Restart AI service
docker-compose restart ai-service

# Check model files
docker-compose exec ai-service ls -la /app/models/
```

4. **Frontend Build Issues**
```bash
# Rebuild frontend
docker-compose build --no-cache frontend

# Check environment variables
docker-compose exec frontend env | grep REACT_APP
```

### Performance Issues

1. **Slow Database Queries**
```sql
-- Enable query logging
ALTER SYSTEM SET log_statement = 'all';
SELECT pg_reload_conf();

-- Check slow queries
SELECT query, mean_time, calls 
FROM pg_stat_statements 
ORDER BY mean_time DESC 
LIMIT 10;
```

2. **High Memory Usage**
```bash
# Check container memory usage
docker stats

# Optimize container limits
docker-compose.yml:
  services:
    backend:
      mem_limit: 512m
      memswap_limit: 1g
```

3. **Network Issues**
```bash
# Check network connectivity
docker network ls
docker network inspect sevapath-network

# Test service connectivity
docker-compose exec backend curl http://ai-service:5000/health
```

## Maintenance

### Regular Tasks

1. **Daily**
   - Check service health
   - Monitor disk space
   - Review error logs

2. **Weekly**
   - Update security patches
   - Backup verification
   - Performance review

3. **Monthly**
   - Database maintenance
   - Log rotation
   - Security audit

### Update Procedure

```bash
# 1. Backup current system
./deployment/scripts/backup.sh

# 2. Pull latest changes
git pull origin main

# 3. Update containers
docker-compose pull
docker-compose up -d

# 4. Run migrations
docker-compose exec backend npm run migrate

# 5. Verify deployment
./deployment/scripts/health-check.sh
```

## Support

For deployment support:
- Email: devops@sevapath.gov.in
- Documentation: https://docs.sevapath.gov.in
- Issue Tracker: https://github.com/sevapath/issues

---

**Note**: This deployment guide assumes a production environment. Always test deployments in a staging environment first.