# Duplicate Removal and Unregister Feature Fix

## Date: April 26, 2026

## Issues Fixed

### 1. ✅ Duplicate Subjects in Available Subjects List
**Problem**: Each subject was appearing 5 times (70 total instead of 14) in the "Available Subjects to Register" section.

**Root Cause**: The `class_curriculum` table had 5 duplicate entries for each subject in class 11 (Junior Secondary).

**Solution**: 
- Created a cleanup script that identified and removed duplicate entries
- Kept only one entry per subject in the `class_curriculum` table
- Deleted 56 duplicate entries
- Verified that each subject now appears exactly once

**Result**: Students now see exactly 14 unique subjects (11 mandatory + 3 optional) with no duplicates.

---

### 2. ✅ Unregister Button Only for All Subjects
**Problem**: The unregister button was only showing for optional subjects. Students couldn't unregister from mandatory subjects.

**Root Cause**: 
- Frontend had a condition `{!registration.is_mandatory && (` that hid the button for mandatory subjects
- Backend had validation that blocked unregistering from mandatory subjects

**Solution**:

#### Frontend Changes (`client/src/components/StudentPortal/SubjectRegistration.js`):
- Removed the conditional rendering that hid the unregister button for mandatory subjects
- Now shows unregister button for ALL subjects (both mandatory and optional)
- Updated the button to pass `isMandatory` parameter to the `handleUnregister` function
- The confirmation dialog now shows different messages for mandatory vs optional subjects:
  - Mandatory: "Are you sure you want to unregister from [Subject]? This is a mandatory subject."
  - Optional: "Are you sure you want to unregister from [Subject]?"

#### Backend Changes (`server/routes/subjectRegistrations.js`):
- Removed the validation check that blocked unregistering from mandatory subjects
- Simplified the DELETE endpoint to allow unregistering from any subject
- Updated endpoint comment from "only for non-mandatory subjects" to "now allows both mandatory and optional"

**Result**: Students can now unregister from ANY subject with appropriate confirmation dialogs.

---

## Files Modified

### Backend
1. **server/routes/subjectRegistrations.js**
   - Updated DELETE `/unregister/:registrationId` endpoint
   - Removed mandatory subject restriction
   - Simplified query to just check if registration exists

### Frontend
2. **client/src/components/StudentPortal/SubjectRegistration.js**
   - Removed conditional rendering for unregister button
   - Added `isMandatory` parameter to `handleUnregister` function call
   - Shows unregister button for all registered subjects

### Database
3. **database/school.db**
   - Cleaned up `class_curriculum` table
   - Removed 56 duplicate entries for class 11
   - Each subject now appears exactly once per class

---

## Testing Performed

### 1. Database Verification
- Ran query to check for duplicates before cleanup: Found 70 entries (5x duplicates)
- Ran cleanup script: Deleted 56 duplicate entries
- Ran query to verify after cleanup: Found 14 unique entries (no duplicates)

### 2. Server Restart
- Stopped the backend server
- Started the backend server with updated code
- Verified server is running successfully

---

## Expected Behavior After Fix

### Available Subjects Section
- ✅ Shows exactly 14 unique subjects for Junior Secondary (Grade 11)
- ✅ No duplicate subjects displayed
- ✅ Each subject appears only once
- ✅ Subjects already registered are hidden from this list

### Registered Subjects Section
- ✅ Shows all subjects the student has registered for
- ✅ Each registered subject has an "Unregister" button
- ✅ Unregister button appears for BOTH mandatory and optional subjects
- ✅ Clicking unregister shows appropriate confirmation message
- ✅ Mandatory subjects show warning: "This is a mandatory subject"
- ✅ Optional subjects show standard confirmation

### Subject Registration Flow
1. Student sees available subjects (no duplicates)
2. Student selects subjects to register
3. Student clicks "Register Selected Subjects"
4. Registered subjects appear in "Your Registered Subjects" section
5. Registered subjects disappear from "Available Subjects" section
6. Student can unregister from any subject (with confirmation)
7. Unregistered subjects reappear in "Available Subjects" section

---

## Technical Details

### Database Cleanup Query
```sql
-- For each subject in class 11, keep only the first entry and delete the rest
DELETE FROM class_curriculum 
WHERE id IN (
  SELECT id FROM class_curriculum 
  WHERE class_id = 11 AND subject_id = ? 
  ORDER BY id ASC 
  OFFSET 1
)
```

### Backend Endpoint Changes
**Before:**
```javascript
// Check if the subject is mandatory
if (registration.is_mandatory) {
  return res.status(400).json({ 
    error: `Cannot unregister from mandatory subject: ${registration.subject_name}` 
  });
}
```

**After:**
```javascript
// Delete the registration (now allows both mandatory and optional subjects)
db.run('DELETE FROM student_subject_registrations WHERE id = ?', ...);
```

### Frontend Component Changes
**Before:**
```javascript
{!registration.is_mandatory && (
  <button onClick={() => handleUnregister(registration.id, registration.subject_name)}>
    Unregister
  </button>
)}
```

**After:**
```javascript
<button onClick={() => handleUnregister(registration.id, registration.subject_name, registration.is_mandatory)}>
  Unregister
</button>
```

---

## Summary

All duplicate subjects have been removed from the database, and students can now:
1. ✅ See each subject only once in the available subjects list
2. ✅ Register for subjects without confusion from duplicates
3. ✅ Unregister from ANY subject (both mandatory and optional)
4. ✅ See appropriate confirmation messages based on subject type
5. ✅ Have a clean, intuitive subject registration experience

The system now properly handles the Kenyan CBC curriculum with unique subject codes per level, and students have full control over their subject registrations.
