'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

const API = process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:5000";

export default function QuizAdminPage() {
  const { id: quizId } = useParams();

  const [quiz, setQuiz] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchAdminData() {
      try {
        const res = await fetch(`${API}/api/quiz/${quizId}/admin`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to load admin data");
        }

        setQuiz(data);
        setStudents(data.students || []);
        setError('');
      } catch (err) {
        console.error(err);
        setError("❌ Backend not reachable on port 5000");
      } finally {
        setLoading(false);
      }
    }

    if (quizId) {
      fetchAdminData();
      const i = setInterval(fetchAdminData, 3000);
      return () => clearInterval(i);
    }
  }, [quizId]);

  if (loading) return <div className="card">⏳ Loading admin panel...</div>;
  if (error) return <div className="card">{error}</div>;

  return (
    <div className="card">
      <h2>📊 Admin Control Panel</h2>

      <p><strong>Quiz ID:</strong> {quizId}</p>
      <p><strong>Total Questions:</strong> {quiz.questions?.length}</p>
      <p><strong>Time:</strong> {quiz.time} mins</p>

      <h3 style={{ marginTop: 16 }}>👨‍🎓 Students</h3>

      {students.length === 0 ? (
        <p>No students yet.</p>
      ) : (
        <table border="1" cellPadding="8" width="100%">
          <thead>
            <tr>
              <th>Name</th>
              <th>Status</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s, i) => (
              <tr key={i}>
                <td>{s.name}</td>
                <td>{s.finished ? "Completed" : "In Progress"}</td>
                <td>{s.finished ? s.score : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
