import { useState } from "react";

export default function BottomPanel({
  output,
  stdin,
  onStdinChange,
  onClear,
  interview,
}) {
  const [tab, setTab] = useState("output");

  return (
    <div className="rm-bottom">
      <div className="rm-bottom-tabs">
        <span
          className={tab === "output" ? "active" : ""}
          onClick={() => setTab("output")}
        >
          Output
        </span>
        <span
          className={tab === "input" ? "active" : ""}
          onClick={() => setTab("input")}
        >
          Input
        </span>
        <span
          className={tab === "problem" ? "active" : ""}
          onClick={() => setTab("problem")}
        >
          Problem
        </span>
        <span style={{ flex: 1 }}></span>
        <button className="rm-icon-btn" onClick={onClear} title="Clear output">
          <i className="bi bi-trash"></i>
        </button>
      </div>

      {tab === "output" && (
        <div className="rm-output">
          {!output && (
            <div className="rm-muted">
              Run your code to see the output here. Everyone in the room sees
              it.
            </div>
          )}
          {output?.running && (
            <div className="rm-muted">
              {output.user.name} is running {output.fileName}...
            </div>
          )}
          {output && !output.running && (
            <>
              <div className="rm-muted">
                {output.user.name} ran {output.fileName} · {output.status}
                {output.time ? ` · ${output.time}` : ""}
              </div>
              {output.stdout && (
                <pre className="rm-stdout">{output.stdout}</pre>
              )}
              {output.stderr && (
                <pre className="rm-stderr">{output.stderr}</pre>
              )}
              {!output.stdout && !output.stderr && (
                <div className="rm-muted">(no output)</div>
              )}
            </>
          )}
        </div>
      )}

      {tab === "input" && (
        <textarea
          className="rm-stdin"
          placeholder="Input for your program (stdin)"
          value={stdin}
          onChange={(e) => onStdinChange(e.target.value)}
        />
      )}

      {tab === "problem" && (
        <div className="rm-problem">
          {interview ? (
            interview.problem || "(No problem statement was added)"
          ) : (
            <span className="rm-muted">
              No interview is running. The host can start one with the stopwatch
              button at the top.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
