# Kubernetes Deployment

This directory contains Kubernetes manifests for deploying Bots and Aces Deckbuilder to any Kubernetes cluster (GKE, EKS, AKS, etc.).

## Prerequisites

- kubectl installed and configured
- A Kubernetes cluster
- Docker registry access (to push your built images)
- MySQL instance (managed or self-hosted — PlanetScale, AWS RDS, etc.)

## Setup Instructions

### 1. Build and Push Docker Image

```bash
# Build the image
docker build -t your-registry/bots-and-aces-deckbuilder:latest .

# Push to your registry
docker push your-registry/bots-and-aces-deckbuilder:latest
```

### 2. Create Secrets

```bash
# Copy the example file
cp secrets.yaml.example secrets.yaml

# Edit secrets.yaml with your actual values
# IMPORTANT: Never commit secrets.yaml to git!
nano secrets.yaml

# Apply secrets to cluster
kubectl apply -f secrets.yaml -n bots-and-aces
```

### 3. Update ConfigMap

Edit `configmap.yaml` and update:
- `nextauth-url`: Your production domain

### 4. Update Deployment

Edit `deployment.yaml` and update:
- `image`: Your Docker registry path

### 5. Update Ingress

Edit `ingress.yaml` and update:
- `host`: Your domain name
- Uncomment and configure annotations for your ingress controller (NGINX, ALB, etc.)

### 6. Run Database Migrations

Before deploying the app, run migrations:

```bash
# Update migration-job.yaml with your image
kubectl apply -f migration-job.yaml -n bots-and-aces

# Check migration job status
kubectl get jobs -n bots-and-aces
kubectl logs job/db-migration -n bots-and-aces
```

### 7. Deploy the Application

```bash
# Create namespace
kubectl create namespace bots-and-aces

# Apply all manifests
kubectl apply -f configmap.yaml -n bots-and-aces
kubectl apply -f secrets.yaml -n bots-and-aces
kubectl apply -f deployment.yaml -n bots-and-aces
kubectl apply -f service.yaml -n bots-and-aces
kubectl apply -f ingress.yaml -n bots-and-aces
kubectl apply -f hpa.yaml -n bots-and-aces

# Check deployment status
kubectl get pods -n bots-and-aces
kubectl get svc -n bots-and-aces
kubectl get ingress -n bots-and-aces
```

## Files Overview

- **deployment.yaml** - Main application deployment with 2 replicas
- **service.yaml** - ClusterIP service exposing port 80
- **ingress.yaml** - Ingress configuration with TLS
- **configmap.yaml** - Non-sensitive configuration
- **secrets.yaml.example** - Template for secrets (copy and customize)
- **migration-job.yaml** - One-time job for database migrations
- **hpa.yaml** - Horizontal Pod Autoscaler (2-10 replicas based on CPU/memory)

## Cover Art Storage

Deck cover art is written to `/app/public/uploads/deck-covers/` inside the container. In a multi-replica Kubernetes deployment you **must** mount a shared `ReadWriteMany` volume at `/app/public/uploads` so uploads are accessible across all pods. A PersistentVolumeClaim backed by NFS, EFS, Azure Files, or a GCS FUSE driver works for this.

Add to `deployment.yaml`:
```yaml
volumes:
  - name: uploads
    persistentVolumeClaim:
      claimName: bots-and-aces-uploads

containers:
  - name: app
    volumeMounts:
      - name: uploads
        mountPath: /app/public/uploads
```

## Monitoring

```bash
# View logs
kubectl logs -f deployment/bots-and-aces-deckbuilder -n bots-and-aces

# Check pod status
kubectl get pods -n bots-and-aces
kubectl describe pod <pod-name> -n bots-and-aces

# Check HPA status
kubectl get hpa -n bots-and-aces

# Port forward for local testing
kubectl port-forward svc/bots-and-aces-deckbuilder 3000:80 -n bots-and-aces
```

## Scaling

The HPA is configured to:
- Min replicas: 2
- Max replicas: 10
- Scale up at 70% CPU or 80% memory
- Gradual scale down (stabilization window: 5 minutes)

Manual scaling:
```bash
kubectl scale deployment bots-and-aces-deckbuilder --replicas=5 -n bots-and-aces
```

## Updating the Application

```bash
# Build and push new image with version tag
docker build -t your-registry/bots-and-aces-deckbuilder:v1.1.0 .
docker push your-registry/bots-and-aces-deckbuilder:v1.1.0

# Update deployment
kubectl set image deployment/bots-and-aces-deckbuilder app=your-registry/bots-and-aces-deckbuilder:v1.1.0 -n bots-and-aces

# Check rollout status
kubectl rollout status deployment/bots-and-aces-deckbuilder -n bots-and-aces

# Rollback if needed
kubectl rollout undo deployment/bots-and-aces-deckbuilder -n bots-and-aces
```

## Troubleshooting

```bash
# Check pod events
kubectl describe pod <pod-name> -n bots-and-aces

# Check logs
kubectl logs <pod-name> -n bots-and-aces

# Check health endpoint
kubectl port-forward <pod-name> 3000:3000 -n bots-and-aces
curl http://localhost:3000/api/health

# Check secrets
kubectl get secrets -n bots-and-aces
kubectl describe secret app-secrets -n bots-and-aces

# Check config
kubectl get configmap -n bots-and-aces
kubectl describe configmap app-config -n bots-and-aces
```

## Clean Up

```bash
# Delete all resources
kubectl delete namespace bots-and-aces
```

## Security Notes

1. **Never commit secrets.yaml** - It contains sensitive credentials
2. Use RBAC to restrict access to the namespace
3. Consider using external secret management (e.g., Sealed Secrets, External Secrets Operator)
4. Enable network policies to restrict pod-to-pod communication
5. Regularly update base images and dependencies
6. Use image scanning in your CI/CD pipeline
