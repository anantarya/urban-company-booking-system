# Urban Company Booking System - Deployment Guide

This guide provides multiple deployment options for the Urban Company Booking Management System.

## Prerequisites

- Node.js 18+
- MySQL database (Railway MySQL already configured)
- PM2 (for production process management)
- Docker (for containerized deployment)

## Option 1: Local Development Deployment

### 1. Start Both Services
```bash
# Install dependencies (if not done already)
npm run install-all

# Start both frontend and backend in development mode
npm run dev
```

This will start:
- Backend API server on http://localhost:3001
- Frontend React app on http://localhost:3000

## Option 2: Production Deployment (PM2)

### 1. Install PM2 globally
```bash
npm install -g pm2
```

### 2. Build the applications
```bash
npm run build
```

### 3. Create PM2 ecosystem file
```bash
# The ecosystem.config.js file is already created for you
```

### 4. Start with PM2
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### 5. Monitor processes
```bash
pm2 monit
pm2 status
```

## Option 3: Docker Deployment

### Prerequisites: Install Docker
1. **macOS**: Download Docker Desktop from https://www.docker.com/products/docker-desktop
2. **Linux**: Follow the official installation guide for your distribution
3. **Windows**: Download Docker Desktop from the official website

### After Docker Installation:

### 1. Build and run with Docker Compose
```bash
docker-compose up --build -d
```

### 2. Check container status
```bash
docker-compose ps
docker-compose logs
```

### 3. Stop containers
```bash
docker-compose down
```

## Option 4: Manual Production Deployment

### Backend Deployment
```bash
cd backend
# Set production environment
export NODE_ENV=production
# Start the backend server
npm run start:prod
```

### Frontend Deployment
```bash
cd frontend
# Install a static file server
npm install -g serve
# Serve the built React app
serve -s build -p 3000
```

## Option 5: Cloud Deployment

### Heroku Deployment
1. Create a Heroku app
2. Set environment variables in Heroku dashboard
3. Deploy using Git or Heroku CLI

### Railway Deployment
1. Connect your GitHub repository to Railway
2. Set environment variables
3. Deploy automatically

### Vercel (Frontend Only)
1. Connect your GitHub repository to Vercel
2. Set the build command to `npm run build`
3. Set the output directory to `build`

### DigitalOcean App Platform
1. Create a new app from your GitHub repository
2. Configure build and run commands
3. Set environment variables

## Environment Configuration

### Backend Environment Variables
```bash
# Required for production
DATABASE_URL=mysql://root:wvtpwHvGXbJmhNAaWNtpyTVnhQiyFYkK@mainline.proxy.rlwy.net:22119/railway
DB_HOST=mainline.proxy.rlwy.net
DB_PORT=22119
DB_USERNAME=root
DB_PASSWORD=wvtpwHvGXbJmhNAaWNtpyTVnhQiyFYkK
DB_NAME=railway
PORT=3001
NODE_ENV=production
JWT_SECRET=urban-company-production-jwt-secret-key-2024-secure
WS_PORT=3002
FRONTEND_URL=http://localhost:3000
```

### Frontend Environment Variables
```bash
REACT_APP_API_URL=http://localhost:3001/api
REACT_APP_WS_URL=ws://localhost:3001
REACT_APP_ENV=production
GENERATE_SOURCEMAP=false
```

## Health Checks

### Backend Health Check
```bash
curl http://localhost:3001/health
```

### Frontend Health Check
```bash
curl http://localhost:3000
```

## SSL/HTTPS Configuration (Production)

For production deployments, consider:
1. Using a reverse proxy (nginx)
2. SSL certificates (Let's Encrypt)
3. CDN for static assets
4. Load balancing for high availability

## Monitoring and Logging

### PM2 Monitoring
```bash
pm2 monit
pm2 logs
```

### Docker Monitoring
```bash
docker-compose logs -f
docker stats
```

## Backup and Recovery

### Database Backup
```bash
# MySQL backup
mysqldump -h mainline.proxy.rlwy.net -P 22119 -u root -p railway > backup.sql
```

### Application Backup
- Backup application code from version control
- Backup environment configuration files
- Backup any uploaded files or assets

## Scaling Considerations

For high-traffic deployments:
1. Use a load balancer (nginx, HAProxy)
2. Scale backend horizontally with PM2 cluster mode
3. Use Redis for session storage and caching
4. Implement database connection pooling
5. Use CDN for static assets

## Security Checklist

- [ ] Change default JWT secret
- [ ] Use environment variables for sensitive data
- [ ] Enable HTTPS in production
- [ ] Configure CORS properly
- [ ] Use rate limiting
- [ ] Regular security updates
- [ ] Monitor for vulnerabilities

## Troubleshooting

### Common Issues:
1. **Database connection failed**: Check Railway MySQL credentials
2. **CORS errors**: Verify FRONTEND_URL in backend configuration
3. **Build failures**: Ensure all dependencies are installed
4. **Port conflicts**: Check if ports 3000/3001 are available

### Logs Location:
- PM2 logs: `~/.pm2/logs/`
- Docker logs: `docker-compose logs`
- Application logs: Check console output

---

## Quick Start Commands

### Development:
```bash
npm run install-all
npm run dev
```

### Production with PM2:
```bash
npm run build
pm2 start ecosystem.config.js
```

### Production with Docker:
```bash
docker-compose up --build -d
```

Choose the deployment option that best fits your infrastructure and requirements!
