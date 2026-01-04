# DraftDrop Production Deployment - Complete Setup

## What's Been Configured

Your application is now fully configured for production deployment to AWS. Here's what's been set up:

### ✅ Build Configuration

- **Server TypeScript**: Compiles to `server/dist/` directory
- **Client Vite**: Builds to `client/dist/` directory
- **Root package.json**: Convenience scripts for building entire app
- **Production mode**: Server serves static client files when `NODE_ENV=production`

### ✅ Docker Configuration

- **Multi-stage Dockerfile**: Optimized production image
  - Stage 1: Builds client
  - Stage 2: Builds server
  - Stage 3: Creates minimal production image
- **docker-compose.yml**: Local testing with MongoDB
- **.dockerignore**: Excludes unnecessary files from image

### ✅ GitHub Actions CI/CD

- **Automated testing**: Runs on every push
- **Build pipeline**: Compiles client and server
- **Docker deployment**: Pushes images to AWS ECR
- **AWS Amplify deployment**: Alternative deployment option
- Located in [.github/workflows/deploy.yml](.github/workflows/deploy.yml)

### ✅ Environment Configuration

- **Root .env.example**: Template for all environment variables
- **Server .env.example**: Server-specific configuration
- **Client .env.example**: Client API URL configuration
- Never commit actual `.env` files (already in .gitignore)

### ✅ Documentation

- **DEPLOYMENT.md**: Complete deployment guide with AWS setup instructions
- **amplify.yml**: AWS Amplify build configuration

## Quick Start

### 1. Local Docker Test

```bash
# Create your .env file
cp server/.env.example server/.env
# Edit server/.env with your MongoDB connection string

# Build and run with Docker
docker-compose up --build

# Access at http://localhost:4000
```

### 2. Deploy to AWS (Recommended: Amplify)

#### Step 1: Set up MongoDB Atlas

1. Go to https://cloud.mongodb.com
2. Create a free cluster
3. Get your connection string
4. Whitelist IP: `0.0.0.0/0` (or specific AWS IPs)

#### Step 2: Create AWS Amplify App

1. Go to AWS Amplify Console
2. Click "New app" → "Host web app"
3. **Connect your GitHub repository** (select your repo and `main` branch)
4. Amplify will auto-detect the `amplify.yml` configuration
5. Click "Next" and then "Save and deploy"

#### Step 3: Configure Environment Variables

In Amplify Console → App Settings → Environment variables, add:

- `MONGO_URL` - Your MongoDB Atlas connection string
- `JWT_SECRET` - Generate with: `openssl rand -base64 32`
- `CLIENT_ORIGIN` - Your Amplify URL (e.g., `https://main.xxxxx.amplifyapp.com`)
- `NODE_ENV` - `production`

After adding environment variables, redeploy the app.

#### Step 4: Deploy

```bash
git add .
git commit -m "Ready for production deployment"
git push origin main
```

Amplify will automatically:

- Detect the push to main branch
- Run the build process
- Deploy to production
- Provide a live URL

**No GitHub Actions or AWS credentials needed!** Amplify handles everything through its native GitHub integration.

### Alternative: GitHub Actions Deployment (Optional)

If you want to use GitHub Actions for Docker/ECS deployment instead:

1. Create IAM user with these permissions:
   - `AmazonEC2ContainerRegistryPowerUser` (for ECR)
   - `AmazonECS_FullAccess` (for ECS)
2. Add to GitHub Secrets:
   - `AWS_ACCESS_KEY_ID`
   - `AWS_SECRET_ACCESS_KEY`
   - `AWS_REGION`
3. Push to main to trigger the workflow in `.github/workflows/deploy.yml`

## Available Scripts

### Root Level

```bash
npm run dev          # Start both client and server in development
npm run build        # Build both client and server for production
npm start            # Start production server
npm run lint         # Lint all workspaces
npm run test:run     # Run client tests
```

### Client (client/)

```bash
npm run dev          # Start Vite dev server (port 5173)
npm run build        # Build production bundle
npm run preview      # Preview production build
npm test             # Run tests with coverage
```

### Server (server/)

```bash
npm run dev          # Start development server with nodemon
npm run build        # Compile TypeScript to dist/
npm start            # Run production build from dist/
```

## Environment Variables Reference

### Production Server

```env
NODE_ENV=production
PORT=4000
MONGO_URL=mongodb+srv://user:pass@cluster.mongodb.net/draftdrop
JWT_SECRET=your-secure-random-string-min-32-characters
CLIENT_ORIGIN=https://draftdrop.app
```

### Production Client

```env
VITE_API_URL=https://api.draftdrop.app
```

## Deployment Options Comparison

### AWS Amplify ⭐ (Recommended)

**Best for:** Full-stack MERN apps, fast deployment, automatic scaling

- **Cost**: ~$5-15/month
- **Setup time**: 30 minutes
- **Pros**: Automatic SSL, CI/CD, easy scaling, managed infrastructure
- **Cons**: Less control over infrastructure

### AWS ECS with Docker

**Best for:** Enterprise apps, custom infrastructure needs

- **Cost**: ~$27-41/month
- **Setup time**: 2-3 hours
- **Pros**: Full control, containerized, highly scalable
- **Cons**: More complex setup, higher cost

### AWS Elastic Beanstalk

**Best for:** Traditional Node.js deployments

- **Cost**: ~$20-30/month
- **Setup time**: 1-2 hours
- **Pros**: Easy Node.js deployment, managed platform
- **Cons**: Less flexibility than ECS

## Monitoring & Debugging

### Check Deployment Status

- **GitHub Actions**: Repo → Actions tab
- **AWS Amplify**: Amplify Console → App → Deployments
- **Docker**: `docker-compose logs -f`

### Common Issues

#### Build Fails

```bash
# Locally test the build
npm run build

# Check TypeScript compilation
cd server && npm run build
cd ../client && npm run build
```

#### Database Connection Issues

- Verify MongoDB Atlas connection string format
- Check IP whitelist in MongoDB Atlas
- Ensure connection string is URL-encoded

#### CORS Errors

- Verify `CLIENT_ORIGIN` matches your domain
- Check `VITE_API_URL` in client environment

## Security Checklist

Before going live:

- [ ] Change `JWT_SECRET` to strong random value (use `openssl rand -base64 32`)
- [ ] Set up MongoDB Atlas (not local MongoDB)
- [ ] Enable HTTPS/SSL (automatic with Amplify)
- [ ] Review environment variables (no secrets in code)
- [ ] Set up database backups in MongoDB Atlas
- [ ] Configure CORS properly (`CLIENT_ORIGIN`)
- [ ] Add rate limiting (TODO: add to production middleware)
- [ ] Set up CloudWatch logging
- [ ] Enable MongoDB Atlas alerts
- [ ] Review IAM permissions (AWS)

## Next Steps

1. **Test locally with Docker**: `docker-compose up --build`
2. **Set up MongoDB Atlas**: Free tier is fine for testing
3. **Create AWS account**: If you don't have one
4. **Configure GitHub secrets**: As described above
5. **Create Amplify app**: Connect to your repo
6. **Push to main**: Triggers automatic deployment
7. **Configure domain**: Point `draftdrop.app` to Amplify
8. **Monitor deployment**: Watch GitHub Actions and Amplify console
9. **Test production**: Thoroughly test all features
10. **Set up monitoring**: CloudWatch logs and alerts

## Files Created

- [.env.example](.env.example) - Root environment template
- [server/.env.example](server/.env.example) - Server environment template
- [client/.env.example](client/.env.example) - Client environment template
- [Dockerfile](Dockerfile) - Multi-stage Docker build
- [.dockerignore](.dockerignore) - Docker ignore rules
- [docker-compose.yml](docker-compose.yml) - Local Docker setup
- [.github/workflows/deploy.yml](.github/workflows/deploy.yml) - CI/CD pipeline
- [amplify.yml](amplify.yml) - AWS Amplify configuration
- [DEPLOYMENT.md](DEPLOYMENT.md) - Detailed deployment guide

## Resources

- [AWS Amplify Docs](https://docs.aws.amazon.com/amplify/)
- [MongoDB Atlas Setup](https://docs.atlas.mongodb.com/getting-started/)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [GitHub Actions Docs](https://docs.github.com/en/actions)

---

**Ready to deploy!** Start with local Docker testing, then proceed to AWS Amplify for the easiest path to production.
