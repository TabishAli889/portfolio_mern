import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [services, setServices] = useState([]);

  // Form State for Contact Messages
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [formStatus, setFormStatus] = useState('');

  // Fetch all database records on page load
  useEffect(() => {
    axios.get('http://localhost:5000/api/profile')
      .then(res => setProfile(res.data))
      .catch(err => console.error('Error fetching profile data:', err));

    axios.get('http://localhost:5000/api/projects')
      .then(res => setProjects(res.data))
      .catch(err => console.error('Error fetching projects data:', err));

    axios.get('http://localhost:5000/api/skills')
      .then(res => setSkills(res.data))
      .catch(err => console.error('Error fetching skills data:', err));

    axios.get('http://localhost:5000/api/services')
      .then(res => setServices(res.data))
      .catch(err => console.error('Error fetching services data:', err));
  }, []);

  // Handle Contact Form Submit
  const handleMessageSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/messages', formData);
      setFormStatus('Message sent successfully! 🚀');
      setFormData({ name: '', email: '', message: '' });
    } catch (err) {
      setFormStatus('Failed to send message. Please try again.');
    }
  };

  // Helper function to safely extract the filename and avoid OS path bugs
  const getImageUrl = (profileData) => {
    if (profileData?.profileImage) {
      const filename = profileData.profileImage.split(/[/\\]/).pop();
      return `http://localhost:5000/uploads/${filename}`;
    }
    return profileData?.pictureUrl || '';
  };

  return (
    <div className="portfolio-container">
      {/* 1. NAVBAR */}
      <nav className="navbar">
        <div className="logo">{profile?.name ? profile.name.toUpperCase() : 'WEB DEVELOPER'}</div>
        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About me</a>
          <a href="#portfolio">Portfolio</a>
          <a href="#services">Services</a>
          <a href="#contact" className="hire-btn">Hire Me</a>
        </div>
      </nav>

      {/* 2. HERO SECTION */}
      <section className="hero" id="home">
        
        {/* Left Side column: All Text Badges, Titles, and Stats Counter */}
        <div className="hero-content">
          <div className="hero-badge">⚡ {profile?.heroGreeting || 'Hi, I am Tabish'}</div>
          <h1 className="hero-title">
            {profile?.heroHeadline || "Hey there! I'm a passionate web developer"}
          </h1>
          <p className="hero-subtitle">{profile?.heroSubtext || 'Loading description...'}</p>

          {/* Dynamic Counter Stats */}
          <div className="stats-row">
            <div className="stat-card">
              <h2>{profile?.experienceYears || '0'}</h2>
              <p>YEARS OF EXPERIENCE</p>
            </div>
            <div className="stat-card">
              <h2>{profile?.happyClients || '0'}</h2>
              <p>HAPPY CLIENTS</p>
            </div>
            <div className="stat-card">
              <h2>{profile?.projectsCompleted || '0'}</h2>
              <p>PROJECTS COMPLETE</p>
            </div>
          </div>
        </div>

        {/* Right Side column: Perfect Circle Profile Picture */}
        {(profile?.profileImage || profile?.pictureUrl) && (
          <img 
            src={getImageUrl(profile)} 
            alt="Profile" 
            className="profile-img" 
          />
        )}
        
      </section>

      {/* 3. RECENT WORK SECTION */}
      <section className="portfolio-section" id="portfolio">
        <h2 className="section-title">My <span className="neon-text">recent work</span></h2>
        <div className="projects-grid">
          {projects.length > 0 ? (
            projects.map((project) => (
              <div className="project-card" key={project._id}>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                {project.link && (
                  <a href={project.link} target="_blank" rel="noreferrer" className="project-link">
                    View Project ↗
                  </a>
                )}
              </div>
            ))
          ) : (
            <p className="loading-placeholder">No projects posted yet.</p>
          )}
        </div>
      </section>

      {/* 4. ABOUT & TECHNOLOGIES SECTION */}
      <section className="about-section" id="about">
        <h2 className="section-title">About <span className="neon-text">Me</span></h2>
        <p className="about-text">{profile?.aboutMe || 'Loading your detailed background bio...'}</p>
        
        <h3 className="skills-heading">Technologies Mastered</h3>
        <div className="skills-tag-container">
          {skills.length > 0 ? (
            skills.map((skill) => (
              <span className="skill-tag" key={skill._id}>{skill.name}</span>
            ))
          ) : (
            <p className="loading-placeholder">No skills added yet.</p>
          )}
        </div>
      </section>

      {/* 5. SERVICES SECTION */}
      <section className="services-section" id="services">
        <h2 className="section-title">My <span className="neon-text">Services</span></h2>
        <div className="services-grid">
          {services.length > 0 ? (
            services.map((service, index) => (
              <div className="service-card" key={service._id}>
                <div className="service-number">
                  {index + 1 < 10 ? `0${index + 1}.` : `${index + 1}.`}
                </div>
                <h3>{service.name}</h3>
                <p>{service.description}</p>
              </div>
            ))
          ) : (
            <p className="loading-placeholder">No services listed yet.</p>
          )}
        </div>
      </section>

      {/* 6. CONTACT SECTION */}
      <section className="contact-section" id="contact">
        <div className="contact-grid">
          <div className="contact-info">
            <h2>Let's build something <span className="neon-text">epic</span> together</h2>
            <p className="contact-meta-item">{profile?.location || '📍 Location not set'}</p>
            <p className="contact-meta-item">✉️ {profile?.contactEmail || 'Email not set'}</p>
          </div>

          <div className="contact-form-container">
            <form onSubmit={handleMessageSubmit}>
              <input 
                type="text" 
                placeholder="Your Name" 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required 
              />
              <input 
                type="email" 
                placeholder="Your Email Address" 
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                required 
              />
              <textarea 
                placeholder="Tell me about your project..." 
                value={formData.message}
                onChange={(e) => setFormData({...formData, message: e.target.value})}
                required 
              />
              <button type="submit" className="send-btn">Send Message 🚀</button>
            </form>
            {formStatus && <p className="form-status-message">{formStatus}</p>}
          </div>
        </div>
      </section>
    </div>
  );
}

export default App;