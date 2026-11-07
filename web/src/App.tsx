import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, Play, Pause, Coffee, Terminal, GitPullRequest, 
  CheckCircle2, Clock, Cpu, Radio, Zap, 
  Shield, Search, Wrench, Send, Server,
  Plus, X, FolderGit2, GitMerge, Eye, Sliders, FileCode2, RefreshCw
} from 'lucide-react';

// --- INITIAL DATA BASED ON SCREENSHOT ---
const INITIAL_AGENTS = [
  {
    id: 'scout',
    name: 'SCOUT',
    jpName: 'スカウト',
    model: 'Haiku',
    status: 'IDLE',
    tokens: 15,
    color: '#2dd4bf', // Teal
    darkColor: '#0d9488',
    role: 'Codebase Recon & Triage',
    specialty: 'Scans repo horizons with binoculars for incoming issues and anomalies.',
    taskText: '—',
    sfx: 'キョロ (LOOK)',
    accessory: 'antennae',
    row: 1,
    speech: 'Horizon is clear in MY OFFICE! No wild segfaults spotted~',
    promptSnippet: 'SELECT issue FROM repo WHERE severity >= "medium" ORDER BY created_at DESC;'
  },
  {
    id: 'guard',
    name: 'GUARD',
    jpName: 'ガード',
    model: 'Haiku',
    status: 'IDLE',
    tokens: 3,
    color: '#60a5fa', // Blue
    darkColor: '#2563eb',
    role: 'Security & Invariant Shield',
    specialty: 'Protects main branch integrity and blocks unsafe memory patterns.',
    taskText: '—',
    sfx: 'ピシッ (FIRM)',
    accessory: 'visor',
    row: 1,
    speech: 'Safety gates locked and loaded! 🛡️',
    promptSnippet: 'verify_sandbox_invariants(ast_tree, allow_network=False)'
  },
  {
    id: 'vet',
    name: 'VET',
    jpName: 'ベテラン',
    model: 'Haiku',
    status: 'IDLE',
    tokens: 3,
    color: '#a78bfa', // Purple
    darkColor: '#7c3aed',
    role: 'Issue Triage Squad (x3 Triplets)',
    specialty: 'Three synchronized chibi triplets with glasses who cross-examine bug reports.',
    taskText: '—',
    sfx: 'フムフム (HMMM)',
    accessory: 'glasses',
    row: 1,
    isSquad: true, // Renders 3 cute purple triplet bots side-by-side with VET under the middle desk!
    speech: 'Triplet sync at 100%! Ready to cross-examine specs.',
    promptSnippet: 'consensus_vote([vet_1.analyze(bug), vet_2.analyze(bug), vet_3.analyze(bug)])'
  },
  {
    id: 'watcher',
    name: 'WATCHER',
    jpName: 'ウォッチャー',
    model: 'Haiku',
    status: 'IDLE',
    tokens: 0,
    color: '#38bdf8', // Sky Blue
    darkColor: '#0284c7',
    role: 'Telemetry & Runtime Monitor',
    specialty: 'Listens to studio lo-fi beats while monitoring stack traces and stdout.',
    taskText: '—',
    sfx: 'ジーー (STARE)',
    accessory: 'headphones',
    row: 1,
    speech: 'Vibing to MY OFFICE lo-fi & watching stdout streams~ ♪',
    promptSnippet: 'tail -f /var/log/my-office/pytest-runner.stream'
  },
  {
    id: 'hunter',
    name: 'HUNTER',
    jpName: 'ハンター',
    model: 'Sonnet',
    status: 'IDLE',
    tokens: 0,
    color: '#d6b485', // Warm Tan / Safari Hat
    darkColor: '#a16207',
    role: 'Root-Cause Detective',
    specialty: 'Tracks elusive edge-cases across AST trees with keen detective intuition.',
    taskText: '—',
    sfx: 'ギラッ (GLINT)',
    accessory: 'beret',
    row: 2,
    speech: 'Give me a stack trace and I will find the culprit line!',
    promptSnippet: 'ast.walk(module) -> locate_faulty_binary_op(node="BinOp")'
  },
  {
    id: 'repro',
    name: 'REPRO',
    jpName: 'リプロ',
    model: 'Haiku',
    status: 'IDLE',
    tokens: 31,
    color: '#f87171', // Coral Red
    darkColor: '#dc2626',
    role: 'Test Case Sketch Artist',
    specialty: 'Draws minimal failing test scripts with a magnifying glass that catch bugs red-handed.',
    taskText: '[local] takes Silvertree2010/ao-...',
    sfx: 'カリカリ (SKETCH)',
    accessory: 'magnifier',
    row: 2,
    speech: 'Reproduced ao-testbed#6 in 0.4s! Look at this failing assert!',
    promptSnippet: 'def test_mean_small(): assert mean([2, 4]) == 3.0 # Fails with 2.0!'
  },
  {
    id: 'fixer',
    name: 'FIXER',
    jpName: 'フィクサー',
    model: 'Sonnet',
    status: 'IDLE',
    tokens: 501,
    color: '#fb923c', // Orange
    darkColor: '#ea580c',
    role: 'Lead Manga Inker & Patcher',
    specialty: 'Rewrites broken functions with clean, expressive surgical patches.',
    taskText: 'done: Fix mean() dividing by len(xs...',
    sfx: 'シュババ (INKING!)',
    accessory: 'headband',
    row: 2,
    speech: 'Phew! 501k tokens of pure surgical refactoring in MY OFFICE! ✍️',
    promptSnippet: '- return sum(xs) / (len(xs) + 1)\n+ return sum(xs) / len(xs)'
  },
  {
    id: 'ci',
    name: 'CI',
    jpName: 'シーアイ',
    model: 'no model',
    status: 'IDLE',
    tokens: 0,
    color: '#4ade80', // Green
    darkColor: '#16a34a',
    role: 'Automated Pytest Shrine',
    specialty: 'Runs deterministic test suites inside the local ME server rack.',
    taskText: 'green after 0 min',
    sfx: 'ピコン (DING!)',
    accessory: 'sprout',
    row: 2,
    onRack: true,
    speech: 'All assertions GREEN after 0 min! ✨',
    promptSnippet: '. .venv/bin/activate && pytest -q tests/test_math.py'
  },
  {
    id: 'reviewer',
    name: 'REVIEWER',
    jpName: 'レビュアー',
    model: 'Haiku',
    status: 'IDLE',
    tokens: 5,
    color: '#f472b6', // Pink / Magenta
    darkColor: '#db2777',
    role: 'Chief Manga Editor',
    specialty: 'Polishes code style with an oversized correction pen and stamps approval.',
    taskText: 'ok',
    sfx: 'ビシッ (STAMP!)',
    accessory: 'pen',
    row: 2,
    speech: 'Linework is clean! Proofread & approved: ok! 🌸',
    promptSnippet: 'LGTM! Zero regressions, clean diff, invariants preserved.'
  },
  {
    id: 'submit',
    name: 'SUBMIT',
    jpName: 'サブミット',
    model: 'no model',
    status: 'IDLE',
    tokens: 0,
    color: '#34d399', // Emerald Green
    darkColor: '#059669',
    role: 'Publisher & PR Courier',
    specialty: 'Packages verified commits and dispatches Pull Requests to GitHub.',
    taskText: 'PR opened: https://github.com...',
    sfx: 'ドーン! (SHIP!)',
    accessory: 'cap',
    row: 2,
    speech: 'Fresh manuscript delivered straight to GitHub! 📦',
    promptSnippet: 'gh pr create --title "Fix mean() dividing by len(xs) + 1" --body "Verified by MY OFFICE"'
  }
];

// --- LIVE DATA FROM THE MY OFFICE SERVER ---
const H = { 'content-type': 'application/json', 'x-myoffice': '1' };

async function api(path, body = {}) {
  const r = await fetch(path, { method: 'POST', headers: H, body: JSON.stringify(body || {}) });
  const j = await r.json().catch(() => ({ error: `HTTP ${r.status}` }));
  if (j.error) alert(j.error);
  return j;
}

const EMPTY: any = { paused: false, machine: {}, counts: { vet: 0, ready: 0, approve: 0, done: 0 }, agents: {}, jobs: [], events: [], repos: [] };

// Snapshot from /api/state, reloaded whenever the server announces something on /events.
function useOffice() {
  const [s, setS] = useState(EMPTY);
  const [online, setOnline] = useState(false);
  const [auth, setAuth] = useState(true);
  useEffect(() => {
    // The /events stream below also tells the server this tab is open (it exits when none are).
    let timer: any = null;
    const load = () =>
      fetch('/api/state')
        .then((r) => {
          setAuth(r.status !== 401);
          return r.ok ? r.json() : null;
        })
        .then((x) => x && setS(x))
        .catch(() => {});
    load();
    const es = new EventSource('/events');
    es.onopen = () => { setOnline(true); load(); };
    es.onerror = () => setOnline(false);
    es.onmessage = () => { clearTimeout(timer); timer = setTimeout(load, 250); };
    return () => { es.close(); clearTimeout(timer); };
  }, []);
  return { ...s, online, auth };
}

const RUNNING = ['repro', 'fix', 'ci', 'review', 'submit', 'approved'];
const fmtTime = (t) => new Date(t * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const STATE_BADGE = {
  done: 'bg-emerald-300', vet: 'bg-purple-200', ready: 'bg-sky-200', answered: 'bg-amber-200',
  dropped: 'bg-rose-300', skipped: 'bg-zinc-200', blocked: 'bg-rose-300'
};

// --- CUSTOM CHIBI MANGA BOT SVG COMPONENT ---
const ChibiBotDesk = ({ 
  agent, 
  labelOverride = undefined, 
  isSelected, 
  isHighlighted, 
  onClick, 
  matchaBoost,
  themeMode,
  subIndex = 0 
}) => {
  const isWorking = agent.status === 'WORKING';
  const [hovered, setHovered] = useState(false);

  // Subtle personality variation for VET triplets
  const eyeStyle = subIndex === 1 ? 'happy' : subIndex === 2 ? 'wink' : 'normal';

  return (
    <div 
      onClick={() => onClick(agent)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative group cursor-pointer select-none flex flex-col items-center transition-transform duration-200 ${
        isWorking ? 'animate-bounce' : 'hover:-translate-y-1.5'
      }`}
      style={{ zIndex: hovered || isSelected || isWorking ? 30 : 10 }}
    >
      {/* Floating Speech / SFX Bubble when hovered, working, or selected */}
      {(hovered || isWorking || isSelected || matchaBoost) && (
        <div 
          className="absolute -top-14 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-xl border-2 border-[#1a1a1a] bg-white text-[#1a1a1a] text-[10px] font-bold shadow-[2px_2px_0px_#1a1a1a] flex items-center gap-1 z-40"
        >
          {matchaBoost ? (
            <span className="text-emerald-600 flex items-center gap-1">🍵 *SLURP!* +100% KAWAII! ✨</span>
          ) : isWorking ? (
            <span className="text-rose-600 flex items-center gap-1">⚡ {agent.sfx}</span>
          ) : (
            <span>💬 {agent.sfx}</span>
          )}
          <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-white border-r-2 border-b-2 border-[#1a1a1a] rotate-45"></div>
        </div>
      )}

      {/* Floating Manga Emotion Badge */}
      <div className="absolute -top-3 -right-2 pointer-events-none z-20">
        {isWorking && (
          <span className="inline-block px-1.5 py-0.5 text-[9px] font-black bg-yellow-300 text-[#1a1a1a] border-2 border-[#1a1a1a] rounded rotate-12 shadow-[1px_1px_0px_#1a1a1a] animate-pulse">
            カリカリ!
          </span>
        )}
        {!isWorking && matchaBoost && (
          <span className="text-sm animate-ping">💖</span>
        )}
        {!isWorking && !matchaBoost && isHighlighted && (
          <span className="inline-block px-1 py-0.5 text-[9px] font-black bg-pink-300 text-[#1a1a1a] border border-[#1a1a1a] rounded -rotate-6">
            ★ PR
          </span>
        )}
      </div>

      {/* Selection / Highlight Halo */}
      {(isSelected || isHighlighted) && (
        <div 
          className="absolute inset-0 -m-1.5 rounded-xl border-2 border-dashed pointer-events-none animate-pulse"
          style={{ borderColor: isSelected ? '#ec4899' : '#eab308' }}
        />
      )}

      {/* SVG Illustration of Monitor + Chibi Animator Bot + Desk */}
      <svg width="92" height="84" viewBox="0 0 96 86" className="overflow-visible drop-shadow-[2px_2px_0px_rgba(26,26,26,0.35)]">
        {/* Speed lines behind active agent */}
        {isWorking && (
          <g stroke="#f43f5e" strokeWidth="1.8" strokeLinecap="round">
            <line x1="6" y1="14" x2="18" y2="22" />
            <line x1="90" y1="14" x2="78" y2="22" />
            <line x1="48" y1="1" x2="48" y2="10" />
          </g>
        )}

        {/* Back Monitor (Left side of desk, matching screenshot) */}
        <g transform="translate(10, 22)">
          <rect x="10" y="24" width="6" height="6" fill="#4b5563" stroke="#1a1a1a" strokeWidth="2" />
          <rect x="6" y="28" width="14" height="3" rx="1" fill="#374151" stroke="#1a1a1a" strokeWidth="2" />
          <rect x="0" y="4" width="26" height="21" rx="3" fill="#1f2937" stroke="#1a1a1a" strokeWidth="2.2" />
          <rect x="3" y="7" width="20" height="15" rx="1.5" fill={isWorking ? '#fef08a' : '#111827'} />
          <line x1="6" y1="11" x2="16" y2="11" stroke={agent.color} strokeWidth="2" strokeLinecap="round" />
          <line x1="6" y1="15" x2="20" y2="15" stroke={isWorking ? '#ef4444' : '#60a5fa'} strokeWidth="1.8" strokeLinecap="round" />
          <line x1="6" y1="19" x2="13" y2="19" stroke="#9ca3af" strokeWidth="1.8" strokeLinecap="round" />
        </g>

        {/* Chibi Character Body/Head (Right of monitor, sitting at desk) */}
        <g transform={`translate(35, ${isWorking ? 15 : 18})`}>
          {/* Little Chibi Ears / Side Bolts */}
          <rect x="-3" y="18" width="4" height="7" rx="1.5" fill={agent.color} stroke="#1a1a1a" strokeWidth="2" />
          <rect x="39" y="18" width="4" height="7" rx="1.5" fill={agent.color} stroke="#1a1a1a" strokeWidth="2" />

          {/* Main Chibi Boxy-Rounded Head */}
          <rect 
            x="0" 
            y="8" 
            width="40" 
            height="27" 
            rx="6" 
            fill={agent.color} 
            stroke="#1a1a1a" 
            strokeWidth="2.5" 
          />

          {/* Manga Screentone Highlight on Forehead */}
          <path d="M 5 11 H 35" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.7" />

          {/* Kawaii Blush Cheeks */}
          <ellipse cx="7" cy="26" rx="3" ry="1.6" fill="#fb7185" opacity="0.75" />
          <ellipse cx="33" cy="26" rx="3" ry="1.6" fill="#fb7185" opacity="0.75" />

          {/* Expressive Manga Eyes */}
          {isWorking ? (
            <g stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none">
              <path d="M 8 19 L 13 22 L 8 25" />
              <path d="M 32 19 L 27 22 L 32 25" />
            </g>
          ) : eyeStyle === 'happy' || matchaBoost ? (
            <g stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round" fill="none">
              <path d="M 7 23 Q 11 18 15 23" />
              <path d="M 25 23 Q 29 18 33 23" />
            </g>
          ) : eyeStyle === 'wink' ? (
            <g>
              <circle cx="11" cy="22" r="3.2" fill="#1a1a1a" />
              <circle cx="10" cy="20.8" r="1.2" fill="#ffffff" />
              <path d="M 25 22 Q 29 18 33 22" stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            </g>
          ) : (
            <g>
              <circle cx="11" cy="22" r="3.4" fill="#1a1a1a" />
              <circle cx="9.8" cy="20.6" r="1.3" fill="#ffffff" />
              <circle cx="12.2" cy="23.2" r="0.6" fill="#ffffff" />

              <circle cx="29" cy="22" r="3.4" fill="#1a1a1a" />
              <circle cx="27.8" cy="20.6" r="1.3" fill="#ffffff" />
              <circle cx="30.2" cy="23.2" r="0.6" fill="#ffffff" />
            </g>
          )}

          {/* Cute Mouth */}
          {isWorking ? (
            <rect x="17" y="25" width="6" height="4" rx="2" fill="#f43f5e" stroke="#1a1a1a" strokeWidth="1.5" />
          ) : (
            <path d="M 16 26 Q 18 28 20 26 Q 22 28 24 26" stroke="#1a1a1a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          )}

          {/* --- CHARACTER SPECIFIC ACCESSORIES --- */}
          {agent.accessory === 'antennae' && (
            <g>
              <line x1="20" y1="8" x2="20" y2="0" stroke="#1a1a1a" strokeWidth="2.2" />
              <circle cx="20" cy="0" r="3" fill="#fef08a" stroke="#1a1a1a" strokeWidth="1.8" />
            </g>
          )}

          {agent.accessory === 'visor' && (
            <g>
              <rect x="4" y="13" width="32" height="5" rx="2" fill="#fef08a" stroke="#1a1a1a" strokeWidth="1.8" />
            </g>
          )}

          {agent.accessory === 'glasses' && (
            <g stroke="#1a1a1a" strokeWidth="1.8" fill="rgba(255,255,255,0.42)">
              <rect x="4" y="17" width="13" height="9" rx="2" />
              <rect x="23" y="17" width="13" height="9" rx="2" />
              <line x1="17" y1="21" x2="23" y2="21" />
            </g>
          )}

          {agent.accessory === 'headphones' && (
            <g>
              <path d="M -2 20 C -2 3, 42 3, 42 20" stroke="#1a1a1a" strokeWidth="3.5" fill="none" />
              <rect x="-5" y="15" width="6" height="12" rx="3" fill="#ffffff" stroke="#1a1a1a" strokeWidth="2" />
              <rect x="39" y="15" width="6" height="12" rx="3" fill="#ffffff" stroke="#1a1a1a" strokeWidth="2" />
            </g>
          )}

          {agent.accessory === 'beret' && (
            <g>
              <ellipse cx="20" cy="7" rx="18" ry="5.5" fill="#b45309" stroke="#1a1a1a" strokeWidth="2" />
              <path d="M 20 1 L 20 -2" stroke="#1a1a1a" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          )}

          {agent.accessory === 'magnifier' && (
            <g transform="translate(36, 16)">
              <circle cx="7" cy="4" r="5.5" fill="#e0f2fe" stroke="#1a1a1a" strokeWidth="2" />
              <line x1="11" y1="8" x2="16" y2="13" stroke="#1a1a1a" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          )}

          {agent.accessory === 'headband' && (
            <g>
              <rect x="0" y="11" width="40" height="4.5" fill="#ffffff" stroke="#1a1a1a" strokeWidth="1.8" />
              <circle cx="20" cy="13.2" r="2" fill="#ef4444" />
              <path d="M 40 12 L 47 9 M 40 14 L 46 16" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M 40 12 L 47 9 M 40 14 L 46 16" stroke="#1a1a1a" strokeWidth="1.2" strokeLinecap="round" />
            </g>
          )}

          {agent.accessory === 'pen' && (
            <g transform="translate(40, 8) rotate(20)">
              <rect x="0" y="4" width="4" height="18" rx="1" fill="#f43f5e" stroke="#1a1a1a" strokeWidth="1.8" />
              <polygon points="0,4 4,4 2,-2" fill="#fef08a" stroke="#1a1a1a" strokeWidth="1.5" />
            </g>
          )}

          {agent.accessory === 'cap' && (
            <g>
              <path d="M 2 9 C 2 1, 38 1, 38 9 Z" fill="#10b981" stroke="#1a1a1a" strokeWidth="2" />
              <rect x="12" y="7" width="29" height="3.5" rx="1.5" fill="#059669" stroke="#1a1a1a" strokeWidth="1.8" />
            </g>
          )}

          {/* Sweat drop when working hard */}
          {isWorking && (
            <path 
              d="M 38 12 C 38 12, 42 17, 38 19 C 34 17, 38 12, 38 12 Z" 
              fill="#38bdf8" 
              stroke="#1a1a1a" 
              strokeWidth="1.4" 
            />
          )}

          {/* Little Chibi Hands typing on desk */}
          <circle cx="10" cy="35" r="3.5" fill={agent.color} stroke="#1a1a1a" strokeWidth="2" />
          <circle cx="30" cy="35" r="3.5" fill={agent.color} stroke="#1a1a1a" strokeWidth="2" />
        </g>

        {/* Studio Desk Surface (Matches the screenshot's dark desk with colored LED bar!) */}
        <g transform="translate(6, 51)">
          <rect x="0" y="0" width="82" height="18" rx="3" fill="#27272a" stroke="#1a1a1a" strokeWidth="2.5" />
          <line x1="3" y1="3" x2="79" y2="3" stroke="#52525b" strokeWidth="2" strokeLinecap="round" />
          <rect 
            x="10" 
            y="8" 
            width="62" 
            height="4.5" 
            rx="2" 
            fill={agent.color} 
            stroke="#1a1a1a" 
            strokeWidth="1.5" 
          />
          <rect x="6" y="18" width="6" height="6" fill="#18181b" stroke="#1a1a1a" strokeWidth="2" />
          <rect x="70" y="18" width="6" height="6" fill="#18181b" stroke="#1a1a1a" strokeWidth="2" />
        </g>
      </svg>

      {/* Agent Desk Nameplate (Supports invisible spacer so VET triplets align cleanly with VET under the middle desk!) */}
      {labelOverride === '' ? (
        <div className="mt-0.5 h-[22px]" />
      ) : (
        <div className="mt-0.5 flex items-center gap-1">
          <span 
            className={`font-mono text-[11px] font-black tracking-wider px-2 py-0.5 rounded border-2 border-[#1a1a1a] transition-colors ${
              isSelected 
                ? 'bg-[#1a1a1a] text-white' 
                : isWorking 
                ? 'bg-yellow-300 text-[#1a1a1a]' 
                : themeMode === 'midnight'
                ? 'bg-zinc-800 text-zinc-100'
                : 'bg-white text-[#1a1a1a]'
            }`}
            style={{ boxShadow: '2px 2px 0px #1a1a1a' }}
          >
            {labelOverride || agent.name}
          </span>
        </div>
      )}
    </div>
  );
};

// --- CUTE POTTED MANGA PLANT SVG ---
const MangaPlant = ({ label }) => {
  const [wateredCount, setWateredCount] = useState(0);
  const [sparkling, setSparkling] = useState(false);

  const handleWater = () => {
    setWateredCount((c) => c + 1);
    setSparkling(true);
    setTimeout(() => setSparkling(false), 900);
  };

  return (
    <div 
      onClick={handleWater}
      title="Click to water the MY OFFICE studio plant! 🌱"
      className={`cursor-pointer select-none flex flex-col items-center transition-transform ${
        sparkling ? 'scale-125 -rotate-6' : 'hover:scale-110'
      }`}
    >
      {sparkling && (
        <span className="text-[10px] font-black bg-emerald-200 text-[#1a1a1a] border border-[#1a1a1a] px-1.5 py-0.5 rounded -mb-1 animate-bounce shadow-[1px_1px_0px_#1a1a1a]">
          パァァ✨ +{wateredCount}
        </span>
      )}
      <svg width="38" height="44" viewBox="0 0 38 44">
        {/* Leaves */}
        <path d="M 19 19 C 11 11, 7 17, 15 22" fill="#4ade80" stroke="#1a1a1a" strokeWidth="2" />
        <path d="M 19 19 C 27 11, 31 17, 23 22" fill="#22c55e" stroke="#1a1a1a" strokeWidth="2" />
        <path d="M 19 21 C 15 7, 23 7, 19 21" fill="#86efac" stroke="#1a1a1a" strokeWidth="2" />
        {/* Blossoms when watered! */}
        {wateredCount > 0 && (
          <circle cx="19" cy="9" r="3.5" fill="#f472b6" stroke="#1a1a1a" strokeWidth="1.5" />
        )}
        {/* Cute Pot with face */}
        <polygon points="11,22 27,22 25,37 13,37" fill="#3f3f46" stroke="#1a1a1a" strokeWidth="2.2" />
        <rect x="9" y="19" width="20" height="4" rx="1" fill="#52525b" stroke="#1a1a1a" strokeWidth="2" />
        <circle cx="16" cy="29" r="1.2" fill="#ffffff" />
        <circle cx="22" cy="29" r="1.2" fill="#ffffff" />
        <path d="M 17.5 31 Q 19 32.5 20.5 31" stroke="#ffffff" strokeWidth="1.3" fill="none" />
      </svg>
      {label && <span className="text-[9px] font-mono font-bold opacity-60">{label}</span>}
    </div>
  );
};

// --- STUDIO BOOMBOX / LO-FI RADIO SVG (Matches the radio icon to the right of the office sign!) ---
const StudioBoombox = ({ playing, station, onToggle, onTune }) => {
  return (
    <div 
      onClick={station ? onToggle : onTune}
      title={station ? `${playing ? 'Pause' : 'Play'} ${station.name} 📻` : 'Pick a radio station 📻'}
      className={`cursor-pointer select-none flex items-center gap-2.5 px-3 py-1.5 rounded-xl border-2 border-[#1a1a1a] bg-white text-[#1a1a1a] shadow-[3px_3px_0px_#1a1a1a] transition-transform hover:-translate-y-0.5 ${
        playing ? 'ring-2 ring-pink-400' : 'opacity-80'
      }`}
    >
      <div className="relative">
        <svg width="46" height="32" viewBox="0 0 46 32" className={playing ? 'animate-bounce' : ''}>
          {/* Antenna */}
          <line x1="10" y1="7" x2="26" y2="1" stroke="#1a1a1a" strokeWidth="2" strokeLinecap="round" />
          <circle cx="26" cy="1" r="2" fill="#f43f5e" />
          {/* Handle */}
          <path d="M 14 7 L 14 4 L 32 4 L 32 7" stroke="#1a1a1a" strokeWidth="2" fill="none" />
          {/* Boombox Body */}
          <rect x="3" y="7" width="40" height="22" rx="3" fill="#3f3f46" stroke="#1a1a1a" strokeWidth="2.2" />
          {/* Top tuner strip */}
          <rect x="7" y="10" width="32" height="4" rx="1" fill="#fef08a" stroke="#1a1a1a" strokeWidth="1.4" />
          <line x1="18" y1="10" x2="18" y2="14" stroke="#ef4444" strokeWidth="2" />
          {/* Speakers */}
          <circle cx="12" cy="21" r="5" fill="#18181b" stroke="#1a1a1a" strokeWidth="1.8" />
          <circle cx="12" cy="21" r="2" fill="#a78bfa" />
          <circle cx="34" cy="21" r="5" fill="#18181b" stroke="#1a1a1a" strokeWidth="1.8" />
          <circle cx="34" cy="21" r="2" fill="#a78bfa" />
          {/* Cassette deck center */}
          <rect x="19" y="17" width="8" height="7" rx="1" fill="#2dd4bf" stroke="#1a1a1a" strokeWidth="1.5" />
        </svg>
        {playing && (
          <span className="absolute -top-2 -right-2 text-xs font-black text-rose-500 animate-float">
            ♪♫
          </span>
        )}
      </div>
      <div className="text-left leading-tight">
        <div className="text-[9px] font-mono font-black uppercase tracking-wider text-pink-600">
          MY OFFICE FM
        </div>
        <div className="text-[11px] font-black max-w-[130px] truncate">
          {!station ? 'Pick a station' : playing ? station.name : 'Radio Paused'}
        </div>
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onTune();
        }}
        className="ml-1 px-1.5 py-0.5 rounded border-2 border-[#1a1a1a] bg-amber-200 text-[9px] font-black hover:bg-amber-300"
        title="Find a station"
      >
        TUNE
      </button>
    </div>
  );
};

// --- MY OFFICE FM: real internet radio from the free Radio Browser directory (radio-browser.info) ---
const RADIO_HOSTS = ['https://de1.api.radio-browser.info', 'https://de2.api.radio-browser.info', 'https://all.api.radio-browser.info'];
const RADIO_KEY = 'myoffice-radio';

async function searchStations(params) {
  const q = new URLSearchParams({ hidebroken: 'true', order: 'clickcount', reverse: 'true', limit: '60', ...params });
  for (const host of RADIO_HOSTS) {
    try {
      const r = await fetch(`${host}/json/stations/search?${q}`);
      if (!r.ok) continue;
      // HLS (.m3u8) streams don't play in a plain <audio> tag, so leave them out.
      return (await r.json()).filter((s) => !s.hls && s.url_resolved).slice(0, 40);
    } catch {
      // try the next mirror
    }
  }
  throw new Error('Radio directory unreachable');
}

function loadRadio() {
  try {
    return JSON.parse(localStorage.getItem(RADIO_KEY) || '{}');
  } catch {
    return {};
  }
}

// One <audio> for the whole page. Remembers your station and volume in this browser.
function useRadio() {
  const saved = loadRadio();
  const audio = useRef(null);
  const [station, setStation] = useState(saved.station || null);
  const [volume, setVolume] = useState(saved.volume ?? 0.6);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState('');

  if (!audio.current && typeof Audio !== 'undefined') audio.current = new Audio();

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const onErr = () => { setPlaying(false); setError('This station is not reachable right now. Pick another one.'); };
    const onPlay = () => { setPlaying(true); setError(''); };
    const onPause = () => setPlaying(false);
    a.addEventListener('error', onErr);
    a.addEventListener('playing', onPlay);
    a.addEventListener('pause', onPause);
    return () => { a.pause(); a.removeEventListener('error', onErr); a.removeEventListener('playing', onPlay); a.removeEventListener('pause', onPause); };
  }, []);

  useEffect(() => {
    if (audio.current) audio.current.volume = volume;
    try { localStorage.setItem(RADIO_KEY, JSON.stringify({ ...loadRadio(), station, volume })); } catch {}
  }, [station, volume]);

  const play = (s = station) => {
    const a = audio.current;
    if (!a || !s) return;
    if (a.src !== s.url) a.src = s.url;
    setStation(s);
    setError('');
    a.play().catch(() => setError('The browser blocked playback. Click play again.'));
  };
  const toggle = () => (playing ? audio.current?.pause() : play());
  return { station, volume, setVolume, playing, error, play, toggle };
}

const RadioTuner = ({ radio, onClose }) => {
  // Your last country, else your browser's region. Change it once (e.g. IN) and it sticks.
  const country = loadRadio().cc || (navigator.language.split('-')[1] || 'IN').toUpperCase();
  const [cc, setCc] = useState(country);
  const [name, setName] = useState('');
  const [results, setResults] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const run = async (params) => {
    try { localStorage.setItem(RADIO_KEY, JSON.stringify({ ...loadRadio(), cc })); } catch {}
    setBusy(true);
    setMsg('');
    try {
      const r = await searchStations(params);
      setResults(r);
      if (!r.length) setMsg('No stations found. Try another name or country.');
    } catch (e) {
      setMsg(String(e.message || e));
    }
    setBusy(false);
  };
  const local = () => run({ countrycode: cc });
  useEffect(() => { local(); }, []);

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4" onClick={onClose}>
      <div className="manga-panel rounded-2xl bg-[#fffdf9] text-[#1a1a1a] max-w-xl w-full p-5 relative max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-3 right-3 w-7 h-7 rounded-full border-2 border-[#1a1a1a] bg-rose-300 flex items-center justify-center font-black">
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mb-3">
          <span className="px-2 py-0.5 bg-[#1a1a1a] text-white font-black text-xs rounded">MY OFFICE FM // TUNER</span>
          <span className="text-xs font-bold text-pink-600">ラジオ</span>
        </div>

        {/* Now playing + volume */}
        <div className="p-2.5 mb-3 rounded-xl border-2 border-[#1a1a1a] bg-amber-50 flex items-center gap-3 shadow-[2px_2px_0px_#1a1a1a]">
          <button
            onClick={radio.toggle}
            disabled={!radio.station}
            className="manga-btn w-9 h-9 shrink-0 rounded-full bg-pink-300 flex items-center justify-center disabled:opacity-40"
            title={radio.playing ? 'Pause' : 'Play'}
          >
            {radio.playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
          </button>
          <div className="min-w-0 flex-1">
            <div className="text-[9px] font-mono font-black text-pink-600">{radio.playing ? 'ON AIR' : 'NOW TUNED'}</div>
            <div className="text-xs font-black truncate">{radio.station ? radio.station.name : 'No station yet — pick one below'}</div>
            {radio.station && <div className="text-[10px] font-mono opacity-60 truncate">{radio.station.where}</div>}
          </div>
          <label className="flex items-center gap-1 text-[10px] font-black shrink-0">
            VOL
            <input type="range" min="0" max="1" step="0.05" value={radio.volume} onChange={(e) => radio.setVolume(+e.target.value)} className="w-20 accent-pink-500" />
          </label>
        </div>
        {radio.error && <div className="text-[11px] font-bold text-rose-600 mb-2">{radio.error}</div>}

        {/* Search */}
        <form
          className="flex flex-wrap gap-2 mb-2"
          onSubmit={(e) => { e.preventDefault(); run({ countrycode: cc, ...(name.trim() ? { name: name.trim() } : {}) }); }}
        >
          <input
            value={cc}
            onChange={(e) => setCc(e.target.value.toUpperCase().slice(0, 2))}
            title="Country code, e.g. IN, US, GB, JP"
            className="w-14 px-2 py-1.5 rounded-lg border-2 border-[#1a1a1a] bg-white font-mono text-xs text-center"
          />
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="station name, e.g. Mirchi, Red FM, BBC"
            className="flex-1 min-w-[140px] px-3 py-1.5 rounded-lg border-2 border-[#1a1a1a] bg-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-pink-400"
          />
          <button className="manga-btn px-3 py-1.5 rounded-lg bg-sky-200 text-xs font-black flex items-center gap-1">
            <Search className="w-3.5 h-3.5" /> Search
          </button>
        </form>
        <div className="flex flex-wrap gap-1.5 mb-3 text-[10px] font-black">
          <button onClick={local} className="px-2 py-0.5 rounded border border-[#1a1a1a] bg-white hover:bg-amber-100">📍 Local ({cc})</button>
          <button onClick={() => run({ tag: 'lofi' })} className="px-2 py-0.5 rounded border border-[#1a1a1a] bg-white hover:bg-amber-100">🎧 Lo-fi</button>
          <button onClick={() => run({ tag: 'jazz' })} className="px-2 py-0.5 rounded border border-[#1a1a1a] bg-white hover:bg-amber-100">🎷 Jazz</button>
          <button onClick={() => run({ tag: 'anime' })} className="px-2 py-0.5 rounded border border-[#1a1a1a] bg-white hover:bg-amber-100">🌸 Anime</button>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-1.5 min-h-[120px]">
          {busy && <div className="text-xs font-mono opacity-60">tuning… チューニング中</div>}
          {!busy && msg && <div className="text-xs font-bold text-rose-600">{msg}</div>}
          {!busy &&
            (results || []).map((s) => {
              const st = { name: s.name.trim(), url: s.url_resolved, where: [s.state, s.country].filter(Boolean).join(', ') + ` · ${s.codec || '?'} ${s.bitrate ? s.bitrate + 'kbps' : ''}` };
              const on = radio.station?.url === st.url;
              return (
                <div key={s.stationuuid} className={`flex items-center gap-2 p-2 rounded-lg border-2 border-[#1a1a1a] ${on ? 'bg-pink-100' : 'bg-white'}`}>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-black truncate">{st.name}</div>
                    <div className="text-[10px] font-mono opacity-60 truncate">{st.where}</div>
                  </div>
                  <button
                    onClick={() => (on && radio.playing ? radio.toggle() : radio.play(st))}
                    className="px-2 py-0.5 rounded border border-[#1a1a1a] bg-emerald-200 hover:bg-emerald-300 text-[10px] font-black shrink-0 flex items-center gap-1"
                  >
                    {on && radio.playing ? <><Pause className="w-3 h-3" /> Pause</> : <><Play className="w-3 h-3 fill-current" /> Play</>}
                  </button>
                </div>
              );
            })}
        </div>
        <div className="text-[9px] font-mono opacity-50 mt-2">Stations from radio-browser.info · streams come straight from each station</div>
      </div>
    </div>
  );
};

// --- PICKERS AND POPUPS FOR PROVIDERS, MACHINES, SETTINGS ---
const inputCls = 'px-2 py-1 rounded-lg border-2 border-[#1a1a1a] bg-white text-[#1a1a1a] font-mono text-[11px] focus:outline-none focus:ring-2 focus:ring-pink-400';

// Provider + model for one agent ("ollama" + "qwen2.5:3b" → "ollama:qwen2.5:3b").
const ModelPicker = ({ agent, providers }) => {
  const spec = agent.spec || '';
  const cut = spec.indexOf(':');
  const pid = cut > 0 ? spec.slice(0, cut) : 'claude';
  const cur = cut > 0 ? spec.slice(cut + 1) : spec;
  const [prov, setProv] = useState(pid);
  const [models, setModels] = useState([]);
  const [why, setWhy] = useState('');
  useEffect(() => setProv(pid), [agent.id, pid]);
  useEffect(() => {
    if (!spec) return;
    setModels([]);
    setWhy('');
    fetch(`/api/models?provider=${prov}`)
      .then((r) => r.json())
      .then((v) => (Array.isArray(v) ? setModels(v) : setWhy(v.error || 'no model list')))
      .catch(() => setWhy('unreachable'));
  }, [prov, spec]);
  if (!spec) return <span className="text-xs font-mono font-black opacity-60">no model</span>;
  const choose = (m) => m && api('/api/agent/model', { agent: agent.id, model: `${prov}:${m}` });
  const list = prov === pid && cur && !models.includes(cur) ? [cur, ...models] : models;
  const sel = 'text-xs font-mono font-black bg-transparent focus:outline-none cursor-pointer max-w-[150px]';
  return (
    <>
      <select value={prov} onChange={(e) => setProv(e.target.value)} className={sel} title="provider">
        {(providers.length ? providers : [{ id: 'claude', cli: true }]).map((p) => (
          <option key={p.id} value={p.id}>
            {p.cli ? 'claude · your Claude Code login (no key)' : p.local ? `${p.id} · local` : `${p.id} · API key`}
          </option>
        ))}
      </select>
      <span className="opacity-40">/</span>
      {list.length ? (
        <select value={prov === pid ? cur : ''} onChange={(e) => choose(e.target.value)} className={sel} title="model">
          <option value="" disabled>pick…</option>
          {list.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      ) : (
        <input
          key={prov}
          defaultValue={prov === pid ? cur : ''}
          placeholder={why ? 'type model + Enter' : 'loading…'}
          title={why}
          onKeyDown={(e) => e.key === 'Enter' && choose(e.currentTarget.value.trim())}
          className="text-xs font-mono font-black bg-transparent focus:outline-none w-[130px]"
        />
      )}
    </>
  );
};

const ProviderRow = ({ p, onSaved }) => {
  const [base, setBase] = useState(p.base);
  const [key, setKey] = useState('');
  const [price, setPrice] = useState(p.price);
  const save = async () => {
    const body: any = { id: p.id, base, price };
    if (key) body.key = key;
    const r = await api('/api/provider', body);
    if (r.ok) { setKey(''); onSaved(); }
  };
  if (p.cli) {
    const l = p.login || {};
    return (
      <div className={`p-2 rounded-lg border-2 border-[#1a1a1a] text-[11px] ${l.logged_in ? 'bg-emerald-50' : 'bg-rose-50'}`}>
        <div className="flex items-center justify-between gap-2">
          <b>{p.name}</b>
          <span className={`px-1.5 rounded border border-[#1a1a1a] text-[9px] font-black ${l.logged_in ? 'bg-emerald-200' : 'bg-rose-200'}`}>
            {l.logged_in ? `✓ LOGGED IN · ${l.method === 'claude.ai' ? 'claude.ai' : l.method || '?'}${l.plan ? ' · ' + String(l.plan).toUpperCase() : ''}` : 'NOT LOGGED IN'}
          </span>
        </div>
        <div className="opacity-70 mt-1">
          {l.logged_in
            ? 'No API key needed: agents set to "claude" use your Claude Code subscription. This is the default for every agent.'
            : l.note || 'Open a terminal, run claude, and log in with /login. Then reopen this popup.'}
        </div>
      </div>
    );
  }
  return (
    <div className="p-2 rounded-lg border-2 border-[#1a1a1a] bg-white text-[11px] space-y-1.5">
      <div className="flex items-center justify-between gap-2 font-black">
        <span>{p.name}</span>
        <span className="flex gap-1">
          {p.local && <span className="px-1.5 rounded bg-emerald-200 border border-[#1a1a1a] text-[9px]">LOCAL</span>}
          {(p.key_env || p.id === 'custom') && (
            <span className={`px-1.5 rounded border border-[#1a1a1a] text-[9px] ${p.has_key ? 'bg-emerald-200' : 'bg-zinc-200'}`}>{p.has_key ? 'KEY SAVED' : 'NO KEY'}</span>
          )}
        </span>
      </div>
      {p.id === 'anthropic' && <div className="opacity-60">Only for API billing. Not needed to use Claude: the "claude" provider above uses your Claude Code login.</div>}
      <div className="flex flex-wrap gap-1.5">
        <input value={base} onChange={(e) => setBase(e.target.value)} placeholder="address" className={`${inputCls} flex-1 min-w-[180px]`} />
        {(p.key_env || p.id === 'custom') && (
          <input type="password" value={key} onChange={(e) => setKey(e.target.value)} placeholder={p.has_key ? '•••• (replace key)' : `API key or env ${p.key_env}`} className={`${inputCls} w-[170px]`} />
        )}
        <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="$ in,out per 1M" title="Optional: USD per million input,output tokens, for the cost counter and budget" className={`${inputCls} w-[110px]`} />
        <button onClick={save} className="manga-btn px-2 py-0.5 rounded-md bg-sky-200 text-[10px] font-black">Save</button>
      </div>
    </div>
  );
};

const SettingsModal = ({ onClose }) => {
  const [providers, setProviders] = useState([]);
  const [st, setSt] = useState<any>({});
  const [token, setToken] = useState('');
  const [upd, setUpd] = useState<any>(null);
  const load = () => {
    fetch('/api/providers').then((r) => r.json()).then(setProviders).catch(() => {});
    fetch('/api/settings').then((r) => r.json()).then(setSt).catch(() => {});
  };
  useEffect(() => {
    load();
    fetch('/api/update').then((r) => r.json()).then(setUpd).catch(() => {});
  }, []);
  const set = (k) => (e) => setSt({ ...st, [k]: e.target.value });
  const section = (t) => <div className="font-black text-[11px] mt-4 mb-1.5 border-b-2 border-[#1a1a1a] pb-1">{t}</div>;
  const origin = window.location.origin;
  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4" onClick={onClose}>
      <div className="manga-panel rounded-2xl bg-[#fffdf9] text-[#1a1a1a] max-w-2xl w-full p-5 relative max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-3 right-3 w-7 h-7 rounded-full border-2 border-[#1a1a1a] bg-rose-300 flex items-center justify-center font-black">
          <X className="w-4 h-4" />
        </button>
        <span className="px-2 py-0.5 bg-[#1a1a1a] text-white font-black text-xs rounded">MY OFFICE SETTINGS · 設定</span>

        {section('AI PROVIDERS')}
        <p className="text-[10px] opacity-70 mb-2">Pick a provider and model per agent in the bar under the office. Keys go to Windows Credential Manager, never to the sandbox. Local models need tool support (e.g. qwen2.5, llama3.1).</p>
        <div className="space-y-1.5">
          {providers.map((p) => (
            <ProviderRow key={p.id + p.base + p.has_key} p={p} onSaved={load} />
          ))}
        </div>

        {section('BUDGET & NOTIFICATIONS')}
        <div className="flex flex-wrap gap-1.5 items-center text-[11px]">
          <label className="font-bold">Daily budget $</label>
          <input value={st.budget_usd || ''} onChange={set('budget_usd')} placeholder="none" className={`${inputCls} w-[70px]`} />
          <label className="font-bold ml-2">ntfy topic</label>
          <input value={st.ntfy_topic || ''} onChange={set('ntfy_topic')} placeholder="my-office-xyz" className={`${inputCls} w-[130px]`} />
          <input value={st.ntfy_server || ''} onChange={set('ntfy_server')} placeholder="https://ntfy.sh" className={`${inputCls} w-[130px]`} />
          <button onClick={async () => (await api('/api/settings', { budget_usd: st.budget_usd || '', ntfy_topic: st.ntfy_topic || '', ntfy_server: st.ntfy_server || '' })).ok && load()} className="manga-btn px-2 py-0.5 rounded-md bg-sky-200 text-[10px] font-black">Save</button>
          <button onClick={() => api('/api/notify/test')} className="manga-btn px-2 py-0.5 rounded-md bg-amber-200 text-[10px] font-black">Test</button>
        </div>
        <p className="text-[10px] opacity-60 mt-1">The budget pauses AI calls for the rest of the day. ntfy topics are public by name: pick a hard-to-guess one, or your own server.</p>

        {section('BUG REPORTS FROM YOUR TOOLS')}
        <div className="flex gap-1.5 items-center text-[11px]">
          <span className="font-bold">API token: {st.has_api_token ? 'active' : 'none'}</span>
          <button onClick={async () => { const r = await api('/api/token', { op: 'new' }); if (r.token) { setToken(r.token); load(); } }} className="manga-btn px-2 py-0.5 rounded-md bg-sky-200 text-[10px] font-black">New token</button>
          {st.has_api_token && <button onClick={async () => { await api('/api/token', { op: 'revoke' }); setToken(''); load(); }} className="manga-btn px-2 py-0.5 rounded-md bg-rose-200 text-[10px] font-black">Revoke</button>}
        </div>
        {token && (
          <pre className="mt-2 p-2 rounded-lg border-2 border-[#1a1a1a] bg-[#18181b] text-emerald-300 text-[10px] whitespace-pre-wrap break-all">{`Copy it now, it isn't shown again.

curl -X POST ${origin}/v1/report -H "Authorization: Bearer ${token}" -H "content-type: application/json" -d '{"repo":"owner/repo","title":"...","body":"..."}'

Sentry webhook (through a tunnel): https://YOUR-TUNNEL/v1/hook/sentry?repo=owner/repo&token=${token}`}</pre>
        )}
        <p className="text-[10px] opacity-60 mt-1">Failed CI runs need no setup: Scout checks them for repos with "watch CI" on.</p>

        {section('UPDATES')}
        <div className="text-[11px]">
          This is version {st.version || '?'}.{' '}
          {upd == null ? 'checking…' : upd.newer ? <a href={upd.url} target="_blank" rel="noopener noreferrer" className="underline font-black text-pink-600">Version {upd.latest} is available: download it and replace myoffice.exe</a> : upd.latest ? `Up to date (latest ${upd.latest}).` : 'No release published yet.'}
        </div>
      </div>
    </div>
  );
};

const MachinesPanel = ({ machines }) => {
  const [host, setHost] = useState('');
  const [lanes, setLanes] = useState(1);
  const setM = (m, patch) => api('/api/machine', { id: m.id, name: m.name, host: m.host, lanes: m.lanes, enabled: m.enabled, ...patch });
  return (
    <div className="mt-3 space-y-1.5 text-xs">
      <div className="font-black text-[11px]">WORKERS · lanes run jobs at the same time</div>
      {(machines || []).map((m) => (
        <div key={m.id} className="p-2 rounded-lg border-2 border-[#1a1a1a] bg-white flex flex-wrap items-center gap-2">
          <b>{m.name}</b>
          <span className="font-mono text-[10px] opacity-70">{m.host || 'this PC'}</span>
          <span className={`px-1.5 rounded border border-[#1a1a1a] text-[9px] font-black ${m.status === 'ok' ? 'bg-emerald-200' : m.status === 'starting...' ? 'bg-zinc-200' : 'bg-rose-200'}`} title={m.status}>
            {m.status === 'ok' ? `${m.running} RUNNING` : m.status === 'starting...' ? 'STARTING' : 'NOT REACHABLE'}
          </span>
          <span className="flex-1" />
          <label className="text-[10px] font-bold">lanes</label>
          <select value={m.lanes} onChange={(e) => setM(m, { lanes: +e.target.value })} className={inputCls}>
            {[1, 2, 3, 4, 6, 8].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
          {m.id !== 'me' && (
            <button onClick={() => confirm(`Remove ${m.name}?`) && api('/api/machine/delete', { id: m.id })} className="px-1.5 py-0.5 bg-rose-200 border border-[#1a1a1a] rounded text-[10px] font-black">REMOVE</button>
          )}
        </div>
      ))}
      <div className="p-2 rounded-lg border-2 border-dashed border-[#1a1a1a] flex flex-wrap items-center gap-1.5">
        <span className="font-black text-[11px]">+ ADD MACHINE</span>
        <input value={host} onChange={(e) => setHost(e.target.value)} placeholder="ssh://user@build-box" className={`${inputCls} flex-1 min-w-[160px]`} />
        <select value={lanes} onChange={(e) => setLanes(+e.target.value)} className={inputCls}>
          {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} lane{n > 1 ? 's' : ''}</option>)}
        </select>
        <button onClick={async () => (await api('/api/machine', { host, lanes })).ok && setHost('')} className="manga-btn px-2 py-0.5 rounded-md bg-sky-200 text-[10px] font-black">Add</button>
      </div>
      <p className="text-[10px] opacity-60">A remote machine needs Docker and your SSH key (no password prompt). Every lane uses your AI plan at the same time, so more lanes hit rate limits sooner.</p>
    </div>
  );
};

// Edit the PR title/text (or the reply for a follow-up) before approving.
const PrTextEditor = ({ job, onSaved }) => {
  const d = job.data || {};
  const followup = job.kind === 'review' || job.kind === 'rebase';
  const [title, setTitle] = useState(d.pr_title || job.title || '');
  const [body, setBody] = useState(followup ? d.reply || '' : d.pr_body || '');
  const save = async () => {
    const r = await api('/api/job/pr-text', followup ? { id: job.id, reply: body } : { id: job.id, pr_title: title, pr_body: body });
    if (r.ok) onSaved();
  };
  return (
    <div className="mb-3 p-2.5 rounded-lg border-2 border-[#1a1a1a] bg-sky-50 text-xs space-y-1.5">
      <div className="font-black text-[10px]">{followup ? 'REPLY ON THE PR (EDIT BEFORE APPROVING)' : 'PR TEXT (EDIT BEFORE APPROVING)'}</div>
      {!followup && <input value={title} onChange={(e) => setTitle(e.target.value)} className={`${inputCls} w-full`} />}
      <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={followup ? 3 : 7} className={`${inputCls} w-full`} />
      <div className="flex justify-end">
        <button onClick={save} className="manga-btn px-2 py-0.5 rounded-md bg-sky-200 text-[10px] font-black">Save text</button>
      </div>
    </div>
  );
};

// --- ASK THE OFFICE: request popup and the answer report ---
const AskModal = ({ repos, onClose, onSent }) => {
  const [repo, setRepo] = useState(repos[0]?.full || '');
  const [text, setText] = useState('');
  const send = async () => {
    const r = await api('/api/ask', { repo, text });
    if (r.ok) onSent(r.id);
  };
  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4" onClick={onClose}>
      <div className="manga-panel rounded-2xl bg-[#fffdf9] text-[#1a1a1a] max-w-lg w-full p-5 relative" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-3 right-3 w-7 h-7 rounded-full border-2 border-[#1a1a1a] bg-rose-300 flex items-center justify-center font-black">
          <X className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2 mb-3">
          <span className="px-2 py-0.5 bg-[#1a1a1a] text-white font-black text-xs rounded">ASK THE OFFICE</span>
          <span className="text-xs font-bold text-pink-600">相談</span>
        </div>
        <p className="text-xs opacity-80 mb-3">
          Ask anything about a repository, or a general question. HUNTER investigates (reads the code, may run tests, changes nothing), REVIEWER double-checks, and you get an
          answer: <b>is it possible</b>, what to <b>do</b> and <b>not do</b>, the <b>pros and cons</b>, a plan, the risks and the evidence.
          For a new feature, describe it here; after the answer, <b>Proceed</b> builds it.
        </p>
        <select value={repo} onChange={(e) => setRepo(e.target.value)} className="w-full px-3 py-2 rounded-lg border-2 border-[#1a1a1a] bg-white font-mono text-xs mb-2 focus:outline-none">
          {repos.map((r) => (
            <option key={r.full} value={r.full}>{r.full}</option>
          ))}
          <option value="">— no repository, general question —</option>
        </select>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          placeholder={'e.g. Can we add login with Google to this app? What would it take and what should we avoid?\nor: Is it safe to upgrade to Python 3.13?'}
          className="w-full px-3 py-2 rounded-lg border-2 border-[#1a1a1a] bg-white font-mono text-xs mb-4 focus:outline-none focus:ring-2 focus:ring-pink-400"
        />
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="manga-btn px-3 py-1.5 rounded-lg bg-zinc-200 text-xs font-black">Cancel</button>
          <button onClick={send} className="manga-btn px-4 py-1.5 rounded-lg bg-pink-400 text-[#1a1a1a] text-xs font-black flex items-center gap-1">
            <Send className="w-3.5 h-3.5" /> Ask the office!
          </button>
        </div>
      </div>
    </div>
  );
};

const VERDICT = {
  possible: 'bg-emerald-300',
  'possible with caveats': 'bg-amber-200',
  'not possible': 'bg-rose-300',
  'need more information': 'bg-sky-200'
};

// The end of an answer: add to the plan, then go ahead or not.
const NextStep = ({ job, verdict, onChanged }) => {
  const d = job.data || {};
  const [notes, setNotes] = useState('');
  const [sure, setSure] = useState(false);
  if (!job.repo) return <div className="p-2.5 rounded-lg border-2 border-dashed border-[#1a1a1a] text-[11px] opacity-70">General question: there's nothing to build. Ask again with a repository to go ahead with a plan.</div>;
  if (d.build) {
    return (
      <div className="p-2.5 rounded-lg border-2 border-[#1a1a1a] bg-emerald-100 text-xs font-bold">
        ▶ Going ahead as build job {d.build}{d.notes ? ' (with your additions)' : ''}. Follow it in the QUEUE; it comes back to you for approval before anything is pushed.
      </div>
    );
  }
  const risky = verdict === 'not possible' || verdict === 'need more information';
  const proceed = async () => {
    if (risky && !sure) return setSure(true);
    const r = await api('/api/ask/proceed', { id: job.id, notes });
    if (r.ok) onChanged(r.id);
  };
  return (
    <div className="p-3 rounded-xl border-2 border-[#1a1a1a] bg-white space-y-2">
      <div className="font-black text-[11px]">NEXT STEP · 次のステップ</div>
      {d.declined && <div className="text-[11px] opacity-70">You chose not to go ahead. You can still change your mind.</div>}
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={3}
        placeholder="➕ Add to the plan (optional): extra steps, things to change, limits… e.g. also add a test for X, don't touch the API"
        className="w-full px-2 py-1.5 rounded-lg border-2 border-[#1a1a1a] bg-white font-mono text-[11px] focus:outline-none focus:ring-2 focus:ring-pink-400"
      />
      {sure && <div className="text-[11px] font-bold text-rose-600">The office said "{verdict}". Click Proceed again if you want it built anyway (add what's missing above).</div>}
      <div className="flex flex-wrap items-center justify-end gap-2">
        <span className="text-[10px] opacity-60 mr-auto">The agents build it in the sandbox, test and review it, and bring it back for your approval. Nothing is pushed without your OK.</span>
        {!d.declined && (
          <button onClick={async () => (await api('/api/ask/decline', { id: job.id })).ok && onChanged()} className="manga-btn px-3 py-1.5 rounded-lg bg-zinc-200 text-xs font-black">
            Not now
          </button>
        )}
        <button onClick={proceed} className="manga-btn px-4 py-1.5 rounded-lg bg-emerald-300 text-[#1a1a1a] text-xs font-black flex items-center gap-1">
          <Play className="w-3.5 h-3.5 fill-current" /> {notes.trim() ? 'Proceed with the plan + my additions' : 'Proceed with the plan'}
        </button>
      </div>
    </div>
  );
};

// "path/file.py:42 - what it shows" → a link to that line at the commit the agents read.
const EvidenceLine = ({ text, repo, commit }) => {
  const m = String(text).match(/^`?([\w./@+-]+\.[\w]+|[\w./@+-]+\/[\w.@+-]+):(\d+)/);
  if (!m || !repo) return <>{String(text)}</>;
  const href = `https://github.com/${repo}/blob/${commit || 'HEAD'}/${m[1]}#L${m[2]}`;
  return <a href={href} target="_blank" rel="noopener noreferrer" className="underline text-indigo-700 hover:text-pink-600">{String(text)}</a>;
};

// One agent's opinion, with what it actually did (files read, commands run) underneath.
const OpinionCard = ({ name, color, verdict, badge, model, text, trail }) => (
  <div className={`p-2.5 rounded-lg border-2 border-[#1a1a1a] ${color} space-y-1.5`}>
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="font-black text-[11px]">{name}</span>
      {verdict && <span className={`px-1.5 py-0.5 rounded border border-[#1a1a1a] font-black text-[10px] uppercase ${VERDICT[verdict] || 'bg-zinc-200'}`}>{verdict}</span>}
      {badge}
      {model && <span className="ml-auto font-mono text-[9px] opacity-60">{model}</span>}
    </div>
    {text ? <div className="whitespace-pre-wrap">{text}</div> : <div className="opacity-60">no opinion recorded</div>}
    {trail.length > 0 && (
      <details>
        <summary className="cursor-pointer text-[10px] font-bold opacity-70">what {name} did ({trail.length} steps)</summary>
        <ul className="mt-1 max-h-48 overflow-auto font-mono text-[10px] space-y-0.5 opacity-80">
          {trail.map((e, i) => <li key={i}>{new Date(e.t * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {e.msg}</li>)}
        </ul>
      </details>
    )}
  </div>
);

// Not happy with the answer? Investigate again with your feedback, or only ask Reviewer again.
const RedoBox = ({ job, hasReport, onChanged }) => {
  const [feedback, setFeedback] = useState('');
  const redo = async (who) => (await api('/api/ask/redo', { id: job.id, feedback, who })).ok && onChanged();
  return (
    <div className="p-3 rounded-xl border-2 border-dashed border-[#1a1a1a] bg-white space-y-2">
      <div className="font-black text-[11px]">REDO · やり直し</div>
      <textarea
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
        rows={2}
        placeholder="What should they look at again? e.g. you missed the mobile app; check src/auth too; the effort looks too low"
        className="w-full px-2 py-1.5 rounded-lg border-2 border-[#1a1a1a] bg-white font-mono text-[11px] focus:outline-none focus:ring-2 focus:ring-pink-400"
      />
      <div className="flex flex-wrap items-center justify-end gap-2">
        <span className="text-[10px] opacity-60 mr-auto">This answer stays below as an earlier round.</span>
        {hasReport && (
          <button onClick={() => redo('reviewer')} className="manga-btn px-3 py-1.5 rounded-lg bg-pink-100 text-xs font-black">Ask Reviewer again</button>
        )}
        <button onClick={() => redo('all')} className="manga-btn px-3 py-1.5 rounded-lg bg-amber-200 text-xs font-black flex items-center gap-1">
          <RefreshCw className="w-3.5 h-3.5" /> {feedback.trim() ? 'Redo with my feedback' : 'Redo the investigation'}
        </button>
      </div>
    </div>
  );
};

// Everything about an Ask: earlier rounds, the current answer, redo and next step.
const AskView = ({ job, onChanged }) => {
  const d = job.data || {};
  const history = d.history || [];
  const done = job.state === 'answered' || job.state === 'dropped';
  return (
    <>
      {d.report ? (
        <ReportView report={d.report} job={job} onChanged={onChanged} />
      ) : job.state === 'dropped' ? (
        <p className="text-xs font-bold text-rose-600 mb-3">It stopped: {job.why}</p>
      ) : (
        <p className="text-xs opacity-60 mb-3">The agents are working on it{history.length ? ` (round ${history.length + 1}${d.redo === 'reviewer' ? ', Reviewer only' : ''})` : ''}… this updates by itself.</p>
      )}
      {done && !d.build && <div className="mb-3"><RedoBox job={job} hasReport={!!d.report} onChanged={onChanged} /></div>}
      {history.length > 0 && (
        <div className="space-y-2 mb-3">
          {[...history].reverse().map((h, i) => (
            <details key={i} className="p-2.5 rounded-lg border-2 border-[#1a1a1a] bg-zinc-50 text-xs">
              <summary className="cursor-pointer font-black text-[11px]">
                ROUND {history.length - i} · {h.report?.verdict || '?'}{h.feedback ? ` · your feedback: “${h.feedback}”` : ''}{h.who === 'reviewer' ? ' · then asked Reviewer again' : ''}
              </summary>
              <div className="mt-2"><ReportView report={h.report} job={{ ...job, trail: [] }} readOnly /></div>
            </details>
          ))}
        </div>
      )}
    </>
  );
};

const ReportView = ({ report, job = null, onChanged = (_id?) => {}, readOnly = false }) => {
  const r = report || {};
  const review = r.review || null;
  const trail = job?.trail || [];
  const hunterSaid = r.hunter_verdict || (review?.agree === false ? '' : r.verdict);
  const list = (title, items, mark, cls) =>
    Array.isArray(items) && items.length > 0 && (
      <div className={`p-2.5 rounded-lg border-2 border-[#1a1a1a] ${cls}`}>
        <div className="font-black text-[10px] mb-1">{title}</div>
        <ul className="space-y-0.5">
          {items.map((x, i) => (
            <li key={i}>{mark} {React.isValidElement(x) ? x : String(x)}</li>
          ))}
        </ul>
      </div>
    );
  const text = [
    `Verdict: ${r.verdict}`, r.summary, '', r.answer, '',
    ...(r.do || []).map((x) => `DO: ${x}`), ...(r.dont || []).map((x) => `DON'T: ${x}`),
    ...(r.pros || []).map((x) => `PRO: ${x}`), ...(r.cons || []).map((x) => `CON: ${x}`),
    ...(r.plan || []).map((x, i) => `${i + 1}. ${x}`), ...(r.risks || []).map((x) => `RISK: ${x}`),
    r.review?.notes ? `Second opinion: ${r.review.notes}` : ''
  ].filter((x) => x !== undefined).join('\n');
  return (
    <div className="space-y-2 text-xs mb-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`px-2 py-1 rounded-lg border-2 border-[#1a1a1a] font-black text-sm uppercase ${VERDICT[r.verdict] || 'bg-zinc-200'}`}>{r.verdict || '?'}</span>
        {r.effort && <span className="px-2 py-0.5 rounded border border-[#1a1a1a] bg-white font-bold text-[10px]">effort: {r.effort}</span>}
        {review && (
          <span className={`px-2 py-0.5 rounded border border-[#1a1a1a] font-bold text-[10px] ${review.agree === true ? 'bg-emerald-100' : review.agree === false ? 'bg-amber-100' : 'bg-zinc-100'}`}>
            {review.agree === true ? '✓ Reviewer agrees' : review.agree === false ? 'Reviewer disagrees: its verdict is shown' : 'no second opinion'}
          </span>
        )}
        <span className="flex-1" />
        <button onClick={() => navigator.clipboard?.writeText(text)} className="px-2 py-0.5 rounded border border-[#1a1a1a] bg-white font-bold text-[10px] hover:bg-amber-100">Copy answer</button>
      </div>
      <div className="grid sm:grid-cols-2 gap-2">
        <OpinionCard
          name="HUNTER"
          color="bg-amber-50"
          verdict={hunterSaid}
          badge={null}
          model={r.models?.hunter}
          text={r.summary}
          trail={trail.filter((e) => e.agent === 'hunter')}
        />
        <OpinionCard
          name="REVIEWER"
          color="bg-pink-50"
          verdict={review?.verdict}
          badge={review && <span className="px-1.5 py-0.5 rounded border border-[#1a1a1a] bg-white font-bold text-[10px]">{review.agree === true ? 'agrees' : review.agree === false ? 'disagrees' : 'no second opinion'}</span>}
          model={r.models?.reviewer}
          text={review?.notes}
          trail={trail.filter((e) => e.agent === 'reviewer')}
        />
      </div>
      {review?.agree === false && <div className="text-[11px] font-bold text-amber-700">The answer, plan, pros and cons below are HUNTER's. Read REVIEWER's corrections above before you proceed: they go to FIXER with the plan.</div>}
      {r.answer && <div className="p-2.5 rounded-lg border-2 border-[#1a1a1a] bg-white whitespace-pre-wrap">{r.answer}</div>}
      <div className="grid sm:grid-cols-2 gap-2">
        {list('✅ DO', r.do, '•', 'bg-emerald-50')}
        {list('⛔ DON\'T', r.dont, '•', 'bg-rose-50')}
        {list('👍 PROS', r.pros, '+', 'bg-lime-50')}
        {list('👎 CONS', r.cons, '−', 'bg-orange-50')}
      </div>
      {list('PLAN', (r.plan || []).map((x, i) => `${i + 1}. ${x}`), '', 'bg-sky-50')}
      {list('RISKS', r.risks, '⚠', 'bg-amber-50')}
      {list('OPEN QUESTIONS', r.questions, '?', 'bg-purple-50')}
      {list('EVIDENCE · click to open the line on GitHub', (r.evidence || []).map((x, i) => <EvidenceLine key={i} text={x} repo={job?.repo} commit={r.commit} />), '·', 'bg-zinc-50 font-mono text-[10px]')}
      {!readOnly && job && job.state === 'answered' && <NextStep job={job} verdict={r.verdict} onChanged={onChanged} />}
    </div>
  );
};

export default function App() {
  const office = useOffice();
  const [logSearch, setLogSearch] = useState('');

  const [selectedAgentId, setSelectedAgentId] = useState('fixer');
  const [highlightedPrId, setHighlightedPrId] = useState(null);
  const [inspectedPr, setInspectedPr] = useState(null); // full job from /api/job, opens the Diff Manuscript modal
  const [activeHeaderModal, setActiveHeaderModal] = useState(null); // 'repos' | 'machines' | null
  const [selectedBlade, setSelectedBlade] = useState(0);

  const [themeMode, setThemeMode] = useState(() => {
    try { return localStorage.getItem('myoffice-theme') || 'paper'; } catch { return 'paper'; }
  });
  useEffect(() => {
    try { localStorage.setItem('myoffice-theme', themeMode); } catch {}
    document.documentElement.style.filter = themeMode === 'shonen' ? 'grayscale(1) contrast(1.1)' : '';
  }, [themeMode]);
  const radio = useRadio();
  const [showTuner, setShowTuner] = useState(false);
  const [matchaAgentId, setMatchaAgentId] = useState(null);
  const [localLogs, setLocalLogs] = useState([]); // matcha moments stay in the browser
  const [clockStr, setClockStr] = useState('');

  const [showNewBugModal, setShowNewBugModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAsk, setShowAsk] = useState(false);
  const [providers, setProviders] = useState([]);
  const [update, setUpdate] = useState<any>(null);
  useEffect(() => {
    fetch('/api/providers').then((r) => r.json()).then((v) => Array.isArray(v) && setProviders(v)).catch(() => {});
    fetch('/api/update').then((r) => r.json()).then(setUpdate).catch(() => {});
  }, [showSettings]);
  const [customBugTitle, setCustomBugTitle] = useState('');
  const [newBugRepo, setNewBugRepo] = useState('');
  const [repoForm, setRepoForm] = useState({ full: '', test_cmd: '', auto: false, hunt: false, ci: true });
  // Your GitHub repos for the Add picker; null = not loaded yet, string = error.
  const [ghRepos, setGhRepos] = useState<string[] | string | null>(null);
  const loadGhRepos = () => {
    if (ghRepos !== null && typeof ghRepos !== 'string') return;
    setGhRepos([]);
    fetch('/api/github/repos').then((r) => r.json()).then((j) => setGhRepos(j.repos || j.error || 'no answer')).catch(() => setGhRepos('office not reachable'));
  };

  useEffect(() => {
    const tick = () => setClockStr(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    tick();
    const interval = setInterval(tick, 5000);
    return () => clearInterval(interval);
  }, []);

  // Static look (colors, accessories, bios) + live state from the server.
  const agents = INITIAL_AGENTS.map((a) => {
    const l = office.agents[a.id];
    if (!l) return { ...a, status: 'IDLE', tokens: 0, taskText: '—', spec: undefined, speech: '', promptSnippet: '' };
    return {
      ...a,
      status: l.status,
      tokens: l.tokens,
      taskText: l.task || '—',
      model: l.model,
      spec: l.spec,
      speech: l.speech || '',
      promptSnippet: l.tool || ''
    };
  });
  const agentById = (id) => INITIAL_AGENTS.find((a) => a.id === id);
  const officePaused = office.paused;

  const jobs = office.jobs;
  const activeJob = jobs.find((j) => RUNNING.includes(j.state));
  const waitingJobs = jobs.filter((j) => j.state === 'approve');
  const queue = jobs.filter((j) => !RUNNING.includes(j.state) && j.state !== 'approve').slice(0, 30);
  const prs = jobs.filter((j) => j.pr_url).map((j) => ({ ...j, status: j.pr_state, title: j.pr_title || j.title, agentsInvolved: j.agents || [] }));
  const workingAgent = agents.find((a) => a.status === 'WORKING');
  const isSimulating = !!workingAgent;
  const simStepText = workingAgent ? `${workingAgent.name}: ${workingAgent.taskText}` : '';
  const doneCount = office.counts.done;

  const logs = [
    ...office.events.map((e) => {
      const a = agentById(e.agent);
      return { t: e.t, time: fmtTime(e.t), agent: a ? a.name[0] + a.name.slice(1).toLowerCase() : e.agent, color: (themeMode === 'midnight' ? a?.color : a?.darkColor) || '#71717a', text: e.msg };
    }),
    ...localLogs
  ].sort((x, y) => y.t - x.t);

  const selectedAgent = agents.find((a) => a.id === selectedAgentId) || agents[0];
  const highlightedPr = prs.find((p) => p.id === highlightedPrId);

  const sandboxNote = String(office.machine.sandbox || 'starting...');
  const inDocker = sandboxNote.startsWith('docker');

  // Desktop notifications when a fix needs you or a PR opens (only while this tab is in the background).
  const seenJobs = useRef(null);
  useEffect(() => {
    const now = new Map(jobs.map((j) => [j.id, j.state + '|' + (j.pr_url || '')]));
    const before = seenJobs.current;
    seenJobs.current = now;
    if (!before || typeof Notification === 'undefined' || Notification.permission !== 'granted' || !document.hidden) return;
    for (const j of jobs) {
      const was = before.get(j.id) || '';
      if (j.state === 'approve' && !was.startsWith('approve|')) new Notification('MY OFFICE: fix ready for you', { body: `${j.label}: ${j.pr_title || j.title}` });
      if (j.pr_url && !was.endsWith(j.pr_url)) new Notification('MY OFFICE: PR opened', { body: `${j.label}: ${j.pr_url}` });
    }
  }, [jobs]);
  const askNotify = () => {
    try { if (typeof Notification !== 'undefined' && Notification.permission === 'default') Notification.requestPermission(); } catch {}
  };

  const openPrCount = prs.filter((p) => p.status === 'OPEN').length;
  const mergedPrCount = prs.filter((p) => p.status === 'MERGED').length;

  const handleGiveMatcha = (agentId) => {
    setMatchaAgentId(agentId);
    const target = agents.find((a) => a.id === agentId);
    if (target) {
      const t = Date.now() / 1000;
      setLocalLogs((prev) => [{ t, time: fmtTime(t), agent: target.name, color: target.darkColor, text: 'received a warm Matcha Latte in MY OFFICE 🍵 (+100 Morale!)' }, ...prev].slice(0, 20));
    }
    setTimeout(() => setMatchaAgentId(null), 2600);
  };

  const handleChangeAgentModel = (agentId, newModel) => api('/api/agent/model', { agent: agentId, model: newModel });

  // "Test Agent": a tiny real request with the agent's model.
  const [testResult, setTestResult] = useState<any>({});
  const handleSoloAgentAction = async (agent) => {
    setTestResult((t) => ({ ...t, [agent.id]: { busy: true, msg: 'testing…' } }));
    try {
      const r = await fetch('/api/agent/test', { method: 'POST', headers: H, body: JSON.stringify({ agent: agent.id }) });
      const j = await r.json();
      setTestResult((t) => ({ ...t, [agent.id]: { ok: !!j.ok, msg: j.msg || j.error || 'no answer' } }));
    } catch (e) {
      setTestResult((t) => ({ ...t, [agent.id]: { ok: false, msg: 'the office did not answer' } }));
    }
  };

  const handleMergePr = async (prId, e = null) => {
    if (e) e.stopPropagation();
    if (!confirm('Merge this pull request on GitHub now?')) return;
    const r = await api('/api/pr/merge', { id: prId });
    if (r.ok && inspectedPr?.id === prId) setInspectedPr(null);
  };

  const openJob = async (id) => setInspectedPr(await (await fetch(`/api/job?id=${id}`)).json());
  // An open Ask follows the agents live: reload it on every new log line.
  const lastEvent = office.events[office.events.length - 1];
  useEffect(() => {
    if (inspectedPr?.kind === 'ask') openJob(inspectedPr.id);
  }, [lastEvent?.t, lastEvent?.msg]);

  const jobAction = async (id, action) => {
    const r = await api('/api/job/action', { id, action });
    if (r.ok) setInspectedPr(null);
  };

  // "Run Full Pipeline": Scout checks every repository now.
  const startBugHuntSimulation = () => {
    askNotify();
    return api('/api/scan');
  };

  const dispatchNewIssue = () =>
    api('/api/issue', { repo: newBugRepo || office.repos[0]?.full || '', text: customBugTitle.trim() });

  const saveRepo = async () => {
    const r = await api('/api/repo', repoForm);
    if (r.ok) setRepoForm({ full: '', test_cmd: '', auto: false, hunt: false, ci: true });
  };

  // Theme palette classes
  const getThemeStyles = () => {
    if (themeMode === 'midnight') {
      return {
        pageBg: 'bg-[#111217] text-zinc-100',
        panelBg: 'bg-[#1a1c24] text-zinc-100',
        floorBg: '#14161d',
        dotColor: 'rgba(255,255,255,0.06)',
        cardBg: 'bg-[#222530]'
      };
    }
    if (themeMode === 'shonen') {
      return {
        pageBg: 'bg-white text-[#111111]',
        panelBg: 'bg-white text-[#111111]',
        floorBg: '#f4f4f5',
        dotColor: 'rgba(0,0,0,0.14)',
        cardBg: 'bg-zinc-50'
      };
    }
    return {
      pageBg: 'bg-[#fdfbf7] text-[#1a1a1a]',
      panelBg: 'bg-[#fffdf9] text-[#1a1a1a]',
      floorBg: '#f6f1e7',
      dotColor: 'rgba(26,26,26,0.085)',
      cardBg: 'bg-white'
    };
  };

  const theme = getThemeStyles();
  const row1Agents = agents.filter((a) => a.row === 1);
  const row2Agents = agents.filter((a) => a.row === 2 && !a.onRack);

  const filteredLogs = logs.filter(
    (l) =>
      l.agent.toLowerCase().includes(logSearch.toLowerCase()) ||
      l.text.toLowerCase().includes(logSearch.toLowerCase())
  );

  return (
    <div 
      className={`theme-${themeMode} min-h-screen w-full ${theme.pageBg} font-sans transition-colors duration-300 pb-8 select-none`}
      style={{
        backgroundImage: `radial-gradient(${theme.dotColor} 1.25px, transparent 1.25px)`,
        backgroundSize: '12px 12px'
      }}
    >
      {/* Custom Styles for Comic Halftones, Speedlines, and Neo-Brutalist Manga Borders */}
      <style>{`
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-5px) rotate(4deg); }
        }
        .animate-float {
          animation: floatSlow 2.5s ease-in-out infinite;
        }
        .manga-panel {
          border: 3px solid #1a1a1a;
          box-shadow: 4px 4px 0px #1a1a1a;
        }
        .theme-midnight .manga-panel,
        .theme-midnight .manga-card,
        .theme-midnight .manga-btn {
          border-color: #4b5061;
          box-shadow: 3px 3px 0px #000;
        }
        .manga-card {
          border: 2.5px solid #1a1a1a;
          box-shadow: 3px 3px 0px #1a1a1a;
        }
        .manga-btn {
          border: 2.5px solid #1a1a1a;
          box-shadow: 2.5px 2.5px 0px #1a1a1a;
          transition: all 0.12s ease;
        }
        .manga-btn:hover {
          transform: translate(-1px, -1px);
          box-shadow: 4px 4px 0px #1a1a1a;
        }
        .manga-btn:active {
          transform: translate(2px, 2px);
          box-shadow: 0.5px 0.5px 0px #1a1a1a;
        }
        .checker-floor {
          background-image: 
            linear-gradient(45deg, rgba(26,26,26,0.045) 25%, transparent 25%), 
            linear-gradient(-45deg, rgba(26,26,26,0.045) 25%, transparent 25%), 
            linear-gradient(45deg, transparent 75%, rgba(26,26,26,0.045) 75%), 
            linear-gradient(-45deg, transparent 75%, rgba(26,26,26,0.045) 75%);
          background-size: 32px 32px;
          background-position: 0 0, 0 16px, 16px -16px, -16px 0;
        }
        .checker-floor-dark {
          background-image: 
            linear-gradient(45deg, rgba(255,255,255,0.03) 25%, transparent 25%), 
            linear-gradient(-45deg, rgba(255,255,255,0.03) 25%, transparent 25%), 
            linear-gradient(45deg, transparent 75%, rgba(255,255,255,0.03) 75%), 
            linear-gradient(-45deg, transparent 75%, rgba(255,255,255,0.03) 75%);
          background-size: 32px 32px;
          background-position: 0 0, 0 16px, 16px -16px, -16px 0;
        }
      `}</style>

      {/* ==================== TOP GLOBAL HEADER BAR ("MY OFFICE") ==================== */}
      <header className={`sticky top-0 z-40 px-4 py-2.5 border-b-4 border-[#1a1a1a] ${theme.panelBg} flex flex-wrap items-center justify-between gap-3`}>
        {/* Left: MY OFFICE Title & Status Badges (Mirroring MY OFFICE | online | local | vet 0 · ready 0 · approve 0 · done 2) */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 bg-[#1a1a1a] text-white px-3.5 py-1 rounded-md border-2 border-[#1a1a1a] shadow-[2px_2px_0px_#ec4899]">
            <Sparkles className="w-4 h-4 text-pink-400" />
            <span className="font-black tracking-widest text-sm sm:text-base">MY OFFICE</span>
            <span className="text-[10px] bg-pink-500 text-white px-1.5 py-0.2 rounded font-bold">マイ・オフィス</span>
          </div>

          {/* Online Stamp */}
          <span className="px-2.5 py-0.5 rounded-full text-xs font-black border-2 border-[#1a1a1a] bg-emerald-300 text-[#1a1a1a] shadow-[2px_2px_0px_#1a1a1a] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-700 animate-ping" />
            {officePaused ? 'paused' : office.online ? 'online' : 'offline'}
          </span>

          {/* Local Stamp */}
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold border-2 border-[#1a1a1a] bg-amber-100 text-[#1a1a1a] shadow-[2px_2px_0px_#1a1a1a]">
            {inDocker ? 'docker sandbox' : 'local'}
          </span>

          {/* Pipeline Counter Strip */}
          <div className="hidden xl:flex items-center gap-2 px-3 py-1 rounded-md border-2 border-[#1a1a1a] bg-white text-[#1a1a1a] font-mono text-xs font-bold shadow-[2px_2px_0px_#1a1a1a]">
            <span>vet <strong className="text-purple-600">{office.counts.vet}</strong></span>
            <span>·</span>
            <span>ready <strong className="text-sky-600">{office.counts.ready}</strong></span>
            <span>·</span>
            <span>approve <strong className="text-pink-600">{office.counts.approve}</strong></span>
            <span>·</span>
            <span>done <strong className="text-emerald-600">{doneCount}</strong></span>
          </div>
        </div>

        {/* Right: Interactive Controls, Repos, Machines & Manga Theme Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Run Full Pipeline CTA */}
          <button
            onClick={() => startBugHuntSimulation()}
            className={`manga-btn px-3 py-1.5 rounded-md font-black text-xs flex items-center gap-1.5 ${
              isSimulating
                ? 'bg-yellow-300 text-[#1a1a1a] cursor-wait'
                : 'bg-gradient-to-r from-pink-400 via-rose-400 to-amber-300 text-[#1a1a1a]'
            }`}
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            {isSimulating ? 'RUNNING PIPELINE...' : '⚡ Run Full Pipeline'}
          </button>

          {/* + New Issue Button */}
          <button
            onClick={() => setShowNewBugModal(true)}
            className="manga-btn px-2.5 py-1.5 rounded-md bg-sky-200 text-[#1a1a1a] font-black text-xs flex items-center gap-1"
            title="Dispatch your own custom bug into MY OFFICE"
          >
            <Plus className="w-3.5 h-3.5" /> New Issue
          </button>

          <button
            onClick={() => setShowAsk(true)}
            className="manga-btn px-2.5 py-1.5 rounded-md bg-amber-200 text-[#1a1a1a] font-black text-xs flex items-center gap-1"
            title="Ask the office: is something possible, and what to do or not do"
          >
            ❓ Ask
          </button>

          {/* Repos Button (From screenshot top-right) */}
          <button
            onClick={() => setActiveHeaderModal(activeHeaderModal === 'repos' ? null : 'repos')}
            className="manga-btn px-2.5 py-1.5 rounded-md bg-white text-[#1a1a1a] font-black text-xs flex items-center gap-1"
          >
            <FolderGit2 className="w-3.5 h-3.5 text-indigo-600" /> Repos
          </button>

          {/* Machines Button (From screenshot top-right) */}
          <button
            onClick={() => setActiveHeaderModal(activeHeaderModal === 'machines' ? null : 'machines')}
            className="manga-btn px-2.5 py-1.5 rounded-md bg-white text-[#1a1a1a] font-black text-xs flex items-center gap-1"
          >
            <Server className="w-3.5 h-3.5 text-emerald-600" /> Machines
          </button>

          <button
            onClick={() => setShowSettings(true)}
            className="manga-btn px-2.5 py-1.5 rounded-md bg-white text-[#1a1a1a] font-black text-xs flex items-center gap-1"
          >
            <Sliders className="w-3.5 h-3.5 text-purple-600" /> Settings
          </button>
          {update?.newer && (
            <a href={update.url} target="_blank" rel="noopener noreferrer" className="manga-btn px-2.5 py-1.5 rounded-md bg-amber-300 text-[#1a1a1a] font-black text-xs">
              ⬆ {update.latest}
            </a>
          )}

          {/* Ink / Paper Theme Selector */}
          <div className="flex items-center rounded-md border-2 border-[#1a1a1a] bg-white p-0.5 shadow-[2px_2px_0px_#1a1a1a]">
            {[
              { id: 'paper', label: '📜 Paper' },
              { id: 'shonen', label: '✒️ Ink B&W' },
              { id: 'midnight', label: '🌙 Night' }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setThemeMode(t.id)}
                className={`px-2 py-1 text-[11px] font-black rounded transition-colors ${
                  themeMode === t.id
                    ? 'bg-[#1a1a1a] text-white'
                    : 'text-[#1a1a1a] hover:bg-zinc-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Pause Office Button (From screenshot top-right) */}
          <button
            onClick={() => api('/api/office/pause', { paused: !officePaused })}
            className={`manga-btn px-2.5 py-1.5 rounded-md text-xs font-black flex items-center gap-1 ${
              officePaused ? 'bg-rose-300 text-[#1a1a1a]' : 'bg-white text-[#1a1a1a]'
            }`}
          >
            {officePaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            {officePaused ? 'Resume office' : 'Pause office'}
          </button>
        </div>
      </header>

      {officePaused && office.auth && (
        <div className="mx-4 mt-3 manga-card rounded-lg bg-rose-200 text-[#1a1a1a] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-black">
          <span>⏸ THE OFFICE IS PAUSED · 休憩中 — nothing runs (no scans, no fixes) until you resume.</span>
          <button onClick={() => api('/api/office/pause', { paused: false })} className="manga-btn px-3 py-1 rounded-md bg-emerald-300 flex items-center gap-1">
            <Play className="w-3.5 h-3.5 fill-current" /> Resume office
          </button>
        </div>
      )}

      {/* ==================== TOP MANGA STRIP: 10 AGENT ROSTER CARDS ==================== */}
      <section className="px-4 pt-3">
        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
          {agents.map((ag) => {
            const isSelected = selectedAgentId === ag.id;
            const isWorking = ag.status === 'WORKING';
            const isInHighlightedPr = highlightedPr?.agentsInvolved?.includes(ag.id);

            return (
              <div
                key={ag.id}
                onClick={() => setSelectedAgentId(ag.id)}
                className={`manga-card rounded-lg p-2 cursor-pointer transition-all relative overflow-hidden flex flex-col justify-between min-h-[84px] ${
                  isWorking
                    ? 'bg-yellow-100 text-[#1a1a1a] -translate-y-0.5 ring-2 ring-rose-500'
                    : isSelected
                    ? themeMode === 'midnight'
                      ? 'bg-pink-950/70 text-pink-50 -translate-y-0.5 ring-2 ring-pink-400'
                      : 'bg-pink-50 text-[#1a1a1a] -translate-y-0.5'
                    : `${theme.cardBg}`
                }`}
              >
                {/* Top Colored Manga Strip Bar */}
                <div 
                  className="absolute top-0 left-0 right-0 h-1.5 border-b border-[#1a1a1a]"
                  style={{ backgroundColor: ag.color }}
                />

                {/* Header Row: Color Dot + Name + Model + Gear */}
                <div className="flex items-center justify-between gap-1 mt-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-xs border border-[#1a1a1a] shrink-0"
                      style={{ backgroundColor: ag.color }}
                    />
                    <span className="font-black text-[11px] tracking-tight truncate">
                      {ag.name}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono opacity-65 shrink-0 flex items-center gap-0.5">
                    {ag.model}
                    {ag.model !== 'no model' && <span className="text-[9px] opacity-60">⚙</span>}
                  </span>
                </div>

                {/* Middle Task Snippet */}
                <div className="my-1 text-[10px] font-mono leading-tight line-clamp-2 opacity-85">
                  {ag.taskText}
                </div>

                {/* Bottom Row: Status + Token Counter */}
                <div className="flex items-center justify-between text-[10px] font-mono pt-1 border-t border-dashed border-zinc-300/70">
                  <span
                    className={`font-black px-1 rounded ${
                      isWorking
                        ? 'bg-rose-500 text-white animate-pulse'
                        : 'opacity-60'
                    }`}
                  >
                    {ag.status}
                  </span>
                  <span className="font-bold opacity-75">
                    {ag.tokens > 0 ? `${ag.tokens}k tok` : ''}
                  </span>
                </div>

                {isInHighlightedPr && (
                  <span className="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-pink-500" />
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ==================== MAIN MANGA PAGE SPREAD (LEFT STUDIO FLOOR + RIGHT 3 PANELS) ==================== */}
      <main className="px-4 pt-3 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        
        {/* -------------------- LEFT 8 COLS: THE "MY OFFICE" MANGA STUDIO FLOOR -------------------- */}
        <div className="lg:col-span-8 flex flex-col gap-3">
          <div 
            className="manga-panel rounded-xl overflow-hidden relative"
            style={{ backgroundColor: theme.floorBg }}
          >
            {/* Comic Panel Top Narration Strip / Studio Signboard */}
            <div className={`p-3 sm:p-4 border-b-2 border-[#1a1a1a] flex flex-wrap items-center justify-between gap-3 ${
              themeMode === 'midnight' ? 'bg-zinc-900/90' : 'bg-[#fff9ed]'
            }`}>
              {/* Left Digital Clock (01:14 in screenshot) */}
              <div className="flex items-center gap-2.5">
                <div className="px-3 py-1.5 rounded-md border-2 border-[#1a1a1a] bg-[#1a1a1a] text-emerald-400 font-mono text-sm sm:text-base font-black tracking-widest shadow-[2px_2px_0px_#93c5fd]">
                  {clockStr}
                </div>
                <div className="hidden sm:flex flex-col">
                  <span className="text-[10px] font-black uppercase tracking-wider opacity-60">
                    PAGE 01 // CH. MY OFFICE
                  </span>
                  <span className="text-xs font-bold">Manga Animator Workbench</span>
                </div>
              </div>

              {/* Center Signboard: "MY OFFICE / Q 0 PR 2" (Replaces APOLLO OFFICE right in the middle!) */}
              <div className="px-5 py-1.5 rounded-lg border-2 border-[#1a1a1a] bg-[#14151a] text-white shadow-[3px_3px_0px_#f472b6] flex flex-col items-center min-w-[190px]">
                <div className="flex items-center justify-between w-full gap-3">
                  <span className="font-mono font-black tracking-widest text-xs sm:text-sm text-amber-200">
                    MY OFFICE
                  </span>
                  <span className="w-2.5 h-2.5 rounded-xs bg-emerald-400 inline-block animate-pulse" />
                </div>
                <div className="font-mono text-xs text-zinc-300 tracking-widest w-full text-left mt-0.5">
                  Q {waitingJobs.length + (activeJob ? 1 : 0)} &nbsp; PR {openPrCount}
                </div>
              </div>

              {/* Right Vintage Studio Boombox / Lo-Fi Radio SVG */}
              <StudioBoombox
                playing={radio.playing}
                station={radio.station}
                onToggle={radio.toggle}
                onTune={() => setShowTuner(true)}
              />
            </div>

            {/* Active Simulation Narration Banner */}
            {simStepText && (
              <div className="bg-yellow-300 text-[#1a1a1a] border-b-2 border-[#1a1a1a] px-4 py-1.5 font-black text-xs flex items-center justify-between animate-pulse">
                <span className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 fill-current" />
                  {simStepText}
                </span>
                <span className="font-mono text-[11px] bg-[#1a1a1a] text-yellow-300 px-2 py-0.5 rounded">
                  MY OFFICE LIVE STORYBOARD
                </span>
              </div>
            )}

            {/* STUDIO CHECKERBOARD FLOOR AREA */}
            <div className={`p-4 sm:p-6 relative min-h-[435px] flex flex-col justify-between ${
              themeMode === 'midnight' ? 'checker-floor-dark' : 'checker-floor'
            }`}>
              {/* Manga Crop Marks & SFX */}
              <div className="pointer-events-none absolute top-2 left-2 text-[10px] font-black opacity-30 font-mono">
                + [ゴゴゴゴ...]
              </div>
              <div className="pointer-events-none absolute top-2 right-2 text-[10px] font-black opacity-30 font-mono">
                [MY OFFICE STUDIO] +
              </div>

              {/* FLOOR GRID: Left 8 Cols for Agent Desks + Right 4 Cols for MACHINES Server Shrine */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center my-auto">
                
                {/* --- AGENT DESKS AREA (2 ROWS FAITHFUL TO SCREENSHOT) --- */}
                <div className="xl:col-span-8 flex flex-col gap-9">
                  
                  {/* ROW 1: SCOUT, GUARD, VET (x3 Triplets with VET centered under middle desk!), WATCHER */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-[#1a1a1a] text-white">
                        ROW 01 // RECON, GUARD & VET TRIPLETS
                      </span>
                      <div className="h-0.5 flex-1 bg-[#1a1a1a]/15" />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 justify-items-center items-end pt-4">
                      {/* SCOUT */}
                      <ChibiBotDesk
                        agent={row1Agents[0]}
                        isSelected={selectedAgentId === 'scout'}
                        isHighlighted={highlightedPr?.agentsInvolved?.includes('scout')}
                        onClick={(a) => setSelectedAgentId(a.id)}
                        matchaBoost={matchaAgentId === 'scout'}
                        themeMode={themeMode}
                      />

                      {/* GUARD */}
                      <ChibiBotDesk
                        agent={row1Agents[1]}
                        isSelected={selectedAgentId === 'guard'}
                        isHighlighted={highlightedPr?.agentsInvolved?.includes('guard')}
                        onClick={(a) => setSelectedAgentId(a.id)}
                        matchaBoost={matchaAgentId === 'guard'}
                        themeMode={themeMode}
                      />

                      {/* VET SQUAD (3 Purple Triplets at Desks, label VET under the middle desk just like screenshot!) */}
                      <ChibiBotDesk
                        agent={row1Agents[2]}
                        labelOverride=""
                        subIndex={0}
                        isSelected={selectedAgentId === 'vet'}
                        isHighlighted={highlightedPr?.agentsInvolved?.includes('vet')}
                        onClick={(a) => setSelectedAgentId(a.id)}
                        matchaBoost={matchaAgentId === 'vet'}
                        themeMode={themeMode}
                      />
                      <ChibiBotDesk
                        agent={row1Agents[2]}
                        labelOverride="VET"
                        subIndex={1}
                        isSelected={selectedAgentId === 'vet'}
                        isHighlighted={highlightedPr?.agentsInvolved?.includes('vet')}
                        onClick={(a) => setSelectedAgentId(a.id)}
                        matchaBoost={matchaAgentId === 'vet'}
                        themeMode={themeMode}
                      />
                      <ChibiBotDesk
                        agent={row1Agents[2]}
                        labelOverride=""
                        subIndex={2}
                        isSelected={selectedAgentId === 'vet'}
                        isHighlighted={highlightedPr?.agentsInvolved?.includes('vet')}
                        onClick={(a) => setSelectedAgentId(a.id)}
                        matchaBoost={matchaAgentId === 'vet'}
                        themeMode={themeMode}
                      />

                      {/* WATCHER */}
                      <ChibiBotDesk
                        agent={row1Agents[3]}
                        isSelected={selectedAgentId === 'watcher'}
                        isHighlighted={highlightedPr?.agentsInvolved?.includes('watcher')}
                        onClick={(a) => setSelectedAgentId(a.id)}
                        matchaBoost={matchaAgentId === 'watcher'}
                        themeMode={themeMode}
                      />
                    </div>
                  </div>

                  {/* ROW 2: HUNTER, REPRO, FIXER, REVIEWER, SUBMIT + Center Plant */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-[#1a1a1a] text-white">
                        ROW 02 // HUNT, REPRO, INKING & PUBLISH LINE
                      </span>
                      <div className="h-0.5 flex-1 bg-[#1a1a1a]/15" />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 justify-items-center items-end pt-4">
                      {row2Agents.map((ag) => (
                        <ChibiBotDesk
                          key={ag.id}
                          agent={ag}
                          isSelected={selectedAgentId === ag.id}
                          isHighlighted={highlightedPr?.agentsInvolved?.includes(ag.id)}
                          onClick={(a) => setSelectedAgentId(a.id)}
                          matchaBoost={matchaAgentId === ag.id}
                          themeMode={themeMode}
                        />
                      ))}

                      {/* First Potted Plant positioned between desks and MACHINES panel (matches screenshot!) */}
                      <div className="flex flex-col items-center justify-end pb-2">
                        <MangaPlant label="PLANT-01" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* --- RIGHT SUB-PANEL: "MACHINES" SERVER SHRINE (Matches `MACHINES` / `ME` rack in screenshot) --- */}
                <div className="xl:col-span-4 flex flex-col justify-between">
                  <div 
                    className={`manga-card rounded-xl p-4 relative transition-transform ${
                      themeMode === 'midnight' ? 'bg-zinc-900' : 'bg-[#fffdf7]'
                    }`}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between border-b-2 border-[#1a1a1a] pb-2 mb-3">
                      <div className="flex items-center gap-1.5">
                        <Server className="w-4 h-4 text-emerald-600" />
                        <span className="font-mono font-black text-xs tracking-widest">MACHINES</span>
                      </div>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-200 text-[#1a1a1a] border border-[#1a1a1a] font-bold">
                        ME · ONLINE
                      </span>
                    </div>

                    {/* Server Rack + CI Spirit Illustration */}
                    <div className="flex items-end justify-around gap-3 py-1">
                      {/* Tall Manga Server Monolith ("ME") */}
                      <div className="flex flex-col items-center">
                        <svg width="88" height="152" viewBox="0 0 88 152" className="drop-shadow-[3px_3px_0px_#1a1a1a]">
                          {/* Top Node Indicator */}
                          <rect x="36" y="4" width="16" height="10" rx="2" fill="#52525b" stroke="#1a1a1a" strokeWidth="2" />
                          {/* Main Rack Tower */}
                          <rect x="12" y="14" width="64" height="128" rx="5" fill="#27272a" stroke="#1a1a1a" strokeWidth="2.8" />
                          
                          {/* 6 Clickable Server Blades */}
                          {[0, 1, 2, 3, 4, 5].map((slot) => {
                            const y = 22 + slot * 19;
                            const isCiActive = agents.find((a) => a.id === 'ci')?.status === 'WORKING';
                            const isSelectedSlot = selectedBlade === slot;
                            return (
                              <g 
                                key={slot} 
                                transform={`translate(18, ${y})`}
                                onClick={() => {
                                  setSelectedBlade(slot);
                                  setSelectedAgentId('ci');
                                }}
                                className="cursor-pointer"
                              >
                                <rect 
                                  x="0" 
                                  y="0" 
                                  width="52" 
                                  height="14" 
                                  rx="2" 
                                  fill={isSelectedSlot ? '#3f3f46' : '#18181b'} 
                                  stroke={isSelectedSlot ? '#facc15' : '#1a1a1a'} 
                                  strokeWidth="1.8" 
                                />
                                <line x1="6" y1="7" x2="26" y2="7" stroke="#71717a" strokeWidth="2" strokeDasharray="3 2" />
                                <circle 
                                  cx="36" 
                                  cy="7" 
                                  r="2.2" 
                                  fill={isCiActive ? '#facc15' : '#4ade80'} 
                                />
                                <circle 
                                  cx="44" 
                                  cy="7" 
                                  r="2.2" 
                                  fill={slot % 2 === 0 ? '#f43f5e' : '#38bdf8'} 
                                />
                              </g>
                            );
                          })}
                        </svg>
                        <span className="mt-1.5 font-mono font-black text-xs px-2.5 py-0.5 rounded border-2 border-[#1a1a1a] bg-white text-[#1a1a1a] shadow-[2px_2px_0px_#1a1a1a]">
                          ME
                        </span>
                      </div>

                      {/* Blade Telemetry + Bottom-Right Corner Plant */}
                      <div className="flex flex-col items-center justify-between gap-3">
                        <div 
                          onClick={() => setSelectedAgentId('ci')}
                          className="cursor-pointer p-2.5 rounded-lg border-2 border-[#1a1a1a] bg-emerald-50 text-[#1a1a1a] text-left w-[142px] shadow-[2px_2px_0px_#1a1a1a]"
                        >
                          <div className="flex items-center justify-between text-[10px] font-black text-emerald-800">
                            <span>BLADE #{selectedBlade + 1}</span>
                            <span>PYTEST</span>
                          </div>
                          <div className="text-[11px] font-mono font-bold mt-1 truncate">
                            {agents.find((a) => a.id === 'ci')?.taskText}
                          </div>
                          <div className="mt-2 space-y-1">
                            <div className="w-full bg-zinc-200 h-1.5 rounded-full overflow-hidden border border-[#1a1a1a]">
                              <div className="bg-emerald-500 h-full w-1/3" />
                            </div>
                            <div className="text-[9px] font-mono opacity-75">
                              {office.machine.cpus || "?"} CPUs · {inDocker ? "docker sandbox" : "local, no sandbox"}
                            </div>
                          </div>
                        </div>

                        {/* Bottom-right potted plant from screenshot */}
                        <MangaPlant label="PLANT-02" />
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>

          {/* -------------------- INTERACTIVE AGENT CHARACTER BIO & MODEL SWITCHER STRIP -------------------- */}
          <div className={`manga-panel rounded-xl p-3.5 ${theme.panelBg} flex flex-col md:flex-row items-start md:items-center justify-between gap-4`}>
            <div className="flex items-start sm:items-center gap-3.5">
              {/* Character Avatar Badge */}
              <div 
                className="w-14 h-14 rounded-xl border-2 border-[#1a1a1a] flex flex-col items-center justify-center shrink-0 shadow-[3px_3px_0px_#1a1a1a]"
                style={{ backgroundColor: selectedAgent.color }}
              >
                <span className="text-[10px] font-black text-[#1a1a1a] leading-none">{selectedAgent.jpName}</span>
                <span className="font-black text-xs text-[#1a1a1a] mt-0.5">{selectedAgent.name}</span>
              </div>

              {/* Bio Details + Prompt Preview */}
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-black text-sm sm:text-base tracking-tight">
                    {selectedAgent.name} — {selectedAgent.role}
                  </h3>
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded border border-[#1a1a1a] bg-pink-100 text-[#1a1a1a]">
                    Tokens: {selectedAgent.tokens}k tok
                  </span>
                </div>
                <p className="text-xs opacity-80">
                  {selectedAgent.specialty}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <span className="bg-white text-[#1a1a1a] border border-[#1a1a1a] px-2 py-0.5 rounded text-xs font-bold">
                    💬 {selectedAgent.speech ? <>&ldquo;{selectedAgent.speech}&rdquo;</> : <span className="opacity-50">nothing said yet</span>}
                  </span>
                  <code className="text-[10px] font-mono bg-zinc-900 text-emerald-300 px-2 py-0.5 rounded border border-[#1a1a1a]">
                    $ {selectedAgent.promptSnippet || 'no tool calls yet'}
                  </code>
                </div>
              </div>
            </div>

            {/* Right Controls: Model Switcher + Ping Agent + Matcha Boost */}
            <div className="flex flex-wrap items-center gap-2 shrink-0 self-end md:self-center">
              {/* Model Selector */}
              <div className="flex items-center gap-1 bg-white text-[#1a1a1a] border-2 border-[#1a1a1a] rounded-lg px-2 py-1 shadow-[2px_2px_0px_#1a1a1a]">
                <Sliders className="w-3.5 h-3.5 text-purple-600" />
                <span className="text-[10px] font-black uppercase">Model:</span>
                <ModelPicker agent={selectedAgent} providers={providers} />
              </div>

              <button
                onClick={() => handleSoloAgentAction(selectedAgent)}
                disabled={!selectedAgent.spec || testResult[selectedAgent.id]?.busy}
                title={selectedAgent.spec ? 'Sends one tiny request with this agent\'s model' : 'This agent runs no AI model'}
                className="manga-btn px-3 py-1.5 rounded-lg bg-amber-200 text-[#1a1a1a] font-black text-xs flex items-center gap-1 disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5 fill-current" /> {testResult[selectedAgent.id]?.busy ? 'Testing…' : 'Test Agent'}
              </button>
              {testResult[selectedAgent.id] && !testResult[selectedAgent.id].busy && (
                <span className={`px-2 py-1 rounded-lg border-2 border-[#1a1a1a] text-[10px] font-mono font-black max-w-[260px] ${testResult[selectedAgent.id].ok ? 'bg-emerald-200' : 'bg-rose-200'}`}>
                  {testResult[selectedAgent.id].ok ? '✓ ' : '✗ '}{testResult[selectedAgent.id].msg}
                </span>
              )}

              <button
                onClick={() => handleGiveMatcha(selectedAgent.id)}
                className="manga-btn px-3 py-1.5 rounded-lg bg-emerald-300 text-[#1a1a1a] font-black text-xs flex items-center gap-1.5"
              >
                <Coffee className="w-3.5 h-3.5" /> Matcha 🍵
              </button>
            </div>
          </div>
        </div>

        {/* -------------------- RIGHT 4 COLS: 3 STACKED MANGA STORYBOARD PANELS (QUEUE, PRs, LOG) -------------------- */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          
          {/* PANEL 1: QUEUE */}
          <div className={`manga-panel rounded-xl p-4 ${theme.panelBg}`}>
            <div className="flex items-center justify-between border-b-2 border-[#1a1a1a] pb-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-[#1a1a1a] text-white font-black text-xs rounded">
                  QUEUE
                </span>
                <span className="text-[11px] font-mono opacity-60">キュー</span>
              </div>
              <span className="text-xs font-mono font-bold">
                {waitingJobs.length ? `${waitingJobs.length} waiting for you` : activeJob ? '1 in progress' : 'nothing waiting'}
              </span>
            </div>

            {activeJob ? (
              <div
                onClick={() => openJob(activeJob.id)}
                className="mb-3 p-2.5 rounded-lg border-2 border-[#1a1a1a] bg-yellow-200 text-[#1a1a1a] shadow-[2px_2px_0px_#1a1a1a] animate-pulse cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs font-black">
                  <span className="bg-rose-500 text-white px-1.5 py-0.5 rounded text-[10px]">IN PROGRESS · {activeJob.state.toUpperCase()}</span>
                  <span className="font-mono">{activeJob.label}</span>
                </div>
                <div className="font-bold text-xs mt-1">{activeJob.title}</div>
                <div className="text-[10px] font-mono opacity-70 mt-0.5">{activeJob.why}</div>
              </div>
            ) : (
              !waitingJobs.length && <div className="text-xs font-mono opacity-60 mb-3">nothing waiting</div>
            )}

            {/* Verified fixes that need your OK before Submit pushes anything */}
            {waitingJobs.map((j) => (
              <div key={j.id} className="mb-3 p-2.5 rounded-lg border-2 border-[#1a1a1a] bg-pink-100 text-[#1a1a1a] shadow-[2px_2px_0px_#1a1a1a]">
                <div className="flex items-center justify-between text-xs font-black">
                  <span className="bg-pink-500 text-white px-1.5 py-0.5 rounded text-[10px]">WAITING FOR YOU · 承認</span>
                  <span className="font-mono">{j.label}</span>
                </div>
                <div className="font-bold text-xs mt-1">{j.pr_title || j.title}</div>
                <div className="text-[10px] font-mono opacity-70 mt-0.5 truncate">{j.why}</div>
                <div className="flex items-center gap-1.5 mt-2 text-[10px]">
                  <button
                    onClick={() => openJob(j.id)}
                    className="px-2 py-0.5 rounded border border-[#1a1a1a] bg-amber-100 font-bold flex items-center gap-1 hover:bg-amber-200"
                  >
                    <FileCode2 className="w-3 h-3" /> Diff
                  </button>
                  <button
                    onClick={() => jobAction(j.id, 'approve')}
                    className="px-2 py-0.5 rounded border border-[#1a1a1a] bg-emerald-300 font-black flex items-center gap-1 hover:bg-emerald-400"
                  >
                    <CheckCircle2 className="w-3 h-3" /> Approve & open PR
                  </button>
                  <button
                    onClick={() => jobAction(j.id, 'reject')}
                    className="px-2 py-0.5 rounded border border-[#1a1a1a] bg-rose-200 font-bold flex items-center gap-1 hover:bg-rose-300"
                  >
                    <X className="w-3 h-3" /> Reject
                  </button>
                </div>
              </div>
            ))}

            <div className="text-[10px] font-mono font-black uppercase tracking-wider opacity-60 mb-2">
              RECENT
            </div>

            <div className="flex flex-col gap-2.5 max-h-[175px] overflow-y-auto pr-1">
              {queue.length === 0 && <div className="text-xs font-mono opacity-60">no jobs yet — add a repo, then ⚡ Run Full Pipeline</div>}
              {queue.map((item) => (
                <div
                  key={item.id}
                  onClick={() => openJob(item.id)}
                  title={item.why}
                  className={`p-2.5 rounded-lg border-2 border-[#1a1a1a] ${theme.cardBg} flex items-start justify-between gap-2 shadow-[2px_2px_0px_#1a1a1a] cursor-pointer`}
                >
                  <div className="flex items-start gap-2 min-w-0">
                    <span className={`px-2 py-0.5 rounded border-2 border-[#1a1a1a] ${STATE_BADGE[item.state] || 'bg-zinc-200'} text-[#1a1a1a] font-mono font-black text-[10px] shrink-0 shadow-[1px_1px_0px_#1a1a1a]`}>
                      {item.state.toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <div className="font-bold text-xs truncate">{item.title}</div>
                      <div className="text-[10px] font-mono opacity-60 truncate">
                        {item.pr_url || item.why || item.url}
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono opacity-75 shrink-0">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* PANEL 2: PULL REQUESTS */}
          <div className={`manga-panel rounded-xl p-4 ${theme.panelBg}`}>
            <div className="flex items-center justify-between border-b-2 border-[#1a1a1a] pb-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-[#1a1a1a] text-white font-black text-xs rounded">
                  PULL REQUESTS
                </span>
                <span className="text-xs font-mono font-bold opacity-75">
                  {openPrCount} OPEN · {mergedPrCount} MERGED
                </span>
              </div>
              {highlightedPrId && (
                <button
                  onClick={() => setHighlightedPrId(null)}
                  className="text-[10px] font-bold underline text-pink-600"
                >
                  Clear filter
                </button>
              )}
            </div>

            <div className="flex flex-col gap-2.5 max-h-[195px] overflow-y-auto pr-1">
              {prs.length === 0 && <div className="text-xs font-mono opacity-60">no pull requests yet</div>}
              {prs.map((pr) => {
                const isSelectedPr = highlightedPrId === pr.id;
                const isMerged = pr.status !== 'OPEN';
                return (
                  <div
                    key={pr.id}
                    onClick={() => setHighlightedPrId(isSelectedPr ? null : pr.id)}
                    className={`p-2.5 rounded-lg border-2 border-[#1a1a1a] cursor-pointer transition-all flex flex-col gap-2 shadow-[2px_2px_0px_#1a1a1a] ${
                      isSelectedPr
                        ? 'bg-pink-100 text-[#1a1a1a]'
                        : `${theme.cardBg} hover:bg-sky-50/60`
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`px-2 py-0.5 rounded border-2 border-[#1a1a1a] font-mono font-black text-[10px] shrink-0 ${
                            pr.status === 'MERGED'
                              ? 'bg-purple-300 text-[#1a1a1a]'
                              : pr.status === 'CLOSED'
                              ? 'bg-zinc-300 text-[#1a1a1a]'
                              : 'bg-sky-300 text-[#1a1a1a]'
                          }`}
                        >
                          {pr.status}
                        </span>
                        <span className="font-bold text-xs truncate">
                          {pr.title}
                        </span>
                      </div>
                      <a href={pr.pr_url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="text-[11px] font-mono opacity-75 shrink-0 underline">
                        {pr.label}
                      </a>
                    </div>

                    {/* Interactive PR Actions: Inspect Diff Manuscript or Merge */}
                    <div className="flex items-center justify-between pt-1 border-t border-dashed border-zinc-300/70 text-[10px]">
                      <span className="font-mono opacity-65 truncate">{pr.file || ''}</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openJob(pr.id);
                          }}
                          className="px-2 py-0.5 rounded border border-[#1a1a1a] bg-amber-100 text-[#1a1a1a] font-bold flex items-center gap-1 hover:bg-amber-200"
                        >
                          <FileCode2 className="w-3 h-3" /> Diff
                        </button>
                        {!isMerged && pr.can_merge && (
                          <button
                            onClick={(e) => handleMergePr(pr.id, e)}
                            className="px-2 py-0.5 rounded border border-[#1a1a1a] bg-emerald-300 text-[#1a1a1a] font-black flex items-center gap-1 hover:bg-emerald-400"
                          >
                            <GitMerge className="w-3 h-3" /> Merge
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* PANEL 3: DIALOGUE & ACTION LOG */}
          <div className={`manga-panel rounded-xl p-4 ${theme.panelBg}`}>
            <div className="flex items-center justify-between border-b-2 border-[#1a1a1a] pb-2 mb-2.5">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-[#1a1a1a] text-white font-black text-xs rounded">
                  LOG
                </span>
                <span className="text-[11px] font-mono opacity-60">マイ・オフィス記録</span>
              </div>
              {/* Filter Input */}
              <div className="relative">
                <input
                  type="text"
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                  placeholder="Filter logs..."
                  className="px-2 py-0.5 text-[10px] font-mono rounded border border-[#1a1a1a] bg-white text-[#1a1a1a] w-28 focus:outline-none focus:ring-1 focus:ring-pink-400"
                />
              </div>
            </div>

            <div className="font-mono text-[11px] space-y-1.5 max-h-[210px] overflow-y-auto pr-1">
              {filteredLogs.map((entry, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 py-0.5 border-b border-dashed border-zinc-300/60 last:border-none"
                >
                  <span className="opacity-50 shrink-0">{entry.time}</span>
                  <span
                    className="font-black shrink-0 w-16 truncate"
                    style={{ color: entry.color }}
                  >
                    {entry.agent}
                  </span>
                  <span className="opacity-90 break-all">{entry.text}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </main>

      {/* ==================== MODAL 1: MANGA GIT DIFF MANUSCRIPT VIEWER ==================== */}
      {inspectedPr && (() => {
        const d = inspectedPr.data || {};
        const fix = d.fix || {};
        const proof = d.proof || {};
        const status = inspectedPr.pr_state || inspectedPr.state.toUpperCase();
        return (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setInspectedPr(null)}>
            <div className="manga-panel rounded-2xl bg-[#fffdf9] text-[#1a1a1a] max-w-3xl w-full p-5 relative max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => setInspectedPr(null)}
                className="absolute top-3 right-3 w-7 h-7 rounded-full border-2 border-[#1a1a1a] bg-rose-300 flex items-center justify-center font-black"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex flex-wrap items-center gap-2 mb-2 pr-8">
                <span className="px-2 py-0.5 bg-[#1a1a1a] text-white font-black text-xs rounded">
                  MY OFFICE PATCH MANUSCRIPT
                </span>
                <span className="font-mono text-xs font-bold">{inspectedPr.label}</span>
                <span className="px-2 py-0.5 rounded border border-[#1a1a1a] bg-sky-200 text-[10px] font-black">{status}</span>
                {inspectedPr.url && <a href={inspectedPr.url} target="_blank" rel="noopener noreferrer" className="text-[11px] font-bold underline text-indigo-700">issue</a>}
                {inspectedPr.pr_url && <a href={inspectedPr.pr_url} target="_blank" rel="noopener noreferrer" className="text-[11px] font-bold underline text-indigo-700">pull request</a>}
              </div>

              <h3 className="font-black text-base mb-1">{inspectedPr.pr_title || inspectedPr.title}</h3>
              <p className="text-xs opacity-70 mb-3 font-mono">{inspectedPr.why}</p>
              {inspectedPr.kind === 'ask' && (
                <>
                  <div className="mb-2 p-2.5 rounded-lg border-2 border-dashed border-[#1a1a1a] text-xs whitespace-pre-wrap">
                    <div className="font-black text-[10px] mb-1">YOUR REQUEST</div>
                    {inspectedPr.data?.body}
                  </div>
                  <AskView job={inspectedPr} onChanged={() => openJob(inspectedPr.id)} />
                </>
              )}

              {fix.cause && (
                <div className="grid sm:grid-cols-2 gap-2 mb-3 text-xs">
                  <div className="p-2.5 rounded-lg border-2 border-[#1a1a1a] bg-rose-50"><div className="font-black text-[10px] mb-1">{inspectedPr.kind === 'build' ? 'WHAT WAS BUILT' : 'CAUSE'}</div>{fix.cause}</div>
                  <div className="p-2.5 rounded-lg border-2 border-[#1a1a1a] bg-emerald-50"><div className="font-black text-[10px] mb-1">{inspectedPr.kind === 'build' ? 'TESTS' : 'FIX'}</div>{fix.fix}</div>
                </div>
              )}

              {proof.test_cmd && (
                <div className="mb-3 p-2.5 rounded-lg border-2 border-[#1a1a1a] bg-amber-50 text-xs">
                  <div className="font-black text-[10px] mb-1">PROOF · 証拠</div>
                  <code className="font-mono text-[11px]">$ {proof.test_cmd}</code>
                  <div className="mt-1 font-mono text-[11px]">
                    <span className="text-rose-600 font-black">RED</span> without the fix (exit {proof.red_exit})
                    {proof.green_exit !== undefined && <> · <span className="text-emerald-600 font-black">GREEN</span> with it (exit {proof.green_exit})</>}
                  </div>
                </div>
              )}

              {d.diff ? (
                <div className="rounded-xl border-2 border-[#1a1a1a] bg-[#18181b] text-zinc-100 p-3 font-mono text-xs mb-4 shadow-[3px_3px_0px_#1a1a1a] max-h-[45vh] overflow-auto">
                  <pre className="whitespace-pre">
                    {d.diff.split('\n').map((l, i) => (
                      <div
                        key={i}
                        className={
                          l.startsWith('+++') || l.startsWith('---') || l.startsWith('diff ') || l.startsWith('index ')
                            ? 'text-zinc-400'
                            : l.startsWith('+')
                            ? 'text-emerald-400 bg-emerald-950/40'
                            : l.startsWith('-')
                            ? 'text-rose-400 bg-rose-950/40'
                            : l.startsWith('@@')
                            ? 'text-sky-400'
                            : ''
                        }
                      >
                        {l || ' '}
                      </div>
                    ))}
                  </pre>
                </div>
              ) : (
                <p className="text-xs opacity-60 mb-4 whitespace-pre-wrap">{d.body ? String(d.body).slice(0, 1500) : 'No diff yet.'}</p>
              )}

              {inspectedPr.state === 'approve' && <PrTextEditor key={inspectedPr.id + inspectedPr.updated} job={inspectedPr} onSaved={() => openJob(inspectedPr.id)} />}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[11px] font-bold">
                  Verified by: <span className="font-mono uppercase">{(inspectedPr.agents || []).join(' → ') || '—'}</span>
                </div>
                <div className="flex gap-2">
                  {inspectedPr.state === 'approve' && (
                    <>
                      <button onClick={() => jobAction(inspectedPr.id, 'reject')} className="manga-btn px-3 py-1.5 rounded-lg bg-rose-200 text-xs font-black">Reject</button>
                      <button onClick={() => jobAction(inspectedPr.id, 'approve')} className="manga-btn px-4 py-1.5 rounded-lg bg-emerald-300 text-[#1a1a1a] text-xs font-black flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> Approve & open PR
                      </button>
                    </>
                  )}
                  {['ready', 'vet'].includes(inspectedPr.state) && (
                    <button onClick={() => jobAction(inspectedPr.id, 'reject')} className="manga-btn px-3 py-1.5 rounded-lg bg-rose-200 text-xs font-black">Cancel job</button>
                  )}
                  {['dropped', 'skipped', 'blocked'].includes(inspectedPr.state) && (
                    <button onClick={() => jobAction(inspectedPr.id, 'retry')} className="manga-btn px-3 py-1.5 rounded-lg bg-amber-200 text-xs font-black">Try again</button>
                  )}
                  {inspectedPr.pr_state === 'OPEN' && inspectedPr.can_merge && (
                    <button
                      onClick={() => handleMergePr(inspectedPr.id)}
                      className="manga-btn px-4 py-1.5 rounded-lg bg-emerald-300 text-[#1a1a1a] text-xs font-black flex items-center gap-1.5"
                    >
                      <GitMerge className="w-4 h-4" /> Merge PR Now
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ==================== MODAL 2: REPOS / MACHINES QUICK INSPECTOR ==================== */}
      {activeHeaderModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setActiveHeaderModal(null)}>
          <div className="manga-panel rounded-2xl bg-[#fffdf9] text-[#1a1a1a] max-w-lg w-full p-5 relative" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setActiveHeaderModal(null)}
              className="absolute top-3 right-3 w-7 h-7 rounded-full border-2 border-[#1a1a1a] bg-rose-300 flex items-center justify-center font-black"
            >
              <X className="w-4 h-4" />
            </button>

            {activeHeaderModal === 'repos' ? (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2 py-0.5 bg-[#1a1a1a] text-white font-black text-xs rounded">
                    MY OFFICE REPOSITORIES
                  </span>
                </div>
                <div className="space-y-2.5 text-xs max-h-[40vh] overflow-y-auto pr-1">
                  {office.repos.length === 0 && <p className="opacity-70">No repositories yet. Add one below.</p>}
                  {office.repos.map((r) => (
                    <div key={r.full} className="p-3 rounded-xl border-2 border-[#1a1a1a] bg-white shadow-[2px_2px_0px_#1a1a1a]">
                      <div className="flex items-center justify-between font-black gap-2">
                        <span className="truncate">{r.full}</span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="px-1.5 py-0.5 bg-emerald-200 border border-[#1a1a1a] rounded text-[10px]">ACTIVE</span>
                          <button
                            onClick={() => confirm(`Remove ${r.full} from MY OFFICE?`) && api('/api/repo/delete', { full: r.full })}
                            className="px-1.5 py-0.5 bg-rose-200 border border-[#1a1a1a] rounded text-[10px]"
                          >
                            REMOVE
                          </button>
                        </div>
                      </div>
                      <div className="font-mono text-[11px] opacity-75 mt-1">
                        Test command: {r.test_cmd || 'none'} · Auto-PR: {r.auto ? 'Enabled' : 'asks you first'} · Hunter: {r.hunt ? 'on' : 'off'} · CI: {r.ci ? 'watched' : 'off'}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 p-3 rounded-xl border-2 border-dashed border-[#1a1a1a] space-y-2">
                  <div className="font-black text-[11px]">+ ADD REPOSITORY</div>
                  <input
                    value={repoForm.full}
                    onChange={(e) => setRepoForm({ ...repoForm, full: e.target.value })}
                    onFocus={loadGhRepos}
                    list="gh-repos"
                    placeholder="pick from your GitHub repos, or type owner/repo"
                    className="w-full px-3 py-1.5 rounded-lg border-2 border-[#1a1a1a] bg-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-pink-400"
                  />
                  <datalist id="gh-repos">
                    {Array.isArray(ghRepos) && ghRepos.filter((f) => !office.repos.some((r) => r.full === f)).map((f) => <option key={f} value={f} />)}
                  </datalist>
                  {typeof ghRepos === 'string' && <p className="text-[11px] font-bold text-rose-600">{ghRepos}</p>}
                  {Array.isArray(ghRepos) && ghRepos.length > 0 && <p className="text-[10px] opacity-60">{ghRepos.length} repos from your GitHub account</p>}
                  <input
                    value={repoForm.test_cmd}
                    onChange={(e) => setRepoForm({ ...repoForm, test_cmd: e.target.value })}
                    placeholder={inDocker ? 'full test command (runs in the Linux sandbox), e.g. python3 -m pytest -q' : 'full test command, e.g. py -m pytest -q  or  npm test'}
                    className="w-full px-3 py-1.5 rounded-lg border-2 border-[#1a1a1a] bg-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-pink-400"
                  />
                  <label className="flex items-center gap-2 text-[11px] font-bold">
                    <input type="checkbox" checked={repoForm.auto} onChange={(e) => setRepoForm({ ...repoForm, auto: e.target.checked })} />
                    Open PRs without asking me (Auto-PR)
                  </label>
                  <label className="flex items-center gap-2 text-[11px] font-bold">
                    <input type="checkbox" checked={repoForm.hunt} onChange={(e) => setRepoForm({ ...repoForm, hunt: e.target.checked })} />
                    Let HUNTER read the code and look for unreported bugs (once a day)
                  </label>
                  <label className="flex items-center gap-2 text-[11px] font-bold">
                    <input type="checkbox" checked={repoForm.ci} onChange={(e) => setRepoForm({ ...repoForm, ci: e.target.checked })} />
                    Watch failed CI runs on the default branch
                  </label>
                  <div className="flex justify-end">
                    <button onClick={saveRepo} className="manga-btn px-3 py-1.5 rounded-lg bg-sky-200 text-xs font-black flex items-center gap-1">
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2 py-0.5 bg-[#1a1a1a] text-white font-black text-xs rounded">
                    MY OFFICE MACHINES (ME RACK)
                  </span>
                </div>
                <div className="p-3 rounded-xl border-2 border-[#1a1a1a] bg-white shadow-[2px_2px_0px_#1a1a1a] text-xs space-y-2">
                  <div className="flex items-center justify-between font-black">
                    <span>Node: {office.machine.name || 'ME'} (this computer)</span>
                    <span className="px-1.5 py-0.5 bg-emerald-300 border border-[#1a1a1a] rounded text-[10px]">{office.online ? 'ONLINE' : 'OFFLINE'}</span>
                  </div>
                  <div className="font-mono text-[11px] opacity-80">
                    OS: {office.machine.os} · CPUs: {office.machine.cpus}
                  </div>
                  <div className="font-mono text-[11px] opacity-80">
                    Sandbox: {sandboxNote}{inDocker ? ' (container myoffice-sandbox: agents and tests cannot see your files)' : ' (agents and tests run on this PC)'}
                  </div>
                  <div className="font-mono text-[11px] opacity-80">
                    Today: {Object.values(office.agents).reduce((n: number, a: any) => n + (a.tokens || 0), 0) as number}k tokens · ${Number(office.usd_today || 0).toFixed(2)} at API prices (on a Claude subscription you don't pay this per run)
                  </div>
                </div>
                <MachinesPanel machines={office.machines} />
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== MODAL 3: DISPATCH NEW CUSTOM ISSUE ==================== */}
      {showNewBugModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setShowNewBugModal(false)}>
          <div className="manga-panel rounded-2xl bg-[#fffdf9] text-[#1a1a1a] max-w-md w-full p-5 relative" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShowNewBugModal(false)}
              className="absolute top-3 right-3 w-7 h-7 rounded-full border-2 border-[#1a1a1a] bg-rose-300 flex items-center justify-center font-black"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-0.5 bg-[#1a1a1a] text-white font-black text-xs rounded">
                MY OFFICE // NEW ISSUE
              </span>
              <span className="text-xs font-bold text-pink-600">新エピソード</span>
            </div>

            <p className="text-xs opacity-80 mb-3">
              Give <strong>MY OFFICE</strong> a GitHub issue number or link, or describe a bug yourself. The agents will reproduce it, patch it, test it, and bring the fix to you for approval.
            </p>

            {office.repos.length === 0 ? (
              <p className="text-xs font-bold text-rose-600 mb-4">Add a repository first (Repos button).</p>
            ) : (
              <>
                <select
                  value={newBugRepo || office.repos[0].full}
                  onChange={(e) => setNewBugRepo(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border-2 border-[#1a1a1a] bg-white font-mono text-xs mb-2 focus:outline-none"
                >
                  {office.repos.map((r) => (
                    <option key={r.full} value={r.full}>{r.full}</option>
                  ))}
                </select>
                <textarea
                  value={customBugTitle}
                  onChange={(e) => setCustomBugTitle(e.target.value)}
                  rows={3}
                  placeholder={'#12  or  https://github.com/owner/repo/issues/12\nor: binary_search() overflows on high mid index'}
                  className="w-full px-3 py-2 rounded-lg border-2 border-[#1a1a1a] bg-white font-mono text-xs mb-4 focus:outline-none focus:ring-2 focus:ring-pink-400"
                />
              </>
            )}

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowNewBugModal(false)}
                className="manga-btn px-3 py-1.5 rounded-lg bg-zinc-200 text-xs font-black"
              >
                Cancel
              </button>
              <button
                disabled={office.repos.length === 0}
                onClick={async () => {
                  const r = await dispatchNewIssue();
                  if (r.ok) {
                    setCustomBugTitle('');
                    setShowNewBugModal(false);
                  }
                }}
                className="manga-btn px-4 py-1.5 rounded-lg bg-pink-400 text-[#1a1a1a] text-xs font-black flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" /> Dispatch to MY OFFICE!
              </button>
            </div>
          </div>
        </div>
      )}
      {showTuner && <RadioTuner radio={radio} onClose={() => setShowTuner(false)} />}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
      {showAsk && (
        <AskModal
          repos={office.repos}
          onClose={() => setShowAsk(false)}
          onSent={(id) => {
            setShowAsk(false);
            askNotify();
            openJob(id);
          }}
        />
      )}
      {!office.auth && (
        <div className="fixed inset-0 z-[60] bg-[#fdfbf7] flex items-center justify-center p-6 text-[#1a1a1a]">
          <div className="manga-panel rounded-2xl bg-white p-6 max-w-md text-sm">
            <div className="font-black text-lg mb-2">MY OFFICE · ログイン</div>
            <p>Open the one-time login link printed in the terminal where MY OFFICE runs.</p>
            <p className="mt-2">Need a new one? Run <code className="bg-zinc-100 px-1">myoffice login-link</code></p>
          </div>
        </div>
      )}
    </div>
  );
}