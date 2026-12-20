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

### 2. Deploy to AWS

**Important:** AWS Amplify is designed for static sites and serverless functions. For DraftDrop's persistent Express server, use one of these better options:

#### Option A: AWS Elastic Beanstalk (Recommended - Easiest for MERN)

**Best for:** Traditional Node.js servers with MongoDB

1. Install EB CLI: `pip install awsebcli`
2. Initialize: `eb init -p node.js draftdrop`
3. Create environment: `eb create draftdrop-prod`
4. Set environment variables in EB Console:
   - `MONGO_URL`, `JWT_SECRET`, `CLIENT_ORIGIN`, `NODE_ENV`
5. Deploy: `eb deploy`

**Cost:** ~$20-30/month (t3.micro instance)

#### Option B: Docker on AWS ECS (Production-Ready)

**Best for:** Scalable containerized deployments

1. Build and test locally: `docker-compose up --build`
2. Push to ECR (Elastic Container Registry)
3. Create ECS cluster and service
4. Use the GitHub Actions workflow for automated deployments

**Cost:** ~$27-41/month

#### Option C: Platform.sh or Railway (Simplest)

**Best for:** Quick deployment without AWS complexity

- **Railway.app**: Connect GitHub, auto-deploy, built-in MongoDB
- **Platform.sh**: MERN-optimized hosting
- **Render.com**: Free tier available

**Cost:** Free to $20/month

### Step 1: Set up MongoDB Atlas

1. Go to https://cloud.mongodb.com
2. Create a free cluster
3. Get your connection string
4. Whitelist IP: `0.0.0.0/0` (all IPs) for development

## Deploy to Railway (Recommended) 🚀

Railway is the simplest and fastest way to deploy your MERN stack. Here's the complete step-by-step guide:

### Step 1: Create Railway Account

1. Go to [railway.app](https://railway.app)
2. Click "Login" and sign in with your GitHub account
3. Authorize Railway to access your repositories

### Step 2: Create New Project

1. Click "New Project"
2. Select "Deploy from GitHub repo"
3. Choose `chrisminnick/draftdrop` from the list
4. **Important:** Railway will detect the monorepo and create separate services for `client` and `server`
5. **Delete the client service** - we only need the server (which serves the built client files)
   - Click on the "client" service
   - Go to "Settings" tab at the bottom
   - Click "Remove Service from Project" → Confirm

You should only have one service running (the server).

### Step 3: Configure Root Directory (Important!)

Since Railway created the service, we need to tell it to build from the root:

1. Click on your server service
2. Go to "Settings" tab
3. Scroll to "Service" section
4. Set **Root Directory** to `/` (or leave blank)
5. This ensures Railway can access the workspace root for `npm run build`

### Step 4: Add MongoDB Database

1. In your Railway project dashboard, click "+ New"
2. Select "Database" → "Add MongoDB"
3. Railway will provision a MongoDB instance
4. Click on the MongoDB service to see connection details

### Step 5: Configure Environment Variables

1. Click on your server service (not the database)
2. Go to "Variables" tab
3. Click "+ New Variable" and add these:

```
MONGO_URL=mongodb://mongo:PASSWORD@mongodb.railway.internal:27017
JWT_SECRET=<generate-with-openssl-rand-base64-32>
NODE_ENV=production
PORT=4000
```

**Important:** For `MONGO_URL`:

- Click on your MongoDB service
- Go to "Connect" tab
- Copy the "Private URL" (it will be `mongodb://mongo:...@mongodb.railway.internal:27017`)
- Or use the "Reference" feature: `${{MongoDB.MONGO_URL}}`

**Generate JWT_SECRET:**

```bash
openssl rand -base64 32
```

### Step 6: Configure Build and Start Commands

Railway should auto-detect these, but verify and update if needed:

1. In your server service, go to "Settings" tab
2. Scroll to "Build" section
3. Set these commands:
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `npm start --workspace server`
   - **Install Command:** `npm ci` (default is fine)
4. Make sure **Root Directory** is set to `/` or blank (not `/server`)

These commands ensure:

- Dependencies are installed for the entire workspace
- Both client and server are built
- Only the server is started (which serves the client files)

### Step 7: Set Up Custom Domain

1. In your **server service** (the one that's running), go to "Settings" tab
2. Scroll to "Networking" section
3. Click "Generate Domain" (gets you a free `.up.railway.app` domain first)
4. Test that your app works on the Railway domain
5. Once working, click "Custom Domain"
6. Enter `draftdrop.app`
7. Railway will provide DNS records

### Step 8: Configure Namecheap DNS

1. Log into Namecheap → Domain List → Manage (draftdrop.app)
2. Go to "Advanced DNS" tab
3. Add Railway's provided records. Railway will show you exactly what to add, typically:

```
Type: CNAME
Host: @
Value: <your-service-name>.up.railway.app (Railway will provide this)
TTL: Automatic

Type: CNAME
Host: www
Value: <your-service-name>.up.railway.app
TTL: Automatic
```

**Note:** Use the exact domain Railway provides in the custom domain setup.
TTL: Automatic

````

Railway automatically provisions SSL certificates for custom domains.

### Step 8: Update CLIENT_ORIGIN

After your domain is working:

1. Go back to Railway → Your app service → Variables
2. Update `CLIENT_ORIGIN` to `https://draftdrop.app`
3. Railway will automatically redeploy

### Step 9: Create Admin User

Once deployed, create an admin user in Railway's MongoDB:

1. In Railway, click on MongoDB service
2. Go to "Data" tab (or use MongoDB shell)
3. Or SSH into your app and run:

```bash
# This will be done through Railway's terminal or after first signup
````

Alternatively, sign up through your app first, then update the user role:

```javascript
// In Railway MongoDB shell
db.users.updateOne(
  { email: 'your-email@example.com' },
  { $set: { role: 'admin' } }
);
```

In the admin dashboard, use **Change password** beside any user (including
your own account) to set a new password. This invalidates outstanding password
reset links, but does not sign out existing sessions.

### Automatic Deployments

Every time you push to `main` branch on GitHub, Railway automatically:

- Pulls the latest code
- Runs `npm run build`
- Restarts the server
- Zero downtime deployment

### Monitor Your Deployment

In Railway dashboard:

- **Deployments** tab: See build logs and deployment history
- **Metrics** tab: Monitor CPU, memory, and network usage
- **Logs** tab: View real-time application logs

### Costs

- **Free tier:** $5 free credits/month (good for testing)
- **Hobby plan:** $5/month (for production)
- **Pro plan:** $20/month (for scaling)

MongoDB on Railway: Included in your plan

---

## Alternative: Deploy with AWS Elastic Beanstalk

If you prefer AWS deployment:

```bash
# Install EB CLI
pip install awsebcli

# Initialize (one-time setup)
eb init -p node.js-20 draftdrop --region us-east-1

# Create environment
eb create draftdrop-prod

# Set environment variables
eb setenv MONGO_URL="your-mongodb-url" JWT_SECRET="your-secret" NODE_ENV="production" CLIENT_ORIGIN="http://draftdrop-prod.us-east-1.elasticbeanstalk.com"

# Deploy
eb deploy

# Open in browser
eb open
```

## Deploy with Docker (ECS/ECR)

Use the GitHub Actions workflow in `.github/workflows/deploy.yml`:

1. Create IAM user with these permissions:
   - `AmazonEC2ContainerRegistryPowerUser` (for ECR)
   - `AmazonECS_FullAccess` (for ECS)
2. Add to GitHub Secrets:
   - `AWS_ACCESS_KEY_ID`
   - `AWS_SECRET_ACCESS_KEY`
   - `AWS_REGION`
3. Set up ECS cluster and service in AWS Console
4. Push to main to trigger deployment
   - `AmazonECS_FullAccess` (for ECS)
5. Add to GitHub Secrets:
   - `AWS_ACCESS_KEY_ID`
   - `AWS_SECRET_ACCESS_KEY`
   - `AWS_REGION`
6. Push to main to trigger the workflow in `.github/workflows/deploy.yml`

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
