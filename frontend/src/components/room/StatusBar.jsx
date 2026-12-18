export default function StatusBar({
  connected,
  userCount,
  cursor,
  language,
  hostName,
  viewOnly,
  interviewOn,
}) {
  return (
    <div className="rm-status">
      <span>
        <i className={`bi ${connected ? "bi-wifi" : "bi-wifi-off"}`}></i>{" "}
        {connected ? "Connected" : "Disconnected"}
      </span>
      <span>
        {userCount} user{userCount === 1 ? "" : "s"}
      </span>
      {hostName && (
        <span>
          <i className="bi bi-person-badge"></i> Host: {hostName}
        </span>
      )}
      {viewOnly && (
        <span>
          <i className="bi bi-lock"></i> View only
        </span>
      )}
      {interviewOn && (
        <span>
          <i className="bi bi-stopwatch"></i> Interview mode
        </span>
      )}
      <span style={{ flex: 1 }}></span>
      <span>
        Ln {cursor.line}, Col {cursor.col}
      </span>
      <span>{language}</span>
    </div>
  );
}
