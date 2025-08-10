# Admin System Setup Guide

## Overview
This system now includes a separate admin authentication system using the `admin_login` collection in MongoDB. Admins are required to change their default password on first login for security.

## Features
- **Separate Admin Collection**: Uses `admin_login` collection in MongoDB
- **Password Change Requirement**: New admins must change password on first login
- **Secure Authentication**: Password hashing with bcrypt
- **Admin Dashboard**: Dedicated admin interface with administrative tools
- **Role-based Access**: Separate admin and student authentication systems

## Setup Instructions

### 1. Start the Backend Server
```bash
cd backend
npm start
```

### 2. Create Default Admin Account
Run the setup script to create the default admin account:
```bash
cd backend
node setup-admin.js
```

This will create:
- **Username**: `admin`
- **Default Password**: `admin123`
- **Email**: `admin@skillcode.com`
- **Collection**: `admin_login`

### 3. Access Admin System
- **Admin Login**: http://localhost:5000/admin-login.html
- **Admin Dashboard**: http://localhost:5000/admin-dashboard.html
- **Student Login**: http://localhost:5000/ (main page)

## Admin Login Flow

1. **First Login**: Admin logs in with default credentials
2. **Password Change Required**: System automatically shows password change form
3. **New Password**: Admin sets a new secure password
4. **Access Granted**: Admin is redirected to admin dashboard
5. **Future Logins**: Normal login with new password

## Database Schema

### Admin Collection (`admin_login`)
```javascript
{
  username: String (required, unique),
  password: String (required, hashed),
  email: String (required, unique),
  mustChangePassword: Boolean (default: true),
  role: String (default: 'admin'),
  createdAt: Date (default: Date.now)
}
```

### Student Collection (`bulk_login`)
```javascript
{
  username: String (required, unique),
  password: String (required),
  mustChangePassword: Boolean (default: false)
}
```

## API Endpoints

### Admin Authentication
- `POST /api/admin/login` - Admin login
- `POST /api/admin/change-password` - Change admin password
- `POST /api/admin/create-default` - Create default admin (from dashboard)

### Student Authentication
- `POST /api/auth/login` - Student login
- `POST /api/auth/change-password` - Change student password

## Security Features

1. **Password Hashing**: All passwords are hashed using bcrypt
2. **Default Password Enforcement**: Admins must change default password
3. **Separate Collections**: Admin and student data are completely separated
4. **Role Validation**: Admin dashboard checks for proper admin role
5. **Session Management**: Proper logout and session clearing

## Usage

### For Administrators
1. Navigate to `/admin-login.html`
2. Login with admin credentials
3. Change password if required
4. Access admin dashboard for administrative tasks

### For Students
1. Navigate to main page (`/`)
2. Login with student credentials
3. Access student dashboard

## Troubleshooting

### Common Issues
1. **MongoDB Connection**: Ensure MongoDB is running on localhost:27017
2. **Port Conflicts**: Check if port 5000 is available
3. **Admin Not Found**: Run `setup-admin.js` to create default admin
4. **Password Change Issues**: Ensure new password meets requirements (min 6 characters)

### Reset Admin Password
If you need to reset an admin password:
1. Access MongoDB directly
2. Update the `mustChangePassword` field to `true`
3. Reset the password field to a known value
4. Admin will be prompted to change password on next login

## File Structure
```
login-page/
├── backend/
│   ├── models/
│   │   ├── User.js (student model)
│   │   └── Admin.js (admin model)
│   ├── routes/
│   │   ├── auth.js (student auth)
│   │   └── adminAuth.js (admin auth)
│   ├── server.js
│   └── setup-admin.js
├── admin-login.html
├── admin-dashboard.html
├── index.html (student login)
├── dashboard.html (student dashboard)
└── ADMIN_SETUP.md
```

## Next Steps
- Implement user management features
- Add course management capabilities
- Create analytics and reporting tools
- Implement system monitoring and logging
- Add backup and restore functionality
