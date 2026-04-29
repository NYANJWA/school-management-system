# Teacher Subject Assignment Workflow

## Complete System Flow

### Step 1: Teacher Self-Assignment (FIRST)
**Location**: Teacher Portal → My Subjects → All Subjects tab

**What happens**:
1. Teacher logs in
2. Goes to "My Subjects" page
3. Clicks "All Subjects" tab
4. Sees ALL CBC subjects for ALL classes (based on grade level matching)
5. Teacher clicks "Assign to Me" for desired subjects
6. System stores assignment in timetable table (if timetable exists) or just confirms (if no timetable yet)

**Backend Route**: `/api/teacher-subjects/available-subjects`
- Returns all subjects from `subjects` table crossed with `classes` table
- Matches subjects to classes by grade_level
- Shows current teacher assignments if any exist

### Step 2: Admin Generates Timetable (SECOND)
**Location**: Admin Portal → CBC Timetable → Select Class → Generate

**What happens**:
1. Admin selects a class
2. Admin clicks "Generate CBC Timetable"
3. System:
   - Checks for existing teacher assignments for that class
   - Saves those assignments temporarily
   - Deletes old timetable
   - Generates new timetable with CBC curriculum
   - Applies saved teacher assignments to new timetable
   - Unassigned subjects remain without teachers

**Backend Route**: `/api/timetable-generator/generate/:classId`
- Gets pre-assigned teachers BEFORE deleting old timetable
- Generates timetable slots based on CBC template
- Inserts slots with teacher_id from pre-assignments
- Returns success with count of teachers preserved

### Step 3: Teacher Views Timetable (THIRD)
**Location**: Teacher Portal → Timetable

**What happens**:
1. Teacher clicks "Timetable" in sidebar
2. System fetches only that teacher's lessons
3. Displays weekly schedule organized by day
4. Shows: Time, Subject, Class, Room
5. Teacher can download PDF of their personal timetable

**Backend Route**: `/api/timetable/teacher-schedule`
- Fetches timetable entries where teacher_id matches logged-in teacher
- Returns sorted by day and time
- Includes class and subject details

## Key Points

### ✅ Teachers Can Assign Themselves ANYTIME
- Don't need to wait for admin
- Can assign before or after timetable generation
- Assignments are preserved when timetable is regenerated

### ✅ Admin Can Also Assign Teachers
- Through CBC Timetable Generator
- Can override teacher self-assignments
- Can assign teachers who haven't self-assigned

### ✅ Timetable Generation Preserves Assignments
- Checks for existing teacher assignments
- Saves them before deleting old timetable
- Applies them to newly generated timetable
- Only affects the specific class being generated

### ✅ Teacher Timetable Shows Only Their Lessons
- No access to other teachers' schedules
- Organized by day of week
- Downloadable as professional PDF
- Includes summary statistics

## Database Flow

### Tables Involved:

1. **subjects** - All CBC subjects with grade levels
2. **classes** - All classes with grade levels
3. **teachers** - Teacher profiles
4. **timetable** - Generated schedule with teacher assignments
5. **timetable_templates** - CBC curriculum templates

### Assignment Storage:
- Teacher assignments are stored in `timetable.teacher_id`
- When timetable doesn't exist yet, assignment is just confirmed (will be applied when generated)
- When timetable exists, teacher_id is updated immediately

## Error Handling

### If Teacher Sees "Error loading subjects":
1. Check server is running
2. Check teacher has a profile (user_id linked to teachers table)
3. Check subjects exist in database
4. Check classes exist in database
5. Restart server to load new code

### If Subjects Don't Appear:
1. Verify subjects table has data
2. Verify classes table has data
3. Verify grade_level matches between subjects and classes
4. Check browser console for errors
5. Check server logs for errors

### If Timetable Generation Fails:
1. Check class exists
2. Check CBC templates exist for that grade level
3. Check subjects exist for that grade level
4. Check academic year and term are provided
5. Check server logs for specific error

## API Endpoints Summary

### Teacher Subjects:
- `GET /api/teacher-subjects/my-subjects` - Get teacher's assigned subjects
- `GET /api/teacher-subjects/available-subjects` - Get all subjects (for self-assignment)
- `POST /api/teacher-subjects/self-assign` - Teacher assigns themselves
- `POST /api/teacher-subjects/unassign` - Teacher unassigns themselves

### Timetable:
- `GET /api/timetable/teacher-schedule` - Get teacher's personal timetable
- `GET /api/timetable` - Get timetable (admin, with filters)
- `POST /api/timetable` - Create timetable entry (admin)
- `PUT /api/timetable/:id` - Update timetable entry (admin)
- `DELETE /api/timetable/:id` - Delete timetable entry (admin)

### Timetable Generator:
- `GET /api/timetable-generator/template/:gradeLevel` - Get CBC template
- `POST /api/timetable-generator/generate/:classId` - Generate timetable
- `GET /api/timetable-generator/class-subjects/:classId` - Get class subjects (admin)
- `POST /api/timetable-generator/assign-teacher` - Assign teacher (admin)

## Testing Checklist

### Test as Teacher:
- [ ] Login as teacher
- [ ] Go to "My Subjects"
- [ ] See "All Subjects" tab with subjects listed
- [ ] Assign yourself to a subject
- [ ] See it appear in "My Assigned Subjects" tab
- [ ] Go to "Timetable" (may be empty if not generated yet)
- [ ] After admin generates, see your lessons
- [ ] Download PDF of your timetable

### Test as Admin:
- [ ] Login as admin
- [ ] Go to "CBC Timetable"
- [ ] Select a class
- [ ] Click "Generate CBC Timetable"
- [ ] See success message with teachers preserved count
- [ ] Verify teacher assignments were kept
- [ ] Assign additional teachers if needed

## Troubleshooting

### Server Won't Start:
```bash
# Kill all node processes
taskkill /F /IM node.exe

# Restart
npm run dev
```

### Port 5000 Already in Use:
```bash
# Find process using port 5000
netstat -ano | findstr :5000

# Kill that process
taskkill /F /PID <process_id>
```

### Changes Not Reflecting:
1. Stop server (Ctrl+C)
2. Kill all node processes
3. Restart server
4. Hard refresh browser (Ctrl+Shift+R)

## Files Modified

### Backend:
- `server/routes/teacherSubjects.js` - Teacher subject assignment routes
- `server/routes/timetableGenerator.js` - Preserve teacher assignments
- `server/routes/timetable.js` - Teacher schedule endpoint

### Frontend:
- `client/src/components/TeacherSubjects.js` - Subject assignment UI
- `client/src/components/Timetable.js` - Teacher timetable view with PDF

## Next Steps After Restart

1. **Restart server**: `npm run dev`
2. **Login as teacher**
3. **Go to "My Subjects"**
4. **Click "All Subjects" tab**
5. **You should see all CBC subjects for all classes**
6. **Assign yourself to subjects**
7. **Ask admin to generate timetable**
8. **View your timetable in "Timetable" menu**
9. **Download PDF**
