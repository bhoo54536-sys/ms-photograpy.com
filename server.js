const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
// Serve assets statically so the frontend can retrieve images easily
app.use('/assets', express.static(path.join(__dirname, 'assets')));

// Database setup
const db = new sqlite3.Database('./bookings.db', (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        db.run(`CREATE TABLE IF NOT EXISTS bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            serviceType TEXT NOT NULL,
            hours INTEGER,
            message TEXT,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
        console.log('Database connected and ready.');
    }
});

// Setup Nodemailer transporter
// NOTE: For Gmail, use an "App Password" rather than your real password for security.
const transporter = nodemailer.createTransport({
    service: 'gmail', // Use your preferred email service
    auth: {
        user: 'your_email@gmail.com', // ⚠️ Replace with your email address
        pass: 'your_app_password'     // ⚠️ Replace with your email password or App Password
    }
});

// Mock services data with sample images
const services = [
    {
        id: 'wedding',
        title: 'Wedding Photography',
        description: 'Cinematic styling and epic lighting to capture your big day.',
        image: 'assets/wedding_hero_1775809905185.png',
        delay: '0s'
    },
    {
        id: 'video',
        title: 'Video Editing',
        description: 'High-end cinematic video editing, color grading, and montages.',
        image: 'assets/video_editing_1775809922046.png',
        delay: '0.1s'
    },
    {
        id: 'labels',
        title: 'Custom Labels',
        description: 'Beautiful school book labels, name tags, and product branding.',
        image: 'assets/custom_labels_1775809937461.png',
        delay: '0.2s'
    },
    {
        id: 'chocolate',
        title: 'Custom Chocolate Wrappers',
        description: 'Bespoke packaging and luxury wrappers for your special events.',
        image: 'assets/chocolate_wrapper_1775809951433.png',
        delay: '0.3s'
    },
    {
        id: 'frames',
        title: 'Photo Frames & Posters',
        description: 'Premium poster design and elegant custom framing services.',
        image: 'assets/photo_frame_1775809983764.png',
        delay: '0.4s'
    },
    {
        id: 'packing',
        title: 'Luxury Gift Packing',
        description: 'Professional gift wrapping to elevate your presents.',
        image: 'assets/gift_packing_1775809969237.png',
        delay: '0.5s'
    }
];

// Routes
app.get('/api/services', (req, res) => {
    res.json(services);
});

app.post('/api/book', (req, res) => {
    const { name, email, serviceType, hours, message } = req.body;

    if (!name || !email || !serviceType) {
        return res.status(400).json({ error: 'Please provide all required fields.' });
    }

    const sql = `INSERT INTO bookings (name, email, serviceType, hours, message) VALUES (?, ?, ?, ?, ?)`;
    db.run(sql, [name, email, serviceType, hours || null, message || ''], function(err) {
        if (err) {
            console.error('Error inserting booking:', err);
            return res.status(500).json({ error: 'Failed to create booking.' });
        }

        // Send Email Notification to the Admin (Shop Owner)
        const mailOptions = {
            from: 'your_email@gmail.com', // ⚠️ Replace with sending email
            to: 'manojkumar9353699912@gmail.com', // Admin's receiver email
            subject: `New Booking Request from ${name}`,
            html: `
                <h3>You have a new booking request!</h3>
                <p><b>Name:</b> ${name}</p>
                <p><b>Email:</b> ${email}</p>
                <p><b>Service Type:</b> ${serviceType}</p>
                <p><b>Hours:</b> ${hours || 'N/A'}</p>
                <p><b>Message/Details:</b> ${message || 'N/A'}</p>
            `
        };

        transporter.sendMail(mailOptions, (mailErr, info) => {
            if (mailErr) {
                console.error('Error sending email notification:', mailErr);
            } else {
                console.log('Email notification sent successfully:', info.response);
            }
        });

        res.status(201).json({ success: true, message: 'Booking created successfully!', bookingId: this.lastID });
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
