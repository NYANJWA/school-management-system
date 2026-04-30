# How to Start the School Management System

## The Problem
You're getting "Network Error" because the **backend server is not running**. The frontend (React) is running on port 3000, but it needs the backend (Node.js/Express) running on port 5000.

## Solution: Start Both Servers

### Option 1: Start Both Servers Together (RECOMMENDED)
Open a terminal in the project root folder and run:
```bash
npm run dev
```

This will start:
- ✅ Backend server on `http://localhost:5000`
- ✅ Frontend React app on `http://localhost:3000`

### Option 2: Start Servers Separately

#### Terminal 1 - Backend Server:
```bash
npm run server
```
Wait until you see: `Server running on port 5000`

#### Terminal 2 - Frontend React App:
```bash
npm run client
```
Wait until you see: `webpack compiled successfully`

## Verify Servers Are Running

### Check Backend (Port 5000):
Open your browser and go to:
```
http://localhost:5000/api/dashboard/test
```

You should see:
```json
{
  "success": true,
  "data": {
    "totalStudents": 1,
    "totalTeachers": 1,
    "totalClasses": 12
  },
  "message": "Database is working!"
}
```

### Check Frontend (Port 3000):
Your browser should automatically open:
```
http://localhost:3000
```

## Troubleshooting

### Error: "Port 5000 is already in use"
Kill the process using port 5000:
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID_NUMBER> /F

# Or use this PowerShell command
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process -Force
```

### Error: "Port 3000 is already in use"
Kill the process using port 3000:
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F

# Or use this PowerShell command
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process -Force
```

### Error: "Cannot find module"
Install dependencies:
```bash
# Install root dependencies (backend)
npm install

# Install client dependencies (frontend)
cd client
npm install
cd ..
```

### Error: "africastalking module not found"
Install the SMS package:
```bash
npm install africastalking
```

## What Happens After Starting

1. **Backend Server (Port 5000)**:
   - Connects to SQLite database (`database/school.db`)
   - Provides REST API endpoints
   - Handles authentication, students, teachers, classes, etc.

2. **Frontend React App (Port 3000)**:
   - Serves the web interface
   - Proxies API requests to port 5000
   - Displays the admin dashboard, login, etc.

## Expected Console Output

### Backend Console:
```
Server running on port 5000
Database connected successfully
```

### Frontend Console:
```
webpack compiled successfully
Compiled successfully!

You can now view school-management-client in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.x.x:3000
```

## After Servers Start

1. Open browser: `http://localhost:3000`
2. Login as admin
3. Navigate to Admin Dashboard
4. You should now see:
   - ✅ 1 Total Students
   - ✅ 1 Total Teachers
   - ✅ 12 Total Classes

## Keep Servers Running

**IMPORTANT**: Keep both terminal windows open while using the application. Closing them will stop the servers.

## Stop Servers

Press `Ctrl + C` in each terminal window to stop the servers.

## Quick Reference

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start both servers together |
| `npm run server` | Start backend only (port 5000) |
| `npm run client` | Start frontend only (port 3000) |
| `npm install` | Install backend dependencies |
| `cd client && npm install` | Install frontend dependencies |
| `npm run install-all` | Install all dependencies (backend + frontend) |

## Current Status

- ✅ Debug section removed from AdminDashboard
- ✅ Error alert removed (only console logging)
- ✅ Refresh button added to dashboard
- ✅ Backend API working correctly
- ✅ Frontend component fixed
- ❌ **Backend server NOT running** ← This is why you see "Network Error"

## Next Step

**Run this command now:**
```bash
npm run dev
```

Then refresh your browser and the dashboard should display the correct data!
