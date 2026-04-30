# SMS Notification System Implementation Guide
## Using Africa's Talking Sandbox (FREE)

---

## STEP 1: Sign Up for Africa's Talking Sandbox

### 1.1 Create Account
1. Go to: https://account.africastalking.com/auth/register
2. Fill in details:
   - Email: your_email@example.com
   - Password: (create strong password)
   - Country: Kenya
3. Verify email (check inbox/spam)
4. Login at: https://account.africastalking.com/auth/login

### 1.2 Get Sandbox Credentials
1. After login, you'll be in **Sandbox** mode (FREE)
2. Go to: **Settings** → **API Key**
3. Click **"Generate API Key"**
4. **SAVE THESE CREDENTIALS:**
   - Username: `sandbox` (default for testing)
   - API Key: (copy the long string - you'll only see it once!)
   - Sender ID: Will be auto-assigned (usually "AFRICASTKNG")

### 1.3 Add Test Phone Numbers
**IMPORTANT:** Sandbox only sends to registered test numbers!

1. Go to: **Sandbox** → **Simulators** → **SMS**
2. Click **"Add Phone Number"**
3. Add your phone numbers in format: `+254XXXXXXXXX`
   - Example: `+254712345678`
4. Add at least 2-3 numbers for testing
5. These numbers will receive actual SMS for FREE!

---

## STEP 2: SMS Notification Types

### For PARENTS (via parent_phone):
1. ✅ New student admission confirmation
2. ✅ Fee reminders
3. ✅ School events/official activities
4. ✅ Discipline case + hearing date
5. ✅ Results posted
6. ✅ Term closing/opening/half-term dates

### For STUDENTS (via phone):
1. ✅ Fee reminders
2. ✅ Registration deadlines
3. ✅ Results posted
4. ✅ Discipline cases
5. ✅ Term closing/opening/half-term dates

---

## STEP 3: Database Structure

### Tables Created:
1. **sms_notifications** - Track all sent SMS
2. **sms_templates** - Reusable message templates
3. **sms_settings** - Configuration
4. **sms_logs** - Detailed delivery logs

---

## STEP 4: SMS Templates

### Template Variables:
- `{student_name}` - Student's full name
- `{parent_name}` - Parent's name
- `{amount}` - Fee amount
- `{deadline}` - Payment deadline
- `{term}` - Academic term
- `{date}` - Event/hearing date
- `{reason}` - Discipline reason
- `{score}` - Exam score
- `{subject}` - Subject name
- `{event}` - Event name
- `{venue}` - Event venue

### Sample Messages:

**1. New Admission (Parent)**
```
Dear {parent_name}, welcome to our school! {student_name} has been admitted to {class}. Admission No: {admission_no}. Report on {date}. -SCHOOLNAME
```

**2. Fee Reminder (Parent & Student)**
```
Dear {parent_name}, Term {term} fees of KES {amount} are due by {deadline}. Pay via M-Pesa Paybill: 123456. -SCHOOLNAME
```

**3. School Event (Parent)**
```
Dear Parent, {event} scheduled for {date} at {venue}. All students must attend. For info call: 0712345678. -SCHOOLNAME
```

**4. Discipline Case (Parent & Student)**
```
Dear {parent_name}, {student_name} has a discipline case. Hearing on {date} at 10AM. Reason: {reason}. Attend with student. -SCHOOLNAME
```

**5. Results Posted (Parent & Student)**
```
Dear {student_name}, your Term {term} results are ready. Login to view. Overall: {score}%. Keep it up! -SCHOOLNAME
```

**6. Term Dates (Parent & Student)**
```
Dear Parent, Term {term} {action} on {date}. Students report at 8AM. Have a great {period}! -SCHOOLNAME
```
(action: opens/closes, period: term/holiday)

**7. Registration Deadline (Student)**
```
Dear {student_name}, subject registration for Term {term} closes on {deadline}. Login to register now. -SCHOOLNAME
```

---

## STEP 5: Testing Process

### Phase 1: Single SMS Test
1. Add your phone number to sandbox
2. Send test SMS via admin panel
3. Verify message received
4. Check delivery status

### Phase 2: Template Testing
1. Test each template type
2. Verify variable replacement
3. Check message formatting
4. Ensure under 160 characters

### Phase 3: Bulk Testing
1. Add 2-3 test numbers
2. Send to multiple recipients
3. Verify all received
4. Check timing

### Phase 4: Integration Testing
1. Create new student → Parent receives admission SMS
2. Generate fees → Parent & student receive fee reminder
3. Post grades → Student receives results SMS
4. Create discipline case → Parent & student notified
5. Announce event → All parents notified

---

## STEP 6: Cost Estimation (Production)

### Sandbox: FREE
- Unlimited SMS to registered test numbers
- Perfect for development and testing

### Production (After Testing):
**Upgrade to Live Account:**
- Cost: ~KES 0.80 per SMS
- Minimum top-up: KES 1,000 (1,250 SMS)
- Custom Sender ID: KES 5,000 one-time

**Example for 200 Students:**
- Fee reminders: 200 × 3 = 600 SMS/term
- Results: 200 × 3 = 600 SMS/term
- Events: 200 × 2 = 400 SMS/term
- Discipline: ~20 SMS/term
- Term dates: 200 × 3 = 600 SMS/term

**Total: ~2,220 SMS/term × KES 0.80 = KES 1,776/term (~$14)**

---

## STEP 7: Admin Interface Features

### SMS Management Dashboard:
1. **Send SMS Tab**
   - Select recipients (individual, class, all)
   - Choose template or custom message
   - Preview before sending
   - Character count (160 = 1 SMS)

2. **SMS History**
   - All sent messages
   - Delivery status
   - Filter by date/type
   - Export reports

3. **Templates**
   - View all templates
   - Create new templates
   - Edit existing
   - Test with sample data

4. **Settings**
   - Configure API credentials
   - Enable/disable SMS
   - Set daily limits
   - Test connection

5. **Statistics**
   - Total sent (today/week/month)
   - Success rate
   - Failed messages
   - Cost tracking

---

## STEP 8: Security & Best Practices

### Security:
- ✅ API keys stored in .env (never in code)
- ✅ Admin-only access to SMS features
- ✅ Rate limiting to prevent abuse
- ✅ Daily send limits
- ✅ Audit trail of all SMS

### Best Practices:
- ✅ Keep messages under 160 characters
- ✅ Send between 8 AM - 8 PM
- ✅ Include school name in every message
- ✅ Provide opt-out option
- ✅ Validate phone numbers before sending
- ✅ Log all SMS for compliance

---

## STEP 9: Troubleshooting

### Common Issues:

**1. "Invalid Phone Number"**
- Ensure format: +254XXXXXXXXX
- Remove spaces and dashes
- Must be Kenyan number for sandbox

**2. "Recipient not in sandbox"**
- Add phone number in sandbox settings
- Wait 1-2 minutes after adding
- Refresh and try again

**3. "Invalid API Key"**
- Check .env file has correct key
- No extra spaces in key
- Regenerate if needed

**4. "Insufficient Balance"**
- Sandbox is free - check you're in sandbox mode
- For production, top up account

**5. "Message Not Received"**
- Check phone has network
- Check spam/blocked messages
- Verify number is correct
- Check delivery status in dashboard

---

## STEP 10: Going Live (After Testing)

### When Ready for Production:
1. **Upgrade Account**
   - Go to: Settings → Upgrade to Live
   - Add payment method
   - Top up account (min KES 1,000)

2. **Register Sender ID**
   - Apply for custom sender ID (e.g., "YOURSCHOOL")
   - Cost: KES 5,000 one-time
   - Approval: 2-3 business days

3. **Update Configuration**
   - Change username from "sandbox" to your live username
   - Update API key to live key
   - Update sender ID

4. **Remove Test Restrictions**
   - Can now send to any phone number
   - No need to register recipients
   - Pay per SMS sent

---

## STEP 11: Maintenance

### Daily:
- Check SMS delivery rates
- Monitor failed messages
- Review daily send count

### Weekly:
- Review SMS costs
- Check template effectiveness
- Update phone numbers

### Monthly:
- Generate SMS reports
- Analyze usage patterns
- Optimize templates
- Top up account if needed

---

## Support & Resources

### Africa's Talking:
- Documentation: https://developers.africastalking.com/docs/sms/overview
- Support: support@africastalking.com
- Phone: +254 20 2606 696

### SMS Character Limits:
- 1 SMS = 160 characters (GSM-7)
- 2 SMS = 306 characters
- 3 SMS = 459 characters
- Special characters reduce limit

### Phone Number Format:
- Kenya: +254XXXXXXXXX (12 digits total)
- Remove leading 0: 0712345678 → +254712345678

---

## Quick Start Checklist

- [ ] Sign up for Africa's Talking
- [ ] Get API credentials (username + API key)
- [ ] Add test phone numbers to sandbox
- [ ] Update .env file with credentials
- [ ] Install npm package: `npm install africastalking`
- [ ] Run database migrations
- [ ] Start server
- [ ] Login as admin
- [ ] Go to SMS Management
- [ ] Send test SMS
- [ ] Verify received
- [ ] Test all templates
- [ ] Integrate with existing features
- [ ] Monitor for 1 week
- [ ] Decide on production upgrade

---

## READY TO IMPLEMENT!

Once you have your Africa's Talking credentials, we'll implement:
1. ✅ Database tables
2. ✅ SMS service module
3. ✅ API endpoints
4. ✅ Admin interface
5. ✅ Integration with existing features
6. ✅ Testing suite

**Next Step:** Get your Africa's Talking credentials and provide them to proceed with implementation!
