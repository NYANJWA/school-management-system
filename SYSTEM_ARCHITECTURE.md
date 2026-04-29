# School Management System - System Architecture

## Visual System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    SCHOOL MANAGEMENT SYSTEM                      │
│                         (Full Stack)                             │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React)                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │    ADMIN     │  │   TEACHER    │  │   STUDENT    │         │
│  │  DASHBOARD   │  │  DASHBOARD   │  │   PORTAL     │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│         │                 │                  │                  │
│         ├─────────────────┼──────────────────┤                  │
│         │                                    │                  │
│  ┌──────▼────────────────────────────────────▼──────┐          │
│  │         SHARED COMPONENTS & ROUTING               │          │
│  │  • Login  • Navbar  • Students  • Teachers        │          │
│  │  • Classes  • Attendance  • Grades  • Fees        │          │
│  │  • Timetable  • Student Portal Components         │          │
│  └───────────────────────────────────────────────────┘          │
│                           │                                      │
└───────────────────────────┼──────────────────────────────────────┘
                            │
                    ┌───────▼────────┐
                    │   JWT TOKEN    │
                    │ AUTHENTICATION │
                    └───────┬────────┘
                            │
┌───────────────────────────▼──────────────────────────────────────┐
│                    BACKEND (Node.js/Express)                     │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │                  MIDDLEWARE LAYER                       │    │
│  │  • Authentication (JWT)  • Authorization (Roles)        │    │
│  └────────────────────────────────────────────────────────┘    │
│                           │                                     │
│  ┌────────────────────────▼─────────────────────────────┐      │
│  │                   API ROUTES                          │      │
│  │                                                        │      │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐           │      │
│  │  │   Auth   │  │ Students │  │ Teachers │           │      │
│  │  └──────────┘  └──────────┘  └──────────┘           │      │
│  │                                                        │      │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐           │      │
│  │  │ Classes  │  │ Subjects │  │Attendance│           │      │
│  │  └──────────┘  └──────────┘  └──────────┘           │      │
│  │                                                        │      │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐           │      │
│  │  │  Grades  │  │   Fees   │  │Timetable │           │      │
│  │  └──────────┘  └──────────┘  └──────────┘           │      │
│  │                                                        │      │
│  │  ┌────────────────────────────────────────┐          │      │
│  │  │       STUDENT PORTAL ROUTES            │          │      │
│  │  │  • Financials  • Academics             │          │      │
│  │  │  • Requests    • Settings              │          │      │
│  │  │  • Evaluation                          │          │      │
│  │  └────────────────────────────────────────┘          │      │
│  └────────────────────────────────────────────────────┘        │
│                           │                                     │
└───────────────────────────┼─────────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────────┐
│                    DATABASE (SQLite)                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │  users   │  │ students │  │ teachers │  │ classes  │       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘       │
│                                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │ subjects │  │  class_  │  │attendance│  │  grades  │       │
│  │          │  │ subjects │  │          │  │          │       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘       │
│                                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                     │
│  │   fees   │  │   fee_   │  │timetable │                     │
│  │          │  │ payments │  │          │                     │
│  └──────────┘  └──────────┘  └──────────┘                     │
│                                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                     │
│  │  leave_  │  │withdrawal│  │ subject_ │                     │
│  │ requests │  │ requests │  │evaluation│                     │
│  └──────────┘  └──────────┘  └──────────┘                     │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

## Data Flow Diagram

### Student Portal - Financial Summary Flow

```
┌──────────────┐
│   STUDENT    │
│   BROWSER    │
└──────┬───────┘
       │ 1. Login with credentials
       │    (admission number + password)
       ▼
┌──────────────┐
│    LOGIN     │
│  COMPONENT   │
└──────┬───────┘
       │ 2. POST /api/auth/login
       ▼
┌──────────────┐
│     AUTH     │
│    ROUTE     │
└──────┬───────┘
       │ 3. Verify credentials
       │    Generate JWT token
       ▼
┌──────────────┐
│   DATABASE   │
│    (users)   │
└──────┬───────┘
       │ 4. Return token + user data
       ▼
┌──────────────┐
│   STUDENT    │
│   BROWSER    │
│ (Store token)│
└──────┬───────┘
       │ 5. Navigate to portal
       ▼
┌──────────────┐
│  ENHANCED    │
│   STUDENT    │
│   PORTAL     │
└──────┬───────┘
       │ 6. GET /api/student-portal/financials/summary
       │    (with JWT token in header)
       ▼
┌──────────────┐
│   STUDENT    │
│   PORTAL     │
│    ROUTE     │
└──────┬───────┘
       │ 7. Verify token & role
       │    Extract user_id
       ▼
┌──────────────┐
│ MIDDLEWARE   │
│    (auth)    │
└──────┬───────┘
       │ 8. Query database
       │    - Get student by user_id
       │    - Calculate total billed
       │    - Calculate total paid
       │    - Calculate balance
       ▼
┌──────────────┐
│   DATABASE   │
│  (students,  │
│  fees, fee_  │
│   payments)  │
└──────┬───────┘
       │ 9. Return financial summary
       ▼
┌──────────────┐
│  FINANCIALS  │
│  COMPONENT   │
└──────┬───────┘
       │ 10. Display in KSh
       │     - Total Billed
       │     - Total Paid
       │     - Balance
       ▼
┌──────────────┐
│   STUDENT    │
│   BROWSER    │
│  (View data) │
└──────────────┘
```

## Component Hierarchy

### Enhanced Student Portal Structure

```
EnhancedStudentPortal
│
├── Sidebar
│   ├── Student Avatar
│   ├── Student Info
│   └── Navigation Menu
│       ├── Dashboard
│       ├── My Profile
│       ├── Financials
│       ├── Academics
│       ├── Student Requests
│       ├── Evaluation
│       └── Settings
│
└── Content Area
    │
    ├── Dashboard (default)
    │   ├── Welcome Banner
    │   ├── Financial Summary Card
    │   ├── Academic Info Card
    │   └── Quick Links
    │
    ├── Profile
    │   ├── Profile Header
    │   ├── Personal Information
    │   ├── Contact Information
    │   ├── Parent Information
    │   └── Academic Information
    │
    ├── Financials
    │   ├── Summary Card
    │   └── Tabs
    │       ├── Fee Payment
    │       ├── Fee Statement (PDF)
    │       ├── Receipts
    │       └── Household Fees
    │
    ├── Academics
    │   └── Tabs
    │       ├── Subject Registration
    │       ├── Transcript
    │       └── Exam Card (PDF)
    │
    ├── Requests
    │   └── Tabs
    │       ├── Leave Requests
    │       │   ├── Submit Form
    │       │   └── Request History
    │       └── Withdrawal Requests
    │           ├── Submit Form
    │           └── Request History
    │
    ├── Evaluation
    │   ├── Subject Selection
    │   ├── Teacher Display
    │   ├── 20 Questions Form
    │   └── Evaluation History
    │
    └── Settings
        ├── Change Password Form
        └── Security Tips
```

## Authentication & Authorization Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    USER AUTHENTICATION                       │
└─────────────────────────────────────────────────────────────┘

1. USER LOGIN
   ┌──────────┐
   │  Client  │ ──── POST /api/auth/login ───►
   └──────────┘      { username, password }
                                                ┌──────────┐
                                                │  Server  │
                                                └────┬─────┘
                                                     │
                                            2. Verify Credentials
                                                     │
                                                ┌────▼─────┐
                                                │ Database │
                                                └────┬─────┘
                                                     │
                                            3. Generate JWT Token
                                                     │
   ┌──────────┐                                     │
   │  Client  │ ◄──── Return Token + User Data ─────┘
   └────┬─────┘       { token, user: {id, username, role} }
        │
        │ 4. Store Token in localStorage
        │
        ▼
   ┌──────────┐
   │  Token   │
   │  Stored  │
   └──────────┘

5. SUBSEQUENT REQUESTS
   ┌──────────┐
   │  Client  │ ──── GET /api/protected-route ───►
   └──────────┘      Header: Authorization: Bearer <token>
                                                ┌──────────┐
                                                │  Server  │
                                                └────┬─────┘
                                                     │
                                            6. Verify Token
                                                     │
                                            ┌────────▼────────┐
                                            │  Middleware     │
                                            │  - Decode token │
                                            │  - Check role   │
                                            └────────┬────────┘
                                                     │
                                            7. Authorized?
                                                     │
                                    ┌────────────────┼────────────────┐
                                    │                                 │
                                   YES                               NO
                                    │                                 │
                            8. Process Request                9. Return 401
                                    │                                 │
   ┌──────────┐                     │                                 │
   │  Client  │ ◄──── Return Data ──┘                                 │
   └──────────┘                                                        │
                                                                       │
   ┌──────────┐                                                        │
   │  Client  │ ◄──── Unauthorized ─────────────────────────────────┘
   └──────────┘
```

## Role-Based Access Matrix

```
┌──────────────────┬───────┬─────────┬─────────┐
│     FEATURE      │ ADMIN │ TEACHER │ STUDENT │
├──────────────────┼───────┼─────────┼─────────┤
│ Dashboard        │   ✓   │    ✓    │    ✓    │
│ View Students    │   ✓   │    ✓    │    ✗    │
│ Add Students     │   ✓   │    ✗    │    ✗    │
│ Edit Students    │   ✓   │    ✗    │    ✗    │
│ Delete Students  │   ✓   │    ✗    │    ✗    │
│ View Teachers    │   ✓   │    ✓    │    ✗    │
│ Add Teachers     │   ✓   │    ✗    │    ✗    │
│ Edit Teachers    │   ✓   │    ✗    │    ✗    │
│ Delete Teachers  │   ✓   │    ✗    │    ✗    │
│ Manage Classes   │   ✓   │    ✗    │    ✗    │
│ Manage Subjects  │   ✓   │    ✗    │    ✗    │
│ Mark Attendance  │   ✓   │    ✓    │    ✗    │
│ View Attendance  │   ✓   │    ✓    │    ✓    │
│ Enter Grades     │   ✓   │    ✓    │    ✗    │
│ View Grades      │   ✓   │    ✓    │    ✓    │
│ Manage Fees      │   ✓   │    ✗    │    ✗    │
│ View Fees        │   ✓   │    ✓    │    ✓    │
│ Record Payments  │   ✓   │    ✗    │    ✗    │
│ Manage Timetable │   ✓   │    ✗    │    ✗    │
│ View Timetable   │   ✓   │    ✓    │    ✓    │
│ Student Portal   │   ✗   │    ✗    │    ✓    │
│ Submit Requests  │   ✗   │    ✗    │    ✓    │
│ Evaluate Teacher │   ✗   │    ✗    │    ✓    │
│ Change Password  │   ✓   │    ✓    │    ✓    │
└──────────────────┴───────┴─────────┴─────────┘
```

## Database Relationships

```
┌─────────┐         ┌──────────┐         ┌─────────┐
│  users  │────────►│ students │◄────────│  fees   │
└─────────┘         └────┬─────┘         └────┬────┘
     │                   │                     │
     │                   │                ┌────▼────┐
     │                   │                │   fee_  │
     │                   │                │ payments│
     │                   │                └─────────┘
     │                   │
     │                   ├────────────────┐
     │                   │                │
     │              ┌────▼────┐      ┌────▼────┐
     │              │attendance│      │  grades │
     │              └─────────┘      └─────────┘
     │                   │
     │                   │
     │              ┌────▼────┐
     │              │  leave_ │
     │              │ requests│
     │              └─────────┘
     │                   │
     │              ┌────▼────┐
     │              │withdrawal│
     │              │ requests│
     │              └─────────┘
     │
     ▼
┌─────────┐         ┌──────────┐
│ teachers│◄────────│  class_  │
└─────────┘         │ subjects │
     │              └────┬─────┘
     │                   │
     │              ┌────▼────┐
     │              │ subjects│
     │              └─────────┘
     │                   │
     │              ┌────▼────┐
     │              │ subject_│
     │              │evaluation│
     │              └─────────┘
     │
┌────▼────┐
│ classes │
└────┬────┘
     │
┌────▼────┐
│timetable│
└─────────┘
```

## Technology Stack Details

```
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND STACK                          │
├─────────────────────────────────────────────────────────────┤
│ • React 18.x          - UI Framework                        │
│ • React Router 6.x    - Client-side routing                 │
│ • Axios               - HTTP client                         │
│ • CSS3                - Styling                             │
│ • JavaScript ES6+     - Programming language                │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                      BACKEND STACK                           │
├─────────────────────────────────────────────────────────────┤
│ • Node.js 14+         - Runtime environment                 │
│ • Express.js 4.x      - Web framework                       │
│ • SQLite3             - Database                            │
│ • JWT                 - Authentication                      │
│ • bcryptjs            - Password hashing                    │
│ • cors                - Cross-origin resource sharing       │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    DEVELOPMENT TOOLS                         │
├─────────────────────────────────────────────────────────────┤
│ • npm                 - Package manager                     │
│ • Git                 - Version control                     │
│ • VS Code             - Code editor (recommended)           │
│ • Postman             - API testing (optional)              │
└─────────────────────────────────────────────────────────────┘
```

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    PRODUCTION DEPLOYMENT                     │
└─────────────────────────────────────────────────────────────┘

                    ┌──────────────┐
                    │   INTERNET   │
                    └──────┬───────┘
                           │
                    ┌──────▼───────┐
                    │  WEB SERVER  │
                    │   (Nginx)    │
                    └──────┬───────┘
                           │
              ┌────────────┼────────────┐
              │                         │
       ┌──────▼──────┐          ┌──────▼──────┐
       │   FRONTEND  │          │   BACKEND   │
       │   (React)   │          │  (Node.js)  │
       │   Port 80   │          │  Port 5000  │
       └─────────────┘          └──────┬──────┘
                                       │
                                ┌──────▼──────┐
                                │  DATABASE   │
                                │  (SQLite)   │
                                └─────────────┘

ALTERNATIVE: Single Server Deployment
┌─────────────────────────────────────────┐
│           SERVER (Port 5000)            │
│  ┌─────────────────────────────────┐   │
│  │  Express.js serves:             │   │
│  │  • API endpoints (/api/*)       │   │
│  │  • React build (static files)   │   │
│  └─────────────────────────────────┘   │
│  ┌─────────────────────────────────┐   │
│  │  SQLite Database                │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

## Security Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    SECURITY LAYERS                           │
└─────────────────────────────────────────────────────────────┘

LAYER 1: AUTHENTICATION
┌─────────────────────────────────────────┐
│ • JWT Token-based authentication        │
│ • Secure password hashing (bcrypt)      │
│ • Token expiration                      │
│ • Secure token storage (localStorage)   │
└─────────────────────────────────────────┘

LAYER 2: AUTHORIZATION
┌─────────────────────────────────────────┐
│ • Role-based access control (RBAC)      │
│ • Middleware authorization checks       │
│ • Route-level protection                │
│ • Resource-level permissions            │
└─────────────────────────────────────────┘

LAYER 3: DATA PROTECTION
┌─────────────────────────────────────────┐
│ • Password hashing (never plain text)   │
│ • SQL injection prevention              │
│ • Input validation                      │
│ • XSS protection                        │
└─────────────────────────────────────────┘

LAYER 4: API SECURITY
┌─────────────────────────────────────────┐
│ • CORS configuration                    │
│ • Rate limiting (recommended)           │
│ • HTTPS (production)                    │
│ • Secure headers                        │
└─────────────────────────────────────────┘
```

## Performance Optimization

```
┌─────────────────────────────────────────────────────────────┐
│                  OPTIMIZATION STRATEGIES                     │
└─────────────────────────────────────────────────────────────┘

FRONTEND
┌─────────────────────────────────────────┐
│ • Component lazy loading                │
│ • React.memo for expensive components   │
│ • Efficient state management            │
│ • CSS optimization                      │
│ • Image optimization                    │
│ • Bundle size optimization              │
└─────────────────────────────────────────┘

BACKEND
┌─────────────────────────────────────────┐
│ • Database query optimization           │
│ • Indexed database columns              │
│ • Connection pooling                    │
│ • Caching strategies                    │
│ • Efficient data serialization          │
│ • Async/await patterns                  │
└─────────────────────────────────────────┘

DATABASE
┌─────────────────────────────────────────┐
│ • Proper indexing                       │
│ • Query optimization                    │
│ • Normalized schema                     │
│ • Efficient joins                       │
│ • Regular maintenance                   │
└─────────────────────────────────────────┘
```

## Conclusion

This architecture provides:
- ✅ Scalable structure
- ✅ Clear separation of concerns
- ✅ Secure authentication & authorization
- ✅ Efficient data flow
- ✅ Maintainable codebase
- ✅ Production-ready design

The system is built with modern best practices and can be easily extended or modified as requirements evolve.
