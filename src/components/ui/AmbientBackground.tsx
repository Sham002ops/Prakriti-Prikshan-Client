import React from 'react';

/**
 * Fixed atmospheric background layer with soft emerald and mint green orbs
 * positioned behind frosted glass surfaces. Purely decorative and non-interactive.
 */
export const AmbientBackground: React.FC = () => (
  <div
    aria-hidden="true"
    className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
  >
    {/* Upper-right large emerald ambient orb */}
    <div
      className="ambient-orb-slow absolute -top-24 -right-16 h-[360px] w-[360px] rounded-full opacity-55 blur-2xl"
      style={{
        background:
          'radial-gradient(circle at 35% 35%, rgba(101, 198, 154, 0.72) 0%, rgba(154, 219, 185, 0.28) 55%, rgba(101, 198, 154, 0) 75%)',
      }}
    />

    {/* Lower-left large mint orb */}
    <div
      className="ambient-orb-reverse absolute -bottom-24 -left-20 h-[340px] w-[340px] rounded-full opacity-50 blur-2xl"
      style={{
        background:
          'radial-gradient(circle at 55% 45%, rgba(154, 219, 185, 0.75) 0%, rgba(101, 198, 154, 0.28) 55%, rgba(154, 219, 185, 0) 76%)',
      }}
    />

    {/* Central workspace soft emerald glow behind Bento grid */}
    <div
      className="ambient-orb-slow absolute top-[34%] left-[42%] h-[220px] w-[220px] rounded-full opacity-45 blur-xl"
      style={{
        background:
          'radial-gradient(circle, rgba(101, 198, 154, 0.55) 0%, rgba(154, 219, 185, 0.2) 55%, rgba(101, 198, 154, 0) 75%)',
      }}
    />

    {/* Outer sidebar edge small crisp mint sphere */}
    <div
      className="ambient-orb-reverse absolute top-[18%] left-[12%] h-[96px] w-[96px] rounded-full opacity-60 blur-md"
      style={{
        background:
          'radial-gradient(circle at 30% 30%, rgba(154, 219, 185, 0.9) 0%, rgba(101, 198, 154, 0.45) 60%, rgba(101, 198, 154, 0) 80%)',
      }}
    />
  </div>
);
