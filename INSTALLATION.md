# School Management System - Installation Guide

## Prerequisites

Before you begin, ensure you have the following installed on your system:

- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Git** (optional, for cloning)

## Installation Steps

### 1. Install Dependencies

Open your terminal/command prompt in the project root directory and run:

```bash
npm run install-all
```

This command will:
- Install server dependencies
- Navigate to the client folder and install client dependencies

Alternatively, you can install them separately:

```bash
# Install server dependencies
npm install

# Install client dependencies
cd client
npm install
cd ..
```

### 2. Environment Configuration

The `.env` file is already created with default values. You can modify it if needed:

```
PORT=5000
JWT_SECRET=your_jwt_secret_key_change_this_in_production
DB_PATH=./database/school.db
NODE_ENV=development
```

**Important:** Change the `JWT_SECRET` to a secure random string in production!

### 3. Database Setup

The database will be automatically created when you start the server for the first time. It will:
- Create a SQLite database at `./database/school.db`
- Create all necessary tables
- Insert default users and sample data

## Running the Application

### Option 1: Run Both Server and Client Together (Recommended for Development)

```bash
npm run dev
```

This will start:
- Backend server on http://localhost:5000
- Frontend client on http://localhost:3000

### Option 2: Run Server and Client Separately

**Terminal 1 - Start the Backend Server:**
```bash
npm run server
```

**Terminal 2 - Start the Frontend Client:**
```bash
npm run client
```

## Default Login Credentials

After starting the application, you can log in with these default accounts:

### Admin Account
- **Username:** admin
- **Password:** admin123
- **Access:** Full system access

### Teacher Account
- **Username:** teacher1
- **Password:** teacher123
- **Access:** Can manage students, attendance, and grades

### Student Accounts
- **No default student accounts** are created during installation
- **Student accounts must be created by administrators**
- **Process:** Admin → Students → Add Student → Generates credentials
- **Format:** Admission Number (STU20240001) / Generated Password
- **Access:** View-only access to personal data

## Accessing the Application

1. Open your web browser
2. Navigate to http://localhost:3000
3. Log in with one of the default credentials above

## Troubleshooting

### Port Already in Use

If you get an error that port 5000 or 3000 is already in use:

**For Backend (Port 5000):**
- Change the `PORT` value in `.env` file
- Or stop the process using port 5000

**For Frontend (Port 3000):**
- The React app will prompt you to use a different port
- Press 'Y' to accept

### Database Errors

If you encounter database errors:
1. Delete the `database` folder
2. Restart the server - it will recreate the database

### Module Not Found Errors

If you get "module not found" errors:
```bash
# Clean install
rm -rf node_modules client/node_modules
npm run install-all
```

### Windows-Specific Issues

On Windows, if you encounter permission errors:
1. Run your terminal/command prompt as Administrator
2. Or use PowerShell instead of CMD

## Building for Production

To create a production build:

```bash
npm run build
```

This will create an optimized production build in the `client/build` folder.

## Project Structure

```
school-management-system/
├── server/                 # Backend code
│   ├── config/            # Database configuration
│   ├── middleware/        # Authentication middleware
│   ├── routes/            # API routes
│   └── index.js           # Server entry point
├── client/                # Frontend code
│   ├── public/            # Static files
│   └── src/               # React components
│       ├── components/    # UI components
│       ├── App.js         # Main app component
│       └── index.js       # React entry point
├── database/              # SQLite database (auto-created)
├── .env                   # Environment variables
├── package.json           # Server dependencies
└── README.md              # Documentation
```

## Next Steps

After successful installation:

1. **Explore the Dashboard** - View system statistics
2. **Add Students** - Navigate to Students section
3. **Create Classes** - Set up your school classes
4. **Add Teachers** - Register teaching staff
5. **Mark Attendance** - Track daily attendance
6. **Enter Grades** - Record student performance
7. **Manage Fees** - Handle fee collection

## Support

For issues or questions:
- Check the README.md for feature documentation
- Review the API endpoints in the code
- Check console logs for error messages

## Security Notes

⚠️ **Important for Production:**

1. Change the default `JWT_SECRET` in `.env`
2. Change all default passwords
3. Use HTTPS in production
4. Set up proper backup for the database
5. Implement rate limiting for API endpoints
6. Use environment-specific configurations

## Database Backup

To backup your database:
```bash
# Copy the database file
cp database/school.db database/school_backup_$(date +%Y%m%d).db
```

## Updating the Application

To update dependencies:
```bash
npm update
cd client && npm update
```

Enjoy using the School Management System! 🎓
