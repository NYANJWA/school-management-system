const { db } = require('../config/database');

const createSMSTables = () => {
  console.log('Creating SMS notification tables...');

  // SMS Notifications table - tracks all sent SMS
  db.run(`
    CREATE TABLE IF NOT EXISTS sms_notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipient_phone TEXT NOT NULL,
      recipient_name TEXT,
      recipient_type TEXT, -- 'student' or 'parent'
      recipient_id INTEGER, -- student_id
      message TEXT NOT NULL,
      sms_type TEXT NOT NULL, -- 'admission', 'fee_reminder', 'event', 'discipline', 'results', 'term_dates', 'registration_deadline'
      status TEXT DEFAULT 'pending', -- 'pending', 'sent', 'failed', 'delivered'
      provider_message_id TEXT, -- from Africa's Talking
      cost REAL DEFAULT 0, -- track SMS cost
      error_message TEXT,
      sent_at DATETIME,
      delivered_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('Error creating sms_notifications table:', err);
    } else {
      console.log('✓ sms_notifications table created');
    }
  });

  // SMS Templates table - reusable message templates
  db.run(`
    CREATE TABLE IF NOT EXISTS sms_templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      template_name TEXT UNIQUE NOT NULL,
      template_text TEXT NOT NULL,
      variables TEXT, -- JSON array of variables like ["student_name", "amount"]
      sms_type TEXT NOT NULL,
      active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('Error creating sms_templates table:', err);
    } else {
      console.log('✓ sms_templates table created');
      
      // Insert default templates
      const templates = [
        {
          name: 'admission_parent',
          text: 'Dear {parent_name}, welcome to our school! {student_name} has been admitted to {class}. Admission No: {admission_no}. Report on {date}.',
          variables: JSON.stringify(['parent_name', 'student_name', 'class', 'admission_no', 'date']),
          type: 'admission'
        },
        {
          name: 'fee_reminder_parent',
          text: 'Dear {parent_name}, Term {term} fees of KES {amount} are due by {deadline}. Pay via M-Pesa Paybill: 123456.',
          variables: JSON.stringify(['parent_name', 'term', 'amount', 'deadline']),
          type: 'fee_reminder'
        },
        {
          name: 'fee_reminder_student',
          text: 'Dear {student_name}, Term {term} fees of KES {amount} are due by {deadline}. Kindly remind your parent.',
          variables: JSON.stringify(['student_name', 'term', 'amount', 'deadline']),
          type: 'fee_reminder'
        },
        {
          name: 'school_event_parent',
          text: 'Dear Parent, {event} scheduled for {date} at {venue}. All students must attend. For info call: 0712345678.',
          variables: JSON.stringify(['event', 'date', 'venue']),
          type: 'event'
        },
        {
          name: 'discipline_parent',
          text: 'Dear {parent_name}, {student_name} has a discipline case. Hearing on {date} at 10AM. Reason: {reason}. Attend with student.',
          variables: JSON.stringify(['parent_name', 'student_name', 'date', 'reason']),
          type: 'discipline'
        },
        {
          name: 'discipline_student',
          text: 'Dear {student_name}, you have a discipline hearing on {date} at 10AM. Reason: {reason}. Come with your parent.',
          variables: JSON.stringify(['student_name', 'date', 'reason']),
          type: 'discipline'
        },
        {
          name: 'results_parent',
          text: 'Dear {parent_name}, {student_name} Term {term} results are ready. Login to view. Overall: {score}%.',
          variables: JSON.stringify(['parent_name', 'student_name', 'term', 'score']),
          type: 'results'
        },
        {
          name: 'results_student',
          text: 'Dear {student_name}, your Term {term} results are ready. Login to view. Overall: {score}%. Keep it up!',
          variables: JSON.stringify(['student_name', 'term', 'score']),
          type: 'results'
        },
        {
          name: 'term_opening_parent',
          text: 'Dear Parent, Term {term} opens on {date}. Students report at 8AM. Have a great term!',
          variables: JSON.stringify(['term', 'date']),
          type: 'term_dates'
        },
        {
          name: 'term_closing_parent',
          text: 'Dear Parent, Term {term} closes on {date}. Pick up time: 12PM. Have a great holiday!',
          variables: JSON.stringify(['term', 'date']),
          type: 'term_dates'
        },
        {
          name: 'halfterm_parent',
          text: 'Dear Parent, Half-term break from {start_date} to {end_date}. Students resume on {resume_date}.',
          variables: JSON.stringify(['start_date', 'end_date', 'resume_date']),
          type: 'term_dates'
        },
        {
          name: 'term_dates_student',
          text: 'Dear {student_name}, Term {term} {action} on {date}. {message}',
          variables: JSON.stringify(['student_name', 'term', 'action', 'date', 'message']),
          type: 'term_dates'
        },
        {
          name: 'registration_deadline_student',
          text: 'Dear {student_name}, subject registration for Term {term} closes on {deadline}. Login to register now.',
          variables: JSON.stringify(['student_name', 'term', 'deadline']),
          type: 'registration_deadline'
        }
      ];

      const stmt = db.prepare(`
        INSERT OR IGNORE INTO sms_templates (template_name, template_text, variables, sms_type)
        VALUES (?, ?, ?, ?)
      `);

      templates.forEach(template => {
        stmt.run(template.name, template.text, template.variables, template.type);
      });

      stmt.finalize(() => {
        console.log('✓ Default SMS templates inserted');
      });
    }
  });

  // SMS Settings table - configuration
  db.run(`
    CREATE TABLE IF NOT EXISTS sms_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      provider TEXT DEFAULT 'africastalking',
      api_key TEXT,
      username TEXT,
      sender_id TEXT,
      enabled INTEGER DEFAULT 0,
      test_mode INTEGER DEFAULT 1,
      daily_limit INTEGER DEFAULT 1000,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('Error creating sms_settings table:', err);
    } else {
      console.log('✓ sms_settings table created');
      
      // Insert default settings
      db.run(`
        INSERT OR IGNORE INTO sms_settings (id, provider, username, enabled, test_mode, daily_limit)
        VALUES (1, 'africastalking', 'sandbox', 0, 1, 1000)
      `);
    }
  });

  // SMS Logs table - detailed delivery logs
  db.run(`
    CREATE TABLE IF NOT EXISTS sms_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      notification_id INTEGER,
      event_type TEXT, -- 'queued', 'sent', 'delivered', 'failed'
      details TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (notification_id) REFERENCES sms_notifications(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) {
      console.error('Error creating sms_logs table:', err);
    } else {
      console.log('✓ sms_logs table created');
    }
  });

  console.log('SMS tables migration completed!');
};

module.exports = { createSMSTables };
