"use client";

import { useEffect, useId, useRef, useState } from "react";
import styles from "./voice.module.css";

let active: { audio: HTMLAudioElement; stop: () => void } | undefined;

export default function Voice({
  src,
  topic,
  children,
}: {
  src: string;
  topic: string;
  children: string;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const frame = useRef(0);
  const transcriptId = useId();
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    // Dentro de una pregunta plegable, cerrar la respuesta también calla el audio.
    const details = audio?.closest("details");
    const silence = () => {
      if (!details?.open) audio?.pause();
    };
    details?.addEventListener("toggle", silence);
    return () => {
      details?.removeEventListener("toggle", silence);
      if (active?.audio === audio) active = undefined;
      audio?.pause();
      cancelAnimationFrame(frame.current);
    };
  }, []);

  function updateProgress() {
    const audio = audioRef.current;
    if (!audio || !fillRef.current) return;
    const progress = Number.isFinite(audio.duration) && audio.duration > 0
      ? audio.currentTime / audio.duration
      : 0;
    fillRef.current.style.transform = `scaleX(${progress})`;
  }

  function reset() {
    const audio = audioRef.current;
    if (!audio) return;
    if (active?.audio === audio) active = undefined;
    audio.pause();
    audio.currentTime = 0;
    cancelAnimationFrame(frame.current);
    setPlaying(false);
    updateProgress();
  }

  async function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      setPlaying(false);
      return;
    }

    if (active?.audio !== audio) active?.stop();
    const playback = { audio, stop: reset };
    active = playback;
    if (audio.error) audio.load();

    try {
      await audio.play();
    } catch (error) {
      if (active === playback && !(error instanceof DOMException && error.name === "AbortError")) {
        reset();
      }
    }
  }

  function trackProgress() {
    cancelAnimationFrame(frame.current);
    updateProgress();
    if (!audioRef.current?.paused) frame.current = requestAnimationFrame(trackProgress);
  }

  return (
    <span className={styles.voice}>
      <span className={styles.transcript} id={transcriptId}>“{children}”</span>
      <button
        className={styles.button}
        type="button"
        data-playing={playing}
        aria-label={`${playing ? "Pausar a" : "Escuchar a"} don Hermes — ${topic}`}
        aria-describedby={transcriptId}
        onClick={toggle}
      >
        <span className={styles.icon} aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            {playing ? <path d="M4 3h3v10H4zm5 0h3v10H9z" /> : <path d="m5 3 8 5-8 5z" />}
          </svg>
        </span>
        <span className={styles.label}>{playing ? "Pausar" : "Escuchar a don Hermes"}</span>
        <span className={styles.track} aria-hidden="true"><span ref={fillRef} /></span>
      </button>
      <audio
        hidden
        ref={audioRef}
        src={`/audio/nosotros/${src}.m4a`}
        preload="none"
        onPlay={(event) => setPlaying(!event.currentTarget.paused)}
        onPlaying={trackProgress}
        onPause={(event) => {
          if (!event.currentTarget.paused) return;
          cancelAnimationFrame(frame.current);
          setPlaying(false);
          updateProgress();
        }}
        onEnded={reset}
        onError={reset}
      />
    </span>
  );
}
