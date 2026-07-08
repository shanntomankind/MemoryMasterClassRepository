import { useEffect, useState } from "react";

/**
 * Simple stopwatch. Emits seconds via onTick. Parent controls `running`.
 * `seconds` is fully controlled by parent to allow reset.
 */
export default function Timer({ running, seconds, onTick }) {
  const [_, setNow] = useState(Date.now());

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      onTick((s) => s + 1);
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(id);
  }, [running, onTick]);

  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");

  return (
    <div className="flex items-baseline gap-2" data-testid="timer-display">
      <span className={`font-arcade text-6xl leading-none ${running ? "text-[#39FF14]" : "text-[#52525B]"}`}>
        {mm}:{ss}
      </span>
      {running && <span className="w-2 h-6 bg-[#39FF14] crt-blink" />}
    </div>
  );
}
