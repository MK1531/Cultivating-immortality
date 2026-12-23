import React from 'react';

const QI_MOTES = [
  { left: '8%', bottom: '6%', size: 4, delay: '0s', dur: '16s', color: 'bg-[#8f6b2e]/45' },
  { left: '21%', bottom: '12%', size: 3, delay: '3.5s', dur: '19s', color: 'bg-[#2e6f5e]/40' },
  { left: '37%', bottom: '4%', size: 5, delay: '7s', dur: '22s', color: 'bg-[#a63a2a]/30' },
  { left: '54%', bottom: '10%', size: 3, delay: '2s', dur: '18s', color: 'bg-[#8f6b2e]/40' },
  { left: '68%', bottom: '8%', size: 4, delay: '9.5s', dur: '21s', color: 'bg-[#2e6f5e]/35' },
  { left: '83%', bottom: '15%', size: 3, delay: '5s', dur: '17s', color: 'bg-[#8f6b2e]/40' },
  { left: '92%', bottom: '5%', size: 4, delay: '11s', dur: '23s', color: 'bg-[#a63a2a]/28' },
];

export const AmbientInkLayer: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
    >
      {/* Faint drifting ink-wash clouds */}
      <div
        className="ambient-ink-wisp absolute top-[14%] -left-[6%] w-[360px] h-[220px] rounded-full blur-[64px]"
        style={{
          background: 'radial-gradient(ellipse, rgba(64,54,42,0.16) 0%, transparent 70%)',
          animationDuration: '24s',
        }}
      />
      <div
        className="ambient-ink-wisp absolute bottom-[12%] -right-[5%] w-[380px] h-[240px] rounded-full blur-[72px]"
        style={{
          background: 'radial-gradient(ellipse, rgba(46,111,94,0.13) 0%, transparent 72%)',
          animationDuration: '28s',
          animationDelay: '4s',
        }}
      />

      {/* Soft rising qi motes */}
      {QI_MOTES.map((m, idx) => (
        <span
          key={idx}
          className={`ambient-qi-mote absolute rounded-full ${m.color}`}
          style={{
            left: m.left,
            bottom: m.bottom,
            width: `${m.size}px`,
            height: `${m.size}px`,
            animationDelay: m.delay,
            animationDuration: m.dur,
          }}
        />
      ))}
    </div>
  );
};
