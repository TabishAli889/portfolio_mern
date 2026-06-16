import { useEffect, useState } from 'react';
import api from '../api/axios';

const emptyForm = {
  name: '',
  heroGreeting: '',
  heroHeadline: '',
  heroSubtext: '',
  experienceYears: '',
  happyClients: '',
  projectsCompleted: '',
  aboutMe: '',
  location: '',
  contactEmail: '',
  pictureUrl: '',
};

export default function Profile() {
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/profile');
        setForm({ ...emptyForm, ...res.data });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess(false);
    try {
      const res = await api.put('/profile', form);
      setForm({ ...emptyForm, ...res.data });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        <div className="page-header">
          <div>
            <h1>Profile</h1>
            <p>Edit the "About me" and hero section content</p>
          </div>
        </div>
        <div className="loading">Loading profile...</div>
      </>
    );
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Profile</h1>
          <p>Edit the "About me" and hero section content</p>
        </div>
      </div>

      <div className="card">
        {error && <div className="form-error">{error}</div>}
        {success && (
          <div
            style={{
              background: 'var(--accent-soft)',
              color: 'var(--accent)',
              fontSize: 13,
              padding: '10px 12px',
              borderRadius: 'var(--radius-sm)',
              marginBottom: 16,
            }}
          >
            Profile saved successfully.
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <h3 style={{ marginTop: 0 }}>Basic info</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input id="name" name="name" value={form.name} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label htmlFor="location">Location</label>
              <input id="location" name="location" value={form.location} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label htmlFor="contactEmail">Contact email</label>
              <input
                id="contactEmail"
                name="contactEmail"
                type="email"
                value={form.contactEmail}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="pictureUrl">Picture URL</label>
            <input
              id="pictureUrl"
              name="pictureUrl"
              value={form.pictureUrl}
              onChange={handleChange}
              placeholder="https://..."
            />
          </div>

          <h3>Hero section</h3>
          <div className="form-group">
            <label htmlFor="heroGreeting">Hero greeting</label>
            <input
              id="heroGreeting"
              name="heroGreeting"
              value={form.heroGreeting}
              onChange={handleChange}
              placeholder="e.g. Hi, I'm"
            />
          </div>
          <div className="form-group">
            <label htmlFor="heroHeadline">Hero headline</label>
            <input
              id="heroHeadline"
              name="heroHeadline"
              value={form.heroHeadline}
              onChange={handleChange}
              placeholder="e.g. Full Stack Developer"
            />
          </div>
          <div className="form-group">
            <label htmlFor="heroSubtext">Hero subtext</label>
            <textarea
              id="heroSubtext"
              name="heroSubtext"
              value={form.heroSubtext}
              onChange={handleChange}
            />
          </div>

          <h3>Stats</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="experienceYears">Years of experience</label>
              <input
                id="experienceYears"
                name="experienceYears"
                value={form.experienceYears}
                onChange={handleChange}
                placeholder="e.g. 3+"
              />
            </div>
            <div className="form-group">
              <label htmlFor="happyClients">Happy clients</label>
              <input
                id="happyClients"
                name="happyClients"
                value={form.happyClients}
                onChange={handleChange}
                placeholder="e.g. 20+"
              />
            </div>
            <div className="form-group">
              <label htmlFor="projectsCompleted">Projects completed</label>
              <input
                id="projectsCompleted"
                name="projectsCompleted"
                value={form.projectsCompleted}
                onChange={handleChange}
                placeholder="e.g. 15+"
              />
            </div>
          </div>

          <h3>About me</h3>
          <div className="form-group">
            <label htmlFor="aboutMe">About me text</label>
            <textarea
              id="aboutMe"
              name="aboutMe"
              value={form.aboutMe}
              onChange={handleChange}
              style={{ minHeight: 140 }}
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save profile'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
