import Link from "next/link";

export default function Home() {
  return (
    <>
      <h1 className="title">Quiz<span>Quest!</span></h1>
      <div className="card" style={{textAlign:'center'}}>
        <p style={{fontWeight:700, fontSize:18}}>Turn your PDF or notes into a fun MCQ game.</p>
        <div style={{marginTop:16, display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap'}}>
          <Link href="/login" className="btn">Login</Link>
          <Link href="/student" className="btn">I’m a Student</Link>
          <Link href="/admin" className="btn">I’m an Admin</Link>
        </div>
      </div>
    </>
  );
}
