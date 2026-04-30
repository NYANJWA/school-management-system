# SMS Notification System - Flow Diagrams

## 📊 System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    SCHOOL MANAGEMENT SYSTEM                  │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────┐      ┌──────────────┐      ┌───────────┐ │
│  │   Frontend   │◄────►│   Backend    │◄────►│ Database  │ │
│  │  (React UI)  │      │ (Express API)│      │ (SQLite)  │ │
│  └──────────────┘      └──────────────┘      └───────────┘ │
│         │                      │                             │
│         │                      │                             │
│         ▼                      ▼                             │
│  ┌──────────────┐      ┌──────────────┐                    │
│  │     SMS      │      │     SMS      │                    │
│  │ Management   │      │   Service    │                    │
│  │  Component   │      │   Module     │                    │
│  └──────────────┘      └──────────────┘                    │
│                               │                              │
└───────────────────────────────┼──────────────────────────────┘
                                │
                                ▼
                    ┌───────────────────────┐
                    │   Africa's Talking    │
                    │      SMS Gateway      │
                    └───────────────────────┘
                                │
                                ▼
                    ┌───────────────────────┐
                    │   Student/Parent      │
                    │    Mobile Phones      │
                    └───────────────────────┘
```

---

## 🔄 SMS Sending Flow

### Manual SMS (Admin Sends)

```
┌─────────────┐
│   Admin     │
│  Dashboard  │
└──────┬──────┘
       │
       │ 1. Navigate to SMS Management
       ▼
┌─────────────┐
│     SMS     │
│ Management  │
│     UI      │
└──────┬──────┘
       │
       │ 2. Select recipients
       │ 3. Choose template
       │ 4. Fill variables
       │ 5. Preview message
       │ 6. Click "Send"
       ▼
┌─────────────┐
│  API Call   │
│ POST /send  │
└──────┬──────┘
       │
       │ 7. Validate request
       ▼
┌─────────────┐
│     SMS     │
│   Service   │
└──────┬──────┘
       │
       │ 8. Check enabled
       │ 9. Check daily limit
       │ 10. Format phone
       │ 11. Validate phone
       ▼
┌─────────────┐
│  Africa's   │
│   Talking   │
│     API     │
└──────┬──────┘
       │
       │ 12. Send SMS
       ▼
┌─────────────┐
│  Database   │
│   Logging   │
└──────┬──────┘
       │
       │ 13. Log notification
       │ 14. Track status
       │ 15. Record cost
       ▼
┌─────────────┐
│   Mobile    │
│    Phone    │
└─────────────┘
```

---

## 🤖 Automatic SMS (Triggered)

### Example: Fee Generation

```
┌─────────────┐
│   Admin     │
│  Generates  │
│    Fees     │
└──────┬──────┘
       │
       │ 1. Create fee record
       ▼
┌─────────────┐
│   Fees      │
│   Route     │
│ /api/fees   │
└──────┬──────┘
       │
       │ 2. After fee created
       │ 3. Get student info
       │ 4. Get parent phone
       ▼
┌─────────────┐
│     SMS     │
│   Service   │
│ sendTemplate│
└──────┬──────┘
       │
       │ 5. Get template
       │ 6. Replace variables
       │    - parent_name
       │    - term
       │    - amount
       │    - deadline
       ▼
┌─────────────┐
│  Africa's   │
│   Talking   │
└──────┬──────┘
       │
       │ 7. Send SMS
       ▼
┌─────────────┐
│   Parent    │
│    Phone    │
└─────────────┘
       │
       │ Receives:
       │ "Dear John, Term 1 fees
       │  of KES 15000 are due by
       │  2026-05-15. Pay via
       │  M-Pesa Paybill: 123456."
       ▼
```

---

## 📱 SMS Template Processing

```
┌─────────────────────────────────────┐
│         Template in Database        │
│                                     │
│  "Dear {parent_name}, Term {term}  │
│   fees of KES {amount} are due by  │
│   {deadline}. Pay via M-Pesa       │
│   Paybill: 123456."                │
└──────────────┬──────────────────────┘
               │
               │ Variables provided:
               │ {
               │   parent_name: "John Doe",
               │   term: "Term 1",
               │   amount: "15000",
               │   deadline: "2026-05-15"
               │ }
               ▼
┌─────────────────────────────────────┐
│      replaceTemplateVariables()     │
│                                     │
│  1. Find {parent_name} → "John Doe"│
│  2. Find {term} → "Term 1"         │
│  3. Find {amount} → "15000"        │
│  4. Find {deadline} → "2026-05-15" │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│         Final SMS Message           │
│                                     │
│  "Dear John Doe, Term Term 1 fees  │
│   of KES 15000 are due by          │
│   2026-05-15. Pay via M-Pesa       │
│   Paybill: 123456."                │
│                                     │
│  Characters: 128 (1 SMS unit)      │
└─────────────────────────────────────┘
```

---

## 🎯 Recipient Selection Flow

### Individual Selection

```
┌─────────────┐
│   Select    │
│ Individual  │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Fetch     │
│ All Active  │
│  Students   │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────┐
│  For each student:              │
│  - Student phone → student list │
│  - Parent phone → parent list   │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────┐
│   Display   │
│  Dropdown   │
│   List      │
└──────┬──────┘
       │
       │ Admin selects:
       │ - John Doe (student)
       │ - Jane Doe (parent)
       ▼
┌─────────────┐
│    Send     │
│   to 2      │
│ Recipients  │
└─────────────┘
```

### Class Selection

```
┌─────────────┐
│   Select    │
│    Class    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Select    │
│  Grade 7    │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────┐
│  Fetch all students in Grade 7 │
│  - 30 students                  │
│  - 30 student phones            │
│  - 30 parent phones             │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────┐
│    Send     │
│   to 60     │
│ Recipients  │
└─────────────┘
```

### All Selection

```
┌─────────────┐
│   Select    │
│     All     │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────┐
│  Fetch ALL active students      │
│  - 200 students                 │
│  - 200 student phones           │
│  - 200 parent phones            │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────┐
│    Send     │
│   to 400    │
│ Recipients  │
└─────────────┘
```

---

## 🔐 Phone Number Validation Flow

```
┌─────────────────┐
│  Input Phone    │
│  0712345678     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ formatPhoneNumber()│
│                 │
│ 1. Remove spaces│
│ 2. Remove dashes│
│ 3. Check prefix │
└────────┬────────┘
         │
         ├─ Starts with 0? → Remove 0, add +254
         ├─ Starts with 254? → Add +
         └─ Starts with +? → Keep as is
         │
         ▼
┌─────────────────┐
│  +254712345678  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│validatePhoneNumber()│
│                 │
│ Check regex:    │
│ ^\+254[17]\d{8}$│
└────────┬────────┘
         │
         ├─ Valid? → Continue
         └─ Invalid? → Reject
         │
         ▼
┌─────────────────┐
│   Send SMS      │
└─────────────────┘
```

---

## 📊 Statistics Tracking Flow

```
┌─────────────┐
│  SMS Sent   │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────┐
│  Insert into sms_notifications  │
│  - recipient_phone              │
│  - message                      │
│  - sms_type                     │
│  - status: 'sent'               │
│  - cost: 0.80                   │
│  - created_at: NOW()            │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│  Statistics Query               │
│                                 │
│  SELECT                         │
│    COUNT(*) as total,           │
│    SUM(CASE status='sent')      │
│      as sent,                   │
│    SUM(CASE status='failed')    │
│      as failed,                 │
│    SUM(cost) as total_cost      │
│  FROM sms_notifications         │
│  WHERE DATE(created_at) = TODAY │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│  Display in Statistics Tab      │
│                                 │
│  Total Sent Today: 45           │
│  Successful: 43                 │
│  Failed: 2                      │
│  Total Cost: KES 36.00          │
│  Daily Limit: 1000              │
│  Remaining: 955                 │
└─────────────────────────────────┘
```

---

## 🔄 Daily Limit Check Flow

```
┌─────────────┐
│  Admin      │
│ Sends SMS   │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────┐
│  checkDailyLimit()              │
│                                 │
│  1. Get today's date            │
│  2. Count SMS sent today        │
│  3. Get daily limit from DB     │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│  Compare                        │
│                                 │
│  Sent today: 950                │
│  Daily limit: 1000              │
│  Remaining: 50                  │
└──────┬──────────────────────────┘
       │
       ├─ Under limit? → Allow send
       │
       └─ Over limit? → Reject
                │
                ▼
         ┌─────────────┐
         │   Error:    │
         │ "Daily SMS  │
         │ limit of    │
         │ 1000        │
         │ exceeded"   │
         └─────────────┘
```

---

## 🎯 Integration Points (Future)

### Fee Generation Trigger

```
┌─────────────┐
│   Admin     │
│  Generates  │
│    Fees     │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────┐
│  POST /api/fees/generate        │
│                                 │
│  1. Create fee records          │
│  2. For each student:           │
│     - Insert fee                │
│     - Get parent phone          │
│     - Send SMS                  │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│  smsService.sendTemplatedSMS()  │
│                                 │
│  Template: fee_reminder_parent  │
│  Data: {                        │
│    parent_name,                 │
│    term,                        │
│    amount,                      │
│    deadline                     │
│  }                              │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────┐
│   Parent    │
│  Receives   │
│     SMS     │
└─────────────┘
```

### Grade Posting Trigger

```
┌─────────────┐
│  Teacher    │
│   Posts     │
│   Grades    │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────┐
│  POST /api/grades               │
│                                 │
│  1. Insert grade records        │
│  2. Calculate average           │
│  3. Get student phone           │
│  4. Send SMS                    │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│  smsService.sendTemplatedSMS()  │
│                                 │
│  Template: results_student      │
│  Data: {                        │
│    student_name,                │
│    term,                        │
│    score                        │
│  }                              │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────┐
│  Student    │
│  Receives   │
│     SMS     │
└─────────────┘
```

### Discipline Case Trigger

```
┌─────────────┐
│   Admin     │
│   Creates   │
│ Discipline  │
│    Case     │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────┐
│  POST /api/discipline           │
│                                 │
│  1. Insert discipline record    │
│  2. Get student info            │
│  3. Get parent phone            │
│  4. Send SMS to parent          │
│  5. Send SMS to student         │
└──────┬──────────────────────────┘
       │
       ├─────────────────┬─────────────────┐
       │                 │                 │
       ▼                 ▼                 ▼
┌─────────────┐   ┌─────────────┐   ┌─────────────┐
│   Parent    │   │   Student   │   │  Database   │
│  Receives   │   │  Receives   │   │   Logged    │
│     SMS     │   │     SMS     │   │             │
└─────────────┘   └─────────────┘   └─────────────┘
```

---

## 🗄️ Database Schema

```
┌─────────────────────────────────────────┐
│         sms_notifications               │
├─────────────────────────────────────────┤
│ id (PK)                                 │
│ recipient_phone                         │
│ recipient_name                          │
│ recipient_type (student/parent)         │
│ recipient_id (student_id)               │
│ message                                 │
│ sms_type                                │
│ status (pending/sent/failed/delivered)  │
│ provider_message_id                     │
│ cost                                    │
│ error_message                           │
│ sent_at                                 │
│ delivered_at                            │
│ created_at                              │
└─────────────────────────────────────────┘
              │
              │ 1:N
              ▼
┌─────────────────────────────────────────┐
│            sms_logs                     │
├─────────────────────────────────────────┤
│ id (PK)                                 │
│ notification_id (FK)                    │
│ event_type                              │
│ details                                 │
│ created_at                              │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│          sms_templates                  │
├─────────────────────────────────────────┤
│ id (PK)                                 │
│ template_name (UNIQUE)                  │
│ template_text                           │
│ variables (JSON)                        │
│ sms_type                                │
│ active                                  │
│ created_at                              │
│ updated_at                              │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│          sms_settings                   │
├─────────────────────────────────────────┤
│ id (PK)                                 │
│ provider                                │
│ api_key                                 │
│ username                                │
│ sender_id                               │
│ enabled                                 │
│ test_mode                               │
│ daily_limit                             │
│ created_at                              │
│ updated_at                              │
└─────────────────────────────────────────┘
```

---

## 🔄 Complete User Journey

### Admin Sends Fee Reminder

```
1. Admin logs in
   └─► Dashboard

2. Clicks "SMS Management"
   └─► SMS Management page loads

3. Clicks "Send SMS" tab
   └─► Send form appears

4. Selects "Entire Class"
   └─► Class dropdown appears

5. Selects "Grade 7"
   └─► Fetches 30 students
   └─► Shows 60 recipients (30 students + 30 parents)

6. Selects template "fee_reminder_parent"
   └─► Template loads
   └─► Variable fields appear

7. Fills variables:
   - parent_name: (auto-filled per recipient)
   - term: "Term 1"
   - amount: "15000"
   - deadline: "2026-05-15"

8. Checks preview
   └─► "Dear [Parent Name], Term Term 1 fees..."
   └─► Characters: 128 (1 SMS unit)

9. Clicks "Send SMS"
   └─► Confirmation dialog
   └─► "Send to 60 recipients?"

10. Confirms
    └─► API call: POST /api/sms/send-bulk
    └─► Processing: 60 SMS
    └─► Progress: 1/60, 2/60, ... 60/60

11. Success message
    └─► "Sent 60 of 60 SMS successfully"

12. Checks "History" tab
    └─► Sees 60 new entries
    └─► All status: "sent"

13. Checks "Statistics" tab
    └─► Total sent today: +60
    └─► Total cost: +KES 48.00
    └─► Remaining: 940/1000

14. Parents receive SMS
    └─► 30 parents get fee reminder
    └─► Within 5-30 seconds
```

---

## 📱 SMS Delivery Timeline

```
Time: 0s
┌─────────────┐
│   Admin     │
│ Clicks Send │
└──────┬──────┘
       │
Time: 0.1s
       ▼
┌─────────────┐
│  API Call   │
│  Received   │
└──────┬──────┘
       │
Time: 0.2s
       ▼
┌─────────────┐
│ Validation  │
│  Complete   │
└──────┬──────┘
       │
Time: 0.5s
       ▼
┌─────────────┐
│  Africa's   │
│   Talking   │
│  API Call   │
└──────┬──────┘
       │
Time: 1-2s
       ▼
┌─────────────┐
│   Queued    │
│  by AT      │
└──────┬──────┘
       │
Time: 2-5s
       ▼
┌─────────────┐
│   Sent to   │
│   Telco     │
└──────┬──────┘
       │
Time: 5-30s
       ▼
┌─────────────┐
│  Delivered  │
│  to Phone   │
└─────────────┘
```

---

**These diagrams show the complete flow of the SMS system!**

**For implementation details, see:**
- SMS_QUICK_START.md
- SMS_TESTING_GUIDE.md
- SMS_IMPLEMENTATION_COMPLETE.md
