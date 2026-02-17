'use client';
import { useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_BASE;

if (!API) {
  console.error("❌ NEXT_PUBLIC_API_BASE is not defined");
}

export default function StudentPage() {
  const [quizId, setQuizId] = useState('');
  const [studentName, setStudentName] = useState('');
  const [error, setError] = useState('');

  async function handleJoin() {
    setError('');

    if (!quizId || !studentName) {
      setError('Enter both Quiz ID and Name');
      return;
    }

    try {
      const res = await fetch(
        `${API}/api/quiz/${quizId}/join`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: studentName }),
        }
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || 'Failed to join quiz');
      }

      localStorage.setItem(
        'qq_user',
        JSON.stringify({ name: studentName })
      );

      window.location.href = `/quiz/${quizId}`;
    } catch (err) {
      console.error('JOIN ERROR:', err);
      setError(err.message || 'Network error while joining quiz.');
    }
  }

  return (
    <div className="card">
      <h2>👨‍🎓 Student Login</h2>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <input
        type="text"
        placeholder="Quiz ID"
        value={quizId}
        onChange={(e) => setQuizId(e.target.value)}
      />

      <input
        type="text"
        placeholder="Your Name"
        value={studentName}
        onChange={(e) => setStudentName(e.target.value)}
      />

      <button onClick={handleJoin}>🚀 Join Quiz</button>
    </div>
  );
}
