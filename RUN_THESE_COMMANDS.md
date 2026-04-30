# 🚀 Run These Commands - SMS Setup

## ⚡ Quick Commands (Copy & Paste)

### Step 1: Install Package

**Open Command Prompt as Administrator and run:**

```cmd
cd "C:\PROJO\SCHOOL MANAGEMENT SYSTEM"
npm install africastalking
```

**Wait for:** `added 1 package`

---

### Step 2: Restart Server

**Stop current server** (if running):
- Press `Ctrl + C` in the server terminal

**Start server again:**
```cmd
npm run server
```

**Look for these messages:**
```
✓ SMS Service initialized
✓ sms_notifications table created
✓ sms_templates table created
✓ sms_settings table created
✓ sms_logs table created
```

**If you see these, SMS is ready!** ✅

---

### Step 3: Start Client (if not running)

**In a NEW terminal:**
```cmd
cd "C:\PROJO\SCHOOL MANAGEMENT SYSTEM"
cd client
npm start
```

**Browser should open:** `http://localhost:3000`

---

### Step 4: Test SMS

1. **Login:**
   - Username: `admin`
   - Password: `admin123`

2. **Go to SMS Management:**
   - Click "📱 SMS Notifications" button
   - OR go to: `http://localhost:3000/admin/sms`

3. **Click "Settings" tab**

4. **Verify settings:**
   - Username: `sandbox`
   - API Key: (should be filled)
   - ✅ Enable SMS Service
   - ✅ Test Mode
   - Click "Save Settings"

5. **Scroll to "Test SMS"**

6. **Enter phone:** `+254797916411`

7. **Click "Send Test SMS"**

8. **Check your phone!** 📱

---

## ✅ Success!

If you received the SMS, everything is working!

**Next:** See `TEST_SMS_NOW.md` for more testing

---

## 🆘 If Something Goes Wrong

### Package installation failed?

**Try:**
```cmd
npm install --force
```

**Or:**
```cmd
npm cache clean --force
npm install africastalking
```

### Server won't start?

**Check:**
1. Port 5000 is not in use
2. No syntax errors in console
3. All dependencies installed

**Try:**
```cmd
npm install
npm run server
```

### SMS not working?

**Check:**
1. Package installed: `npm list africastalking`
2. Server restarted after installation
3. "SMS Service initialized" message appeared
4. Settings saved in admin panel
5. Phone number in sandbox

---

## 📋 Quick Checklist

- [ ] Command Prompt opened as Administrator
- [ ] Navigated to project folder
- [ ] Ran `npm install africastalking`
- [ ] Saw "added 1 package"
- [ ] Stopped old server (Ctrl+C)
- [ ] Started new server (`npm run server`)
- [ ] Saw "SMS Service initialized"
- [ ] Client running (`npm start` in client folder)
- [ ] Logged in as admin
- [ ] Went to SMS Management
- [ ] Saved settings
- [ ] Sent test SMS
- [ ] Received SMS on phone ✅

---

**That's it! You're done!** 🎉
