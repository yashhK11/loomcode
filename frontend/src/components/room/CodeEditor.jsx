import { useCallback, useEffect, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import { socket } from "../../socket";
import { getLanguage } from "../../utils/languages";

const EDITOR_OPTIONS = {
  fontFamily: "'JetBrains Mono', monospace",
  fontSize: 13,
  minimap: { enabled: false },
  automaticLayout: true,
  scrollBeyondLastLine: false,
  padding: { top: 8 },
};

// Keep only safe characters because these end up inside generated CSS
const cls = (id) => String(id).replace(/[^\w-]/g, "");
const safe = (s) => String(s).replace(/[^\w ]/g, "");

export default function CodeEditor({
  roomId,
  initialFiles,
  fileNames,
  activeFile,
  users,
  settings,
  readOnly,
  onCursor,
  onApi,
}) {
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const modelsRef = useRef(new Map()); // fileName -> Monaco model
  const applyingRemote = useRef(false);
  const cursorsRef = useRef(new Map()); // socketId -> { fileName, position }
  const decorationsRef = useRef(null);
  const activeFileRef = useRef(activeFile);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    activeFileRef.current = activeFile;
  }, [activeFile]);

  // Draw other people's cursors for the file that is currently open
  const drawCursors = useCallback((fileName) => {
    const monaco = monacoRef.current;
    const collection = decorationsRef.current;
    if (!monaco || !collection) return;
    const items = [];
    cursorsRef.current.forEach((c, socketId) => {
      if (c.fileName !== fileName) return;
      const { lineNumber, column } = c.position;
      items.push({
        range: new monaco.Range(lineNumber, column, lineNumber, column),
        options: { afterContentClassName: `rc-${cls(socketId)}` },
      });
    });
    collection.set(items);
  }, []);

  const handleMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    decorationsRef.current = editor.createDecorationsCollection([]);
    editor.onDidChangeCursorPosition((e) => {
      onCursor({ line: e.position.lineNumber, col: e.position.column });
      socket.emit("cursor-change", {
        roomId,
        fileName: activeFileRef.current,
        position: {
          lineNumber: e.position.lineNumber,
          column: e.position.column,
        },
      });
    });
    setReady(true);
  };

  // Create a model for every file, remove models of deleted files
  useEffect(() => {
    if (!ready) return;
    const monaco = monacoRef.current;
    const models = modelsRef.current;

    fileNames.forEach((name) => {
      if (models.has(name)) return;
      const model = monaco.editor.createModel(
        initialFiles[name] ?? "",
        getLanguage(name).monaco,
      );
      model.onDidChangeContent((e) => {
        if (applyingRemote.current) return;
        const entry = Array.from(models.entries()).find(([, m]) => m === model);
        if (!entry) return;
        socket.emit("code-change", {
          roomId,
          fileName: entry[0],
          changes: e.changes,
          content: model.getValue(),
        });
      });
      models.set(name, model);
    });

    Array.from(models.keys()).forEach((name) => {
      if (!fileNames.includes(name)) {
        models.get(name).dispose();
        models.delete(name);
      }
    });
  }, [ready, fileNames, initialFiles, roomId]);

  // Show the model of the active file
  useEffect(() => {
    if (!ready) return;
    const model = modelsRef.current.get(activeFile);
    if (model && editorRef.current.getModel() !== model) {
      editorRef.current.setModel(model);
    }
    drawCursors(activeFile);
  }, [ready, activeFile, fileNames, drawCursors]);

  // Events coming from other users
  useEffect(() => {
    const models = modelsRef.current;

    const onCode = ({ fileName, changes }) => {
      const model = models.get(fileName);
      if (!model) return;
      applyingRemote.current = true;
      model.applyEdits(changes.map((c) => ({ range: c.range, text: c.text })));
      applyingRemote.current = false;
    };

    const onFiles = ({ event }) => {
      if (event?.type !== "rename") return;
      const model = models.get(event.name);
      if (!model || models.has(event.newName)) return;
      models.delete(event.name);
      models.set(event.newName, model);
      monacoRef.current?.editor.setModelLanguage(
        model,
        getLanguage(event.newName).monaco,
      );
      cursorsRef.current.forEach((c) => {
        if (c.fileName === event.name) c.fileName = event.newName;
      });
    };

    const onCursorChange = ({ socketId, fileName, position }) => {
      cursorsRef.current.set(socketId, { fileName, position });
      drawCursors(activeFileRef.current);
    };

    const onUserLeft = ({ user }) => {
      cursorsRef.current.delete(user.socketId);
      drawCursors(activeFileRef.current);
    };

    socket.on("code-change", onCode);
    socket.on("files-update", onFiles);
    socket.on("cursor-change", onCursorChange);
    socket.on("user-left", onUserLeft);
    return () => {
      socket.off("code-change", onCode);
      socket.off("files-update", onFiles);
      socket.off("cursor-change", onCursorChange);
      socket.off("user-left", onUserLeft);
    };
  }, [drawCursors]);

  // Lets the Room page read file contents (for Download)
  useEffect(() => {
    onApi({
      getContent: (name) => modelsRef.current.get(name)?.getValue() ?? null,
    });
  }, [onApi]);

  // Dispose models when the editor goes away
  useEffect(() => {
    const models = modelsRef.current;
    return () => {
      models.forEach((m) => m.dispose());
      models.clear();
    };
  }, []);

  // One CSS block per participant: coloured caret + name label
  const css = users
    .map((u) => {
      const id = cls(u.socketId);
      return (
        `.rc-${id}{position:absolute;border-left:2px solid ${u.color};height:100%;box-sizing:border-box;z-index:5}` +
        `.rc-${id}::after{content:"${safe(u.name)}";position:absolute;top:-1.4em;left:-2px;background:${u.color};color:#111;font-size:11px;line-height:1.4;padding:0 5px;border-radius:3px;white-space:nowrap;font-family:var(--font-ui)}`
      );
    })
    .join("");

  return (
    <>
      <style>{css}</style>
      <Editor
        height="100%"
        theme={settings.theme}
        options={{ ...EDITOR_OPTIONS, fontSize: settings.fontSize, readOnly }}
        onMount={handleMount}
        loading={<div className="rm-muted">Loading editor...</div>}
      />
    </>
  );
}
