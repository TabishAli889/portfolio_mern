import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import api from '../api/axios';

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await api.get('/messages');
      setMessages(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this message? This cannot be undone.')) return;
    try {
      await api.delete(`/messages/${id}`);
      setMessages((prev) => prev.filter((m) => m._id !== id));
    } catch (err) {
      alert('Failed to delete message.');
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Messages</h1>
          <p>View messages submitted through your contact form</p>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading messages...</div>
      ) : messages.length === 0 ? (
        <div className="table-wrap">
          <div className="empty-state">
            <h3>No messages yet</h3>
            <p>Submissions from your portfolio's contact form will appear here.</p>
          </div>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Message</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {messages.map((msg) => (
                <tr key={msg._id}>
                  <td>{msg.name}</td>
                  <td>
                    <a href={`mailto:${msg.email}`}>{msg.email}</a>
                  </td>
                  <td>
                    <div className="desc-cell">{msg.message}</div>
                  </td>
                  <td style={{ whiteSpace: 'nowrap', color: 'var(--muted)' }}>
                    {formatDate(msg.date)}
                  </td>
                  <td className="actions">
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(msg._id)}
                      aria-label="Delete message"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
