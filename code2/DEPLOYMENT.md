# Deployment Guide

This guide covers deploying the BEED TNA Clustering System to production.

## Production Environment Setup

### 1. Server Requirements

- **Node.js**: v14 or higher
- **MongoDB**: v4.4 or higher
- **Memory**: Minimum 2GB RAM
- **Storage**: At least 10GB free space
- **OS**: Linux (Ubuntu 20.04+ recommended) or Windows Server

### 2. Environment Configuration

Create a production `.env` file in the server directory:

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://your-mongodb-connection-string
JWT_SECRET=your-super-secure-jwt-secret-key
JWT_EXPIRE=7d
```

### 3. Database Setup

#### MongoDB Atlas (Recommended for production)

1. Create a MongoDB Atlas account
2. Create a new cluster
3. Get your connection string
4. Update `MONGODB_URI` in your `.env` file

#### Self-hosted MongoDB

1. Install MongoDB on your server
2. Configure authentication and security
3. Update `MONGODB_URI` in your `.env` file

### 4. Application Deployment

#### Option A: PM2 Process Manager (Recommended)

1. **Install PM2 globally:**
   ```bash
   npm install -g pm2
   ```

2. **Build the frontend:**
   ```bash
   cd client
   npm run build
   cd ..
   ```

3. **Create PM2 ecosystem file:**
   ```javascript
   // ecosystem.config.js
   module.exports = {
     apps: [{
       name: 'beed-tna-api',
       script: 'server/index.js',
       instances: 'max',
       exec_mode: 'cluster',
       env: {
         NODE_ENV: 'production',
         PORT: 5000
       }
     }]
   };
   ```

4. **Start the application:**
   ```bash
   pm2 start ecosystem.config.js
   pm2 save
   pm2 startup
   ```

#### Option B: Docker Deployment

1. **Create Dockerfile:**
   ```dockerfile
   FROM node:16-alpine
   
   WORKDIR /app
   
   # Copy package files
   COPY package*.json ./
   COPY client/package*.json ./client/
   
   # Install dependencies
   RUN npm install
   RUN cd client && npm install && npm run build
   
   # Copy source code
   COPY . .
   
   EXPOSE 5000
   
   CMD ["npm", "run", "server"]
   ```

2. **Create docker-compose.yml:**
   ```yaml
   version: '3.8'
   services:
     app:
       build: .
       ports:
         - "5000:5000"
       environment:
         - NODE_ENV=production
         - MONGODB_URI=mongodb://mongo:27017/beed-tna-system
       depends_on:
         - mongo
     
     mongo:
       image: mongo:4.4
       ports:
         - "27017:27017"
       volumes:
         - mongo_data:/data/db
   
   volumes:
     mongo_data:
   ```

3. **Deploy with Docker:**
   ```bash
   docker-compose up -d
   ```

### 5. Web Server Configuration

#### Nginx Configuration

Create `/etc/nginx/sites-available/beed-tna`:

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/beed-tna /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### Apache Configuration

Create virtual host configuration:

```apache
<VirtualHost *:80>
    ServerName your-domain.com
    DocumentRoot /path/to/your/app
    
    ProxyPreserveHost On
    ProxyPass / http://localhost:5000/
    ProxyPassReverse / http://localhost:5000/
</VirtualHost>
```

### 6. SSL Certificate (Recommended)

#### Using Let's Encrypt with Certbot

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### 7. Security Considerations

1. **Firewall Configuration:**
   ```bash
   sudo ufw allow 22    # SSH
   sudo ufw allow 80    # HTTP
   sudo ufw allow 443   # HTTPS
   sudo ufw enable
   ```

2. **Update JWT Secret:**
   - Generate a strong, random JWT secret
   - Update the `JWT_SECRET` in your `.env` file

3. **Database Security:**
   - Enable MongoDB authentication
   - Use strong passwords
   - Restrict database access by IP

4. **Application Security:**
   - Keep dependencies updated
   - Use environment variables for sensitive data
   - Implement rate limiting
   - Add CORS configuration for production

### 8. Monitoring and Maintenance

#### PM2 Monitoring

```bash
pm2 monit
pm2 logs
pm2 restart all
```

#### Log Management

Set up log rotation:

```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 30
```

#### Backup Strategy

1. **Database Backup:**
   ```bash
   mongodump --uri="mongodb://your-connection-string" --out=/backup/path
   ```

2. **Application Backup:**
   - Regular backups of uploaded files
   - Configuration file backups

### 9. Performance Optimization

1. **Enable Gzip Compression:**
   ```javascript
   const compression = require('compression');
   app.use(compression());
   ```

2. **Database Indexing:**
   ```javascript
   // Add indexes for frequently queried fields
   db.users.createIndex({ "email": 1 });
   db.assessments.createIndex({ "userId": 1 });
   ```

3. **Caching:**
   - Implement Redis for session storage
   - Cache frequently accessed data

### 10. Troubleshooting

#### Common Issues

1. **Port Already in Use:**
   ```bash
   sudo lsof -i :5000
   sudo kill -9 PID
   ```

2. **MongoDB Connection Issues:**
   - Check connection string
   - Verify MongoDB is running
   - Check firewall settings

3. **Memory Issues:**
   - Monitor memory usage with `htop`
   - Restart PM2 processes if needed

#### Logs Location

- Application logs: `~/.pm2/logs/`
- Nginx logs: `/var/log/nginx/`
- MongoDB logs: `/var/log/mongodb/`

### 11. Updates and Maintenance

1. **Application Updates:**
   ```bash
   git pull origin main
   npm install
   cd client && npm install && npm run build
   pm2 restart all
   ```

2. **Database Migrations:**
   - Test migrations on staging environment first
   - Backup database before major updates

3. **Security Updates:**
   - Regular security audits
   - Update dependencies regularly
   - Monitor security advisories

## Support

For deployment support and questions, contact the development team or refer to the main README.md file.
