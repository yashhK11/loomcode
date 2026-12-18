export default function Toasts({ toasts }) {
  return (
    <div className="lc-toast-wrap">
      {toasts.map((t) => (
        <div className="lc-toast" key={t.id}>
          <i className="bi bi-info-circle"></i> {t.text}
        </div>
      ))}
    </div>
  );
}
