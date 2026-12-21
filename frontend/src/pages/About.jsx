import Navbar from "../components/Navbar";

export default function About() {
  return (
    <div className="lc-page">
      <Navbar />
      <div className="ab-wrap">
        <h1 className="ab-title">
          <i className="bi bi-code-slash"></i> About LoomCode
        </h1>

        <p className="ab-text">
          Writing code together online is harder than it should be. Screen
          sharing lets only one person type, desktop plugins need installation
          and setup, and many collaborative platforms are paid or force everyone
          to create an account first.
        </p>
        <p className="ab-text">
          LoomCode was built to fix that. Create a room, share the link, and
          everyone types in the same file at the same time, with live cursors, a
          shared chat and one-click code execution with an output that everyone
          can see. No sign-up, no installs, just your browser.
        </p>

        <hr className="ab-divider" />

        <div className="ab-card">
          <div>
            <div className="ab-label">BUILT BY</div>
            {/* Name: already correct, no change needed */}
            <div className="ab-name">Yash Kumar</div>
            <div className="ab-sub">CS Student · Jamia Hamdard University</div>
          </div>
          <div className="ab-links">
            {/* CHANGE 1: the Gmail button is now your GitHub button */}
            <a
              className="ab-btn"
              href="https://github.com/yashhK11"
              target="_blank"
              rel="noreferrer"
            >
              <i className="bi bi-box-arrow-up-right"></i> GitHub
            </a>
            {/* CHANGE 2: LinkedIn link is now your own profile */}
            <a
              className="ab-btn filled"
              href="https://www.linkedin.com/in/yashhkumarr"
              target="_blank"
              rel="noreferrer"
            >
              <i className="bi bi-box-arrow-up-right"></i> LinkedIn
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
