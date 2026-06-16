const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');

// ─── Models ────────────────────────────────────────────────────────────────────
const Profile = require('./models/Profile');
const Project = require('./models/Project');
const Skill   = require('./models/Skill');
const Service = require('./models/Service');
const Message = require('./models/Message');

const app = express();

// ─── Middleware ─────────────────────────────────────────────────────────────────
app.use(cors({
  origin: [
    'http://localhost:3000',  // portfolio frontend
    'http://localhost:5173',  // admin panel frontend
    'http://localhost:5174'  
  ],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── JWT Auth Middleware ─────────────────────────────────────────────────────────
const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided. Access denied.' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
};

// ─── Start Server ────────────────────────────────────────────────────────────────
const startServer = async () => {
  try {
    // 1. Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Successfully connected to MongoDB!');


    // ═══════════════════════════════════════════════════════════════════════════
    //  AUTH ROUTES
    // ═══════════════════════════════════════════════════════════════════════════

    // POST /api/admin/login  — returns a JWT if credentials match .env values
    app.post('/api/admin/login', async (req, res) => {
      try {
        const { username, password } = req.body;

        const validUsername = username === process.env.ADMIN_USERNAME;
        const validPassword = await bcrypt.compare(password, process.env.ADMIN_PASSWORD_HASH);

        if (!validUsername || !validPassword) {
          return res.status(401).json({ message: 'Invalid username or password.' });
        }

        const token = jwt.sign(
          { username },
          process.env.JWT_SECRET,
          { expiresIn: '8h' }
        );

        res.json({ token, message: 'Login successful!' });
      } catch (err) {
        res.status(500).json({ message: err.message });
      }
    });

    // GET /api/admin/verify — checks if a token is still valid (used by frontend)
    app.get('/api/admin/verify', protect, (req, res) => {
      res.json({ valid: true, admin: req.admin.username });
    });


    // ═══════════════════════════════════════════════════════════════════════════
    //  PROFILE ROUTES
    // ═══════════════════════════════════════════════════════════════════════════

    // GET  /api/profile  — public (used by portfolio)
    app.get('/api/profile', async (req, res) => {
      try {
        const profile = await Profile.findOne();
        res.json(profile || {});
      } catch (err) {
        res.status(500).json({ message: err.message });
      }
    });

    // PUT  /api/profile  — protected (admin only); upserts the single profile doc
    app.put('/api/profile', protect, async (req, res) => {
      try {
        const profile = await Profile.findOneAndUpdate(
          {},
          { $set: req.body },
          { new: true, upsert: true, runValidators: true }
        );
        res.json(profile);
      } catch (err) {
        res.status(400).json({ message: err.message });
      }
    });


    // ═══════════════════════════════════════════════════════════════════════════
    //  PROJECT ROUTES
    // ═══════════════════════════════════════════════════════════════════════════

    // GET  /api/projects  — public
    app.get('/api/projects', async (req, res) => {
      try {
        const projects = await Project.find().sort({ _id: -1 });
        res.json(projects);
      } catch (err) {
        res.status(500).json({ message: err.message });
      }
    });

    // POST /api/projects  — protected
    app.post('/api/projects', protect, async (req, res) => {
      try {
        const project = new Project(req.body);
        const saved = await project.save();
        res.status(201).json(saved);
      } catch (err) {
        res.status(400).json({ message: err.message });
      }
    });

    // PUT  /api/projects/:id  — protected
    app.put('/api/projects/:id', protect, async (req, res) => {
      try {
        const project = await Project.findByIdAndUpdate(
          req.params.id,
          { $set: req.body },
          { new: true, runValidators: true }
        );
        if (!project) return res.status(404).json({ message: 'Project not found.' });
        res.json(project);
      } catch (err) {
        res.status(400).json({ message: err.message });
      }
    });

    // DELETE /api/projects/:id  — protected
    app.delete('/api/projects/:id', protect, async (req, res) => {
      try {
        const project = await Project.findByIdAndDelete(req.params.id);
        if (!project) return res.status(404).json({ message: 'Project not found.' });
        res.json({ message: 'Project deleted successfully.' });
      } catch (err) {
        res.status(500).json({ message: err.message });
      }
    });


    // ═══════════════════════════════════════════════════════════════════════════
    //  SKILL ROUTES
    // ═══════════════════════════════════════════════════════════════════════════

    // GET  /api/skills  — public
    app.get('/api/skills', async (req, res) => {
      try {
        const skills = await Skill.find().sort({ name: 1 });
        res.json(skills);
      } catch (err) {
        res.status(500).json({ message: err.message });
      }
    });

    // POST /api/skills  — protected
    app.post('/api/skills', protect, async (req, res) => {
      try {
        const skill = new Skill(req.body);
        const saved = await skill.save();
        res.status(201).json(saved);
      } catch (err) {
        res.status(400).json({ message: err.message });
      }
    });

    // PUT  /api/skills/:id  — protected
    app.put('/api/skills/:id', protect, async (req, res) => {
      try {
        const skill = await Skill.findByIdAndUpdate(
          req.params.id,
          { $set: req.body },
          { new: true, runValidators: true }
        );
        if (!skill) return res.status(404).json({ message: 'Skill not found.' });
        res.json(skill);
      } catch (err) {
        res.status(400).json({ message: err.message });
      }
    });

    // DELETE /api/skills/:id  — protected
    app.delete('/api/skills/:id', protect, async (req, res) => {
      try {
        const skill = await Skill.findByIdAndDelete(req.params.id);
        if (!skill) return res.status(404).json({ message: 'Skill not found.' });
        res.json({ message: 'Skill deleted successfully.' });
      } catch (err) {
        res.status(500).json({ message: err.message });
      }
    });


    // ═══════════════════════════════════════════════════════════════════════════
    //  SERVICE ROUTES
    // ═══════════════════════════════════════════════════════════════════════════

    // GET  /api/services  — public
    app.get('/api/services', async (req, res) => {
      try {
        const services = await Service.find().sort({ idNum: 1 });
        res.json(services);
      } catch (err) {
        res.status(500).json({ message: err.message });
      }
    });

    // POST /api/services  — protected
    app.post('/api/services', protect, async (req, res) => {
      try {
        const service = new Service(req.body);
        const saved = await service.save();
        res.status(201).json(saved);
      } catch (err) {
        res.status(400).json({ message: err.message });
      }
    });

    // PUT  /api/services/:id  — protected
    app.put('/api/services/:id', protect, async (req, res) => {
      try {
        const service = await Service.findByIdAndUpdate(
          req.params.id,
          { $set: req.body },
          { new: true, runValidators: true }
        );
        if (!service) return res.status(404).json({ message: 'Service not found.' });
        res.json(service);
      } catch (err) {
        res.status(400).json({ message: err.message });
      }
    });

    // DELETE /api/services/:id  — protected
    app.delete('/api/services/:id', protect, async (req, res) => {
      try {
        const service = await Service.findByIdAndDelete(req.params.id);
        if (!service) return res.status(404).json({ message: 'Service not found.' });
        res.json({ message: 'Service deleted successfully.' });
      } catch (err) {
        res.status(500).json({ message: err.message });
      }
    });


    // ═══════════════════════════════════════════════════════════════════════════
    //  MESSAGE ROUTES
    // ═══════════════════════════════════════════════════════════════════════════

    // Email transporter (same as before)
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // POST /api/messages  — public (portfolio contact form)
    app.post('/api/messages', async (req, res) => {
      try {
        const { name, email, message } = req.body;

        const newMessage = new Message({ name, email, message });
        await newMessage.save();

        const mailOptions = {
          from: process.env.EMAIL_USER,
          to: process.env.EMAIL_USER,
          subject: `💼 New Portfolio Message from ${name}`,
          html: `
            <h3>You received a new contact form submission!</h3>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Message:</strong></p>
            <p style="background:#f4f4f4;padding:10px;border-radius:5px;">${message}</p>
          `,
        };

        await transporter.sendMail(mailOptions);
        res.status(201).json({ success: true, message: 'Message sent!' });
      } catch (err) {
        console.error('Email/DB Error:', err);
        res.status(500).json({ success: false, message: 'Failed to process message.' });
      }
    });

    // GET  /api/messages  — protected (admin only)
    app.get('/api/messages', protect, async (req, res) => {
      try {
        const messages = await Message.find().sort({ date: -1 });
        res.json(messages);
      } catch (err) {
        res.status(500).json({ message: err.message });
      }
    });

    // DELETE /api/messages/:id  — protected
    app.delete('/api/messages/:id', protect, async (req, res) => {
      try {
        const msg = await Message.findByIdAndDelete(req.params.id);
        if (!msg) return res.status(404).json({ message: 'Message not found.' });
        res.json({ message: 'Message deleted successfully.' });
      } catch (err) {
        res.status(500).json({ message: err.message });
      }
    });


    // ─── Start Listening ────────────────────────────────────────────────────────
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`🚀 Backend server running on port ${PORT}`);
    });

  } catch (error) {
    console.error('❌ Server failed to start:', error);
  }
};

startServer();