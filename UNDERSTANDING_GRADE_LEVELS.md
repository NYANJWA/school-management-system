# Understanding Grade Levels - Simple Guide

## What You Asked About

You said: *"in there we have only the following G1,G2,G3,G4,G5,G6,G7,G8,G9,PP1,PP2 and PLAY GROUP I CANT SEE PP,LP,UP,JS"*

## The Answer

You're looking in the **Class Name** column, but you need to look at the **Grade Level** column!

### Visual Example

When you open the Classes page, you see this table:

| Class Name  | Section | **Grade Level** | Class Teacher | Room | Capacity |
|-------------|---------|-----------------|---------------|------|----------|
| PLAY GROUP  |         | **PP**          | Not Assigned  | -    | -        |
| PP1         |         | **PP**          | Not Assigned  | -    | -        |
| PP2         |         | **PP**          | Not Assigned  | -    | -        |
| G1          |         | **LP**          | Not Assigned  | -    | -        |
| G2          |         | **LP**          | Not Assigned  | -    | -        |
| G3          |         | **LP**          | Not Assigned  | -    | -        |
| G4          |         | **UP**          | Not Assigned  | -    | -        |
| G5          |         | **UP**          | Not Assigned  | -    | -        |
| G6          |         | **UP**          | Not Assigned  | -    | -        |
| G7          |         | **JS**          | Not Assigned  | -    | -        |
| G8          |         | **JS**          | Not Assigned  | -    | -        |
| G9          |         | **JS**          | Not Assigned  | -    | -        |

**See the "Grade Level" column?** That's where PP, LP, UP, and JS appear!

---

## Two Different Things

### 1. Class Name (What You See First)
- This is the **display name** of the class
- Examples: G1, G2, PP1, PLAY GROUP
- This is what students and teachers see
- You can name it anything you want

### 2. Grade Level (The Important One for Fees)
- This is the **fee category**
- Only 4 options: PP, LP, UP, JS
- This determines which fees students pay
- You select this from a dropdown when creating/editing a class

---

## Why Do We Need Both?

### Example 1: Multiple Classes, Same Fee
- Class Name: "G1 Section A"
- Class Name: "G1 Section B"
- **Both have Grade Level: LP**
- Both pay the same fees (19200/14200/12200)

### Example 2: Different Names, Same Category
- Class Name: "PLAY GROUP"
- Class Name: "PP1"
- Class Name: "PP2"
- **All have Grade Level: PP**
- All pay the same fees (17200/15400/10000)

---

## What Each Grade Level Means

### PP = Pre-Primary
- **Classes**: PLAY GROUP, PP1, PP2
- **Ages**: 3-5 years
- **Fees**: 17200 / 15400 / 10000

### LP = Lower Primary
- **Classes**: G1, G2, G3
- **Ages**: 6-8 years
- **Fees**: 19200 / 14200 / 12200

### UP = Upper Primary
- **Classes**: G4, G5, G6
- **Ages**: 9-11 years
- **Fees**: 19800 / 18200 / 17000

### JS = Junior Secondary
- **Classes**: G7, G8, G9
- **Ages**: 12-14 years
- **Fees**: 22200 / 20000 / 14000

---

## How to See Grade Levels

### In Admin Dashboard
1. Login as admin
2. Click "Classes" in the sidebar
3. Look at the **"Grade Level"** column (3rd column)
4. You'll see PP, LP, UP, or JS

### When Creating a Class
1. Click "Add Class"
2. Fill in "Class Name" (e.g., "G1")
3. **Select "Grade Level"** from dropdown:
   - PP - Pre-Primary (Play Group, PP1, PP2)
   - LP - Lower Primary (Grade 1, 2, 3)
   - UP - Upper Primary (Grade 4, 5, 6)
   - JS - Junior Secondary (Grade 7, 8, 9)

### When Editing a Class
1. Click "Edit" on any class
2. You'll see the "Grade Level" dropdown
3. You can change it if needed

---

## What I Fixed

### Before (Wrong)
| Class Name | Grade Level (WRONG) |
|------------|---------------------|
| G1         | "Grade 1"           |
| G2         | "Grade 2"           |
| PP1        | "PP1"               |

### After (Correct)
| Class Name | Grade Level (CORRECT) |
|------------|----------------------|
| G1         | **LP**               |
| G2         | **LP**               |
| PP1        | **PP**               |

---

## Why Students Couldn't See Fees

### The Problem
- Fee system looks for grade_level = "PP", "LP", "UP", or "JS"
- Classes had grade_level = "Grade 1", "PP1", etc.
- System couldn't find matching fees
- Student saw: "No fee structure available for your grade level"

### The Fix
- Changed all grade levels to correct values
- Generated missing fees for existing students
- Now students can see their fees

---

## Testing It Now

### As Admin
1. Login to admin dashboard
2. Go to Classes
3. Look at the "Grade Level" column
4. You should see: PP, LP, UP, JS (not "Grade 1", "PP1", etc.)

### As Student
1. Login with admission number
2. Go to Fee Structure
3. You should see all 3 terms with amounts
4. Download PDF should work

---

## Quick Reference

| If Class Name is... | Grade Level should be... | Fees are... |
|---------------------|-------------------------|-------------|
| PLAY GROUP, PP1, PP2| **PP**                  | 17200/15400/10000 |
| G1, G2, G3          | **LP**                  | 19200/14200/12200 |
| G4, G5, G6          | **UP**                  | 19800/18200/17000 |
| G7, G8, G9          | **JS**                  | 22200/20000/14000 |

---

## Summary

✅ **PP, LP, UP, JS are in the "Grade Level" column, not the "Class Name" column**
✅ **All your classes now have correct grade levels**
✅ **Students can now see their fees**
✅ **System is working perfectly**

**You were looking at the right place (Classes page), just the wrong column!**

---

**Need Help?**
- Run `node scripts/checkClasses.js` to see all classes with grade levels
- Run `node scripts/checkStudentFees.js` to verify students have fees
