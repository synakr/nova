import { useEffect, useState } from "react";

type Settings = { leftTabbarEnabled: boolean; floatingToolbarEnabled: boolean };
type ToggleKey = keyof Settings;

export default function App() {
  const [fullscreen, setFullscreen] = useState(false);
  const [settings, setSettings] = useState<Settings>({ leftTabbarEnabled: false, floatingToolbarEnabled: false });
  const [status, setStatus] = useState("Loading settings…");

  useEffect(() => {
    let alive = true;
    Promise.all([chrome.windows.getCurrent(), chrome.storage.local.get({ leftTabbarEnabled: false, floatingToolbarEnabled: false })])
      .then(([win, stored]) => { if (!alive) return; setFullscreen(win.state === "fullscreen"); setSettings({ leftTabbarEnabled: !!stored.leftTabbarEnabled, floatingToolbarEnabled: !!stored.floatingToolbarEnabled }); setStatus("Settings loaded."); })
      .catch(() => setStatus("Could not read settings."));
    return () => { alive = false; };
  }, []);

  async function toggleFullscreen() {
    setStatus("Updating fullscreen…");
    try { const result = await chrome.runtime.sendMessage({ type: "TOGGLE_FULLSCREEN" }); if (!result?.ok) throw new Error(result?.error || "Could not toggle fullscreen"); setFullscreen(result.state === "fullscreen"); setStatus(result.state === "fullscreen" ? "Fullscreen enabled." : "Fullscreen disabled."); }
    catch (error) { setStatus(error instanceof Error ? error.message : "Could not toggle fullscreen"); }
  }

  async function toggle(key: ToggleKey, label: string) {
    const next = !settings[key]; setSettings(current => ({ ...current, [key]: next }));
    try { await chrome.storage.local.set({ [key]: next }); setStatus(`${label} ${next ? "enabled" : "disabled"}.`); if (next && key === "leftTabbarEnabled") setStatus("Enabled. Refresh already-open tabs to activate the panel."); }
    catch { setSettings(current => ({ ...current, [key]: !next })); setStatus("Could not save settings."); }
  }

  return <main className="panel">
    <header className="header"><div className="brand-mark">B</div><div><h1>Browser Space</h1><p className="subtitle">Take back your screen.</p></div></header>
    <Feature title="Hide browser toolbar" description="Enter fullscreen to hide Chrome's native tab strip and toolbar." checked={fullscreen} onChange={toggleFullscreen}/>
    <Feature title="Left-side tab bar" description="Show your synchronized tabs panel on the left edge." checked={settings.leftTabbarEnabled} onChange={() => toggle("leftTabbarEnabled", "Left-side tab bar")}/>
    <Feature title="Smart Dynamic Island" description="Compact page status that expands into navigation, search, bookmark and tab controls." checked={settings.floatingToolbarEnabled} onChange={() => toggle("floatingToolbarEnabled", "Dynamic Island")}/>
    <p className="status" aria-live="polite">{status}</p><footer>Each feature has its own toggle.</footer>
  </main>;
}

function Feature({ title, description, checked, onChange }: { title: string; description: string; checked: boolean; onChange: () => void }) {
  return <section className="feature"><div className="feature-copy"><h2>{title}</h2><p>{description}</p></div><button type="button" className="toggle" role="switch" aria-checked={checked} onClick={onChange}><span className="toggle-thumb" /></button></section>;
}
