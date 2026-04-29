# Update Existing Classes with Grade Levels

## Problem
Your existing classes (G1, G2, G3, etc.) don't have the correct grade_level set for fee structure.

## Solution - Update Each Class

### Step 1: Login as Admin

### Step 2: Go to Classes Section

### Step 3: Edit Each Class and Set Grade Level

#### For Play Group, PP1, PP2:
- **Edit the class**
- **Grade Level**: Select **PP - Pre-Primary (Play Group, PP1, PP2)**
- **Save**

#### For Grade 1, Grade 2, Grade 3:
- **Edit the class**
- **Grade Level**: Select **LP - Lower Primary (Grade 1, 2, 3)**
- **Save**

#### For Grade 4, Grade 5, Grade 6:
- **Edit the class**
- **Grade Level**: Select **UP - Upper Primary (Grade 4, 5, 6)**
- **Save**

#### For Grade 7, Grade 8, Grade 9:
- **Edit the class**
- **Grade Level**: Select **JS - Junior Secondary (Grade 7, 8, 9)**
- **Save**

## Quick Reference Table

| Class Name | Grade Level to Select |
|------------|----------------------|
| Play Group | PP - Pre-Primary |
| PP1 | PP - Pre-Primary |
| PP2 | PP - Pre-Primary |
| G1 (Grade 1) | LP - Lower Primary |
| G2 (Grade 2) | LP - Lower Primary |
| G3 (Grade 3) | LP - Lower Primary |
| G4 (Grade 4) | UP - Upper Primary |
| G5 (Grade 5) | UP - Upper Primary |
| G6 (Grade 6) | UP - Upper Primary |
| G7 (Grade 7) | JS - Junior Secondary |
| G8 (Grade 8) | JS - Junior Secondary |
| G9 (Grade 9) | JS - Junior Secondary |

## After Updating Classes

### For Existing Students:
If students were created BEFORE you set the grade levels, they won't have fees yet.

**Option 1: Recreate Students** (if test data)
1. Delete the student
2. Create them again
3. Fees will auto-generate

**Option 2: Keep Students and Generate Fees Manually**
I can create a script to generate fees for all existing students.

### For New Students:
Once classes have correct grade levels:
1. Create new student
2. Assign to class
3. Fees automatically generate! ✅

## Verification

After updating a class:
1. **Create a test student** in that class
2. **Login as that student**
3. **Go to Fee Structure**
4. **Should see fees!** ✅

## Example Workflow

### Update Grade 4 Class:
1. Go to Classes
2. Find "G4" or "Grade 4"
3. Click Edit
4. Grade Level dropdown → Select "UP - Upper Primary (Grade 4, 5, 6)"
5. Save
6. Done! ✅

### Create Student in Grade 4:
1. Go to Students
2. Add New Student
3. Assign to "G4" class
4. Save
5. Fees automatically created! ✅

### Student Logs In:
1. Student logs into portal
2. Goes to Fee Structure
3. Sees:
   - Student information
   - Term 1: KES 19,800
   - Term 2: KES 18,200
   - Term 3: KES 17,000
4. Can download PDF! ✅

## Important Notes

### Grade Level Options:
- **PP** = Pre-Primary (Play Group, PP1, PP2)
  - Term 1: 17,200 | Term 2: 15,400 | Term 3: 10,000
  
- **LP** = Lower Primary (Grade 1, 2, 3)
  - Term 1: 19,200 | Term 2: 14,200 | Term 3: 12,200
  
- **UP** = Upper Primary (Grade 4, 5, 6)
  - Term 1: 19,800 | Term 2: 18,200 | Term 3: 17,000
  
- **JS** = Junior Secondary (Grade 7, 8, 9)
  - Term 1: 22,200 | Term 2: 20,000 | Term 3: 14,000

### Why These Categories?
This follows the Kenyan CBC (Competency-Based Curriculum) structure:
- Pre-Primary: Foundation
- Lower Primary: Grades 1-3
- Upper Primary: Grades 4-6
- Junior Secondary: Grades 7-9

## Troubleshooting

### Issue: Can't see grade level dropdown

**Solution:** Refresh the page after the code update

### Issue: Student still can't see fees

**Check:**
1. Is class grade_level set? (Edit class to verify)
2. Is student assigned to that class?
3. Did student logout and login again?

### Issue: Wrong fees showing

**Check:** Is the correct grade level selected for the class?

## Summary

**What You Need to Do:**
1. ✅ Go to Classes (as admin)
2. ✅ Edit each class (G1, G2, G3, etc.)
3. ✅ Select correct Grade Level from dropdown
4. ✅ Save
5. ✅ Create new students or regenerate fees for existing ones

**After This:**
- ✅ All new students will have fees auto-generated
- ✅ Students can view their fee structure
- ✅ Students can download personalized PDFs
- ✅ Everything works! 🎉
