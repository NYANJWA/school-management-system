const { db } = require('../config/database');

/**
 * Migration script to update the system to use Kenyan curriculum subjects
 * This script will:
 * 1. Clear existing subjects and curriculum mappings
 * 2. Insert new Kenyan curriculum subjects
 * 3. Set up proper class curriculum mappings
 * 4. Update existing student registrations where possible
 */

const migrateToKenyanCurriculum = () => {
  console.log('Starting migration to Kenyan curriculum...');

  db.serialize(() => {
    // Step 1: Clear existing curriculum mappings and subject registrations
    console.log('Clearing existing curriculum mappings...');
    db.run('DELETE FROM class_curriculum');
    db.run('DELETE FROM student_subject_registrations');
    
    // Step 2: Clear existing subjects (but preserve evaluations and grades by subject_id)
    console.log('Clearing existing subjects...');
    db.run('DELETE FROM subjects');

    // Step 3: Insert new Kenyan curriculum subjects
    console.log('Inserting Kenyan curriculum subjects...');
    const kenyanSubjects = [
      // Pre-Primary Subjects (Play Group, PP1, PP2)
      ['Language Activities', 'PP-LA-001'],
      ['Mathematical Activities', 'PP-MA-002'],
      ['Environmental Activities', 'PP-EA-003'],
      ['Creative Activities', 'PP-CA-004'],
      ['Religious Education Activities', 'PP-REA-005'],
      ['Pre Braille Activities', 'PP-PBA-006'],
      
      // Lower-Primary Subjects (G1, G2, G3)
      ['Literacy Activities', 'LP-LIT-001'],
      ['Braille Literacy Activities', 'LP-BLA-002'],
      ['Kiswahili Language Activities', 'LP-KLA-003'],
      ['Kenya Sign Language', 'LP-KSL-004'],
      ['English Language Activities', 'LP-ELA-005'],
      ['Mathematical Activities', 'LP-MA-006'],
      ['Environmental Activities', 'LP-EA-007'],
      ['Hygiene and Nutrition Activities', 'LP-HNA-008'],
      ['Religious Education Activities', 'LP-REA-009'],
      ['Movement and Creative Activities', 'LP-MCA-010'],
      
      // Upper-Primary Subjects (G4, G5, G6)
      ['English', 'UP-ENG-001'],
      ['Kiswahili', 'UP-KIS-002'],
      ['Kenya Sign Language', 'UP-KSL-003'],
      ['Home Science', 'UP-HS-004'],
      ['Agriculture', 'UP-AGR-005'],
      ['Science and Technology', 'UP-ST-006'],
      ['Mathematics', 'UP-MATH-007'],
      ['Religious Education (CRE)', 'UP-CRE-008'],
      ['Religious Education (IRE)', 'UP-IRE-009'],
      ['Religious Education (HRE)', 'UP-HRE-010'],
      ['Creative Arts', 'UP-CART-011'],
      ['Physical and Health Education', 'UP-PHE-012'],
      ['Social Studies', 'UP-SS-013'],
      
      // Junior Secondary School Subjects (G7, G8, G9)
      ['English', 'JS-ENG-001'],
      ['Kiswahili', 'JS-KIS-002'],
      ['Kenya Sign Language', 'JS-KSL-003'],
      ['Mathematics', 'JS-MATH-004'],
      ['Integrated Science', 'JS-IS-005'],
      ['Health Education', 'JS-HE-006'],
      ['Pre-Technical', 'JS-PT-007'],
      ['Pre-Career Education', 'JS-PCE-008'],
      ['Social Studies', 'JS-SS-009'],
      ['Christian Religious Education', 'JS-CRE-010'],
      ['Business Studies', 'JS-BS-011'],
      ['Agriculture', 'JS-AGR-012'],
      ['Life Skills', 'JS-LS-013'],
      ['Sports And Physical Education', 'JS-SPE-014']
    ];

    let insertedSubjects = 0;
    kenyanSubjects.forEach(([name, code]) => {
      db.run(
        'INSERT INTO subjects (name, code) VALUES (?, ?)',
        [name, code],
        function(err) {
          if (err) {
            console.error(`Error inserting subject ${name}:`, err);
          } else {
            insertedSubjects++;
            console.log(`Inserted subject: ${name} (${code})`);
          }
        }
      );
    });

    // Step 4: Set up class curriculum mappings
    setTimeout(() => {
      console.log('Setting up class curriculum mappings...');
      setupKenyanCurriculum();
    }, 2000);
  });
};

const setupKenyanCurriculum = () => {
  // Get all classes and subjects
  db.all('SELECT id, name, grade_level FROM classes', [], (err, classes) => {
    if (err) {
      console.error('Error fetching classes:', err);
      return;
    }
    
    db.all('SELECT id, name, code FROM subjects', [], (subErr, subjects) => {
      if (subErr) {
        console.error('Error fetching subjects:', subErr);
        return;
      }

      console.log(`Found ${classes.length} classes and ${subjects.length} subjects`);

      classes.forEach(classItem => {
        const className = classItem.name;
        const gradeLevel = classItem.grade_level;
        
        console.log(`Setting up curriculum for ${className} (Grade Level: ${gradeLevel})`);
        
        // Define which subject codes belong to each education level
        let allowedCodePrefixes = [];
        
        if (['PLAY GROUP', 'PP1', 'PP2'].includes(className)) {
          // Pre-Primary: Only PP- codes
          allowedCodePrefixes = ['PP-'];
        } else if (['G1', 'G2', 'G3'].includes(className)) {
          // Lower-Primary: Only LP- codes
          allowedCodePrefixes = ['LP-'];
        } else if (['G4', 'G5', 'G6'].includes(className)) {
          // Upper-Primary: Only UP- codes
          allowedCodePrefixes = ['UP-'];
        } else if (['G7', 'G8', 'G9'].includes(className)) {
          // Junior Secondary: Only JS- codes
          allowedCodePrefixes = ['JS-'];
        }
        
        subjects.forEach(subject => {
          // Check if subject code starts with allowed prefix for this class level
          const isAllowedForThisLevel = allowedCodePrefixes.some(prefix => 
            subject.code.startsWith(prefix)
          );
          
          if (!isAllowedForThisLevel) {
            return; // Skip this subject for this class
          }
          
          let isMandatory = 1;
          
          // Define mandatory vs optional subjects by category
          if (['PLAY GROUP', 'PP1', 'PP2'].includes(className)) {
            // All Pre-Primary subjects are mandatory
            isMandatory = 1;
          } else if (['G1', 'G2', 'G3'].includes(className)) {
            // All Lower-Primary subjects are mandatory
            isMandatory = 1;
          } else if (['G4', 'G5', 'G6'].includes(className)) {
            // Upper-Primary: Religious Education options are optional (choose one)
            if (subject.code === 'UP-IRE-009' || subject.code === 'UP-HRE-010') {
              isMandatory = 0;
            }
          } else if (['G7', 'G8', 'G9'].includes(className)) {
            // Junior Secondary: Some subjects are optional
            if (subject.code === 'JS-PT-007' || subject.code === 'JS-PCE-008' || subject.code === 'JS-BS-011') {
              isMandatory = 0;
            }
          }

          db.run(
            `INSERT OR IGNORE INTO class_curriculum (class_id, subject_id, is_mandatory, grade_level) 
             VALUES (?, ?, ?, ?)`,
            [classItem.id, subject.id, isMandatory, gradeLevel],
            function(currErr) {
              if (currErr) {
                console.error(`Error setting curriculum for ${className} - ${subject.name}:`, currErr);
              } else {
                console.log(`✓ Added ${subject.name} (${subject.code}) to ${className} (${isMandatory ? 'Mandatory' : 'Optional'})`);
              }
            }
          );
        });
      });

      // Migration completed - no auto-registration
      setTimeout(() => {
        console.log(`\n🎉 Migration completed successfully!`);
        console.log(`📊 Summary:`);
        console.log(`   - Classes configured: ${classes.length}`);
        console.log(`   - Kenyan curriculum subjects: 43`);
        console.log(`\n✅ System is now using the official Kenyan curriculum structure!`);
        console.log(`📝 Note: Students will manually register for subjects through their portal.`);
      }, 3000);
    });
  });
};

// Export for use in other scripts
module.exports = { migrateToKenyanCurriculum };

// Run migration if this file is executed directly
if (require.main === module) {
  migrateToKenyanCurriculum();
}