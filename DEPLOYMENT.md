# DraftDrop Deployment Guide

## Prerequisites

Before deploying to AWS, you need:

1. **MongoDB Atlas Account** (Free tier available)

   - Create a cluster at https://cloud.mongodb.com
   - Get your connection string
   - Whitelist AWS IP addresses or use 0.0.0.0/0 for all IPs

2. **AWS Account**

   - For Amplify (recommended): No IAM user or credentials needed
   - For ECS/Docker: IAM user with ECR and ECS permissions

3. **GitHub Repository**
   - Code pushed to GitHub
   - For Amplify: Uses native GitHub integration (no secrets needed)
   - For ECS: Requires GitHub Secrets for AWS credentials

## Deployment Options

### Option 1: AWS Amplify (Recommended for MERN stack)

**Pros:**

- Simplest deployment for full-stack apps
- Automatic SSL certificates
- Built-in CI/CD (no GitHub Actions needed)
- Easy scaling
- No AWS credentials required

**Steps:**

1. Go to AWS Amplify Console → "New app" → "Host web app"
2. **Connect your GitHub repository** and select the `main` branch
3. Amplify auto-detects the `amplify.yml` build configuration
4. Click "Next" then "Save and deploy"
5. Set environment variables in Amplify Console (App Settings → Environment variables):
   - `MONGO_URL` - Your MongoDB Atlas connection string
   - `JWT_SECRET` - Generate with: `openssl rand -base64 32`
   - `CLIENT_ORIGIN` - Your Amplify URL (provided after first deployment)
   - `NODE_ENV` - `production`
6. Redeploy after adding environment variables
7. Every push to `main` automatically triggers a new deployment

**Note:** Amplify uses native GitHub integration - no GitHub Actions or AWS IAM credentials needed!

### Option 2: AWS ECS with Docker (Advanced)

**Pros:**

- Full control over infrastructure
- Containerized deployment
- Better for complex applications

**Note:** Requires GitHub Actions workflow and AWS IAM credentials

**Steps:**

1. Create IAM user with permissions:
   - `AmazonEC2ContainerRegistryPowerUser`
   - `AmazonECS_FullAccess`
2. Add AWS credentials to GitHub Secrets
3. Create ECR repository: `aws ecr create-repository --repository-name draftdrop`
4. Create ECS cluster
5. Define ECS task definition
6. Create ECS service
7. Set up Application Load Balancer
8. Push to main - GitHub Actions will build and deploy

### Option 3: AWS Elastic Beanstalk

**Steps:**

1. Create Elastic Beanstalk application
2. Choose Node.js platform
3. Upload zip of your built application
4. Configure environment variables

## Local Docker Testing

Before deploying, test the Docker build locally:

```bash
# Build and run with docker-compose
docker-compose up --build

# Access the app at http://localhost:4000
```

## Environment Variables

### Production Server (.env in server/)

```
NODE_ENV=production
PORT=4000
MONGO_URL=mongodb+srv://username:password@cluster.mongodb.net/draftdrop
JWT_SECRET=your-very-secure-random-string-min-32-chars
CLIENT_ORIGIN=https://draftdrop.app
```

### Production Client

```
VITE_API_URL=https://api.draftdrop.app
```

## Building for Production

### Manual Build

```bash
# Install all dependencies
npm ci

# Build client
npm run build --workspace client

# Build server
npm run build --workspace server

# Start production server
cd server
npm start
```

### Docker Build

```bash
# Build the Docker image
docker build -t draftdrop .

# Run the container
docker run -p 4000:4000 \
  -e MONGO_URL="your-mongo-url" \
  -e JWT_SECRET="your-secret" \
  -e CLIENT_ORIGIN="https://draftdrop.app" \
  draftdrop
```

## GitHub Actions Workflow

The workflow automatically:

1. Runs tests on every push
2. Builds client and server
3. Creates Docker image
4. Pushes to ECR (if configured)
5. Deploys to your chosen AWS service

To enable:

1. Add required secrets to GitHub
2. Push to main branch
3. Monitor deployment in Actions tab

## Post-Deployment

### Domain Setup

1. Purchase domain (draftdrop.app)
2. Configure DNS:
   - Point domain to your AWS service
   - Set up CNAME for API subdomain (api.draftdrop.app)

### SSL Certificates

- **Amplify**: Automatically provisions SSL
- **ECS/ALB**: Use AWS Certificate Manager
- **Elastic Beanstalk**: Configure in environment settings

### Monitoring

- Set up CloudWatch logs and alarms
- Monitor MongoDB Atlas performance
- Enable AWS X-Ray for tracing (optional)

### Scaling

- **Amplify**: Automatic scaling
- **ECS**: Configure auto-scaling policies
- **MongoDB Atlas**: Upgrade tier as needed

## Troubleshooting

### Build Fails

- Check Node version (should be 20)
- Verify all dependencies are in package.json
- Check build logs in GitHub Actions

### Server Won't Start

- Verify MongoDB connection string
- Check environment variables
- Review CloudWatch logs

### CORS Errors

- Ensure CLIENT_ORIGIN matches your domain
- Check API URL in client environment variables

### Database Connection Issues

- Whitelist AWS IPs in MongoDB Atlas
- Verify connection string format
- Check network ACLs and security groups

## Cost Estimates (Monthly)

### Option 1: Amplify + MongoDB Atlas

- Amplify: $5-15 (depends on usage)
- MongoDB Atlas Free Tier: $0
- Total: $5-15/month

### Option 2: ECS + MongoDB Atlas

- ECS (1 task): $10-20
- ALB: $16
- ECR storage: $1-5
- MongoDB Atlas Free Tier: $0
- Total: $27-41/month

## Security Checklist

- [ ] Change JWT_SECRET to strong random value
- [ ] Use MongoDB Atlas (not local MongoDB)
- [ ] Enable HTTPS/SSL
- [ ] Set up database backups
- [ ] Implement rate limiting (add in production)
- [ ] Review CORS settings
- [ ] Add request logging
- [ ] Set up monitoring and alerts
- [ ] Restrict MongoDB network access
- [ ] Use environment variables for all secrets

## Next Steps

1. Choose deployment option (recommend Amplify for simplicity)
2. Set up MongoDB Atlas
3. Configure GitHub secrets
4. Push to main branch to trigger deployment
5. Configure domain and SSL
6. Monitor first deployment
7. Test production application thoroughly

## Support

For AWS-specific issues, consult:

- [AWS Amplify Docs](https://docs.aws.amazon.com/amplify/)
- [AWS ECS Docs](https://docs.aws.amazon.com/ecs/)
- [MongoDB Atlas Docs](https://docs.atlas.mongodb.com/)
