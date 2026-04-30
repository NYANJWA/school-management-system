# SMS Notification System - QUICK START GUIDE

## 🚀 Get Started in 5 Minutes!

### Step 1: Install Package (Choose ONE method)

**Method A: Double-click this file**
```
install-sms.bat
```

**Method B: Or run this command**
```bash
npm install africastalking
```

---

### Step 2: Sign Up for Africa's Talking (FREE)

1. Go to: **https://account.africastalking.com/auth/register**
2. Create account with your email
3. Verify email (check spam folder)
4. Login

---

### Step 3: Get Your Credentials

1. After login, you're in **Sandbox** (FREE mode)
2. Go to: **Settings** → **API Key**
3. Click **"Generate API Key"**
4. **COPY THESE:**
   - Username: `sandbox`
   - API Key: `[long string - copy it!]`

---

### Step 4: Add Test Phone Numbers

**IMPORTANT:** Sandbox only sends to registered numbers!

1. Go to: **Sandbox** → **Simulators** → **SMS**
2. Click **"Add Phone Number"**
3. Add your phone: `+254712345678` (replace with your actual number)
4. Add 2-3 more numbers for testing
5. Click **"Add"**

**Format:** Remove the leading 0
- ❌ Wrong: `0712345678`
- ✅ Correct: `+254712345678`

---

### Step 5: Configure System

1. Open `.env` file in project root
2. Find the SMS section
3. Update these lines:
   ```env
   SMS_ENABLED=true
   SMS_USERNAME=sandbox
   SMS_API_KEY=paste_your_api_key_here
   ```
4. Save file

---

### Step 6: Restart Server

**MUST RESTART for changes to take effect!**

```bash
# Press Ctrl+C to stop server
# Then restart:
npm run server
```

Look for these messages:
```
✓ SMS Service initialized
✓ sms_notifications table created
✓ sms_templates table created
```

---

### Step 7: Access SMS Management

**Option A: Direct URL**
```
http://localhost:3000/admin/sms
```

**Option B: Add to Admin Dashboard**
1. Open `client/src/components/AdminDashboard.js`
2. Add a link/button to navigate to SMS Management

---

### Step 8: Configure in Admin Panel

1. Go to SMS Management page
2. Click **"Settings"** tab
3. Enter your API key (if not already there)
4. ✅ Check **"Enable SMS Service"**
5. ✅ Check **"Test Mode (Sandbox)"**
6. Click **"Save Settings"**

---

### Step 9: Send Test SMS

1. Stay in **Settings** tab
2. Scroll to **"Test SMS"** section
3. Enter your phone number: `+254712345678`
4. Click **"Send Test SMS"**
5. Wait 10 seconds
6. **Check your phone!** 📱

**Expected Message:**
```
Test message from School Management System. SMS service is working correctly!
```

---

### Step 10: Test Templates

1. Go to **"Send SMS"** tab
2. Recipient Type: `Individual`
3. Select a recipient (you need to add students first)
4. Message Template: `fee_reminder_parent`
5. Fill in the variables
6. Click **"Send SMS"**
7. Check phone!

---

## ✅ Success Checklist

- [ ] Package installed
- [ ] Africa's Talking account created
- [ ] API key obtained
- [ ] Test numbers added to sandbox
- [ ] .env file updated
- [ ] Server restarted
- [ ] Settings saved in admin panel
- [ ] Test SMS received on phone

**If all checked, you're ready to use SMS! 🎉**

---

## 🆘 Quick Troubleshooting

### SMS not received?
1. Check phone number is in sandbox
2. Wait 1-2 minutes after adding number
3. Check phone has network signal
4. Try different number

### "SMS service not configured"?
1. Check .env file has API key
2. Restart server
3. Save settings in admin panel again

### "Invalid phone number"?
1. Use format: `+254XXXXXXXXX`
2. Remove spaces and dashes
3. Must be Kenyan number

---

## 📋 What SMS Can You Send?

### For Parents:
- ✅ New student admission
- ✅ Fee reminders
- ✅ School events
- ✅ Discipline cases
- ✅ Results posted
- ✅ Term dates

### For Students:
- ✅ Fee reminders
- ✅ Registration deadlines
- ✅ Results posted
- ✅ Discipline cases
- ✅ Term dates

---

## 💰 Cost

### Sandbox (Testing): **FREE!**
- Unlimited SMS to registered test numbers
- Perfect for development

### Production (Live): **~KES 0.80 per SMS**
- Send to any Kenyan number
- Minimum top-up: KES 1,000
- Upgrade when ready

---

## 📚 Full Documentation

For detailed testing and integration:
- See: `SMS_TESTING_GUIDE.md`
- See: `SMS_NOTIFICATION_SYSTEM_IMPLEMENTATION.md`

---

## 🎯 Next Steps

1. ✅ Complete this quick start
2. Add students with phone numbers
3. Test all SMS templates
4. Set up automatic triggers
5. Train staff on SMS system
6. Plan for production upgrade

---

## 📞 Support

**Africa's Talking:**
- Email: support@africastalking.com
- Phone: +254 20 2606 696
- Docs: https://developers.africastalking.com

**Need Help?**
- Check `SMS_TESTING_GUIDE.md` for detailed troubleshooting
- Review error messages in server console
- Check SMS History tab for delivery status

---

**Ready? Let's start with Step 1! 🚀**
