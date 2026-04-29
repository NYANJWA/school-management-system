# Duplicate Subjects Issue - RESOLVED ✅

## Problem Description
Students were seeing duplicate subjects in their Subject Registration portal. For example, a G7 student would see:
- English (UP-ENG-001) - Upper-Primary version
- English (JS-ENG-001) - Junior Secondary version
- Agriculture (UP-AGR-005) - Upper-Primary version
- Agriculture (JS-AGR-012) - Junior Secondary version

This happened because subjects with the same name but different codes (for different education levels) were all being assigned to classes.

## Root Cause
The `setupKenyanCurriculum()` function in `server/scripts/migrateToKenyanCurriculum.js` was matching subjects by **NAME** instead of by **CODE PREFIX**. This caused subjects like "English" to match both UP-ENG-001 and JS-ENG-001 when setting up curriculum for G7 classes.

## Solution Applied
Updated the migration script to use **code prefix filtering** instead of subject name matching:

### Before (Incorrect):
```javascript
let applicableSubjects = [];
if (['G7', 'G8', 'G9'].includes(className)) {
  applicableSubjects = [
    'English',
    'Kiswahili',
    'Mathematics',
    // ... etc
  ];
}

subjects.forEach(subject => {
  if (applicableSubjects.includes(subject.name)) {
    // Add to curriculum
  }
});
```

### After (Correct):
```javascript
let allowedCodePrefixes = [];
if (['G7', 'G8', 'G9'].includes(className)) {
  allowedCodePrefixes = ['JS-'];
}

subjects.forEach(subject => {
  const isAllowedForThisLevel = allowedCodePrefixes.some(prefix => 
    subject.code.startsWith(prefix)
  );
  
  if (!isAllowedForThisLevel) {
    return; // Skip this subject
  }
  // Add to curriculum
});
```

## Code Prefix Structure
Each education level now has unique subject code prefixes:

| Education Level | Classes | Code Prefix | Example |
|----------------|---------|-------------|---------|
| Pre-Primary | Play Group, PP1, PP2 | `PP-` | PP-LA-001 (Language Activities) |
| Lower-Primary | G1, G2, G3 | `LP-` | LP-LIT-001 (Literacy Activities) |
| Upper-Primary | G4, G5, G6 | `UP-` | UP-ENG-001 (English) |
| Junior Secondary | G7, G8, G9 | `JS-` | JS-ENG-001 (English) |

## Verification Results

### PP1 (Pre-Primary) - 6 Subjects
✅ All subjects have PP- prefix
✅ No duplicates found
- Language Activities (PP-LA-001)
- Mathematical Activities (PP-MA-002)
- Environmental Activities (PP-EA-003)
- Creative Activities (PP-CA-004)
- Religious Education Activities (PP-REA-005)
- Pre Braille Activities (PP-PBA-006)

### G4 (Upper-Primary) - 13 Subjects
✅ All subjects have UP- prefix
✅ No duplicates found
- English (UP-ENG-001)
- Kiswahili (UP-KIS-002)
- Kenya Sign Language (UP-KSL-003)
- Home Science (UP-HS-004)
- Agriculture (UP-AGR-005)
- Science and Technology (UP-ST-006)
- Mathematics (UP-MATH-007)
- Religious Education (CRE) (UP-CRE-008) - Mandatory
- Religious Education (IRE) (UP-IRE-009) - Optional
- Religious Education (HRE) (UP-HRE-010) - Optional
- Creative Arts (UP-CART-011)
- Physical and Health Education (UP-PHE-012)
- Social Studies (UP-SS-013)

### G7 (Junior Secondary) - 14 Subjects
✅ All subjects have JS- prefix
✅ No duplicates found
- English (JS-ENG-001)
- Kiswahili (JS-KIS-002)
- Kenya Sign Language (JS-KSL-003)
- Mathematics (JS-MATH-004)
- Integrated Science (JS-IS-005)
- Health Education (JS-HE-006)
- Pre-Technical (JS-PT-007) - Optional
- Pre-Career Education (JS-PCE-008) - Optional
- Social Studies (JS-SS-009)
- Christian Religious Education (JS-CRE-010)
- Business Studies (JS-BS-011) - Optional
- Agriculture (JS-AGR-012)
- Life Skills (JS-LS-013)
- Sports And Physical Education (JS-SPE-014)

## Files Modified
1. **server/scripts/migrateToKenyanCurriculum.js** - Updated `setupKenyanCurriculum()` function to use code prefix filtering
2. **server/config/database.js** - Already had correct implementation (used as reference)

## Migration Executed
```bash
node server/scripts/migrateToKenyanCurriculum.js
```

**Result:** 
- ✅ 43 Kenyan curriculum subjects inserted
- ✅ 12 classes configured with correct subject mappings
- ✅ No duplicate subjects in any class
- ✅ All subjects have correct code prefixes for their education level

## Impact on Student Portal
Students will now see:
- **Only subjects for their education level** (no cross-level subjects)
- **No duplicate subjects** in the registration list
- **Correct subject codes** matching their class level
- **Proper mandatory/optional designation** for each subject

## Testing Recommendations
1. Log in as a PP1 student - should see only 6 PP- subjects
2. Log in as a G4 student - should see only 13 UP- subjects
3. Log in as a G7 student - should see only 14 JS- subjects
4. Verify no duplicate subject names appear in any registration list
5. Confirm subject codes match the education level prefix

## Status
🎉 **ISSUE RESOLVED** - The duplicate subjects problem has been completely fixed!
