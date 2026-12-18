import { useEffect, useState } from "react";

export default function InterviewTimer({ endsAt, offset }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const left = Math.max(0, Math.floor((endsAt - (now + offset)) / 1000));
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  return (
    <div className={`rm-timer ${left <= 60 ? "low" : ""}`}>
      <i className="bi bi-stopwatch"></i>{" "}
      {left === 0 ? "Time is up" : `${mm}:${ss}`}
    </div>
  );
}
