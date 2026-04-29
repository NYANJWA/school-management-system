# Fix Grade Levels for Fee Structure

## Problem
Student can't see fee structure because their class doesn't have the correct `grade_level` set.

## Fee Structure Categories

The system uses these grade levels:
- **PP** = Pre-Primary (Play Group, PP1, PP2)
- **LP** = Lower Primary (Grade 1, 2, 3)
- **UP** = Upper Primary (Grade 4, 5, 6)
- **JS** = Junior Secondary (Grade 7, 8, 9)

## How to Fix

### Option 1: Update Class Grade Level (Admin Panel)

1. **Login as Admin**
2. **Go to Classes**
3. **Edit the class** where the student is assigned
4. **Set Grade Level** to one of: PP, LP, UP, or JS
5. **Save**

### Option 2: Check What Grade Level Your Class Has

The class must have `grade_level` set to exactly one of these:
- `PP` (not "Pre-Primary" or "pp" - must be uppercase PP)
- `LP` (not "Lower Primary" - must be uppercase LP)
- `UP` (not "Upper Primary" - must be uppercase UP)
- `JS` (not "Junior Secondary" - must be uppercase JS)

## Examples

### Correct Grade Levels:
- Play Group → grade_level = **PP** ✅
- PP1 → grade_level = **PP** ✅
- PP2 → grade_level = **PP** ✅
- Grade 1 → grade_level = **LP** ✅
- Grade 2 → grade_level = **LP** ✅
- Grade 3 → grade_level = **LP** ✅
- Grade 4 → grade_level = **UP** ✅
- Grade 5 → grade_level = **UP** ✅
- Grade 6 → grade_level = **UP** ✅
- Grade 7 → grade_level = **JS** ✅
- Grade 8 → grade_level = **JS** ✅
- Grade 9 → grade_level = **JS** ✅

### Wrong Grade Levels (Won't Work):
- grade_level = "Pre-Primary" ❌ (should be PP)
- grade_level = "Lower Primary" ❌ (should be LP)
- grade_level = "Grade 4" ❌ (should be UP)
- grade_level = null ❌ (must be set)
- grade_level = "" ❌ (must be set)

## Quick Check

### Check Student's Class Grade Level:

1. **Login as Admin**
2. **Go to Students**
3. **Find the student**
4. **Check which class they're in**
5. **Go to Classes**
6. **Find that class**
7. **Check the Grade Level field**

### If Grade Level is Wrong or Empty:

1. **Edit the class**
2. **Set Grade Level** to correct value (PP, LP, UP, or JS)
3. **Save**
4. **Student logs in again**
5. **Fee structure should now appear!**

## Why This Happens

When you create a student:
1. System checks student's class
2. Gets the class's `grade_level`
3. Looks for fee templates matching that grade level
4. If no match → "No fee structure available"

**Solution:** Make sure class has correct grade_level!

## Testing

After fixing grade level:

1. **Logout student**
2. **Login again**
3. **Go to Fee Structure**
4. **Should see fees!** ✅

## Common Issues

### Issue: "No fee structure available for your grade level"

**Cause:** Class grade_level doesn't match fee templates

**Fix:** 
- Check class grade_level
- Must be exactly: PP, LP, UP, or JS
- Case sensitive (must be uppercase)

### Issue: Fees not auto-generated when creating student

**Cause:** Class doesn't have grade_level set

**Fix:**
- Set grade_level on class BEFORE creating students
- Or manually generate fees for existing students

## Manual Fee Generation (If Needed)

If student was created without fees:

### Option 1: Admin Can Generate Manually

Use the API endpoint:
```javascript
POST /api/fee-structure/generate-for-student
{
  "student_id": 123,
  "academic_year": "2024/2025"
}
```

### Option 2: Recreate Student

1. Delete student (if test data)
2. Fix class grade_level
3. Create student again
4. Fees will auto-generate

## Verification

### Check if fee templates exist:

Login as admin and check:
- Pre-Primary (PP): 3 terms ✅
- Lower Primary (LP): 3 terms ✅
- Upper Primary (UP): 3 terms ✅
- Junior Secondary (JS): 3 terms ✅

All should be there!

## Summary

**The Fix:**
1. Go to Classes (as admin)
2. Edit the class where student is assigned
3. Set Grade Level to: PP, LP, UP, or JS
4. Save
5. Student can now see fee structure!

**Remember:**
- Grade level must be EXACTLY: PP, LP, UP, or JS
- Must be uppercase
- Must match one of the fee template categories
