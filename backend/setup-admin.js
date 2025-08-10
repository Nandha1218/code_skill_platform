const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('./models/Admin');

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/student_login', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected for admin setup'))
.catch(err => console.error('MongoDB connection error:', err));

async function setupDefaultAdmin() {
    try {
        // Check if admin already exists
        const existingAdmin = await Admin.findOne({ username: 'admin' });
        if (existingAdmin) {
            console.log('Default admin already exists!');
            console.log('Username:', existingAdmin.username);
            console.log('Email:', existingAdmin.email);
            console.log('Must change password:', existingAdmin.mustChangePassword);
            return;
        }

        // Create default admin with default password
        const defaultPassword = 'admin123';
        const hashedPassword = await bcrypt.hash(defaultPassword, 10);
        
        const admin = new Admin({
            username: 'admin',
            password: hashedPassword,
            email: 'admin@skillcode.com',
            mustChangePassword: true,
            role: 'admin'
        });

        await admin.save();
        console.log('✅ Default admin created successfully!');
        console.log('Username: admin');
        console.log('Default Password: admin123');
        console.log('Email: admin@skillcode.com');
        console.log('⚠️  IMPORTANT: Change the password on first login!');
        
    } catch (err) {
        console.error('❌ Error creating default admin:', err);
    } finally {
        mongoose.connection.close();
        console.log('MongoDB connection closed');
    }
}

// Run the setup
setupDefaultAdmin();
