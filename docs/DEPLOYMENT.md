# SevaPath Deployment Guide

## Overview

This guide provides comprehensive instructions for deploying SevaPath in production environments. The system is designed for government-grade reliability, security, and scalability.

## Prerequisites

### Infrastructure Requirements

#### Minimum Production Environment
- **Kubernetes Cluster**: 3 nodes (4 CPU, 8GB RAM each)
- **Storage**: 200GB SSD for database, 100GB for file storage
- **Network**: 1Gbps bandwidth, static IP addresses
- **Load Balancer**: External load balancer or cloud provider LB
- **SSL Certificate**: Valid SSL certificate for HTTPS

#### Recommended Production Environment
- **Kubernetes Cluster**: 5 nodes (8 CPU, 16GB RAM each)
- **Storage**: 1TB SSD for database, 500GB for file storage
- **Network**: 10Gbps bandwidth, redundant connections
- **Load Balancer**: High-availability load balancer setup
- **SSL Certificate**: Wildcard SSL certificate

### Software Requirements
- **Kubernetes**: v1.25+
- **Docker**: v20.10+
- **Helm**: v3.8+ (optional but recommended)
- **kubectl**: Latest version
- **PostgreSQL**: v14+
- **Redis**: v6+
- **Node.js**: v18+
- **Python**: v3.9+

## Pre-Deployment Setup

### 1. Environment Preparation

```bash
# Create namespace
kubectl create namespace sevapath

# Set default namespace
kubectl config set-context --current --namespace=sevapath

# Create secrets
kubectl create secret generic sevapath-secrets \
  --from-literal=DATABASE_USER=sevapath_user \
  --from-literal=DATABASE_PASSWORD=your_secure_password \
  --from-literal=JWT_SECRET=your_jwt_secret_key \
  --from-literal=REDIS_PASSWORD=your_redis_password
```

### 2. SSL Certificate Setup

```bash
# For Let's Encrypt (recommended)
kubectl apply -f https://github.com/jetstack/cert-manager/releases/download/v1.12.0/cert-manager.yaml

# Create certificate issuer
cat <<EOF | kubectl apply -f -
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: admin@yourdomain.gov.in
    privateKeySecretRef:
      name: letsencrypt-prod
    solvers:
    - http01:
        ingress:
          class: nginx
EOF
```

### 3. Storage Configuration

```bash
# Create storage classes (adjust based on your provider)
cat <<EOF | kubectl apply -f -
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: fast-ssd
provisioner: kubernetes.io/aws-ebs  # Adjust for your provider
parameters:
  type: gp3
  fsType: ext4
allowVolumeExpansion: true
---
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: nfs
provisioner: kubernetes.io/nfs  # Adjust for your provider
parameters:
  server: your-nfs-server.local
  path: /exports/sevapath
EOF
```

## Database Setup

### 1. Deploy PostgreSQL

```bash
# Apply PostgreSQL configuration
kubectl apply -f deployment/kubernetes/postgres.yaml

# Wait for PostgreSQL to be ready
kubectl wait --for=condition=ready pod -l app=sevapath-postgres --timeout=300s

# Initialize database schema
kubectl exec -it deployment/sevapath-postgres -- psql -U sevapath_user -d sevapath -f /docker-entrypoint-initdb.d/schema.sql
```

### 2. Database Migration

```bash
# Run database migrations
kubectl create job sevapath-migrate --image=sevapath/backend:latest -- npm run db:migrate

# Seed initial data
kubectl create job sevapath-seed --image=sevapath/backend:latest -- npm run db:seed
```

### 3. Database Backup Setup

```bash
# Create backup cronjob
cat <<EOF | kubectl apply -f -
apiVersion: batch/v1
kind: CronJob
metadata:
  name: postgres-backup
spec:
  schedule: "0 2 * * *"  # Daily at 2 AM
  jobTemplate:
    spec:
      template:
        spec:
          containers:
          - name: postgres-backup
            image: postgres:14-alpine
            command:
            - /bin/bash
            - -c
            - |
              pg_dump -h sevapath-postgres -U sevapath_user -d sevapath | \
              gzip > /backup/sevapath-$(date +%Y%m%d-%H%M%S).sql.gz
            env:
            - name: PGPASSWORD
              valueFrom:
                secretKeyRef:
                  name: sevapath-secrets
                  key: DATABASE_PASSWORD
            volumeMounts:
            - name: backup-storage
              mountPath: /backup
          volumes:
          - name: backup-storage
            persistentVolumeClaim:
              claimName: backup-pvc
          restartPolicy: OnFailure
EOF
```

## Application Deployment

### 1. Build and Push Docker Images

```bash
# Build backend image
cd backend
docker build -t sevapath/backend:latest .
docker push sevapath/backend:latest

# Build frontend image
cd ../frontend
docker build -t sevapath/frontend:latest .
docker push sevapath/frontend:latest

# Build AI service image
cd ../ai-service
docker build -t sevapath/ai-service:latest .
docker push sevapath/ai-service:latest
```

### 2. Deploy Redis

```bash
cat <<EOF | kubectl apply -f -
apiVersion: apps/v1
kind: Deployment
metadata:
  name: sevapath-redis
spec:
  replicas: 1
  selector:
    matchLabels:
      app: sevapath-redis
  template:
    metadata:
      labels:
        app: sevapath-redis
    spec:
      containers:
      - name: redis
        image: redis:6-alpine
        ports:
        - containerPort: 6379
        command: ["redis-server", "--requirepass", "$(REDIS_PASSWORD)"]
        env:
        - name: REDIS_PASSWORD
          valueFrom:
            secretKeyRef:
              name: sevapath-secrets
              key: REDIS_PASSWORD
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
---
apiVersion: v1
kind: Service
metadata:
  name: sevapath-redis
spec:
  ports:
  - port: 6379
    targetPort: 6379
  selector:
    app: sevapath-redis
EOF
```

### 3. Deploy AI Service

```bash
cat <<EOF | kubectl apply -f -
apiVersion: apps/v1
kind: Deployment
metadata:
  name: sevapath-ai
spec:
  replicas: 2
  selector:
    matchLabels:
      app: sevapath-ai
  template:
    metadata:
      labels:
        app: sevapath-ai
    spec:
      containers:
      - name: ai-service
        image: sevapath/ai-service:latest
        ports:
        - containerPort: 5000
        env:
        - name: FLASK_ENV
          value: "production"
        resources:
          requests:
            memory: "512Mi"
            cpu: "500m"
          limits:
            memory: "2Gi"
            cpu: "1000m"
        livenessProbe:
          httpGet:
            path: /health
            port: 5000
          initialDelaySeconds: 60
          periodSeconds: 30
        readinessProbe:
          httpGet:
            path: /health
            port: 5000
          initialDelaySeconds: 30
          periodSeconds: 10
---
apiVersion: v1
kind: Service
metadata:
  name: sevapath-ai
spec:
  ports:
  - port: 5000
    targetPort: 5000
  selector:
    app: sevapath-ai
EOF
```

### 4. Deploy Backend API

```bash
# Apply backend deployment
kubectl apply -f deployment/kubernetes/backend.yaml

# Wait for backend to be ready
kubectl wait --for=condition=ready pod -l app=sevapath-backend --timeout=300s
```

### 5. Deploy Frontend

```bash
cat <<EOF | kubectl apply -f -
apiVersion: apps/v1
kind: Deployment
metadata:
  name: sevapath-frontend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: sevapath-frontend
  template:
    metadata:
      labels:
        app: sevapath-frontend
    spec:
      containers:
      - name: frontend
        image: sevapath/frontend:latest
        ports:
        - containerPort: 80
        resources:
          requests:
            memory: "128Mi"
            cpu: "100m"
          limits:
            memory: "256Mi"
            cpu: "200m"
---
apiVersion: v1
kind: Service
metadata:
  name: sevapath-frontend
spec:
  ports:
  - port: 80
    targetPort: 80
  selector:
    app: sevapath-frontend
EOF
```

## Ingress and Load Balancer Setup

### 1. Install Nginx Ingress Controller

```bash
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.8.1/deploy/static/provider/cloud/deploy.yaml
```

### 2. Configure Ingress

```bash
cat <<EOF | kubectl apply -f -
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: sevapath-ingress
  annotations:
    kubernetes.io/ingress.class: nginx
    cert-manager.io/cluster-issuer: letsencrypt-prod
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
    nginx.ingress.kubernetes.io/proxy-body-size: "10m"
    nginx.ingress.kubernetes.io/rate-limit: "100"
spec:
  tls:
  - hosts:
    - sevapath.gov.in
    - api.sevapath.gov.in
    secretName: sevapath-tls
  rules:
  - host: sevapath.gov.in
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: sevapath-frontend
            port:
              number: 80
  - host: api.sevapath.gov.in
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: sevapath-backend
            port:
              number: 3001
EOF
```

## Monitoring and Logging Setup

### 1. Deploy Prometheus and Grafana

```bash
# Add Prometheus Helm repository
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update

# Install Prometheus
helm install prometheus prometheus-community/kube-prometheus-stack \
  --namespace monitoring \
  --create-namespace \
  --set grafana.adminPassword=admin123 \
  --set prometheus.prometheusSpec.retention=30d
```

### 2. Configure Application Metrics

```bash
cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: ServiceMonitor
metadata:
  name: sevapath-backend-metrics
spec:
  selector:
    matchLabels:
      app: sevapath-backend
  endpoints:
  - port: http
    path: /metrics
EOF
```

### 3. Setup Log Aggregation

```bash
# Deploy ELK Stack (optional)
helm repo add elastic https://helm.elastic.co
helm install elasticsearch elastic/elasticsearch --namespace logging --create-namespace
helm install kibana elastic/kibana --namespace logging
helm install filebeat elastic/filebeat --namespace logging
```

## Security Configuration

### 1. Network Policies

```bash
cat <<EOF | kubectl apply -f -
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: sevapath-network-policy
spec:
  podSelector:
    matchLabels:
      app: sevapath-backend
  policyTypes:
  - Ingress
  - Egress
  ingress:
  - from:
    - podSelector:
        matchLabels:
          app: sevapath-frontend
    - podSelector:
        matchLabels:
          app: nginx-ingress
    ports:
    - protocol: TCP
      port: 3001
  egress:
  - to:
    - podSelector:
        matchLabels:
          app: sevapath-postgres
    ports:
    - protocol: TCP
      port: 5432
  - to:
    - podSelector:
        matchLabels:
          app: sevapath-redis
    ports:
    - protocol: TCP
      port: 6379
EOF
```

### 2. Pod Security Policies

```bash
cat <<EOF | kubectl apply -f -
apiVersion: policy/v1beta1
kind: PodSecurityPolicy
metadata:
  name: sevapath-psp
spec:
  privileged: false
  allowPrivilegeEscalation: false
  requiredDropCapabilities:
    - ALL
  volumes:
    - 'configMap'
    - 'emptyDir'
    - 'projected'
    - 'secret'
    - 'downwardAPI'
    - 'persistentVolumeClaim'
  runAsUser:
    rule: 'MustRunAsNonRoot'
  seLinux:
    rule: 'RunAsAny'
  fsGroup:
    rule: 'RunAsAny'
EOF
```

## Health Checks and Monitoring

### 1. Application Health Checks

```bash
# Check all pods are running
kubectl get pods -l app=sevapath

# Check services
kubectl get services

# Check ingress
kubectl get ingress

# Test API health
curl -k https://api.sevapath.gov.in/health
```

### 2. Database Health

```bash
# Check PostgreSQL connection
kubectl exec -it deployment/sevapath-postgres -- pg_isready -U sevapath_user

# Check database size
kubectl exec -it deployment/sevapath-postgres -- psql -U sevapath_user -d sevapath -c "SELECT pg_size_pretty(pg_database_size('sevapath'));"
```

### 3. Performance Testing

```bash
# Install k6 for load testing
kubectl apply -f https://raw.githubusercontent.com/grafana/k6-operator/main/bundle.yaml

# Run load test
cat <<EOF | kubectl apply -f -
apiVersion: k6.io/v1alpha1
kind: K6
metadata:
  name: sevapath-load-test
spec:
  parallelism: 4
  script:
    configMap:
      name: sevapath-load-test-script
      file: test.js
EOF
```

## Backup and Recovery

### 1. Automated Backups

```bash
# Database backup script
cat <<EOF > backup-script.sh
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
kubectl exec deployment/sevapath-postgres -- pg_dump -U sevapath_user sevapath | gzip > sevapath_backup_$DATE.sql.gz
aws s3 cp sevapath_backup_$DATE.sql.gz s3://sevapath-backups/
rm sevapath_backup_$DATE.sql.gz
EOF

# Create cronjob for backups
(crontab -l 2>/dev/null; echo "0 2 * * * /path/to/backup-script.sh") | crontab -
```

### 2. Disaster Recovery Plan

```bash
# Create disaster recovery documentation
cat <<EOF > disaster-recovery.md
# SevaPath Disaster Recovery Plan

## Recovery Time Objective (RTO): 4 hours
## Recovery Point Objective (RPO): 1 hour

### Step 1: Assess Damage
- Check cluster status
- Identify failed components
- Estimate recovery time

### Step 2: Restore Database
- Restore from latest backup
- Verify data integrity
- Update connection strings if needed

### Step 3: Redeploy Applications
- Deploy from known good images
- Update configurations
- Verify all services are running

### Step 4: Validate System
- Run health checks
- Test critical functionality
- Monitor for issues

### Step 5: Communicate Status
- Update stakeholders
- Document lessons learned
- Update recovery procedures
EOF
```

## Maintenance Procedures

### 1. Rolling Updates

```bash
# Update backend image
kubectl set image deployment/sevapath-backend backend=sevapath/backend:v1.1.0

# Monitor rollout
kubectl rollout status deployment/sevapath-backend

# Rollback if needed
kubectl rollout undo deployment/sevapath-backend
```

### 2. Database Maintenance

```bash
# Vacuum and analyze database
kubectl exec -it deployment/sevapath-postgres -- psql -U sevapath_user -d sevapath -c "VACUUM ANALYZE;"

# Check database statistics
kubectl exec -it deployment/sevapath-postgres -- psql -U sevapath_user -d sevapath -c "SELECT schemaname,tablename,n_tup_ins,n_tup_upd,n_tup_del FROM pg_stat_user_tables;"
```

### 3. Log Rotation

```bash
# Configure log rotation
cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: ConfigMap
metadata:
  name: logrotate-config
data:
  logrotate.conf: |
    /var/log/sevapath/*.log {
        daily
        rotate 30
        compress
        delaycompress
        missingok
        notifempty
        create 644 root root
    }
EOF
```

## Troubleshooting

### Common Issues

1. **Pod Startup Failures**
   ```bash
   kubectl describe pod <pod-name>
   kubectl logs <pod-name>
   ```

2. **Database Connection Issues**
   ```bash
   kubectl exec -it deployment/sevapath-backend -- npm run db:test
   ```

3. **High Memory Usage**
   ```bash
   kubectl top pods
   kubectl describe node <node-name>
   ```

4. **SSL Certificate Issues**
   ```bash
   kubectl describe certificate sevapath-tls
   kubectl logs -n cert-manager deployment/cert-manager
   ```

### Performance Optimization

1. **Database Query Optimization**
   ```sql
   -- Enable query logging
   ALTER SYSTEM SET log_statement = 'all';
   SELECT pg_reload_conf();
   
   -- Analyze slow queries
   SELECT query, mean_time, calls FROM pg_stat_statements ORDER BY mean_time DESC LIMIT 10;
   ```

2. **Application Performance**
   ```bash
   # Monitor API response times
   kubectl exec -it deployment/sevapath-backend -- npm run monitor
   
   # Check memory leaks
   kubectl exec -it deployment/sevapath-backend -- node --inspect app.js
   ```

## Security Hardening

### 1. Regular Security Updates

```bash
# Update base images monthly
docker pull node:18-alpine
docker pull postgres:14-alpine
docker pull redis:6-alpine

# Rebuild and deploy updated images
./scripts/build-and-deploy.sh
```

### 2. Security Scanning

```bash
# Scan images for vulnerabilities
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock \
  aquasec/trivy image sevapath/backend:latest

# Scan Kubernetes configurations
kubectl apply -f https://raw.githubusercontent.com/aquasecurity/kube-bench/main/job.yaml
```

### 3. Access Control Audit

```bash
# Review RBAC permissions
kubectl auth can-i --list --as=system:serviceaccount:sevapath:default

# Audit API access
kubectl logs -n kube-system deployment/kube-apiserver | grep audit
```

This deployment guide ensures a production-ready SevaPath installation with proper security, monitoring, and maintenance procedures.