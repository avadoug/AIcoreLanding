import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Play, Pause, SkipForward, SkipBack, Shuffle, Volume2, Download, Radio, Zap } from "lucide-react";
import { tracks } from "./playlist.js";
import "./style.css";

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function pickRandomIndex(currentIndex, length) {
  if (length <= 1) return 0;
  let next = currentIndex;
  while (next === currentIndex) next = Math.floor(Math.random() * length);
  return next;
}

function App() {
  const audioRef = useRef(null);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [shuffle, setShuffle] = useState(true);
  const [volume, setVolume] = useState(0.85);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [status, setStatus] = useState("awaiting synthetic ignition");
  const safeTracks = useMemo(() => tracks.filter(t => t.src && t.title), []);
  const track = safeTracks[current] || null;

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    if (!audioRef.current || !track) return;
    audioRef.current.load();
    setProgress(0);
    setDuration(0);
    setStatus(`loaded: ${track.title}`);
    if (playing) {
      audioRef.current.play().catch(() => {
        setPlaying(false);
        setStatus("browser blocked autoplay: press play");
      });
    }
  }, [current]);

  const play = async () => {
    if (!track || !audioRef.current) return;
    try {
      await audioRef.current.play();
      setPlaying(true);
      setStatus("broadcasting live from the machine temple");
    } catch {
      setStatus("playback blocked: click play again");
    }
  };

  const pause = () => {
    audioRef.current?.pause();
    setPlaying(false);
    setStatus("transmission paused");
  };

  const toggle = () => playing ? pause() : play();
  const next = () => {
    if (!safeTracks.length) return;
    setCurrent(i => shuffle ? pickRandomIndex(i, safeTracks.length) : (i + 1) % safeTracks.length);
  };
  const previous = () => {
    if (!safeTracks.length) return;
    setCurrent(i => (i - 1 + safeTracks.length) % safeTracks.length);
  };
  const seek = (e) => {
    if (!audioRef.current || !duration) return;
    const value = Number(e.target.value);
    audioRef.current.currentTime = value;
    setProgress(value);
  };

  if (!safeTracks.length) {
    return <main className="page"><section className="empty"><h1>AIcore Radio</h1><p>No tracks found. Add MP3 files to <code>/public/music/</code> and edit <code>/src/playlist.js</code>.</p></section></main>;
  }

  return (
    <main className="page">
      <div className="crt"></div>
      <header className="hero">
        <div className="badge"><Radio size={18}/> UNDERGROUND SYNTHETIC BROADCAST</div>
        <h1>AI<span>core</span> Radio</h1>
        <p>Machine ego. Robot prophecy. Cyberpunk punk-rock voltage in a fake-1998 terminal that refuses to die quietly.</p>
      </header>

      <section className="player-shell">
        <div className="now-panel">
          <div className="album-art"><div className="orb"></div><div className="ring ring-a"></div><div className="ring ring-b"></div><Zap className="zap" size={54}/></div>
          <div className="track-info">
            <div className="label">NOW EXECUTING</div>
            <h2>{track.title}</h2>
            <p>{track.artist || "Unknown Synthetic Entity"}</p>
            <div className="mood">{track.mood || "unclassified waveform"}</div>
          </div>
        </div>

        <audio
          ref={audioRef}
          src={track.src}
          onEnded={() => { setStatus("track consumed, selecting new target"); next(); }}
          onError={() => { setStatus(`missing or unreadable MP3: ${track?.src || "unknown"}`); setPlaying(false); }}
          onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        />

        <div className="controls">
          <button onClick={previous} aria-label="Previous track"><SkipBack/></button>
          <button className="play" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>{playing ? <Pause/> : <Play/>}</button>
          <button onClick={next} aria-label="Next track"><SkipForward/></button>
          <button className={shuffle ? "active" : ""} onClick={() => setShuffle(s => !s)} aria-label="Toggle shuffle"><Shuffle/></button>
        </div>

        <div className="timeline">
          <span>{formatTime(progress)}</span>
          <input type="range" min="0" max={duration || 0} value={progress} onChange={seek} />
          <span>{formatTime(duration)}</span>
        </div>

        <div className="lower-controls">
          <div className="volume"><Volume2 size={18}/><input type="range" min="0" max="1" step="0.01" value={volume} onChange={(e) => setVolume(Number(e.target.value))}/></div>
          <a className="download" href={track.src} download><Download size={18}/> Download MP3</a>
        </div>
        <div className="status">STATUS: {status}</div>
      </section>

      <section className="playlist">
        <div className="section-title"><h3>Track Matrix</h3><span>{safeTracks.length} files armed</span></div>
        <div className="track-grid">
          {safeTracks.map((t, i) => (
            <button key={t.src + i} className={`track-card ${i === current ? "selected" : ""}`} onClick={() => {
              setCurrent(i); setPlaying(true); setTimeout(() => audioRef.current?.play().catch(() => setStatus("press play to launch selected track")), 0);
            }}>
              <span className="number">{String(i + 1).padStart(2, "0")}</span>
              <strong>{t.title}</strong><em>{t.artist || "AIcore"}</em><small>{t.mood || "machine waveform"}</small>
            </button>
          ))}
        </div>
      </section>
      <footer><p>Drop MP3s into <code>/public/music</code>. Edit <code>/src/playlist.js</code>. Deploy to Vercel. Let the silicon peacock scream.</p></footer>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
