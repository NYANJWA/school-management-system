# Quick Start Guide - School Management System

## Starting the Application

### Method 1: Using npm run dev (Recommended)
```bash
npm run dev
```
This starts both the backend server (port 5000) and frontend client (port 3000) simultaneously.

### Method 2: Starting Separately

**Terminal 1 - Backend Server:**
```bash
npm run server
```

**Terminal 2 - Frontend Client:**
```bash
npm run client
```

## Common Issues & Solutions

### Issue 1: Port 5000 Already in Use
**Error:** `EADDRINUSE: address already in use :::5000`

**Solution:**
```bash
taskkill /F /IM node.exe
npm run dev
```

### Issue 2: PowerShell Script Execution Disabled
**Error:** `running scripts is disabled on this system`

**Solution:**
1. Open PowerShell as Administrator
2. Run:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```
3. Try running the command again

### Issue 3: Webpack Source Map Warnings
**Error:** `Failed to parse source map from 'dompurify'`

**Solution:**
✅ Already fixed! The `.env.local` file suppresses these warnings.
Just restart the dev server:
```bash
# Stop current server (Ctrl+C)
npm run dev
```

### Issue 4: Database Locked
**Error:** `SQLITE_BUSY: database is locked`

**Solution:**
1. Stop all running servers
2. Close any database browser tools
3. Restart the server

## Access Points

- **Frontend (Client)**: http://localhost:3000
- **Backend (API)**: http://localhost:5000
- **Database**: `database/school.db`

## Default Login Credentials

### Admin
- Username: `admin`
- Password: `admin123`

### Teacher (Example)
- Username: `TCH-2024-0001` (Teaching Number)
- Password: Set during teacher creation

### Student (Example)
- Username: `ADM-2024-0001` (Admission Number)
- Password: Set during student creation

## Project Structure

```
school-management-system/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   └── App.js         # Main app component
│   ├── public/
│   └── package.json
├── server/                # Node.js backend
│   ├── routes/           # API routes
│   ├── config/           # Database config
│   ├── middleware/       # Auth middleware
│   └── index.js          # Server entry point
├── database/             # SQLite database
│   └── school.db
└── package.json          # Root package.json
```

## Development Workflow

1. **Start Development Server**
   ```bash
   npm run dev
   ```

2. **Make Changes**
   - Frontend changes auto-reload (React Hot Reload)
   - Backend changes require server restart

3. **Restart Backend After Changes**
   ```bash
   taskkill /F /IM node.exe
   npm run dev
   ```

4. **Check for Errors**
   - Frontend: Check browser console (F12)
   - Backend: Check terminal output

## Database Management

### View Database
Use any SQLite browser:
- DB Browser for SQLite (Recommended)
- SQLite Studio
- VS Code SQLite extension

### Backup Database
```bash
copy database\school.db database\school.db.backup
```

### Reset Database
```bash
del database\school.db
npm run server
# Database will be recreated with initial schema
```

## Environment Variables

### Client (.env.local)
```
GENERATE_SOURCEMAP=false
SKIP_PREFLIGHT_CHECK=true
```

### Server (.env)
```
PORT=5000
JWT_SECRET=your-secret-key-here
NODE_ENV=development
```

## Useful Commands

### Install Dependencies
```bash
npm install              # Install root dependencies
cd client && npm install # Install client dependencies
cd server && npm install # Install server dependencies (if separate)
```

### Build for Production
```bash
cd client
npm run build
```

### Run Tests
```bash
npm test
```

### Check for Updates
```bash
npm outdated
```

### Update Dependencies
```bash
npm update
```

## Troubleshooting

### Clear Node Modules and Reinstall
```bash
# Root
rmdir /s /q node_modules
del package-lock.json
npm install

# Client
cd client
rmdir /s /q node_modules
del package-lock.json
npm install
```

### Clear React Cache
```bash
cd client
rmdir /s /q node_modules\.cache
npm start
```

### Check Node Version
```bash
node --version  # Should be v14 or higher
npm --version   # Should be v6 or higher
```

## Getting Help

1. Check error messages in terminal
2. Check browser console (F12)
3. Review documentation files:
   - `FEATURES.md` - System features
   - `API_DOCUMENTATION.md` - API endpoints
   - `WEBPACK_WARNINGS_FIX.md` - Build issues
   - `TEACHER_ASSIGNMENT_SYNC_SYSTEM.md` - Teacher assignments
   - `TEACHER_GRADE_PERMISSIONS.md` - Grade management

## Next Steps

1. ✅ Start the application
2. ✅ Login as admin
3. ✅ Create classes and subjects
4. ✅ Add teachers and students
5. ✅ Generate timetables
6. ✅ Assign teachers to subjects
7. ✅ Students register for subjects
8. ✅ Teachers enter grades
9. ✅ Generate reports and transcripts

## Production Deployment

### Build Frontend
```bash
cd client
npm run build
```

### Serve Static Files
Update `server/index.js` to serve the built React app:
```javascript
app.use(express.static(path.join(__dirname, '../client/build')));
```

### Set Environment to Production
```bash
set NODE_ENV=production
npm run server
```

### Use Process Manager (PM2)
```bash
npm install -g pm2
pm2 start server/index.js --name school-management
pm2 save
pm2 startup
```

## Support

For issues or questions:
1. Check documentation files
2. Review error logs
3. Check database integrity
4. Verify all dependencies are installed
