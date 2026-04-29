# Fee System Quick Start Guide

## What Was Implemented

✅ **Automatic Fee Generation** - When a student is admitted, fees are automatically created based on their grade level
✅ **Structured Fee Breakdown** - Each fee is broken down into 5 components (Tuition, Exam, Transport, Co-Curricular, Activity)
✅ **Student Fee Structure View** - Students can view and download their fee structure
✅ **Grade-Based Templates** - Different fee structures for PP, LP, UP, and JS levels

## How to Use

### For Admins:

#### 1. Admitting a New Student
Just create a student normally - fees will be auto-generated!

```
1. Go to Students → Add New Student
2. Fill in student details
3. Select their class (e.g., Grade 4)
4. Submit
5. ✅ System automatically creates 3 fee records (Term 1, 2, 3)
```

**Success Message**: 
"Student created successfully with portal access. 3 fee record(s) auto-generated for UP."

#### 2. Manual Fee Generation (if needed)
If auto-generation failed or you need to regenerate:

**For One Student:**
```javascript
POST /api/fee-structure/generate-for-student
{
  "student_id": 123,
  "academic_year": "2024/2025"
}
```

**For Entire Class:**
```javascript
POST /api/fee-structure/generate-for-class
{
  "class_id": 5,
  "academic_year": "2024/2025"
}
```

### For Students:

#### Viewing Fee Structure
```
1. Login to Student Portal
2. Click "Financials" in sidebar
3. Click "Fee Structure"
4. View all 3 terms with detailed breakdown
5. Click "Download/Print Fee Structure" to get PDF
```

## Fee Structures

| Grade Level | Term 1 | Term 2 | Term 3 |
|-------------|--------|--------|--------|
| **Pre-Primary (PP)** | 17,200 | 15,400 | 10,000 |
| **Lower Primary (LP)** | 19,200 | 14,200 | 12,200 |
| **Upper Primary (UP)** | 19,800 | 18,200 | 17,000 |
| **Junior Secondary (JS)** | 22,200 | 20,000 | 14,000 |

Each fee is broken down into:
- Tuition Fee
- Exam Fee
- Transport Fee
- Co-Curricular Fee
- Activity Fee

## Setup Instructions

### 1. Run Migration (Already Done ✅)
```bash
cd server
node migrations/create_fee_structure_system.js
```

### 2. Restart Server
```bash
# Kill existing processes
taskkill /F /IM node.exe

# Start server
cd server
npm start
```

### 3. Restart Client
```bash
cd client
npm start
```

## Testing

### Test Scenario 1: New Student Admission
1. Create student in Grade 1 (Lower Primary)
2. Check Fees section
3. Should see 3 fees: 19,200 | 14,200 | 12,200

### Test Scenario 2: Student Portal
1. Login as the new student
2. Go to Financials → Fee Structure
3. Should see LP fee structure with all breakdowns
4. Download PDF and verify formatting

### Test Scenario 3: Different Grade Levels
1. Create students in PP, LP, UP, JS
2. Each should get appropriate fee structure
3. Each student should only see their own grade level structure

## Troubleshooting

### Fees Not Generated?
- Check if class has a grade_level set
- Check server console for errors
- Manually generate using API endpoint

### Student Can't See Fee Structure?
- Verify student is assigned to a class
- Check if class has grade_level (PP, LP, UP, or JS)
- Check browser console for errors

### Wrong Fee Amounts?
- Check fee_templates table in database
- Verify grade_level matches class grade_level
- Re-run migration if templates are missing

## Database Tables

### fee_templates
Stores standard fee structures (12 records total: 4 grade levels × 3 terms)

### fee_structure_breakdown
Stores detailed breakdown for each fee (5 components per fee)

### fees (existing)
Now automatically populated with fee records on student admission

## API Endpoints

### Student Endpoints:
- `GET /api/fee-structure/my-structure` - View own fee structure

### Admin Endpoints:
- `GET /api/fee-structure/templates` - View all templates
- `POST /api/fee-structure/generate-for-student` - Generate for one student
- `POST /api/fee-structure/generate-for-class` - Generate for entire class

## Key Features

1. **Automatic** - No manual work needed
2. **Consistent** - Same structure for all students in grade level
3. **Transparent** - Students see detailed breakdown
4. **Downloadable** - Professional PDF format
5. **Secure** - Students only see their own grade level
6. **Scalable** - Works for any number of students

## What Happens When Student is Admitted

```
Student Created
    ↓
Grade Level Detected (e.g., UP)
    ↓
Fee Templates Fetched
    ↓
3 Fee Records Created
    ↓
15 Breakdown Records Created (5 per fee)
    ↓
Student Can View in Portal
```

## Important Notes

- ✅ Fees are auto-generated for ALL new students
- ✅ Students can only view their own grade level structure
- ✅ Admins can manually generate if needed
- ✅ Fee templates can be updated in database
- ✅ Breakdown is stored separately for detailed reporting
- ✅ System handles errors gracefully

## Success Indicators

When working correctly, you should see:
- ✅ "3 fee record(s) auto-generated" message on student creation
- ✅ 3 fee records in Fees section for new student
- ✅ Fee Structure tab visible in student portal
- ✅ Detailed breakdown with 5 components per term
- ✅ Download button generates professional PDF

## Need Help?

Check these files for details:
- `AUTOMATIC_FEE_GENERATION_SYSTEM.md` - Complete documentation
- `server/routes/feeStructure.js` - API implementation
- `client/src/components/StudentPortal/FeeStructure.js` - UI component
