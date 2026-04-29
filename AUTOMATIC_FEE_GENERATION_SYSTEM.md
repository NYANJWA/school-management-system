# Automatic Fee Generation System

## Overview
Implemented a comprehensive automatic fee generation system that creates structured fees for students based on their grade level when they are admitted. The system includes detailed fee breakdowns and allows students to view and download their fee structure.

## Fee Structure by Grade Level

### Pre-Primary (PP) - Play Group, PP1, PP2
| Term | Total | Tuition | Exam | Transport | Co-Curricular | Activity |
|------|-------|---------|------|-----------|---------------|----------|
| Term 1 | KES 17,200 | 10,000 | 2,000 | 2,500 | 1,700 | 1,000 |
| Term 2 | KES 15,400 | 9,000 | 1,800 | 2,300 | 1,500 | 800 |
| Term 3 | KES 10,000 | 6,000 | 1,200 | 1,500 | 800 | 500 |

### Lower Primary (LP) - Grade 1, 2, 3
| Term | Total | Tuition | Exam | Transport | Co-Curricular | Activity |
|------|-------|---------|------|-----------|---------------|----------|
| Term 1 | KES 19,200 | 11,500 | 2,500 | 2,700 | 1,700 | 800 |
| Term 2 | KES 14,200 | 8,500 | 1,800 | 2,000 | 1,300 | 600 |
| Term 3 | KES 12,200 | 7,500 | 1,500 | 1,700 | 1,000 | 500 |

### Upper Primary (UP) - Grade 4, 5, 6
| Term | Total | Tuition | Exam | Transport | Co-Curricular | Activity |
|------|-------|---------|------|-----------|---------------|----------|
| Term 1 | KES 19,800 | 12,000 | 2,500 | 2,800 | 1,700 | 800 |
| Term 2 | KES 18,200 | 11,000 | 2,300 | 2,600 | 1,600 | 700 |
| Term 3 | KES 17,000 | 10,500 | 2,100 | 2,400 | 1,400 | 600 |

### Junior Secondary (JS) - Grade 7, 8, 9
| Term | Total | Tuition | Exam | Transport | Co-Curricular | Activity |
|------|-------|---------|------|-----------|---------------|----------|
| Term 1 | KES 22,200 | 13,500 | 3,000 | 3,000 | 1,900 | 800 |
| Term 2 | KES 20,000 | 12,000 | 2,700 | 2,800 | 1,700 | 800 |
| Term 3 | KES 14,000 | 8,500 | 1,800 | 2,000 | 1,200 | 500 |

## Database Schema

### New Tables Created

#### 1. `fee_templates`
Stores standard fee structures by grade level and term.

```sql
CREATE TABLE fee_templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  grade_level TEXT NOT NULL,
  term TEXT NOT NULL,
  total_amount REAL NOT NULL,
  tuition_fee REAL NOT NULL,
  exam_fee REAL NOT NULL,
  transport_fee REAL NOT NULL,
  co_curricular_fee REAL NOT NULL,
  activity_fee REAL NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(grade_level, term)
)
```

#### 2. `fee_structure_breakdown`
Stores the detailed breakdown of each fee record.

```sql
CREATE TABLE fee_structure_breakdown (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fee_id INTEGER NOT NULL,
  component TEXT NOT NULL,
  amount REAL NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (fee_id) REFERENCES fees(id) ON DELETE CASCADE
)
```

## Features Implemented

### 1. Automatic Fee Generation on Student Admission
When a new student is admitted:
- System automatically detects the student's grade level from their assigned class
- Fetches the appropriate fee templates for that grade level
- Creates 3 fee records (one for each term) automatically
- Creates detailed breakdown records for each fee (5 components per term)
- All happens in the background during student creation

**Modified File**: `server/routes/students.js`

### 2. Fee Structure API Endpoints
**New Route File**: `server/routes/feeStructure.js`

#### Admin Endpoints:
- `GET /api/fee-structure/templates` - View all fee templates
- `GET /api/fee-structure/structure?grade_level=PP&term=Term 1` - Get specific structure
- `POST /api/fee-structure/generate-for-student` - Manually generate fees for a student
- `POST /api/fee-structure/generate-for-class` - Bulk generate fees for entire class

#### Student Endpoints:
- `GET /api/fee-structure/my-structure` - View own fee structure (grade level only)
- `GET /api/fee-structure/breakdown/:fee_id` - View detailed breakdown of a specific fee

### 3. Student Portal - Fee Structure View
**New Component**: `client/src/components/StudentPortal/FeeStructure.js`

Features:
- View fee structure for their grade level only (security)
- See all 3 terms with detailed breakdowns
- Download/Print fee structure as formatted PDF
- Professional layout with school branding
- Shows:
  - Student name
  - Grade level
  - All fee components per term
  - Total amounts
  - Academic year

### 4. Enhanced Student Portal Navigation
**Modified File**: `client/src/components/EnhancedStudentPortal.js`

Added new navigation item under "Financials":
- 📄 Fee Structure (new)
- 💰 Fee Management (existing)

## How It Works

### Automatic Flow (Student Admission):
```
1. Admin creates new student
   ↓
2. Student assigned to a class (e.g., Grade 4)
   ↓
3. System detects class grade level (UP)
   ↓
4. System fetches fee templates for UP
   ↓
5. System creates 3 fee records:
   - Term 1: KES 19,800
   - Term 2: KES 18,200
   - Term 3: KES 17,000
   ↓
6. For each fee, creates 5 breakdown records:
   - Tuition Fee
   - Exam Fee
   - Transport Fee
   - Co-Curricular Fee
   - Activity Fee
   ↓
7. Student can immediately view fees in portal
```

### Manual Generation (Admin):
Admins can also manually generate fees:
- For individual students (if auto-generation failed)
- For entire classes (bulk operation)
- For specific terms only

## API Usage Examples

### Generate Fees for a Student
```javascript
POST /api/fee-structure/generate-for-student
{
  "student_id": 123,
  "academic_year": "2024/2025",
  "terms": ["Term 1", "Term 2", "Term 3"]
}
```

### Generate Fees for Entire Class
```javascript
POST /api/fee-structure/generate-for-class
{
  "class_id": 5,
  "academic_year": "2024/2025",
  "terms": ["Term 1", "Term 2", "Term 3"]
}
```

### Student Views Their Fee Structure
```javascript
GET /api/fee-structure/my-structure
// Returns only the student's grade level fee structure
```

## Student Experience

1. **Login to Portal**
2. **Navigate to**: Financials → Fee Structure
3. **View**: Complete fee breakdown for all 3 terms
4. **Download**: Click "Download/Print Fee Structure" button
5. **Print**: Professional PDF opens in new window, ready to print

## Admin Experience

1. **Create Student**: Fill admission form
2. **Assign Class**: Select appropriate class
3. **Submit**: Fees automatically generated
4. **Confirmation**: "Student created successfully. 3 fee record(s) auto-generated for [Grade Level]"
5. **View Fees**: Check Fees section to see generated records

## Security Features

- Students can ONLY view fee structure for their own grade level
- Students cannot see other students' fee structures
- Students cannot modify fee templates
- Only admins can generate/modify fees
- Authentication required for all endpoints

## Benefits

1. **Automation**: No manual fee entry needed
2. **Consistency**: All students in same grade get same structure
3. **Transparency**: Students see detailed breakdown
4. **Accuracy**: No human error in fee calculation
5. **Efficiency**: Bulk generation for entire classes
6. **Professional**: Downloadable/printable fee structure
7. **Scalability**: Easy to update templates for new academic years

## Files Created/Modified

### New Files:
1. `server/migrations/create_fee_structure_system.js` - Database migration
2. `server/routes/feeStructure.js` - Fee structure API routes
3. `client/src/components/StudentPortal/FeeStructure.js` - Student UI component

### Modified Files:
1. `server/routes/students.js` - Added auto-generation on admission
2. `server/index.js` - Registered new route
3. `client/src/components/EnhancedStudentPortal.js` - Added navigation and component

## Migration Instructions

1. **Run Migration** (Already completed):
```bash
cd server
node migrations/create_fee_structure_system.js
```

2. **Restart Server**:
```bash
# Kill existing node processes
taskkill /F /IM node.exe

# Start server
cd server
npm start
```

3. **Restart Client**:
```bash
cd client
npm start
```

## Testing Checklist

- [ ] Create a new student in Grade 1 (LP)
- [ ] Verify 3 fee records created automatically
- [ ] Check fee amounts match LP structure
- [ ] Login as that student
- [ ] Navigate to Fee Structure
- [ ] Verify all 3 terms displayed
- [ ] Verify breakdown shows 5 components
- [ ] Click Download/Print button
- [ ] Verify PDF opens with correct data
- [ ] Test with students from different grade levels (PP, UP, JS)
- [ ] Verify each sees only their grade level structure

## Future Enhancements

1. **Custom Fee Structures**: Allow admin to create custom structures for specific students
2. **Fee Waivers**: System to apply discounts/scholarships
3. **Payment Plans**: Allow installment payments
4. **Fee Reminders**: Automatic notifications for due dates
5. **Receipt Generation**: Auto-generate receipts on payment
6. **Multi-Year Templates**: Store templates for multiple academic years

## Notes

- Fee templates are pre-populated with the provided structure
- Academic year is auto-detected (current year / next year)
- Due dates are not set automatically (admin can set later)
- All fees start with "pending" status
- Breakdown records are linked to fees with CASCADE DELETE
- System handles errors gracefully (student still created even if fee generation fails)
