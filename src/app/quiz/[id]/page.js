'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Timer from '../../../components/Timer';

const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000";

export default function QuizPlayPage() {
  const params = useParams();
  const quizId = params?.id;

  const [questions, setQuestions] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);
  const [timeLimit, setTimeLimit] = useState(5);

  const [score, setScore] = useState(null);
  const [results, setResults] = useState([]); // ✅ NEW

  const [studentName, setStudentName] = useState(null);

  // 1️⃣ Load student name
  useEffect(() => {
    if (typeof window !== "undefined") {
      const u = JSON.parse(localStorage.getItem("qq_user") || "{}");
      const name = (u?.name || `Student-${Math.floor(Math.random() * 1000)}`).trim();
      setStudentName(name);
    }
  }, []);

  // 2️⃣ Load quiz + join
  useEffect(() => {
    if (!quizId || !studentName) return;

    async function fetchQuiz() {
      try {
        const res = await fetch(`${API}/api/quiz/${quizId}`);
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || "Failed to load quiz");
          return;
        }

        setQuestions(data.questions || []);
        setTimeLimit(data.time || 5);

        // join quiz
        const joinRes = await fetch(`${API}/api/quiz/${quizId}/join`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: studentName })
        });

        if (!joinRes.ok) {
          setError("Failed to join quiz");
        }
      } catch (err) {
        setError("Network error");
      } finally {
        setLoading(false);
      }
    }

    fetchQuiz();
  }, [quizId, studentName]);

  function chooseAnswer(letter) {
    setAnswers({ ...answers, [current]: letter });
  }

  function next() {
    if (current < questions.length - 1) {
      setCurrent(current + 1);
    } else {
      handleSubmit();
    }
  }

  function handleTimeUp() {
    handleSubmit();
  }

  // 3️⃣ Submit quiz
  async function handleSubmit() {
    try {
      const res = await fetch(`${API}/api/quiz/${quizId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: studentName, answers })
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Submission failed");
        return;
      }

      setScore(data.score);
      setResults(data.results || []); // ✅ IMPORTANT
    } catch (err) {
      setError("Network error during submission");
    } finally {
      setFinished(true);
    }
  }

  if (loading) return <div className="card">⏳ Loading quiz...</div>;
  if (error) return <div className="card">❌ {error}</div>;

  // 🎉 RESULT PAGE
  if (finished) {
    return (
      <div className="card">
        <h2>🎉 Quiz Completed!</h2>

        <p>
          You scored <strong>{score}</strong> out of{" "}
          <strong>{questions.length}</strong>
        </p>

        <hr style={{ margin: "20px 0" }} />

        {results.map((r, i) => (
          <div key={i} style={{ marginBottom: "20px" }}>
            <p><strong>Q{i + 1}. {r.question}</strong></p>

            <p>
              Your answer:{" "}
              <span style={{ color: r.isCorrect ? "green" : "red" }}>
                {r.selected || "Not answered"}
              </span>
            </p>

            {!r.isCorrect && (
              <p style={{ color: "green" }}>
                Correct answer: {r.correct}
              </p>
            )}

            {r.explanation && (
              <p style={{ color: "#555" }}>
                Explanation: {r.explanation}
              </p>
            )}

            <hr />
          </div>
        ))}
      </div>
    );
  }

  if (!questions.length) {
    return <div className="card">❌ No questions found.</div>;
  }

  const q = questions[current];

  return (
    <div className="card">
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h2>🎯 Quiz: {quizId}</h2>
        <Timer minutes={timeLimit} onTimeUp={handleTimeUp} />
      </div>

      <p>Question {current + 1} of {questions.length}</p>
      <p style={{ fontWeight: "bold" }}>{q.q}</p>

      <ul style={{ listStyle: "none", paddingLeft: 0 }}>
        {q.options.map((opt, i) => {
          const letter = String.fromCharCode(65 + i);
          return (
            <li key={i}>
              <label>
                <input
                  type="radio"
                  checked={answers[current] === letter}
                  onChange={() => chooseAnswer(letter)}
                />
                {" "}{letter}. {opt}
              </label>
            </li>
          );
        })}
      </ul>

      <button
        className="btn"
        onClick={next}
        disabled={!answers[current]}
      >
        {current < questions.length - 1 ? "Next ➡️" : "Finish 🏁"}
      </button>
    </div>
  );
}
