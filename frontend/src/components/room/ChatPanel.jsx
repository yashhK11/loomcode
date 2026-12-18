import { useEffect, useRef, useState } from "react";

export default function ChatPanel({ messages, onSend }) {
  const [text, setText] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text);
    setText("");
  };

  return (
    <div className="rm-chat">
      <div className="rm-side-title">
        <span>CHAT</span>
      </div>
      <div className="rm-chat-list">
        {messages.length === 0 && (
          <div className="rm-muted">No messages yet</div>
        )}
        {messages.map((m) => (
          <div key={m.id} className="rm-msg">
            <div className="rm-msg-name" style={{ color: m.user.color }}>
              {m.user.name}
            </div>
            <div>{m.text}</div>
          </div>
        ))}
        <div ref={endRef}></div>
      </div>
      <form className="rm-chat-form" onSubmit={submit}>
        <input
          className="form-control"
          placeholder="Message..."
          value={text}
          maxLength={500}
          onChange={(e) => setText(e.target.value)}
        />
      </form>
    </div>
  );
}
