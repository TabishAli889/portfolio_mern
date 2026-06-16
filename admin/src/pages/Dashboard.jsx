import { useEffect, useState } from 'react';
import { FolderKanban, Sparkles, Briefcase, Mail } from 'lucide-react';
import api from '../api/axios';

export default function Dashboard() {
  const [stats, setStats] = useState({ projects: 0, skills: 0, services: 0, messages: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [projects, skills, services, messages] = await Promise.all([
          api.get('/projects'),
          api.get('/skills'),
          api.get('/services'),
          api.get('/messages'),
        ]);
        setStats({
          projects: projects.data.length,
          skills: skills.data.length,
          services: services.data.length,
          messages: messages.data.length,
        });
      } catch (err) {
        console.error('Failed to load dashboard stats', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const cards = [
    { label: 'Projects', value: stats.projects, icon: FolderKanban },
    { label: 'Skills', value: stats.skills, icon: Sparkles },
    { label: 'Services', value: stats.services, icon: Briefcase },
    { label: 'Messages', value: stats.messages, icon: Mail },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Overview of your portfolio content</p>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading stats...</div>
      ) : (
        <div className="stats-grid">
          {cards.map(({ label, value, icon: Icon }) => (
            <div className="stat-card" key={label}>
              <div className="stat-icon">
                <Icon size={18} />
              </div>
              <div className="stat-value">{value}</div>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Getting started</h3>
        <p style={{ color: 'var(--muted)', marginBottom: 0 }}>
          Use the sidebar to manage your projects, skills, services, profile information, and
          review messages submitted through your contact form.
        </p>
      </div>
    </>
  );
}
