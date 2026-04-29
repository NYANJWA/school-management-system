# 🎓 School Management System - Quick Start Guide

Welcome! This guide will help you get the School Management System up and running in minutes.

## ⚡ Quick Start (3 Steps)

### Step 1: Install Dependencies
```bash
npm run install-all
```
Wait for all packages to install (this may take a few minutes).

### Step 2: Start the Application
```bash
npm run dev
```
This starts both the backend server and frontend client.

### Step 3: Open Your Browser
Navigate to: **http://localhost:3000**

## 🔐 Login Credentials

Choose one of these accounts to log in:

| Role | Username | Password | Access Level |
|------|----------|----------|--------------|
| **Admin** | admin | admin123 | Full access to everything |
| **Teacher** | teacher1 | teacher123 | Manage students, attendance, grades |
| **Student** | *Admin-generated* | *Admin-generated* | View personal data only |

**Important:** Student accounts must be created by the admin first. There are no default student logins.

## 📋 What You Can Do

### As Admin:
✅ Manage students, teachers, and classes  
✅ Mark attendance  
✅ Enter and manage grades  
✅ Create timetables  
✅ Manage fees and payments  
✅ View dashboard statistics  

### As Teacher:
✅ View and add students  
✅ Mark attendance  
✅ Enter grades  
✅ View timetables  

### As Student:
✅ View personal information  
✅ View grades  
✅ View attendance  
✅ View timetable  

## 🏫 Pre-configured Classes

The system comes with 12 classes already set up:
- **PLAY GROUP** - Early childhood
- **PP1, PP2** - Pre-Primary 1 & 2
- **G1 to G9** - Grade 1 to Grade 9

You can add sections (A, B, C) or more classes as needed!  

## 🎯 First Steps After Login

1. **Explore the Dashboard** - See system overview with 12 pre-configured classes
2. **View Classes** - Check out PLAY GROUP, PP1, PP2, G1-G9 already set up
3. **Add a Student** - Go to Students → Add Student → Assign to a class
4. **Assign Teachers** - Go to Classes → Edit → Assign class teachers
5. **Mark Attendance** - Go to Attendance → Select class and date
6. **Enter Grades** - Go to Grades → Add Grade

## 📁 Project Structure

```
school-management-system/
├── server/              # Backend (Node.js + Express)
├── client/              # Frontend (React)
├── database/            # SQLite database (auto-created)
├── README.md            # Full documentation
├── INSTALLATION.md      # Detailed installation guide
├── API_DOCUMENTATION.md # API reference
└── START_HERE.md        # This file
```

## 🛠️ Troubleshooting

### Port Already in Use?
If port 5000 or 3000 is busy:
- Change `PORT` in `.env` file for backend
- React will prompt you to use another port for frontend

### Database Issues?
Delete the `database` folder and restart - it will recreate automatically.

### Module Errors?
```bash
rm -rf node_modules client/node_modules
npm run install-all
```

## 📚 Need More Help?

- **Full Documentation**: See `README.md`
- **Installation Guide**: See `INSTALLATION.md`
- **API Reference**: See `API_DOCUMENTATION.md`

## 🚀 Features Included

- ✅ Student Management
- ✅ Teacher Management
- ✅ Class Management
- ✅ Attendance Tracking
- ✅ Grade Management
- ✅ Timetable Scheduling
- ✅ Fee Management & Payments
- ✅ **Role-Based Dashboards** (Admin, Teacher, Student)
- ✅ Role-Based Access Control
- ✅ Search & Filter Functionality
- ✅ Responsive Design

## 💡 Tips

1. **Change Default Passwords**: After first login, change all default passwords
2. **Backup Database**: Regularly backup the `database/school.db` file
3. **Use Admin Account**: Start with admin account to set up the system
4. **Add Sample Data**: Create a few students and classes to test features

## 🎉 You're All Set!

The system is ready to use. Start by logging in as admin and exploring the features.

**Happy Managing! 🎓**

---

**Need Support?**  
Check the console logs for any errors and refer to the documentation files.
