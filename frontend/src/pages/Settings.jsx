import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import {
  COLOR_CHOICES,
  FONT_SIZES,
  THEMES,
  loadSettings,
  saveSettings,
} from "../utils/settings";

export default function Settings() {
  const { user } = useAuth();
  const [settings, setSettings] = useState(loadSettings);
  const [name, setName] = useState(
    () => localStorage.getItem("loomcode_name") || "",
  );
  const [saved, setSaved] = useState(false);

  const update = (key, value) => {
    setSettings((s) => ({ ...s, [key]: value }));
    setSaved(false);
  };

  const save = (e) => {
    e.preventDefault();
    saveSettings(settings);
    if (name.trim()) localStorage.setItem("loomcode_name", name.trim());
    setSaved(true);
  };

  return (
    <div className="lc-page">
      <Navbar />
      <div className="lc-center">
        <form className="lc-card" onSubmit={save}>
          <h5 className="text-white mb-1">Settings</h5>
          <p style={{ color: "var(--text-muted)" }}>
            {user
              ? `Logged in as ${user.name} (${user.email})`
              : "You are using LoomCode as a guest"}
          </p>

          <label className="lc-label">Display name in rooms</label>
          <input
            className="form-control mb-3"
            placeholder={user?.name || "Your name"}
            value={name}
            maxLength={24}
            onChange={(e) => {
              setName(e.target.value);
              setSaved(false);
            }}
          />

          <label className="lc-label">Editor font size</label>
          <select
            className="form-select mb-3"
            value={settings.fontSize}
            onChange={(e) => update("fontSize", Number(e.target.value))}
          >
            {FONT_SIZES.map((s) => (
              <option key={s} value={s}>
                {s}px
              </option>
            ))}
          </select>

          <label className="lc-label">Editor theme</label>
          <select
            className="form-select mb-3"
            value={settings.theme}
            onChange={(e) => update("theme", e.target.value)}
          >
            {THEMES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>

          <label className="lc-label">Preferred cursor colour</label>
          <div className="st-swatches mb-3">
            <button
              type="button"
              className={`st-auto ${settings.color === "" ? "active" : ""}`}
              onClick={() => update("color", "")}
            >
              Auto
            </button>
            {COLOR_CHOICES.map((c) => (
              <button
                type="button"
                key={c.value}
                title={c.label}
                className={`st-swatch ${settings.color === c.value ? "active" : ""}`}
                style={{ background: c.value }}
                onClick={() => update("color", c.value)}
              ></button>
            ))}
          </div>

          <button className="btn-accent w-100" type="submit">
            Save settings
          </button>
          {saved && (
            <div style={{ color: "#4ade80", marginTop: 8, fontSize: 12 }}>
              Saved. New settings apply the next time you open a room.
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
