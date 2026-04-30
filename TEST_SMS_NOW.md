# 🧪 Test Your SMS System - Quick Guide

## ✅ Prerequisites

Before testing, make sure:
- [x] `africastalking` package installed
- [x] Server restarted
- [x] You see "✓ SMS Service initialized" in console

---

## 🚀 Quick Test (5 Minutes)

### Step 1: Access SMS Management

1. **Start your server** (if not running):
   ```cmd
   npm run server
   ```

2. **Start your client** (in another terminal):
   ```cmd
   cd client
   npm start
   ```

3. **Login as admin:**
   - Go to: `http://localhost:3000/login`
   - Username: `admin`
   - Password: `admin123`

4. **Go to SMS Management:**
   - Click "📱 SMS Notifications" in Quick Actions
   - OR click "Communications" → "SMS Notifications" in sidebar
   - OR go directly to: `http://localhost:3000/admin/sms`

---

### Step 2: Configure Settings (First Time Only)

1. **Click "Settings" tab**

2. **Verify/Enter credentials:**
   - Username: `sandbox`
   - API Key: `atsk_6fa0d65aede22cce5e251898fb2f706d6f07f367ff6c02655cf480eddd2f836d33d107de`
   - Sender ID: `AFRICASTKNG`

3. **Enable SMS:**
   - ✅ Check "Enable SMS Service"
   - ✅ Check "Test Mode (Sandbox)"
   - Daily Limit: `1000`

4. **Click "Save Settings"**
   - Should see: "Settings updated successfully"

---

### Step 3: Send Test SMS

**Still in Settings tab:**

1. **Scroll to "Test SMS" section**

2. **Enter your phone number:**
   ```
   +254797916411
   ```
   (or one of your other test numbers)

3. **Click "Send Test SMS"**

4. **Wait 5-10 seconds**

5. **Check your phone!** 📱

**Expected message:**
```
Test message from School Management System. 
SMS service is working correctly!
```

---

### Step 4: Test with Template

1. **Click "Send SMS" tab**

2. **Configure:**
   - Recipient Type: `Individual`
   - Message Template: `fee_reminder_parent`

3. **Fill variables:**
   - parent_name: `Test Parent`
   - term: `Term 1`
   - amount: `15000`
   - deadline: `2026-05-15`

4. **Check preview:**
   - Should show: "Dear Test Parent, Term Term 1 fees of KES 15000..."
   - Characters: ~128 (1 SMS unit)

5. **For now, just preview** (don't send yet - we need to add students first)

---

### Step 5: Check History

1. **Click "History" tab**

2. **You should see:**
   - Your test SMS
   - Status: "sent"
   - Your phone number
   - Message content
   - Cost: KES 0.00 (sandbox is free)

---

### Step 6: Check Statistics

1. **Click "Statistics" tab**

2. **You should see:**
   - Total Sent Today: 1
   - Successful: 1
   - Failed: 0
   - Total Cost: KES 0.00
   - Daily Limit: 1000
   - Remaining: 999

---

## ✅ Success Checklist

After testing, you should have:
- [x] Received test SMS on your phone
- [x] SMS appears in History tab
- [x] Statistics show 1 sent
- [x] No errors in browser console
- [x] No errors in server console

**If all checked, SMS is working! 🎉**

---

## 🎯 Next Steps

### 1. Add Students with Phone Numbers

Before you can send SMS to students/parents:

1. Go to **Students** section
2. Add or edit students
3. Add phone numbers:
   - Student Phone: `+254797916411`
   - Parent Phone: `+254116781059`
   - Parent Name: `John Doe`

**Use your test numbers from sandbox!**

---

### 2. Test Bulk SMS

Once you have students with phone numbers:

1. Go to SMS Management
2. Click "Send SMS" tab
3. Recipient Type: `Entire Class`
4. Select a class
5. Choose template
6. Fill variables
7. Send!

---

### 3. Test All Templates

Test each template type:
- ✅ Test SMS (done!)
- [ ] Fee reminder (parent)
- [ ] Fee reminder (student)
- [ ] School event
- [ ] Discipline case
- [ ] Results posted
- [ ] Term dates

---

## 🆘 Troubleshooting

### Test SMS not received?

**Check:**
1. Phone number is in sandbox (Africa's Talking dashboard)
2. Phone number format: `+254XXXXXXXXX`
3. Phone has network signal
4. Wait 1-2 minutes
5. Check SMS History tab for status

**If status is "failed":**
- Check error message in History
- Verify API key is correct
- Check server console for errors

### "SMS service is disabled"?

**Fix:**
1. Go to Settings tab
2. Check "Enable SMS Service"
3. Click "Save Settings"

### "SMS service not configured"?

**Fix:**
1. Check .env file has API key
2. Restart server
3. Go to Settings tab and save again

### "Invalid phone number"?

**Fix:**
1. Use format: `+254XXXXXXXXX`
2. Remove spaces and dashes
3. Must be Kenyan number
4. Must be in sandbox

---

## 📱 Your Test Numbers

Remember, sandbox only sends to these numbers:
- +254797916411
- +254116781059
- +254740594176

**Use these when adding students for testing!**

---

## 🎉 Congratulations!

If your test SMS worked, you now have a **fully functional SMS notification system**!

**What you can do:**
- ✅ Send SMS to students and parents
- ✅ Use 13 pre-configured templates
- ✅ Send bulk messages
- ✅ Track history and costs
- ✅ Monitor statistics
- ✅ All for FREE in sandbox!

---

## 📚 More Information

- **Full Testing Guide:** `SMS_TESTING_GUIDE.md`
- **Complete Overview:** `SMS_SYSTEM_SUMMARY.md`
- **Quick Start:** `SMS_QUICK_START.md`
- **Documentation Index:** `SMS_DOCUMENTATION_INDEX.md`

---

**Ready to test? Follow the steps above!** 🚀
