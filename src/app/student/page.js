'use client';
import { useState } from 'react';

export default function StudentPage() {
  const [quizId, setQuizId] = useState('');
  const [studentName, setStudentName] = useState('');
  const [error, setError] = useState('');

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  async function handleJoin() {
    setError('');

    if (!quizId || !studentName) {
      setError('Enter both Quiz ID and Name');
      return;
    }

    try {
      const res = await fetch(
        `${API_URL}/api/quiz/${quizId}/join`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ name: studentName }),
        }
      );

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text);
      }

      const data = await res.json();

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
