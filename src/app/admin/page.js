'use client';
import { useEffect, useState } from 'react';

// Fallback to localhost:5000 if env variable is not set
const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000";

export default function AdminPage() {
  const [name, setName] = useState('');
  const [pdf, setPdf] = useState(null);
  const [paragraph, setParagraph] = useState('');
  const [numQ, setNumQ] = useState(10);
  const [status, setStatus] = useState('');
  const [quizId, setQuizId] = useState('');

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem('qq_user') || '{}');
    if (u?.role !== 'admin') {
      setStatus('❌ Not logged in as admin. Please go to /login');
    }
    setName(u?.name || '');
  }, []);

  async function generate(e) {
    e.preventDefault();
    setStatus('⏳ Generating quiz...');

    const fd = new FormData();
    if (pdf) fd.append('pdf', pdf);
    if (paragraph.trim()) fd.append('paragraph', paragraph.trim());
    fd.append('num_q', String(numQ));

    try {
      const res = await fetch(`${API}/api/generate`, {
        method: 'POST',
        body: fd
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setStatus(`❌ Error: ${data.error || res.statusText}`);
        return;
      }

      setQuizId(data.quiz_id || '');
      setStatus(`✅ Ready! Quiz ID: ${data.quiz_id || '(no id returned)'}`);

    } catch (err) {
      console.error("Network error:", err);
      setStatus('❌ Network error — check if backend is running on :5000.');
    }
  }

  return (
    <div className="card">
      <h2 style={{ fontWeight: 800, fontSize: 24 }}>
        Admin · Hello {name || 'Admin'} 👋
      </h2>
      <p style={{ marginTop: 6 }}>
        Upload a questionnaire/paragraph PDF or paste text to create a quiz.
      </p>

      {status && <div className="flash" style={{ marginTop: 12 }}>{status}</div>}

      <form onSubmit={generate} style={{ marginTop: 8 }}>
        <label className="label">Upload PDF</label>
        <input
          className="input"
          type="file"
          accept="application/pdf"
          onChange={e => setPdf(e.target.files?.[0] || null)}
        />

        <div style={{ textAlign: 'center', margin: '10px 0', color: '#4a5568' }}>— or —</div>

        <label className="label">Paste a paragraph / notes</label>
        <textarea
          className="area"
          rows={6}
          value={paragraph}
          onChange={e => setParagraph(e.target.value)}
          placeholder="Paste text here..."
        ></textarea>

        <div className="row" style={{ marginTop: 12 }}>
          <label>Number of questions</label>
          <select
            className="select"
            value={numQ}
            onChange={e => setNumQ(Number(e.target.value))}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={15}>15</option>
          </select>
        </div>

        <button className="btn" style={{ marginTop: 12 }}>Generate Quiz</button>
      </form>

      {quizId && (
        <div className="card" style={{ marginTop: 16 }}>
          <div>
            <strong>✅ Quiz generated!</strong> ID: <code>{quizId}</code>
          </div>

          <div style={{ marginTop: 12 }}>
            <a className="btn" href={`/quiz/${quizId}/admin`}>
              📊 Open Admin Control Panel
            </a>
          </div>

          <div style={{ marginTop: 8 }}>
            Share with students: <code>{quizId}</code>  
            <br />
            Students will join at: <a href={`/quiz/${quizId}`}>/quiz/{quizId}</a>
          </div>
        </div>
      )}
    </div>
  );
}
