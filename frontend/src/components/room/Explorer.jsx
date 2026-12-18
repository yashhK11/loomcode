export default function Explorer({
  files,
  activeFile,
  users,
  you,
  onSelect,
  onCreate,
  onRename,
  onDelete,
}) {
  return (
    <div className="rm-sidebar">
      <div className="rm-side-title">
        <span>EXPLORER</span>
        <button className="rm-icon-btn" onClick={onCreate} title="New file">
          <i className="bi bi-file-earmark-plus"></i>
        </button>
      </div>

      {files.map((f) => (
        <div
          key={f}
          className={`rm-file ${f === activeFile ? "active" : ""}`}
          onClick={() => onSelect(f)}
        >
          <span className="rm-file-name">
            <i className="bi bi-file-earmark-code"></i> {f}
          </span>
          <span className="rm-file-actions">
            <button
              className="rm-icon-btn"
              title="Rename"
              onClick={(e) => {
                e.stopPropagation();
                onRename(f);
              }}
            >
              <i className="bi bi-pencil"></i>
            </button>
            <button
              className="rm-icon-btn"
              title="Delete"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(f);
              }}
            >
              <i className="bi bi-trash"></i>
            </button>
          </span>
        </div>
      ))}

      <div className="rm-side-title mt">
        <span>PARTICIPANTS ({users.length})</span>
      </div>
      {users.map((u) => (
        <div key={u.socketId} className="rm-user">
          <span className="rm-dot" style={{ background: u.color }}></span>
          {u.name}
          {you && u.socketId === you.socketId ? " (you)" : ""}
        </div>
      ))}
    </div>
  );
}
