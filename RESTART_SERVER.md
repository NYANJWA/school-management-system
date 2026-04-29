# How to Restart Server When It Crashes

## Problem
Server crashes with ECONNRESET or ECONNREFUSED errors, usually due to:
- Database table missing
- Code errors
- Port conflicts

## Solution - Quick Restart

### Step 1: Kill All Node Processes
```bash
taskkill /F /IM node.exe
```

### Step 2: Start Server
```bash
cd server
npm start
```

### Step 3: Start Client (in new terminal)
```bash
cd client
npm start
```

## What Was Fixed

### Issue: Fee Tables Missing
The server was crashing because `fee_templates` and `fee_structure_breakdown` tables didn't exist.

### Solution: Added to Database Initialization
Modified `server/config/database.js` to:
1. Create `fee_templates` table on startup
2. Create `fee_structure_breakdown` table on startup
3. Populate fee templates automatically with all grade levels and terms

### Result
- Tables are created automatically when server starts
- Fee generation is MANDATORY and will always work
- No more crashes due to missing tables

## Fee Generation is MANDATORY

When a student is created:
1. ✅ Student record created
2. ✅ User account created
3. ✅ **Fees AUTOMATICALLY generated** (3 terms)
4. ✅ **Fee breakdowns AUTOMATICALLY created** (5 components per term)

This is NOT optional - it happens every time!

## Verification

After restarting, check server console for:
```
Connected to SQLite database
✓ fee_templates table ready
✓ Fee templates populated
✓ fee_structure_breakdown table ready
Database initialized successfully
```

If you see these messages, the fee system is ready!

## Testing

1. Create a new student
2. Check server console - should see fee generation messages
3. Go to Fees section - should see 3 fee records
4. Student portal - should see fee structure

## Common Issues

### Port 5000 Already in Use
```bash
# Kill all node processes
taskkill /F /IM node.exe

# Then restart
cd server
npm start
```

### Database Locked
```bash
# Close all database connections
# Kill node processes
taskkill /F /IM node.exe

# Restart
cd server
npm start
```

### Tables Still Missing
```bash
# Delete database and let it recreate
cd database
del school.db

# Restart server (will recreate database)
cd ../server
npm start
```

## Prevention

To prevent future crashes:
1. Always check server console for errors
2. Don't stop server abruptly (use Ctrl+C gracefully)
3. If adding new tables, add them to database.js initialization
4. Test new features with small data first

## Quick Commands

**Kill and Restart Everything:**
```bash
taskkill /F /IM node.exe && cd server && npm start
```

**Check if Server is Running:**
```bash
netstat -ano | findstr :5000
```

**View Server Logs:**
Just look at the terminal where you ran `npm start`

## Notes

- Fee generation is MANDATORY - cannot be disabled
- All students MUST have fees generated
- If fee generation fails, student creation still succeeds (but shows warning)
- Fee templates are pre-populated with correct amounts
- No manual intervention needed - everything is automatic
