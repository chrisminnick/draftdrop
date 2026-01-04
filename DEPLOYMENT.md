# DraftDrop Deployment Guide

## Prerequisites

Before deploying to AWS, you need:

1. **MongoDB Atlas Account** (Free tier available)

   - Create a cluster at https://cloud.mongodb.com
   - Get your connection string
   - Whitelist AWS IP addresses or use 0.0.0.0/0 for all IPs

2. **AWS Account**

   - IAM user with programmatic access
   - Permissions for ECR, ECS, or Amplify

3. **GitHub Secrets** (Settings → Secrets and variables → Actions)
   - `AWS_ACCESS_KEY_ID` - Your AWS access key
   - `AWS_SECRET_ACCESS_KEY` - Your AWS secret key
   - `AWS_REGION` - Your AWS region (e.g., us-east-1)
   - `VITE_API_URL` - Production API URL (e.g., https://api.draftdrop.app)
   - `AMPLIFY_APP_ID` - (If using Amplify)

## Deployment Options

### Option 1: AWS Amplify (Recommended for MERN stack)

**Pros:**

- Simplest deployment for full-stack apps
- Automatic SSL certificates
- Built-in CI/CD
- Easy scaling

**Steps:**

1. Create an Amplify app in AWS Console
2. Connect your GitHub repository
3. Configure build settings (use the GitHub Actions workflow)
4. Set environment variables in Amplify Console:
   - `MONGO_URL` - Your MongoDB Atlas connection string
   - `JWT_SECRET` - A secure random string
   - `CLIENT_ORIGIN` - Your domain (e.g., https://draftdrop.app)
   - `NODE_ENV` - production

### Option 2: AWS ECS with Docker

**Pros:**

- Full control over infrastructure
- Containerized deployment
- Better for complex applications

**Steps:**

1. Create ECR repository: `aws ecr create-repository --repository-name draftdrop`
2. Create ECS cluster
3. Define ECS task definition
4. Create ECS service
5. Set up Application Load Balancer
6. GitHub Actions will automatically push images and deploy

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
