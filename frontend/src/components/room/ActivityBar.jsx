export default function ActivityBar({
  showExplorer,
  showChat,
  onToggleExplorer,
  onToggleChat,
}) {
  return (
    <div className="rm-activity">
      <button
        className={`rm-act-btn ${showExplorer ? "active" : ""}`}
        onClick={onToggleExplorer}
        title="Explorer"
      >
        <i className="bi bi-files"></i>
      </button>
      <button
        className={`rm-act-btn ${showChat ? "active" : ""}`}
        onClick={onToggleChat}
        title="Chat"
      >
        <i className="bi bi-chat-left-text"></i>
      </button>
    </div>
  );
}
