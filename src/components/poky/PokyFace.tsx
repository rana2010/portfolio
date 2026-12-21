// Poky's faces, one shown at a time by `data-face` on the element around it (the ball, or the chat header's mark; see
// faceController.ts and the .poky-face CSS). Drawn on a 60 unit grid, so it scales to any ball size. It never rotates: it
// sits beside the rolling mark, not inside it. The thinking dots and the sleepy z sit just outside the ball on purpose.
export function PokyFace() {
  return (
    <svg className="poky-face" viewBox="-30 -30 60 60" overflow="visible" aria-hidden="true">
      {/* nearby: looks toward the cursor (faceController.ts moves .pupils by up to 2px) */}
      <g data-f="nearby">
        <g className="pupils">
          <ellipse cx="-9" cy="1" rx="3.3" ry="4.2" className="ink" />
          <ellipse cx="9" cy="1" rx="3.3" ry="4.2" className="ink" />
          <circle cx="-7.7" cy="-0.8" r="1.3" className="shine" />
          <circle cx="10.3" cy="-0.8" r="1.3" className="shine" />
        </g>
        <path d="M-2 9 Q0 11.8 2 9" className="line" />
      </g>
      {/* blink */}
      <g data-f="blink">
        <path d="M-12.5 1 Q-9 4.5 -5.5 1 M5.5 1 Q9 4.5 12.5 1" className="line" />
        <path d="M-2 9 Q0 11.8 2 9" className="line" />
      </g>
      {/* held */}
      <g data-f="held">
        <path d="M-12 -2.5 L-6.5 1 L-12 4.5 M12 -2.5 L6.5 1 L12 4.5" className="line" />
        <path d="M-4 9 Q-2 12 0 9 Q2 12 4 9" className="line" />
      </g>
      {/* flying */}
      <g data-f="flying">
        <circle cx="-9" cy="0" r="4.8" className="ink" />
        <circle cx="9" cy="0" r="4.8" className="ink" />
        <circle cx="-7.4" cy="-1.9" r="1.6" className="shine" />
        <circle cx="10.6" cy="-1.9" r="1.6" className="shine" />
        <circle cx="-10.6" cy="1.7" r="0.8" className="shine" />
        <circle cx="7.4" cy="1.7" r="0.8" className="shine" />
        <ellipse cx="0" cy="11" rx="2" ry="2.5" className="ink" />
      </g>
      {/* dizzy */}
      <g data-f="dizzy">
        <circle cx="-9" cy="1" r="3.8" className="line" />
        <circle cx="9" cy="1" r="3.8" className="line" />
        <circle cx="-9" cy="1" r="1.3" className="ink" />
        <circle cx="9" cy="1" r="1.3" className="ink" />
        <path d="M-4 11 q1 -2 2 0 q1 2 2 0 q1 -2 2 0 q1 2 2 0" className="line" />
      </g>
      {/* happy */}
      <g data-f="happy">
        <path d="M-12.5 3 Q-9 -3.5 -5.5 3 M5.5 3 Q9 -3.5 12.5 3" className="line" />
        <path d="M-3.8 8 Q0 14 3.8 8 Z" className="ink" />
      </g>
      {/* thinking: the eyes wander up left and right, and the dots pop in one after another (CSS) */}
      <g data-f="thinking">
        <g className="think-eyes">
          <ellipse cx="-9" cy="-2" rx="3.1" ry="3.9" className="ink" />
          <ellipse cx="9" cy="-2" rx="3.1" ry="3.9" className="ink" />
          <circle cx="-9.8" cy="-3.8" r="1.2" className="shine" />
          <circle cx="8.2" cy="-3.8" r="1.2" className="shine" />
        </g>
        <path d="M-2 10.5 h4" className="line" />
        <circle cx="31" cy="-29" r="2.6" className="shine think-dot" />
        <circle cx="39" cy="-36" r="3.3" className="shine think-dot" />
        <circle cx="48" cy="-43" r="4" className="shine think-dot" />
      </g>
      {/* sleepy */}
      <g data-f="sleepy">
        <path d="M-12 2 Q-9 4.2 -6 2 M6 2 Q9 4.2 12 2" className="line" />
        <ellipse cx="0" cy="10.5" rx="1.5" ry="1.3" className="ink" />
        <path d="M28 -34 h6 l-6 7 h6 M38 -44 h4 l-4 5 h4" className="line shine-line" />
      </g>
      {/* chatting */}
      <g data-f="chatting">
        <ellipse cx="-9" cy="0" rx="3.3" ry="4.2" className="ink" />
        <ellipse cx="9" cy="0" rx="3.3" ry="4.2" className="ink" />
        <circle cx="-7.7" cy="-1.8" r="1.3" className="shine" />
        <circle cx="10.3" cy="-1.8" r="1.3" className="shine" />
        <ellipse cx="0" cy="10" rx="3" ry="3.3" className="ink" />
      </g>
    </svg>
  );
}
