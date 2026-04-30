# SMS Notification System - Complete Testing Guide

## Prerequisites Checklist

Before starting, ensure you have:
- [ ] Africa's Talking account created
- [ ] Sandbox API credentials (username + API key)
- [ ] Test phone numbers added to sandbox
- [ ] `africastalking` npm package installed
- [ ] Server restarted after installation

---

## STEP 1: Install Africa's Talking Package

### Option A: Using Command Line (if PowerShell works)
```bash
npm install africastalking
```

### Option B: Using the Batch File
1. Double-click `install-sms.bat` in the project root
2. Wait for installation to complete
3. Press any key to close

### Option C: Manual Installation
1. Open `package.json`
2. Add to dependencies:
   ```json
   "africastalking": "^0.7.0"
   ```
3. Run: `npm install`

---

## STEP 2: Get Africa's Talking Credentials

### 2.1 Sign Up
1. Go to: https://account.africastalking.com/auth/register
2. Fill in:
   - Email: your_email@example.com
   - Password: (create strong password)
   - Country: Kenya
3. Verify email (check inbox/spam)

### 2.2 Get API Credentials
1. Login at: https://account.africastalking.com/auth/login
2. You'll be in **Sandbox** mode automatically (FREE)
3. Go to: **Settings** → **API Key**
4. Click **"Generate API Key"**
5. **COPY AND SAVE:**
   - Username: `sandbox`
   - API Key: (long string - copy it now, you won't see it again!)

### 2.3 Add Test Phone Numbers
**CRITICAL:** Sandbox only sends to registered numbers!

1. Go to: **Sandbox** → **Simulators** → **SMS**
2. Click **"Add Phone Number"**
3. Add your phone numbers in format: `+254XXXXXXXXX`
   - Example: `+254712345678`
   - Remove the leading 0: `0712345678` → `+254712345678`
4. Add at least 2-3 numbers for testing
5. Click **"Add"** for each number

**Test Numbers to Add:**
- Your personal phone
- A colleague's phone
- A test phone if available

---

## STEP 3: Configure the System

### 3.1 Update .env File
1. Open `.env` file in project root
2. Update these values:
   ```env
   SMS_ENABLED=true
   SMS_PROVIDER=africastalking
   SMS_USERNAME=sandbox
   SMS_API_KEY=your_actual_api_key_here
   SMS_SENDER_ID=AFRICASTKNG
   SMS_TEST_MODE=true
   SMS_DAILY_LIMIT=1000
   ```
3. Replace `your_actual_api_key_here` with your real API key
4. Save the file

### 3.2 Restart Server
**IMPORTANT:** Server must be restarted after .env changes!

```bash
# Stop the server (Ctrl+C)
# Then restart:
npm run server
```

Wait for:
```
✓ SMS Service initialized
✓ sms_notifications table created
✓ sms_templates table created
✓ sms_settings table created
✓ sms_logs table created
```

---

## STEP 4: Add Test Data (Students with Phone Numbers)

### 4.1 Add Test Students
1. Login as admin (username: `admin`, password: `admin123`)
2. Go to **Students** section
3. Add a test student with:
   - First Name: Test
   - Last Name: Student
   - Phone: `+254712345678` (one of your sandbox numbers)
   - Parent Phone: `+254712345679` (another sandbox number)
   - Parent Name: Test Parent
   - Class: Any class
4. Save student

### 4.2 Verify Phone Numbers
Make sure phone numbers are in correct format:
- ✅ Correct: `+254712345678`
- ✅ Correct: `0712345678` (system will convert)
- ❌ Wrong: `712345678` (missing country code)
- ❌ Wrong: `+254 712 345 678` (spaces - system will remove)

---

## STEP 5: Access SMS Management

### 5.1 Add SMS Management to Admin Dashboard
You need to add a link to access SMS Management. 

**Option A: Add to AdminDashboard.js**
1. Open `client/src/components/AdminDashboard.js`
2. Add import:
   ```javascript
   import SMSManagement from './SMSManagement';
   ```
3. Add a card/link to navigate to SMS Management

**Option B: Add Route to App.js**
1. Open `client/src/App.js`
2. Add import:
   ```javascript
   import SMSManagement from './components/SMSManagement';
   ```
3. Add route:
   ```javascript
   <Route path="/admin/sms" element={<SMSManagement />} />
   ```
4. Access at: `http://localhost:3000/admin/sms`

---

## STEP 6: Configure SMS Settings

1. Go to SMS Management page
2. Click **"Settings"** tab
3. Verify/Update:
   - Provider: `africastalking`
   - Username: `sandbox`
   - API Key: (enter your key if not showing)
   - Sender ID: `AFRICASTKNG` (default for sandbox)
   - ✅ Enable SMS Service (check this!)
   - ✅ Test Mode (Sandbox) (check this!)
   - Daily Limit: `1000`
4. Click **"Save Settings"**
5. Should see: "Settings updated successfully"

---

## STEP 7: Send Test SMS

### Test 1: Simple Test SMS
1. Stay in **Settings** tab
2. Scroll to **"Test SMS"** section
3. Enter your phone number: `+254712345678`
4. Click **"Send Test SMS"**
5. Wait 5-10 seconds
6. Check your phone for SMS!

**Expected Message:**
```
Test message from School Management System. SMS service is working correctly!
```

**If you receive this, SMS is working! 🎉**

---

## STEP 8: Test SMS Templates

### Test 2: Fee Reminder to Parent
1. Go to **"Send SMS"** tab
2. Recipient Type: `Individual`
3. Select Recipients: Choose a parent from the list
4. Message Template: `fee_reminder_parent`
5. Fill variables:
   - parent_name: `Test Parent`
   - term: `Term 1`
   - amount: `15000`
   - deadline: `2026-05-15`
6. Check preview
7. Click **"Send SMS"**
8. Check parent's phone

**Expected Message:**
```
Dear Test Parent, Term Term 1 fees of KES 15000 are due by 2026-05-15. Pay via M-Pesa Paybill: 123456.
```

### Test 3: Results to Student
1. Recipient Type: `Individual`
2. Select Recipients: Choose a student
3. Message Template: `results_student`
4. Fill variables:
   - student_name: `Test Student`
   - term: `Term 1`
   - score: `85`
5. Click **"Send SMS"**
6. Check student's phone

**Expected Message:**
```
Dear Test Student, your Term Term 1 results are ready. Login to view. Overall: 85%. Keep it up!
```

### Test 4: Discipline Case
1. Message Template: `discipline_parent`
2. Fill variables:
   - parent_name: `Test Parent`
   - student_name: `Test Student`
   - date: `2026-05-10`
   - reason: `Late to class`
3. Send to parent
4. Check phone

**Expected Message:**
```
Dear Test Parent, Test Student has a discipline case. Hearing on 2026-05-10 at 10AM. Reason: Late to class. Attend with student.
```

---

## STEP 9: Test Bulk SMS

### Test 5: Send to Entire Class
1. Recipient Type: `Entire Class`
2. Select Class: Choose any class with students
3. Message Template: `term_opening_parent`
4. Fill variables:
   - term: `Term 2`
   - date: `2026-05-01`
5. Click **"Send SMS"**
6. All parents in that class should receive SMS

### Test 6: Send to All
1. Recipient Type: `All Students & Parents`
2. Message Template: `school_event_parent`
3. Fill variables:
   - event: `Sports Day`
   - date: `2026-05-20`
   - venue: `School Field`
4. Click **"Send SMS"**
5. **WARNING:** This sends to EVERYONE!

---

## STEP 10: Verify SMS History

1. Go to **"History"** tab
2. You should see all sent SMS
3. Check:
   - ✅ Date/Time correct
   - ✅ Recipient names showing
   - ✅ Phone numbers correct
   - ✅ Status = "sent"
   - ✅ Cost showing (KES 0.00 for sandbox)

---

## STEP 11: Check Statistics

1. Go to **"Statistics"** tab
2. Verify:
   - Total Sent Today: (should match number of SMS sent)
   - Successful: (should equal total if all worked)
   - Failed: (should be 0)
   - Total Cost: KES 0.00 (sandbox is free)
   - Daily Limit: 1000
   - Remaining Today: (1000 - sent)

---

## STEP 12: Test Custom Messages

### Test 7: Custom Message
1. Go to **"Send SMS"** tab
2. Recipient Type: `Individual`
3. Select a recipient
4. Message Template: `-- Custom Message --`
5. Custom Message:
   ```
   Hello! This is a custom test message from the school management system. Testing 123!
   ```
6. Check preview (should show character count)
7. Click **"Send SMS"**
8. Verify received

---

## STEP 13: Test Error Handling

### Test 8: Invalid Phone Number
1. Try sending to: `+254999999999` (not in sandbox)
2. Should see error: "Recipient not in sandbox" or similar
3. This is expected!

### Test 9: SMS Disabled
1. Go to **Settings** tab
2. Uncheck **"Enable SMS Service"**
3. Save
4. Try sending SMS
5. Should see: "SMS service is disabled"
6. Re-enable SMS

### Test 10: Empty Message
1. Try sending without selecting template or entering message
2. Should see: "Please enter a message or select a template"

---

## STEP 14: Integration Testing

Now test SMS integration with existing features:

### Test 11: Fee Generation Trigger
**TODO:** Add SMS trigger when fees are generated
1. Generate fees for a student
2. Parent should receive fee reminder SMS automatically

### Test 12: Grade Posting Trigger
**TODO:** Add SMS trigger when grades are posted
1. Post grades for a student
2. Student should receive results SMS automatically

### Test 13: Discipline Case Trigger
**TODO:** Add SMS trigger when discipline case is created
1. Create discipline case
2. Parent and student should receive SMS automatically

---

## Troubleshooting

### Problem: "SMS service not properly configured"
**Solution:**
1. Check .env file has correct API key
2. Restart server
3. Go to Settings tab and save settings again

### Problem: "Invalid phone number"
**Solution:**
1. Ensure format: `+254XXXXXXXXX`
2. Check number is added to sandbox
3. Wait 1-2 minutes after adding to sandbox

### Problem: "Recipient not in sandbox"
**Solution:**
1. Go to Africa's Talking dashboard
2. Sandbox → Simulators → SMS
3. Add the phone number
4. Try again after 1-2 minutes

### Problem: SMS not received
**Solution:**
1. Check phone has network signal
2. Check SMS not in spam/blocked
3. Verify number is correct in database
4. Check SMS History tab for status
5. Try different phone number

### Problem: "Daily limit exceeded"
**Solution:**
1. This shouldn't happen in testing
2. Check Settings → Daily Limit
3. Increase if needed
4. Or wait until next day

### Problem: "africastalking module not found"
**Solution:**
1. Run: `npm install africastalking`
2. Restart server
3. Check package.json has africastalking in dependencies

---

## Success Criteria

✅ **Phase 1: Basic Setup**
- [ ] Africa's Talking account created
- [ ] API credentials obtained
- [ ] Test numbers added to sandbox
- [ ] Package installed
- [ ] Server starts without errors
- [ ] SMS tables created

✅ **Phase 2: Configuration**
- [ ] .env file updated
- [ ] Settings saved in admin panel
- [ ] SMS service enabled
- [ ] Test mode enabled

✅ **Phase 3: Basic Testing**
- [ ] Test SMS received
- [ ] Template SMS received
- [ ] Custom SMS received
- [ ] SMS appears in history
- [ ] Statistics updating

✅ **Phase 4: Advanced Testing**
- [ ] Bulk SMS to class works
- [ ] Bulk SMS to all works
- [ ] Error handling works
- [ ] Phone number validation works
- [ ] Daily limit checking works

✅ **Phase 5: Integration**
- [ ] Fee generation triggers SMS
- [ ] Grade posting triggers SMS
- [ ] Discipline case triggers SMS
- [ ] Event announcements work
- [ ] Term dates announcements work

---

## Next Steps After Testing

### 1. Add More Students
- Add real student data
- Ensure all have phone numbers
- Verify parent phone numbers

### 2. Create More Templates
- Customize message templates
- Add school-specific information
- Update paybill numbers
- Add school contact info

### 3. Set Up Automatic Triggers
- Fee generation → SMS
- Grade posting → SMS
- Discipline cases → SMS
- Event creation → SMS
- Term dates → SMS

### 4. Train Staff
- Show admin how to use SMS system
- Explain when to send SMS
- Show how to check history
- Explain costs (when going live)

### 5. Plan for Production
- Decide when to upgrade from sandbox
- Budget for SMS costs
- Apply for custom sender ID
- Set appropriate daily limits

---

## Going Live (After Testing)

When ready to move from sandbox to production:

1. **Upgrade Account**
   - Go to Africa's Talking dashboard
   - Settings → Upgrade to Live
   - Add payment method
   - Top up account (min KES 1,000)

2. **Update Configuration**
   - Change username from "sandbox" to your live username
   - Update API key to live key
   - Update sender ID (if you registered custom one)
   - Set SMS_TEST_MODE=false in .env

3. **Test with Real Numbers**
   - No need to register recipients anymore
   - Can send to any Kenyan number
   - Each SMS costs ~KES 0.80

4. **Monitor Usage**
   - Check daily statistics
   - Monitor costs
   - Top up account when low
   - Adjust daily limits as needed

---

## Support

### Africa's Talking Support
- Email: support@africastalking.com
- Phone: +254 20 2606 696
- Docs: https://developers.africastalking.com/docs/sms/overview

### Common Questions

**Q: How many SMS can I send in sandbox?**
A: Unlimited to registered test numbers!

**Q: Do sandbox SMS cost money?**
A: No, completely free!

**Q: How long does SMS take to arrive?**
A: Usually 5-30 seconds

**Q: Can I send to non-Kenyan numbers in sandbox?**
A: No, sandbox is Kenya only. Live account supports other countries.

**Q: What's the character limit?**
A: 160 characters = 1 SMS unit. Longer messages use multiple units.

**Q: Can I schedule SMS for later?**
A: Not built-in yet, but can be added as a feature.

---

## Testing Checklist Summary

Print this and check off as you test:

- [ ] 1. Package installed
- [ ] 2. Africa's Talking account created
- [ ] 3. API credentials obtained
- [ ] 4. Test numbers added to sandbox
- [ ] 5. .env file configured
- [ ] 6. Server restarted
- [ ] 7. SMS settings saved
- [ ] 8. Test SMS sent and received
- [ ] 9. Fee reminder template tested
- [ ] 10. Results template tested
- [ ] 11. Discipline template tested
- [ ] 12. Bulk SMS to class tested
- [ ] 13. Custom message tested
- [ ] 14. SMS history verified
- [ ] 15. Statistics checked
- [ ] 16. Error handling tested
- [ ] 17. All templates reviewed
- [ ] 18. Integration triggers planned

**When all checked, system is ready for use! 🎉**
