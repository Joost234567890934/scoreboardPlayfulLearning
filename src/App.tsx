import { useState, useRef, useEffect } from 'react';

const ADJECTIVES = [
  'Speedy',
  'Turbo',
  'Blazing',
  'Zippy',
  'Rocket',
  'Supersonic',
  'Lightning',
  'Nitro',
  'Jet-Powered',
  'Caffeinated',
  'Hyper',
  'Sneaky',
  'Wobbly',
  'Dizzy',
  'Greased',
  'Turbocharged',
  'Breezy',
  'Hasty',
  'Mighty',
  'Sluggish',
  'Lazy',
  'Drowsy',
  'Confused',
  'Determined',
  'Fearless',
  'Reckless',
  'Majestic',
  'Humble',
  'Overconfident',
  'Galloping',
];

const NOUNS = [
  'Goose',
  'Turtle',
  'Snail',
  'Cheetah',
  'Sloth',
  'Hamster',
  'Llama',
  'Penguin',
  'Roadrunner',
  'Ostrich',
  'Tortoise',
  'Gazelle',
  'Mongoose',
  'Platypus',
  'Wombat',
  'Koala',
  'Flamingo',
  'Badger',
  'Ferret',
  'Weasel',
  'Hedgehog',
  'Possum',
  'Chipmunk',
  'Walrus',
  'Yak',
  'Armadillo',
];

function generateName(existingNames) {
  let name;
  let attempts = 0;
  do {
    const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
    const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
    name = `${adj} ${noun}`;
    attempts++;
  } while (existingNames.has(name) && attempts < 30);
  if (existingNames.has(name))
    name = `${name} ${Math.floor(Math.random() * 100)}`;
  return name;
}

const ENCOURAGEMENTS = {
  top3: [
    'Knap gereden, {name}! Dit tempo mag je vasthouden.',
    'Wat een ronde, {name}. De concurrentie mag zich zorgen maken.',
    '{name}, dit belooft veel goeds voor de volgende run!',
  ],
  top10: [
    'Mooie tijd, {name}! Met wat extra gas zit de top 3 binnen bereik.',
    'Goed gereden, {name}. Elke ronde leer je er meer bij.',
    '{name}, knap resultaat. Op naar de volgende poging!',
  ],
  rest: [
    'Niet getreurd, {name}. Elke topcoureur begon ergens.',
    'Mooi geprobeerd, {name}! De volgende ronde wordt vast sneller.',
    'Blijf lekker doorgaan, {name}. Oefening baart kunst.',
  ],
};

function pickEncouragement(rank, name) {
  const pool =
    rank === -1
      ? ENCOURAGEMENTS.rest
      : rank < 3
      ? ENCOURAGEMENTS.top3
      : ENCOURAGEMENTS.top10;
  const phrase = pool[Math.floor(Math.random() * pool.length)];
  return phrase.replace('{name}', name);
}

function formatElapsed(ms) {
  const safeMs = Math.max(0, ms);
  const totalCentis = Math.floor(safeMs / 10);
  const centis = totalCentis % 100;
  const totalSeconds = Math.floor(totalCentis / 100);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(
    2,
    '0'
  )}.${String(centis).padStart(2, '0')}`;
}

const ledRed = {
  color: '#ff2b2b',
  textShadow: '0 0 6px rgba(255,30,30,0.9), 0 0 14px rgba(255,30,30,0.45)',
};
const ledRedDim = { color: '#5a1414' };
const ledWhite = {
  color: '#f5f5f5',
  textShadow: '0 0 4px rgba(255,255,255,0.7), 0 0 10px rgba(255,255,255,0.3)',
};

const rowGrid = { display: 'grid', gridTemplateColumns: '2.4rem 1fr 6.5rem' };

export default function RaceLeaderboard() {
  const [entries, setEntries] = useState([]); // {id, name, timeMs}
  const [running, setRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [message, setMessage] = useState(null); // {tone, text}
  const [flashId, setFlashId] = useState(null);

  const startRef = useRef(0);
  const intervalRef = useRef(null);
  const nextId = useRef(1);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  function handleStart() {
    if (running) return;
    setMessage(null);
    startRef.current = performance.now();
    setElapsedMs(0);
    setRunning(true);
    intervalRef.current = setInterval(() => {
      setElapsedMs(performance.now() - startRef.current);
    }, 30);
  }

  function handleStop() {
    if (!running) return;
    clearInterval(intervalRef.current);
    intervalRef.current = null;
    const finalMs = performance.now() - startRef.current;
    setRunning(false);
    setElapsedMs(finalMs);

    const existingNames = new Set(entries.map((en) => en.name));
    const name = generateName(existingNames);
    const newEntry = { id: nextId.current++, name, timeMs: finalMs };

    const combined = [...entries, newEntry].sort((a, b) => a.timeMs - b.timeMs);
    const top10 = combined.slice(0, 10);
    const rank = top10.findIndex((en) => en.id === newEntry.id);

    setEntries(top10);
    setFlashId(newEntry.id);
    setMessage({
      tone: rank !== -1 ? 'success' : 'info',
      text:
        rank !== -1
          ? `${name} — ${formatElapsed(finalMs)} — rank #${rank + 1}`
          : `${name} — ${formatElapsed(finalMs)} — not in the top 10`,
      encouragement: pickEncouragement(rank, name),
    });

    window.setTimeout(
      () => setFlashId((cur) => (cur === newEntry.id ? null : cur)),
      1500
    );
  }

  function handleReset() {
    setEntries([]);
    setMessage(null);
    setFlashId(null);
    setElapsedMs(0);
  }

  const rows = Array.from({ length: 10 }, (_, i) => entries[i] || null);

  return (
    <div
      style={{
        background: '#0a0a0a',
        minHeight: '100%',
        width: '100%',
        padding: 24,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        fontFamily: "'Courier New', monospace",
      }}
    >
      <div style={{ width: '100%', maxWidth: 560 }}>
        {/* Board casing */}
        <div
          style={{
            background: 'linear-gradient(180deg,#3a3a3a,#1c1c1c)',
            borderRadius: 10,
            padding: 14,
            boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
          }}
        >
          {/* Screen */}
          <div
            style={{
              background: '#050505',
              borderRadius: 4,
              padding: '14px 10px',
              backgroundImage:
                'radial-gradient(rgba(255,255,255,0.035) 1px, transparent 1.2px)',
              backgroundSize: '5px 5px',
            }}
          >
            {/* Header row */}
            <div
              style={{
                ...rowGrid,
                padding: '2px 6px 10px',
                letterSpacing: '2px',
                fontSize: 13,
                fontWeight: 700,
                textTransform: 'uppercase',
              }}
            >
              <span></span>
              <span style={ledWhite}>Name</span>
              <span style={{ ...ledWhite, textAlign: 'right' }}>Time</span>
            </div>

            {rows.map((entry, idx) => (
              <div
                key={entry ? entry.id : `empty-${idx}`}
                style={{
                  ...rowGrid,
                  padding: '6px 6px',
                  fontSize: 16,
                  fontWeight: 700,
                  letterSpacing: '1px',
                  borderTop: '1px solid rgba(255,255,255,0.05)',
                  outline:
                    entry && flashId === entry.id
                      ? '2px solid rgba(255,255,255,0.4)'
                      : 'none',
                }}
              >
                <span style={ledWhite}>{idx + 1}</span>
                <span style={entry ? ledRed : ledRedDim}>
                  {entry ? entry.name : '—'}
                </span>
                <span
                  style={{
                    ...(entry ? ledRed : ledRedDim),
                    textAlign: 'right',
                  }}
                >
                  {entry ? formatElapsed(entry.timeMs) : '—'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Small plate, nod to the reference photo's sponsor strip */}
        <div
          style={{
            background: '#f4f4f4',
            color: '#111',
            textAlign: 'center',
            fontSize: 11,
            letterSpacing: '1px',
            padding: '4px 0',
            marginTop: 6,
            borderRadius: 3,
            fontWeight: 600,
          }}
        >
          LIVE RACE TIMING
        </div>

        {/* Timer control panel */}
        <div
          style={{
            marginTop: 28,
            background: '#0d0d0d',
            border: '1px solid #2a2a2a',
            borderRadius: 8,
            padding: 20,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontSize: 12,
              letterSpacing: '3px',
              color: '#888',
              marginBottom: 6,
            }}
          >
            ELAPSED
          </div>
          <div
            style={{
              fontSize: 42,
              fontWeight: 700,
              marginBottom: 18,
              ...ledRed,
            }}
          >
            {formatElapsed(elapsedMs)}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
            <button
              onClick={handleStart}
              disabled={running}
              style={{
                padding: '10px 22px',
                borderRadius: 6,
                fontWeight: 700,
                letterSpacing: '1px',
                border: 'none',
                cursor: running ? 'not-allowed' : 'pointer',
                background: running ? '#1f3320' : '#1fae3f',
                color: running ? '#4a6b4d' : '#fff',
              }}
            >
              ▶ START
            </button>
            <button
              onClick={handleStop}
              disabled={!running}
              style={{
                padding: '10px 22px',
                borderRadius: 6,
                fontWeight: 700,
                letterSpacing: '1px',
                border: 'none',
                cursor: !running ? 'not-allowed' : 'pointer',
                background: !running ? '#3a1414' : '#d62b2b',
                color: !running ? '#6b4a4a' : '#fff',
              }}
            >
              ■ STOP
            </button>
          </div>

          {message && (
            <div
              style={{
                marginTop: 16,
                fontSize: 13,
                color: message.tone === 'success' ? '#f5f5f5' : '#777',
              }}
            >
              {message.text}
            </div>
          )}

          {message?.encouragement && (
            <div
              style={{
                marginTop: 6,
                fontSize: 11,
                fontStyle: 'italic',
                color: '#555',
              }}
            >
              {message.encouragement}
            </div>
          )}
        </div>

        <div style={{ textAlign: 'center', marginTop: 14 }}>
          <button
            onClick={handleReset}
            style={{
              background: 'none',
              border: 'none',
              color: '#555',
              fontSize: 11,
              textDecoration: 'underline',
              cursor: 'pointer',
            }}
          >
            Reset leaderboard
          </button>
        </div>
      </div>
    </div>
  );
}
