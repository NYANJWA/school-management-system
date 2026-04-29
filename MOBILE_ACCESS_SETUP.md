# Mobile Access Setup Guide

## Current Setup
Your computer IP: `10.20.204.35`

## What Was Fixed

### 1. Server Configuration
- ✅ Server now listens on `0.0.0.0` (all network interfaces)
- ✅ CORS configured to accept requests from your IP
- ✅ Server accessible from network

### 2. Client Configuration
- ✅ Created `.env.development` with your IP
- ✅ Created API configuration file
- ✅ Created axios instance for API calls

## How to Start

### Step 1: Restart Server
```bash
# Kill existing processes
taskkill /F /IM node.exe

# Start server
cd server
npm start
```

You should see:
```
Server is running on port 5000
API available at http://localhost:5000/api
Network access: http://10.20.204.35:5000/api
```

### Step 2: Restart Client
```bash
# In new terminal
cd client
npm start
```

### Step 3: Access from Phone
1. **Connect phone to same WiFi** as your computer
2. **Open browser on phone**
3. **Go to**: `http://10.20.204.35:3000`
4. **Login and use the app!**

## Testing

### From Computer:
- Go to: `http://localhost:3000` ✅
- Should work as before

### From Phone:
- Go to: `http://10.20.204.35:3000` ✅
- Should now work!

## Troubleshooting

### Issue: Can't connect from phone

**Solution 1: Check Firewall**
```bash
# Allow ports through Windows Firewall
netsh advfirewall firewall add rule name="React Dev" dir=in action=allow protocol=TCP localport=3000
netsh advfirewall firewall add rule name="Node API" dir=in action=allow protocol=TCP localport=5000
```

**Solution 2: Verify same WiFi**
- Computer and phone must be on same network
- Check WiFi name on both devices

**Solution 3: Check IP address**
```bash
ipconfig
```
- Look for IPv4 Address
- Update `.env.development` if IP changed

### Issue: Login works but pages don't load

**Solution: Clear browser cache on phone**
- Open browser settings
- Clear cache and cookies
- Reload page

### Issue: API calls fail

**Check:**
1. Server is running: `http://10.20.204.35:5000/api/health`
2. Should return: `{"status":"OK","message":"School Management System API is running"}`

## Important Notes

### When Your IP Changes:
If your computer gets a new IP address:

1. **Find new IP:**
   ```bash
   ipconfig
   ```

2. **Update `.env.development`:**
   ```
   REACT_APP_API_URL=http://NEW_IP:5000
   ```

3. **Update `server/index.js`:**
   ```javascript
   console.log(`Network access: http://NEW_IP:${PORT}/api`);
   ```

4. **Restart both server and client**

### Security Note:
This setup is for **development/testing only**. For production:
- Use proper hosting (Railway, Render, etc.)
- Use HTTPS
- Use environment variables
- Don't expose development server to internet

## Quick Commands

### Start Everything:
```bash
# Terminal 1 - Server
cd server && npm start

# Terminal 2 - Client
cd client && npm start
```

### Check if accessible:
```bash
# From computer
curl http://localhost:5000/api/health

# From phone browser
http://10.20.204.35:5000/api/health
```

### Stop Everything:
```bash
taskkill /F /IM node.exe
```

## Access URLs

### From Computer:
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`

### From Phone (Same WiFi):
- Frontend: `http://10.20.204.35:3000`
- Backend: `http://10.20.204.35:5000`

## Next Steps

### For Better Mobile Experience:
1. **Responsive Design** - Already implemented ✅
2. **Touch Optimization** - Works on mobile ✅
3. **PWA** - Can add for app-like experience

### For Production Deployment:
1. **Deploy to Railway/Render** - Accessible from anywhere
2. **Get custom domain** - e.g., myschool.com
3. **HTTPS** - Secure connections
4. **Database backup** - Regular backups

## Need Help?

### Can't access from phone?
1. Verify both devices on same WiFi
2. Check firewall settings
3. Restart server and client
4. Try different browser on phone

### IP keeps changing?
- Set static IP on your computer
- Or use deployment (Railway/Render)

### Want permanent solution?
- Deploy to cloud hosting
- Access from anywhere with internet
- No need to keep computer running
