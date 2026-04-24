import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || '/bfhl';

const PLACEHOLDER_TEXT = `A->B, A->C, B->D, C->E, E->F,
X->Y, Y->Z, Z->X,
P->Q, Q->R,
G->H, G->H, G->I,
hello, 1->2, A->`;

const PLACEHOLDER_JSON = `{
  "data": [
    "A->B", "A->C", "B->D", "C->E", "E->F",
    "X->Y", "Y->Z", "Z->X",
    "P->Q", "Q->R",
    "G->H", "G->H", "G->I",
    "hello", "1->2", "A->"
  ]
}`;

/* ── helpers ──────────────────────────────────────────────── */
const mono = { fontFamily: "'JetBrains Mono', monospace" };

function card(extra = {}) {
  return {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    ...extra,
  };
}

/* ── App ─────────────────────────────────────────────────── */
export default function App() {
  const [input, setInput]     = useState('');
  const [mode, setMode]       = useState('text'); // 'text' | 'json'
  const [result, setResult]   = useState(null);
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  function switchMode(next) {
    setMode(next);
    setInput('');
    setError('');
    setResult(null);
  }

  function parseEntries() {
    if (mode === 'json') {
      let parsed;
      try { parsed = JSON.parse(input); } catch {
        throw new Error('Invalid JSON — check syntax and try again.');
      }
      if (!parsed || !Array.isArray(parsed.data)) {
        throw new Error('JSON must have a "data" array — e.g. { "data": ["A->B"] }');
      }
      return parsed.data;
    }
    return input.split(/[\n,]+/).map(s => s.trim()).filter(Boolean);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setResult(null);

    let entries;
    try {
      entries = parseEntries();
    } catch (err) {
      setError(err.message);
      return;
    }

    if (!entries.length) {
      setError('No input provided.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: entries }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setResult(await res.json());
    } catch (err) {
      setError(err.message || 'Could not reach the API.');
    } finally {
      setLoading(false);
    }
  }

  const isJson = mode === 'json';

  /* Input card — shared between both columns */
  const inputCard = (
    <section style={{ ...card({ padding: '0' }), animation: 'fadeUp 0.4s ease both', flexShrink: 0 }}>
      <TerminalBar
        title={isJson ? 'input.json' : 'input.bfhl'}
        right={<ModeToggle mode={mode} onSwitch={switchMode} />}
      />
      <div style={{ padding: '20px 24px 24px' }}>
        <p style={{ fontSize: 12, color: 'var(--muted2)', marginBottom: 12, ...mono }}>
          <span style={{ color: 'var(--green)' }}>$</span>{' '}
          {isJson
            ? <>Paste a JSON body with a <span style={{ color: 'var(--green)' }}>"data"</span> array.</>
            : <>Enter edges separated by commas or newlines. Format: <span style={{ color: 'var(--green)' }}>A-&gt;B</span></>
          }
        </p>
        <form onSubmit={handleSubmit}>
          <textarea
            rows={isJson ? 10 : 6}
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={isJson ? PLACEHOLDER_JSON : PLACEHOLDER_TEXT}
            spellCheck={false}
            style={{
              width: '100%',
              background: 'var(--surface2)',
              border: '1px solid var(--border)',
              borderRadius: 6,
              color: isJson ? '#a8ff78' : 'var(--green)',
              caretColor: 'var(--green)',
              fontSize: 13,
              padding: '12px 14px',
              resize: 'vertical',
              outline: 'none',
              lineHeight: 1.8,
              ...mono,
              transition: 'border-color 0.2s',
            }}
            onFocus={e => e.target.style.borderColor = 'var(--border-hi)'}
            onBlur={e  => e.target.style.borderColor = 'var(--border)'}
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: 12,
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '9px 24px',
              background: loading ? 'transparent' : 'var(--green-dark)',
              color: 'var(--green)',
              border: '1px solid var(--border-hi)',
              borderRadius: 6, fontSize: 13, fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1,
              ...mono, transition: 'background 0.15s, box-shadow 0.15s',
            }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.boxShadow = '0 0 12px rgba(0,255,65,0.3)'; }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; }}
          >
            {loading ? <SpinnerG /> : <span style={{ color: 'var(--green)' }}>❯</span>}
            {loading ? 'processing...' : 'run'}
          </button>
        </form>
        {error && <ErrorBanner msg={error} />}
      </div>
    </section>
  );

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

      {/* ── Header ── */}
      <header style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '0 28px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, paddingTop: 12, paddingBottom: 5 }}>
          <Dot color="#ff5f57" /><Dot color="#febc2e" /><Dot color="#28c840" />
          <span style={{ marginLeft: 12, color: 'var(--muted2)', fontSize: 11, ...mono }}>
            bfhl-hierarchy-explorer — bash
          </span>
        </div>
        <div style={{ padding: '8px 0 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ color: 'var(--green)', fontSize: 22, ...mono }}>❯</span>
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 700, color: 'var(--green)', letterSpacing: '0.04em', ...mono }}>
              BFHL Hierarchy Explorer<Cursor />
            </h1>
            <p style={{ fontSize: 12, color: 'var(--muted2)', marginTop: 2, ...mono }}>
              // parse edges · detect cycles · visualise trees
            </p>
          </div>
        </div>
      </header>

      {/* ── Body ── */}
      {result ? (
        /* ── TWO-COLUMN SPLIT when results exist ── */
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden', gap: 0 }}>

          {/* Left panel — input + meta cards */}
          <div style={{
            width: 340, flexShrink: 0,
            borderRight: '1px solid var(--border)',
            overflowY: 'auto',
            padding: '20px 16px',
            display: 'flex', flexDirection: 'column', gap: 14,
          }}>
            {inputCard}
            <IdentityCard data={result} />
            <SummaryCard  summary={result.summary} />
            {result.invalid_entries.length > 0 && (
              <TagCard title="invalid_entries" color="var(--red)"    items={result.invalid_entries} />
            )}
            {result.duplicate_edges.length > 0 && (
              <TagCard title="duplicate_edges" color="var(--yellow)" items={result.duplicate_edges} />
            )}
          </div>

          {/* Right panel — hierarchies + raw payload */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '20px 20px',
            display: 'flex', flexDirection: 'column', gap: 14,
          }}>
            <HierarchiesSection hierarchies={result.hierarchies} />
            <RawPayload data={result} />
          </div>
        </div>
      ) : (
        /* ── SINGLE COLUMN before first submit ── */
        <div style={{ flex: 1, overflowY: 'auto', padding: '32px 20px' }}>
          <div style={{ maxWidth: 700, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
            {inputCard}
            <EmptyState />
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Empty state ─────────────────────────────────────────── */
function EmptyState() {
  return (
    <div style={{
      border: '1px dashed var(--border)',
      borderRadius: 'var(--radius)',
      padding: '48px 24px',
      textAlign: 'center',
      animation: 'fadeUp 0.5s 0.1s ease both',
    }}>
      <div style={{ fontSize: 32, marginBottom: 12, opacity: 0.4 }}>⬡</div>
      <p style={{ color: 'var(--muted2)', fontSize: 13, ...mono }}>
        // enter edges above and press <span style={{ color: 'var(--green)' }}>run</span>
      </p>
      <p style={{ color: 'var(--muted)', fontSize: 12, marginTop: 6, ...mono }}>
        results will appear in a split-panel view
      </p>
    </div>
  );
}

/* ── Raw Payload ─────────────────────────────────────────── */
function RawPayload({ data }) {
  const [open, setOpen]     = useState(true);
  const [copied, setCopied] = useState(false);
  const json = JSON.stringify(data, null, 2);

  function copy() {
    navigator.clipboard.writeText(json).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div style={{ ...card(), animation: 'fadeUp 0.4s 0.25s ease both' }}>
      <TerminalBar
        title="response_payload.json"
        titleColor="var(--muted2)"
        right={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {open && (
              <button onClick={copy} type="button" style={{
                ...mono, fontSize: 11, fontWeight: 700,
                padding: '3px 12px', borderRadius: 5, cursor: 'pointer',
                border: copied ? '1px solid var(--green)' : '1px solid var(--border)',
                background: copied ? 'var(--green-dark)' : 'transparent',
                color: copied ? 'var(--green)' : 'var(--muted2)',
                transition: 'all 0.2s',
              }}>
                {copied ? '✓ copied' : '⎘ copy'}
              </button>
            )}
            <button onClick={() => setOpen(o => !o)} type="button" style={{
              ...mono, fontSize: 11, fontWeight: 700,
              padding: '3px 12px', borderRadius: 5, cursor: 'pointer',
              border: '1px solid var(--border)',
              background: open ? 'var(--green-dark)' : 'transparent',
              color: open ? 'var(--green)' : 'var(--muted2)',
              transition: 'all 0.2s',
            }}>
              {open ? '▲ hide' : '▼ show'}
            </button>
          </div>
        }
      />
      {open && (
        <div style={{ position: 'relative' }}>
          <pre style={{
            margin: 0,
            padding: '20px 24px',
            overflowX: 'auto',
            fontSize: 12,
            lineHeight: 1.7,
            maxHeight: 480,
            overflowY: 'auto',
            background: 'var(--surface2)',
            borderRadius: '0 0 8px 8px',
            ...mono,
          }}>
            <JsonHighlight json={json} />
          </pre>
        </div>
      )}
    </div>
  );
}

/* Syntax-highlight JSON with green terminal colours */
function JsonHighlight({ json }) {
  const parts = [];
  // tokenise the json string into coloured spans
  const re = /("(?:\\.|[^"\\])*")\s*(:)?|(\btrue\b|\bfalse\b|\bnull\b)|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|([{}\[\],])/g;
  let last = 0, i = 0, m;
  while ((m = re.exec(json)) !== null) {
    if (m.index > last) parts.push(<span key={i++} style={{ color: '#2e5c2e' }}>{json.slice(last, m.index)}</span>);
    if (m[1] && m[2]) {
      // key
      parts.push(<span key={i++} style={{ color: '#7dd3a8' }}>{m[1]}</span>);
      parts.push(<span key={i++} style={{ color: '#2e5c2e' }}>:</span>);
    } else if (m[1]) {
      // string value
      parts.push(<span key={i++} style={{ color: '#00ff41' }}>{m[1]}</span>);
    } else if (m[3]) {
      // boolean / null
      parts.push(<span key={i++} style={{ color: '#febc2e' }}>{m[3]}</span>);
    } else if (m[4]) {
      // number
      parts.push(<span key={i++} style={{ color: '#a8ff78' }}>{m[4]}</span>);
    } else if (m[5]) {
      // punctuation
      parts.push(<span key={i++} style={{ color: '#2e5c2e' }}>{m[5]}</span>);
    }
    last = re.lastIndex;
  }
  if (last < json.length) parts.push(<span key={i++} style={{ color: '#2e5c2e' }}>{json.slice(last)}</span>);
  return <>{parts}</>;
}

/* ── Identity ─────────────────────────────────────────────── */
function IdentityCard({ data }) {
  return (
    <div style={{ ...card(), animation: 'fadeUp 0.4s 0.05s ease both' }}>
      <TerminalBar title="identity.json" />
      <div style={{ padding: '14px 16px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {[
          ['user_id',             data.user_id],
          ['email_id',            data.email_id],
          ['college_roll_number', data.college_roll_number],
        ].map(([k, v]) => (
          <div key={k} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontSize: 10, color: 'var(--muted2)', letterSpacing: '0.06em', ...mono }}>{k}</span>
            <span style={{
              fontSize: 12, color: 'var(--green)', ...mono,
              wordBreak: 'break-all',
              background: 'var(--surface2)',
              border: '1px solid var(--border)',
              borderRadius: 4,
              padding: '4px 8px',
            }}>&quot;{v}&quot;</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Summary ─────────────────────────────────────────────── */
function SummaryCard({ summary }) {
  return (
    <div style={{ ...card(), animation: 'fadeUp 0.4s 0.1s ease both' }}>
      <TerminalBar title="summary.json" />
      <div style={{ padding: '20px 28px', display: 'flex', gap: 40, flexWrap: 'wrap' }}>
        <BigStat label="total_trees"       value={summary.total_trees}       color="var(--green)"  />
        <BigStat label="total_cycles"      value={summary.total_cycles}      color="var(--red)"    />
        <BigStat label="largest_tree_root" value={summary.largest_tree_root ?? '—'} color="var(--yellow)" />
      </div>
    </div>
  );
}

function BigStat({ label, value, color }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span style={{ fontSize: 44, fontWeight: 700, color, lineHeight: 1, textShadow: `0 0 20px ${color}`, ...mono }}>
        {value}
      </span>
      <span style={{ fontSize: 11, color: 'var(--muted2)', ...mono }}>{label}</span>
    </div>
  );
}

/* ── Hierarchies ─────────────────────────────────────────── */
function HierarchiesSection({ hierarchies }) {
  if (!hierarchies.length) return null;
  return (
    <div style={{ ...card(), animation: 'fadeUp 0.4s 0.15s ease both' }}>
      <TerminalBar title="hierarchies[]" />
      <div style={{
        padding: '20px 24px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
        gap: 16,
      }}>
        {hierarchies.map((h, i) => (
          <HierarchyCard key={i} hierarchy={h} idx={i} />
        ))}
      </div>
    </div>
  );
}

function HierarchyCard({ hierarchy, idx }) {
  const isCyclic = !!hierarchy.has_cycle;
  return (
    <div style={{
      background: 'var(--surface2)',
      border: `1px solid ${isCyclic ? 'rgba(255,59,59,0.5)' : 'var(--border-hi)'}`,
      borderRadius: 8,
      padding: '16px 18px',
      animation: `fadeUp 0.4s ${0.05 * idx + 0.2}s ease both`,
      ...(isCyclic
        ? { animationName: 'fadeUp, pulseRed', animationDuration: '0.4s, 2.4s', animationDelay: `${0.05 * idx + 0.2}s, 0.6s`, animationTimingFunction: 'ease, ease-in-out', animationIterationCount: '1, infinite', animationFillMode: 'both, none' }
        : { animationName: 'fadeUp, pulseGreen', animationDuration: '0.4s, 3s', animationDelay: `${0.05 * idx + 0.2}s, 0.8s`, animationTimingFunction: 'ease, ease-in-out', animationIterationCount: '1, infinite', animationFillMode: 'both, none' }),
    }}>
      {/* card header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span style={{ fontSize: 14, fontWeight: 700, color: isCyclic ? 'var(--red)' : 'var(--green)', ...mono }}>
          {isCyclic ? '⟳' : '◉'} root: {hierarchy.root}
        </span>
        {isCyclic
          ? <Pill bg="rgba(255,59,59,0.15)" color="var(--red)">cycle</Pill>
          : <Pill bg="rgba(0,255,65,0.1)"   color="var(--green)">depth: {hierarchy.depth}</Pill>
        }
      </div>

      {isCyclic
        ? <p style={{ fontSize: 12, color: 'var(--muted2)', ...mono }}>// cyclic group — no tree</p>
        : <AnimatedTree data={hierarchy.tree} />
      }
    </div>
  );
}

/* ── Animated Tree ───────────────────────────────────────── */
function AnimatedTree({ data }) {
  return (
    <div style={{ marginTop: 6 }}>
      <TreeLevel data={data} depth={0} />
    </div>
  );
}

function TreeLevel({ data, depth }) {
  if (!data || typeof data !== 'object') return null;
  const entries = Object.entries(data);
  return (
    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
      {entries.map(([node, subtree], i) => {
        const hasChildren = subtree && Object.keys(subtree).length > 0;
        const delay = depth * 0.12 + i * 0.06;
        return (
          <li key={node} style={{ position: 'relative', paddingLeft: depth === 0 ? 0 : 20 }}>
            {/* vertical connector line */}
            {depth > 0 && (
              <span style={{
                position: 'absolute',
                left: 8,
                top: 0,
                bottom: 0,
                width: 1,
                background: 'linear-gradient(to bottom, var(--green-dim), var(--green-dark))',
                animation: `lineGrow 0.25s ${delay}s ease both`,
                transformOrigin: 'top',
              }} />
            )}
            {/* horizontal connector */}
            {depth > 0 && (
              <span style={{
                position: 'absolute',
                left: 8,
                top: '50%',
                width: 10,
                height: 1,
                background: 'var(--green-dim)',
                transform: 'translateY(-50%)',
                animation: `lineGrow 0.2s ${delay + 0.05}s ease both`,
                transformOrigin: 'left',
              }} />
            )}
            {/* node label */}
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '3px 10px',
              marginBottom: 3,
              background: 'rgba(0,255,65,0.06)',
              border: '1px solid rgba(0,255,65,0.2)',
              borderRadius: 4,
              fontSize: 13,
              fontWeight: 600,
              color: 'var(--green)',
              ...mono,
              animation: `nodeReveal 0.35s ${delay}s ease both`,
              cursor: 'default',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,255,65,0.14)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,255,65,0.06)'}
            >
              <span style={{ fontSize: 8, color: 'var(--green-dim)' }}>●</span>
              {node}
            </div>

            {hasChildren && <TreeLevel data={subtree} depth={depth + 1} />}
          </li>
        );
      })}
    </ul>
  );
}

/* ── Tag Card ────────────────────────────────────────────── */
function TagCard({ title, color, items }) {
  return (
    <div style={{ ...card(), animation: 'fadeUp 0.4s 0.2s ease both' }}>
      <TerminalBar title={title} titleColor={color} />
      <div style={{ padding: '16px 24px', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {items.map((item, i) => (
          <span key={i} style={{
            ...mono,
            fontSize: 12,
            padding: '4px 12px',
            background: 'var(--surface2)',
            border: `1px solid ${color}55`,
            borderRadius: 4,
            color,
            animation: `nodeReveal 0.3s ${i * 0.05}s ease both`,
          }}>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── Small components ────────────────────────────────────── */
function TerminalBar({ title, titleColor, right }) {
  return (
    <div style={{
      background: 'var(--surface3)',
      borderBottom: '1px solid var(--border)',
      borderRadius: '8px 8px 0 0',
      padding: '8px 14px',
      display: 'flex',
      alignItems: 'center',
      gap: 8,
    }}>
      <span style={{ fontSize: 10, color: 'var(--muted2)', ...mono }}>──</span>
      <span style={{ fontSize: 11, fontWeight: 600, color: titleColor || 'var(--muted2)', letterSpacing: '0.06em', ...mono }}>
        {title}
      </span>
      <span style={{ fontSize: 10, color: 'var(--muted2)', ...mono }}>──</span>
      {right && <div style={{ marginLeft: 'auto' }}>{right}</div>}
    </div>
  );
}

function ModeToggle({ mode, onSwitch }) {
  return (
    <div style={{
      display: 'flex',
      background: 'var(--surface2)',
      border: '1px solid var(--border)',
      borderRadius: 6,
      overflow: 'hidden',
      ...mono,
    }}>
      {['text', 'json'].map(m => (
        <button
          key={m}
          type="button"
          onClick={() => onSwitch(m)}
          style={{
            padding: '4px 14px',
            fontSize: 11,
            fontWeight: 700,
            border: 'none',
            borderRight: m === 'text' ? '1px solid var(--border)' : 'none',
            cursor: 'pointer',
            background: mode === m ? 'var(--green-dark)' : 'transparent',
            color: mode === m ? 'var(--green)' : 'var(--muted2)',
            letterSpacing: '0.05em',
            transition: 'background 0.15s, color 0.15s',
            ...mono,
          }}
        >
          {m === 'text' ? '≡ text' : '{ } json'}
        </button>
      ))}
    </div>
  );
}

function Pill({ bg, color, children }) {
  return (
    <span style={{
      fontSize: 11,
      fontWeight: 700,
      padding: '2px 9px',
      borderRadius: 999,
      background: bg,
      color,
      ...mono,
    }}>
      {children}
    </span>
  );
}

function Dot({ color }) {
  return <span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: '50%', background: color }} />;
}

function Cursor() {
  return (
    <span style={{
      display: 'inline-block',
      width: 10,
      height: 16,
      background: 'var(--green)',
      marginLeft: 4,
      verticalAlign: 'middle',
      animation: 'blink 1.1s step-end infinite',
      boxShadow: '0 0 8px var(--green)',
    }} />
  );
}

function ErrorBanner({ msg }) {
  return (
    <div style={{
      marginTop: 12,
      padding: '10px 14px',
      background: 'rgba(255,59,59,0.08)',
      border: '1px solid var(--red)',
      borderRadius: 6,
      color: 'var(--red)',
      fontSize: 12,
      display: 'flex',
      gap: 8,
      alignItems: 'center',
      ...mono,
    }}>
      <span>ERR</span>
      <span style={{ color: 'var(--muted2)' }}>›</span>
      <span>{msg}</span>
    </div>
  );
}

function SpinnerG() {
  return (
    <span style={{
      display: 'inline-block',
      width: 13,
      height: 13,
      border: '2px solid var(--green-dark)',
      borderTopColor: 'var(--green)',
      borderRadius: '50%',
      animation: 'spin 0.6s linear infinite',
      boxShadow: '0 0 6px rgba(0,255,65,0.4)',
    }} />
  );
}
