import { useEffect, useState } from "react";

type Props = { action: string; sequence: number; line: string };

export function CyborgGuide({ action, sequence, line }: Props) {
  const [voice, setVoice] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (!voice || !canSpeak || !sequence) return;
    const utterance = new SpeechSynthesisUtterance(line);
    utterance.lang = "en-US";
    utterance.pitch = 0.78;
    utterance.rate = 1;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
    return () => {
      utterance.onstart = utterance.onend = utterance.onerror = null;
      window.speechSynthesis.cancel();
      setSpeaking(false);
    };
  }, [line, voice, canSpeak, Boolean(sequence)]);

  return <aside data-speaking={speaking} className="cyborg" aria-label="Calculator guide" lang="en">
    <div className="cyborg__speech">
      <strong>UNIT C–01</strong>
      <p key={line}>{line}</p>
      {canSpeak && <button type="button" aria-pressed={voice} onClick={() => setVoice(!voice)}>
        Voice {voice ? "on" : "off"}
      </button>}
    </div>
    <svg className="cyborg__figure" viewBox="0 0 164 174" aria-hidden="true">
      <defs>
        <linearGradient id="steel" x2=".8" y2="1">
          <stop stopColor="#ece5d5"/><stop offset=".40" stopColor="#ece5d5"/><stop offset=".40" stopColor="#a3a5ac"/><stop offset=".72" stopColor="#a3a5ac"/><stop offset=".72" stopColor="#626171"/>
        </linearGradient>
        <linearGradient id="glass" x2="1" y2="1"><stop stopColor="#09151b"/><stop offset="1" stopColor="#334147"/></linearGradient>
        <pattern id="buttons" width="13" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="7" rx="2" fill="#85949b" stroke="#121a21"/><path d="M2 2h5" stroke="#dce5e6"/></pattern>
      </defs>
      <ellipse cx="80" cy="167" rx="42" ry="4" fill="#8dc8c5" opacity=".23"/>
      <g>
        <g fill="url(#steel)" stroke="#151e23" strokeWidth="3" strokeLinejoin="round">
          <path className="cyborg__leg" d="m49 137-4 20-13 4-2 6h33l4-28z"/>
          <path className="cyborg__leg cyborg__leg--right" d="m90 137 4 25 4 5h28l-3-8-13-5-3-18z"/>
        </g>
        <g key={sequence} data-action={action} className="cyborg__reaction" stroke="#151e23" strokeWidth="3" strokeLinejoin="round">
          <g fill="url(#steel)">
            <path d="m37 84-14 9-8 24 8 8 11-6-4-7 7-13 9-3z"/>
            <circle cx="25" cy="98" r="7"/>
            <path d="m35 80 76-3 6 13-7 48-14 9-51-2-12-11z"/>
            <rect x="48" y="96" width="52" height="38" rx="4" fill="url(#buttons)"/>
            <path d="m43 88 56 1" stroke="#d4eeee"/>
          </g>
          <g className="cyborg__head" fill="url(#steel)">
            <path d="m31 28 12-14 57-3 16 11 4 47-13 17-20 8-33-4-19-16z"/>
            <path d="m37 36 29 3 12 7 28-15 4 22-23 12-18-6-13 3-18-9z" fill="url(#glass)"/>
            <path className="cyborg__gaze" d="m41 41 21 5-5 5-15-3z" fill="#93c4bf" stroke="none"/>
            <circle cx="93" cy="47" r="11" fill="#5f161d"/>
            <g className="cyborg__gaze">
              <circle className="cyborg__eye" cx="93" cy="47" r="6" fill="#ff403c" stroke="#ff8273"/>
              <circle cx="94" cy="45" r="2" fill="#fff6d8" stroke="none"/>
            </g>
            <path className="cyborg__brow" d="m36 34 6-5 29 10 2 7zm43 6 24-14 6 5-29 16z" fill="#626171"/>
            <path d="m45 20 26 3 6 8 25-12m-32 39-5 11 12-1" fill="none"/>
            <g className="cyborg__jaw">
              <path d="m48 66 15 5 21-1 15-8-4 16-12 7-25-1-9-7z"/>
              <path d="m55 72 8 1-3 7zm28 1 8-3-5 8z" fill="#fff4da" strokeWidth="1.4"/>
              <path d="m57 74 32-1m-27-2 1 8m6-8 1 8m6-8 1 8m6-8 1 6" fill="none" strokeWidth="2"/>
            </g>
          </g>
          <g className="cyborg__arm" fill="url(#steel)">
            <circle cx="111" cy="89" r="10"/>
            <path d="m111 85 19 4 7 6-5 8-23-8z"/>
            <g className="cyborg__forearm">
              <circle cx="133" cy="96" r="6"/>
              <path d="m134 92 18-8 4 9-19 8z"/>
              <path d="m150 86 6-7 18-5 2 4-12 6 6 1-4 10-11 1-5-5z"/>
            </g>
          </g>
        </g>
      </g>
    </svg>
  </aside>;
}
