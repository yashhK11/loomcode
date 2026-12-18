import { useCallback, useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { socket } from "../socket";
import { useAuth } from "../context/AuthContext";
import { getExt, getLanguage, RUNNABLE } from "../utils/languages";
import { loadSettings } from "../utils/settings";
import ActivityBar from "../components/room/ActivityBar";
import Explorer from "../components/room/Explorer";
import CodeEditor from "../components/room/CodeEditor";
import BottomPanel from "../components/room/BottomPanel";
import ChatPanel from "../components/room/ChatPanel";
import StatusBar from "../components/room/StatusBar";
import InterviewTimer from "../components/room/InterviewTimer";
import RoomSettingsModal from "../components/room/RoomSettingsModal";
import InterviewModal from "../components/room/InterviewModal";
import ReplayModal from "../components/room/ReplayModal";
import Toasts from "../components/Toasts";
import NotFound from "./NotFound";

export default function Room() {
  const { roomId } = useParams();
  const { user, loading } = useAuth();
  const name = localStorage.getItem("loomcode_name") || user?.name || "";
  const userId = user?.id || null;
  const [settings] = useState(loadSettings);

  const [connected, setConnected] = useState(false);
  const [session, setSession] = useState(0);
  const [roomName, setRoomName] = useState("");
  const [initialFiles, setInitialFiles] = useState(null);
  const [fileNames, setFileNames] = useState([]);
  const [activeFile, setActiveFile] = useState("");
  const [users, setUsers] = useState([]);
  const [you, setYou] = useState(null);
  const [hostId, setHostId] = useState(null);
  const [viewOnly, setViewOnly] = useState(false);
  const [interview, setInterview] = useState(null);
  const [offset, setOffset] = useState(0);
  const [messages, setMessages] = useState([]);
  const [output, setOutput] = useState(null);
  const [stdin, setStdin] = useState("");
  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 });
  const [toasts, setToasts] = useState([]);
  const [showExplorer, setShowExplorer] = useState(true);
  const [showChat, setShowChat] = useState(true);
  const [modal, setModal] = useState(null);
  const [error, setError] = useState("");
  const editorApi = useRef(null);

  const toast = useCallback((text) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  }, []);

  const setApi = useCallback((api) => {
    editorApi.current = api;
  }, []);

  useEffect(() => {
    if (!name) return;

    const join = () =>
      socket.emit("join-room", { roomId, name, userId, color: settings.color });

    const onConnect = () => {
      setConnected(true);
      join();
    };
    const onDisconnect = () => setConnected(false);

    const onRoomState = (s) => {
      const map = {};
      s.files.forEach((f) => {
        map[f.name] = f.content;
      });
      setRoomName(s.name);
      setInitialFiles(map);
      setFileNames(s.files.map((f) => f.name));
      setActiveFile(s.files[0]?.name || "");
      setUsers(s.users);
      setYou(s.you);
      setHostId(s.hostSocketId);
      setViewOnly(s.viewOnly);
      setInterview(s.interview);
      setOffset(s.serverTime - Date.now());
      setSession((n) => n + 1);
    };

    const onUserJoined = ({ user: u, users: list, hostSocketId }) => {
      setUsers(list);
      setHostId(hostSocketId);
      toast(`${u.name} joined the room`);
    };
    const onUserLeft = ({ user: u, users: list, hostSocketId }) => {
      setUsers(list);
      setHostId(hostSocketId);
      toast(`${u.name} left the room`);
    };

    const onFilesUpdate = ({ files, event }) => {
      const names = files.map((f) => f.name);
      setFileNames(names);
      setActiveFile((cur) => {
        if (event?.type === "rename" && cur === event.name)
          return event.newName;
        if (!names.includes(cur)) return names[0] || "";
        return cur;
      });
    };

    const onRoomSettings = (p) => {
      setRoomName(p.name);
      setViewOnly(p.viewOnly);
      setHostId(p.hostSocketId);
      toast("Room settings updated");
    };

    const onInterviewUpdate = ({ interview: iv, serverTime }) => {
      setInterview(iv);
      setOffset(serverTime - Date.now());
      toast(iv ? "Interview started" : "Interview ended");
    };

    const onChat = (m) => setMessages((list) => [...list, m]);
    const onRunStarted = ({ user: u, fileName }) =>
      setOutput({ running: true, user: u, fileName });
    const onRunResult = (r) => setOutput({ running: false, ...r });
    const onRoomError = (e) => setError(e.message);

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("room-state", onRoomState);
    socket.on("user-joined", onUserJoined);
    socket.on("user-left", onUserLeft);
    socket.on("files-update", onFilesUpdate);
    socket.on("room-settings", onRoomSettings);
    socket.on("interview-update", onInterviewUpdate);
    socket.on("chat-message", onChat);
    socket.on("run-started", onRunStarted);
    socket.on("run-result", onRunResult);
    socket.on("room-error", onRoomError);

    socket.connect();
    if (socket.connected) onConnect();

    return () => {
      socket.emit("leave-room");
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("room-state", onRoomState);
      socket.off("user-joined", onUserJoined);
      socket.off("user-left", onUserLeft);
      socket.off("files-update", onFilesUpdate);
      socket.off("room-settings", onRoomSettings);
      socket.off("interview-update", onInterviewUpdate);
      socket.off("chat-message", onChat);
      socket.off("run-started", onRunStarted);
      socket.off("run-result", onRunResult);
      socket.off("room-error", onRoomError);
      socket.disconnect();
    };
  }, [roomId, name, userId, toast, settings.color]);

  if (loading) return null;
  if (!name) return <Navigate to={`/join/${roomId}`} />;
  if (error) return <NotFound message={error} />;

  const isHost = Boolean(you && hostId === you.socketId);
  const locked = viewOnly && !isHost;
  const hostUser = users.find((u) => u.socketId === hostId);
  const canRun = RUNNABLE.includes(getExt(activeFile));

  const guard = () => {
    if (locked) {
      toast("This room is view-only");
      return true;
    }
    return false;
  };

  const run = () =>
    socket.emit("run-code", { roomId, fileName: activeFile, stdin });
  const sendChat = (text) => socket.emit("chat-message", { roomId, text });

  const createFile = () => {
    if (guard()) return;
    const n = window.prompt("New file name (for example utils.js)");
    if (n && n.trim()) socket.emit("file-create", { roomId, name: n.trim() });
  };
  const renameFile = (oldName) => {
    if (guard()) return;
    const n = window.prompt("Rename file", oldName);
    if (n && n.trim() && n.trim() !== oldName) {
      socket.emit("file-rename", { roomId, oldName, newName: n.trim() });
    }
  };
  const deleteFile = (fileName) => {
    if (guard()) return;
    if (fileNames.length <= 1) {
      toast("A room needs at least one file");
      return;
    }
    if (window.confirm(`Delete ${fileName}?`)) {
      socket.emit("file-delete", { roomId, name: fileName });
    }
  };

  const saveRoomSettings = ({ name: n, viewOnly: v }) =>
    socket.emit("room-settings", { roomId, name: n, viewOnly: v });
  const startInterview = ({ problem, minutes }) =>
    socket.emit("interview-start", { roomId, problem, minutes });
  const stopInterview = () => socket.emit("interview-stop", { roomId });

  const copyLink = async () => {
    await navigator.clipboard.writeText(
      `${window.location.origin}/join/${roomId}`,
    );
    toast("Room link copied");
  };

  const download = () => {
    const content = editorApi.current?.getContent(activeFile);
    if (content == null) return;
    const url = URL.createObjectURL(
      new Blob([content], { type: "text/plain" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = activeFile;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rm-root">
      <div className="rm-topbar">
        <Link to="/" className="lc-brand">
          <i className="bi bi-code-slash"></i> LoomCode
        </Link>
        <span className="rm-roomname">{roomName}</span>
        <span className="rm-chip" onClick={copyLink} title="Copy room link">
          Room {roomId} <i className="bi bi-clipboard"></i>
        </span>
        <span style={{ flex: 1 }}></span>
        <button
          className="lc-btn-outline"
          onClick={download}
          title="Download file"
        >
          <i className="bi bi-download"></i>
        </button>
        <button
          className="lc-btn-outline"
          onClick={() => setModal("replay")}
          title="Session replay"
        >
          <i className="bi bi-clock-history"></i>
        </button>
        <button
          className="lc-btn-outline"
          onClick={() => setModal("interview")}
          title="Interview mode"
        >
          <i className="bi bi-stopwatch"></i>
        </button>
        <button
          className="lc-btn-outline"
          onClick={() => setModal("settings")}
          title="Room settings"
        >
          <i className="bi bi-gear"></i>
        </button>
        <button
          className="btn-run"
          onClick={run}
          disabled={!canRun || output?.running}
        >
          <i className="bi bi-play-fill"></i>{" "}
          {output?.running ? "Running..." : "Run"}
        </button>
      </div>

      <div className="rm-main">
        <ActivityBar
          showExplorer={showExplorer}
          showChat={showChat}
          onToggleExplorer={() => setShowExplorer((v) => !v)}
          onToggleChat={() => setShowChat((v) => !v)}
        />

        {showExplorer && (
          <Explorer
            files={fileNames}
            activeFile={activeFile}
            users={users}
            you={you}
            onSelect={setActiveFile}
            onCreate={createFile}
            onRename={renameFile}
            onDelete={deleteFile}
          />
        )}

        <div className="rm-center">
          <div className="rm-tabs">
            {fileNames.map((f) => (
              <div
                key={f}
                className={`rm-tab ${f === activeFile ? "active" : ""}`}
                onClick={() => setActiveFile(f)}
              >
                {f}
              </div>
            ))}
            {interview && (
              <InterviewTimer
                key={interview.endsAt}
                endsAt={interview.endsAt}
                offset={offset}
              />
            )}
          </div>
          <div className="rm-editor">
            {initialFiles && (
              <CodeEditor
                key={session}
                roomId={roomId}
                initialFiles={initialFiles}
                fileNames={fileNames}
                activeFile={activeFile}
                users={users}
                settings={settings}
                readOnly={locked}
                onCursor={setCursorPos}
                onApi={setApi}
              />
            )}
          </div>
          <BottomPanel
            output={output}
            stdin={stdin}
            onStdinChange={setStdin}
            onClear={() => setOutput(null)}
            interview={interview}
          />
        </div>

        {showChat && <ChatPanel messages={messages} onSend={sendChat} />}
      </div>

      <StatusBar
        connected={connected}
        userCount={users.length}
        cursor={cursorPos}
        language={getLanguage(activeFile).label}
        hostName={hostUser?.name}
        viewOnly={viewOnly}
        interviewOn={Boolean(interview)}
      />
      <Toasts toasts={toasts} />

      {modal === "settings" && (
        <RoomSettingsModal
          roomName={roomName}
          viewOnly={viewOnly}
          isHost={isHost}
          hostName={hostUser?.name}
          onSave={saveRoomSettings}
          onClose={() => setModal(null)}
        />
      )}
      {modal === "interview" && (
        <InterviewModal
          interview={interview}
          isHost={isHost}
          onStart={startInterview}
          onStop={stopInterview}
          onClose={() => setModal(null)}
        />
      )}
      {modal === "replay" && (
        <ReplayModal
          roomId={roomId}
          fileName={activeFile}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
