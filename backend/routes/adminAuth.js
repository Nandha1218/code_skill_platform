const express = require('express');
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
const router = express.Router();

// Admin Login
router.post('/login', async (req, res) => {
    const { username, password } = req.body;

    try {
        const admin = await Admin.findOne({ username });
        if (!admin) return res.status(401).json({ message: 'Admin not found' });

        // Check if password is hashed or plain text (for backward compatibility)
        let isMatch;
        if (admin.password.startsWith('$2')) {
            // Password is hashed
            isMatch = await bcrypt.compare(password, admin.password);
        } else {
            // Password is plain text (legacy)
            isMatch = (password === admin.password);
        }

        if (!isMatch) return res.status(401).json({ message: 'Invalid password' });

        // Check if admin must change password
        if (admin.mustChangePassword) {
            return res.status(200).json({ 
                message: 'login-successful', 
                mustChangePassword: true,
                username: admin.username,
                role: admin.role
            });
        }

        return res.status(200).json({ 
            message: 'Login successful',
            username: admin.username,
            role: admin.role
        });
    } catch (err) {
        console.error('Admin login error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
});

// Admin Change Password
router.post('/change-password', async (req, res) => {
    const { username, oldPassword, newPassword } = req.body;

    // Validate new password
    if (!newPassword || newPassword.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    try {
        const admin = await Admin.findOne({ username });
        if (!admin) return res.status(404).json({ message: 'Admin not found' });

        // Check old password
        let isMatch;
        if (admin.password.startsWith('$2')) {
            // Password is hashed
            isMatch = await bcrypt.compare(oldPassword, admin.password);
        } else {
            // Password is plain text (legacy)
            isMatch = (oldPassword === admin.password);
        }

        if (!isMatch) return res.status(401).json({ message: 'Old password is incorrect' });

        // Hash new password
        const hashedNewPassword = await bcrypt.hash(newPassword, 10);
        admin.password = hashedNewPassword;
        admin.mustChangePassword = false; // Reset the flag
        await admin.save();

        return res.status(200).json({ message: 'Password changed successfully' });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
});

// Create default admin (for initial setup)
router.post('/create-default', async (req, res) => {
    try {
        // Check if admin already exists
        const existingAdmin = await Admin.findOne({ username: 'admin' });
        if (existingAdmin) {
            return res.status(400).json({ message: 'Default admin already exists' });
        }

        // Create default admin with default password
        const defaultPassword = 'admin123'; // You can change this default password
        const hashedPassword = await bcrypt.hash(defaultPassword, 10);
        
        const admin = new Admin({
            username: 'admin',
            password: hashedPassword,
            email: 'admin@skillcode.com',
            mustChangePassword: true,
            role: 'admin'
        });

        await admin.save();
        res.status(201).json({ 
            message: 'Default admin created successfully',
            username: 'admin',
            defaultPassword: defaultPassword
        });
    } catch (err) {
        console.error('Create admin error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
