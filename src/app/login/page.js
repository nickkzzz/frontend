'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Login() {
  const r = useRouter();
  const [name, setName] = useState('');
  const [role, setRole] = useState('student');

  useEffect(() => {
    const u = localStorage.getItem('qq_user');
    if (u) r.push('/student');
  }, [r]);

  function submit(e){
    e.preventDefault();
    if(!name.trim()) return;
    localStorage.setItem('qq_user', JSON.stringify({name, role}));
    r.push(role === 'admin' ? '/admin' : '/student');
  }

  return (
    <div className="card">
      <h2 style={{fontWeight:800, fontSize:24, marginBottom:8}}>Login</h2>
      <form onSubmit={submit}>
        <label className="label">Display name</label>
        <input className="input" value={name} onChange={e=>setName(e.target.value)} placeholder="e.g., Nikhil"/>
        <div className="row" style={{marginTop:12}}>
          <label>Role</label>
          <select className="select" value={role} onChange={e=>setRole(e.target.value)}>
            <option value="student">Student</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <button className="btn" style={{marginTop:12}}>Continue</button>
      </form>
    </div>
  );
}
