# Deployment Guide

This guide covers deploying both the backend and frontend to production environments.

## 🚀 Backend Deployment Options

### Option 1: Railway (Recommended - Easiest)

Railway provides free PostgreSQL and automatic deployments from GitHub.

1. **Create Railway Account**
   - Visit [railway.app](https://railway.app)
   - Sign up with GitHub

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository
   - Select `backend` as root directory

3. **Add PostgreSQL Database**
   - Click "+ New"
   - Select "Database" → "PostgreSQL"
   - Railway will automatically set DATABASE_URL

4. **Configure Environment Variables**
   ```
   JWT_SECRET=your-production-secret-min-32-chars
   JWT_EXPIRATION=24h
   NODE_ENV=production
   PORT=3000
   ```

5. **Configure Build Settings**
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
   - Root Directory: `/backend`

6. **Deploy**
   - Railway auto-deploys on git push
   - Get your backend URL: `https://your-app.railway.app`

7. **Seed Production Database**
   ```bash
   railway run npm run seed
   ```

### Option 2: Render

1. **Create Render Account**
   - Visit [render.com](https://render.com)
   - Sign up with GitHub

2. **Create PostgreSQL Database**
   - Click "New +"
   - Select "PostgreSQL"
   - Choose free tier
   - Note the Internal Database URL

3. **Create Web Service**
   - Click "New +"
   - Select "Web Service"
   - Connect your GitHub repo
   - Root Directory: `backend`
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`

4. **Environment Variables**
   ```
   DATABASE_URL=<from-render-postgres>
   JWT_SECRET=your-production-secret
   JWT_EXPIRATION=24h
   NODE_ENV=production
   PORT=3000
   ```

5. **Deploy**
   - Render auto-deploys on push
   - First deploy takes ~5 minutes

### Option 3: Heroku

```bash
# Install Heroku CLI
brew install heroku/brew/heroku

# Login
heroku login

# Create app
heroku create your-app-name

# Add PostgreSQL
heroku addons:create heroku-postgresql:mini

# Set environment variables
heroku config:set JWT_SECRET=your-secret
heroku config:set JWT_EXPIRATION=24h
heroku config:set NODE_ENV=production

# Deploy
git subtree push --prefix backend heroku main

# Seed database
heroku run npm run seed
```

## 🌐 Frontend Deployment Options

### Option 1: Vercel (Recommended - Best for React)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Configure for Production**
   
   Update `frontend/.env.production`:
   ```env
   VITE_API_URL=https://your-backend.railway.app/api
   ```

3. **Deploy**
   ```bash
   cd frontend
   vercel
   ```

4. **Configure Vercel Project**
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

5. **Environment Variables in Vercel Dashboard**
   - Add `VITE_API_URL` with your backend URL

6. **Custom Domain (Optional)**
   - Go to Vercel dashboard → Settings → Domains
   - Add your custom domain

### Option 2: Netlify

1. **Install Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **Configure `frontend/netlify.toml`**
   ```toml
   [build]
     command = "npm run build"
     publish = "dist"
   
   [[redirects]]
     from = "/*"
     to = "/index.html"
     status = 200
   
   [build.environment]
     NODE_VERSION = "18"
   ```

3. **Deploy**
   ```bash
   cd frontend
   netlify deploy --prod
   ```

4. **Set Environment Variables**
   ```bash
   netlify env:set VITE_API_URL https://your-backend.railway.app/api
   ```

### Option 3: GitHub Pages (Static Only)

GitHub Pages is free but doesn't support server-side features.

```bash
cd frontend
npm install -D gh-pages

# Add to package.json
"homepage": "https://yourusername.github.io/Incubyte",
"scripts": {
  "predeploy": "npm run build",
  "deploy": "gh-pages -d dist"
}

# Deploy
npm run deploy
```

## 🔒 Production Security Checklist

### Backend

- [ ] Change JWT_SECRET to strong random value (min 32 characters)
- [ ] Set NODE_ENV=production
- [ ] Enable HTTPS only
- [ ] Configure CORS to allow only your frontend domain
- [ ] Set secure cookie flags if using cookies
- [ ] Enable rate limiting (already configured)
- [ ] Review and restrict database permissions
- [ ] Set up automated backups for PostgreSQL
- [ ] Configure error logging (Sentry, LogRocket)
- [ ] Remove or protect seed endpoints
- [ ] Set up monitoring (UptimeRobot, Pingdom)

### Frontend

- [ ] Set VITE_API_URL to production backend
- [ ] Enable HTTPS
- [ ] Configure CSP headers
- [ ] Minify and optimize assets (Vite does this)
- [ ] Set up CDN for static assets (optional)
- [ ] Configure error tracking (Sentry)
- [ ] Test on multiple devices/browsers
- [ ] Enable gzip compression
- [ ] Set appropriate cache headers

## 📊 Monitoring & Maintenance

### Database Backups

**Railway:**
```bash
railway run pg_dump $DATABASE_URL > backup.sql
```

**Render:**
- Automatic daily backups on paid plans
- Manual: Use connection string with pg_dump

**Heroku:**
```bash
heroku pg:backups:capture
heroku pg:backups:download
```

### View Logs

**Railway:**
```bash
railway logs
```

**Render:**
- View in dashboard → Logs tab

**Heroku:**
```bash
heroku logs --tail
```

### Performance Monitoring

1. **Backend Performance**
   - Add New Relic or Datadog
   - Monitor response times
   - Track database query performance
   - Set up alerts for errors

2. **Frontend Performance**
   - Google Lighthouse scores
   - Web Vitals tracking
   - Bundle size monitoring
   - User experience metrics

## 🔄 CI/CD Pipeline (GitHub Actions)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  test-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - name: Install dependencies
        run: cd backend && npm install
      - name: Run tests
        run: cd backend && npm test

  test-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - name: Install dependencies
        run: cd frontend && npm install
      - name: Build
        run: cd frontend && npm run build

  deploy:
    needs: [test-backend, test-frontend]
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Railway
        run: echo "Railway auto-deploys from GitHub"
      - name: Deploy to Vercel
        run: |
          cd frontend
          npx vercel --prod --token=${{ secrets.VERCEL_TOKEN }}
```

## 🌍 Custom Domain Setup

### Backend (Railway)

1. Go to Railway dashboard → Settings
2. Click "Generate Domain" or "Custom Domain"
3. Add CNAME record in your DNS:
   - Type: CNAME
   - Name: api
   - Value: your-app.railway.app

### Frontend (Vercel)

1. Go to Vercel dashboard → Settings → Domains
2. Add your domain
3. Add DNS records:
   - Type: A
   - Name: @
   - Value: 76.76.21.21
   
   OR
   
   - Type: CNAME
   - Name: www
   - Value: cname.vercel-dns.com

## 💰 Cost Estimates

### Free Tier (Good for MVP/Portfolio)

| Service | Plan | Backend | Frontend | Database |
|---------|------|---------|----------|----------|
| Railway + Vercel | Free | ✅ 500 hours/month | ✅ Unlimited | ✅ 5GB storage |
| Render + Netlify | Free | ✅ 750 hours/month | ✅ 100GB bandwidth | ✅ Limited |
| Heroku + Vercel | Free | ❌ Deprecated | ✅ Unlimited | ❌ Requires paid |

### Production Tier (~$15-25/month)

- Railway Hobby: $5/month (backend + DB)
- Vercel Pro: $20/month (frontend, optional)
- Domain: $12/year

## 🚨 Troubleshooting

### Backend not connecting to database
1. Check DATABASE_URL is set correctly
2. Verify database is running
3. Check firewall rules
4. Test with `npm run seed`

### CORS errors in production
1. Update backend CORS config:
   ```typescript
   app.use(cors({
     origin: process.env.FRONTEND_URL || 'https://your-frontend.vercel.app',
     credentials: true
   }));
   ```

### Frontend 404 errors on refresh
1. Add rewrite rules to hosting config
2. Vercel: Add `vercel.json`:
   ```json
   {
     "rewrites": [{ "source": "/(.*)", "destination": "/" }]
   }
   ```

### Build failures
1. Check Node version matches (18+)
2. Clear cache and reinstall dependencies
3. Check environment variables are set
4. Review build logs for specific errors

## 📝 Post-Deployment Checklist

- [ ] Backend health endpoint returns 200
- [ ] Database migrations ran successfully
- [ ] Seed data loaded (if applicable)
- [ ] Frontend loads without errors
- [ ] Authentication works (login/register)
- [ ] Can create/view/book events
- [ ] API calls work from frontend to backend
- [ ] All environment variables set correctly
- [ ] HTTPS enabled on both frontend and backend
- [ ] Error tracking configured
- [ ] Performance monitoring set up
- [ ] Backups configured
- [ ] Team has access to dashboards
- [ ] Documentation updated with URLs

## 🎉 You're Live!

Share your demo:
- Frontend: https://your-app.vercel.app
- Backend API: https://your-api.railway.app/api
- Demo credentials in README

Monitor performance, gather feedback, and iterate!
