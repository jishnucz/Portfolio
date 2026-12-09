import { useState } from 'react';

/**
 * How the College ERP's modules hand work to each other. Every flow is taken
 * from the captions of Comet Code's own product-demo recording; the names in
 * that demo are fictional, so none appear here.
 */
const roles = [
  { id: 'applicant', label: 'Applicant', x: 8, y: 20 },
  { id: 'counsellor', label: 'Counsellor', x: 8, y: 62 },
  { id: 'admin', label: 'Admin', x: 36, y: 40 },
  { id: 'faculty', label: 'Faculty', x: 36, y: 84 },
  { id: 'student', label: 'Student', x: 64, y: 40 },
  { id: 'parent', label: 'Parent', x: 64, y: 84 },
  { id: 'accountant', label: 'Accountant', x: 92, y: 20 },
  { id: 'warden', label: 'Warden & gate', x: 92, y: 62 },
];

export const erpFlows = [
  {
    id: 'admissions',
    label: 'Admissions',
    path: ['counsellor', 'applicant', 'admin', 'student'],
    steps: [
      'Website, walk-in and call leads are shared round-robin across counsellors',
      'The applicant applies online once and gets a tracking number',
      'The admin reviews, shortlists and enrols with one click',
      'Enrolment creates the student record, fee invoices and portal login',
    ],
  },
  {
    id: 'absence',
    label: 'Absence alert',
    path: ['faculty', 'student', 'parent'],
    steps: [
      'Faculty mark only the exceptions — absent, late or excused',
      'Attendance is saved against the student’s subject percentage',
      'Parents of absent students get an SMS, WhatsApp or in-app alert',
    ],
  },
  {
    id: 'fees',
    label: 'Fee payment',
    path: ['student', 'accountant'],
    steps: ['The student pays an invoice online and a receipt is issued instantly', 'The accounts office sees the payment immediately, exportable to CSV'],
  },
  {
    id: 'gatepass',
    label: 'Gate pass',
    path: ['student', 'parent', 'warden'],
    steps: [
      'A hostel student requests an outing',
      'The parent approves or declines first',
      'The warden approves, and security scans the pass at the gate; parents are told on check-out and return',
    ],
  },
  {
    id: 'hallticket',
    label: 'Hall ticket',
    path: ['faculty', 'accountant', 'student'],
    steps: [
      'Attendance comes from faculty records',
      'Fee status comes from accounts',
      'The hall ticket is released only when both are in order — and the reason is always shown',
    ],
  },
];

export default function ErpEcosystem() {
  const [flowId, setFlowId] = useState('admissions');
  const flow = erpFlows.find((f) => f.id === flowId);
  const pos = Object.fromEntries(roles.map((r) => [r.id, r]));

  return (
    <div className="rounded-xl border border-hair bg-ink/50 p-4 sm:p-5">
      <div role="group" aria-label="Choose a workflow" className="flex flex-wrap gap-1.5">
        {erpFlows.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={f.id === flowId}
            onClick={() => setFlowId(f.id)}
            className={`min-h-10 rounded-full border px-3.5 text-xs font-medium transition-colors ${
              f.id === flowId ? 'border-accent/60 bg-accent/15 text-accent' : 'border-hair-strong text-fg-muted hover:text-fg'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 100 100" className="mt-4 aspect-[2/1] w-full" role="img" aria-label={`${flow.label}: ${flow.path.map((id) => pos[id].label).join(' → ')}`}>
        {flow.path.slice(1).map((id, i) => {
          const a = pos[flow.path[i]];
          const b = pos[id];
          return (
            <line key={`${flow.id}-${i}`} x1={a.x} y1={a.y / 2 + 2} x2={b.x} y2={b.y / 2 + 2} stroke="var(--color-accent)" strokeWidth="0.6" strokeDasharray="2 1.4" className="animate-flow-dash" />
          );
        })}
        {roles.map((r) => {
          const step = flow.path.indexOf(r.id);
          const on = step !== -1;
          return (
            <g key={r.id} transform={`translate(${r.x} ${r.y / 2 + 2})`}>
              <circle r="3.2" fill={on ? 'var(--color-accent)' : 'var(--color-panel-2)'} stroke={on ? 'var(--color-accent-soft)' : 'var(--color-hair-strong)'} strokeWidth="0.4" />
              {on && <text y="1.1" textAnchor="middle" fontSize="3" fontWeight="700" fill="#120e1b">{step + 1}</text>}
              <text y="7.4" textAnchor="middle" fontSize="3.1" fill={on ? 'var(--color-fg)' : 'var(--color-fg-dim)'}>{r.label}</text>
            </g>
          );
        })}
      </svg>

      <ol className="mt-2 space-y-2" aria-live="polite">
        {flow.steps.map((s, i) => (
          <li key={s} className="flex gap-3 text-sm leading-relaxed text-fg-muted">
            <span className="font-mono text-xs text-accent">{i + 1}</span>
            {s}
          </li>
        ))}
      </ol>
    </div>
  );
}
