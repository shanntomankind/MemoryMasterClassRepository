import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Play, Pause, RotateCcw, ArrowLeft, Check, X, Shuffle } from "lucide-react";
import Timer from "@/components/Timer";

export default function Practice({ mappings }) {
  const [current, setCurrent] = useState(null); // {pair, word}
  const [flipped, setFlipped] = useState(false);
  const [answer, setAnswer] = useState("");
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [lastResult, setLastResult] = useState(null); // 'right' | 'wrong' | null
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const inputRef = useRef(null);

  const pool = useMemo(() => mappings.filter((m) => m.pair && m.word), [mappings]);

  const pick = () => {
    if (pool.length === 0) return null;
    const idx = Math.floor(Math.random() * pool.length);
    return pool[idx];
  };

  const nextCard = () => {
    const p = pick();
    setCurrent(p);
    setFlipped(false);
    setAnswer("");
    setLastResult(null);
    setTimeout(() => inputRef.current?.focus(), 30);
  };

  const startSession = () => {
    setScore(0);
    setAttempts(0);
    setSeconds(0);
    setRunning(true);
    nextCard();
  };

  const submit = () => {
    if (!current) return;
    const target = current.pair;
    const clean = (s) => (s || "").trim().toLowerCase().replace(/\s+/g, "");
    const ok = clean(answer) === clean(target);
    setAttempts((a) => a + 1);
    if (ok) {
      setScore((s) => s + 1);
      setLastResult("right");
      toast.success(`+1 :: ${target}`);
    } else {
      setLastResult("wrong");
      toast.error(`answer was: ${target}`);
    }
    setFlipped(true);
  };

  const skipCard = () => {
    setAttempts((a) => a + 1);
    setLastResult("wrong");
    if (current) toast(`skipped :: ${current.pair}`);
    setFlipped(true);
  };

  const reset = () => {
    setRunning(false);
    setScore(0);
    setAttempts(0);
    setSeconds(0);
    setCurrent(null);
    setFlipped(false);
    setAnswer("");
    setLastResult(null);
  };

  useEffect(() => {
    const handler = (e) => {
      if (!running || !current) return;
      if (e.key === "Enter") {
        if (lastResult) nextCard();
        else submit();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });

  const accuracy = attempts ? Math.round((score / attempts) * 100) : 0;

  const frontFace = current?.word;
  const backFace = current?.pair;

  return (
    <div className="rise-in">
      <div className="flex items-center justify-between mb-6">
        <Link
          to="/"
          data-testid="practice-back-home"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-[#A1A1AA] hover:text-[#39FF14] transition-colors"
        >
          <ArrowLeft size={14} /> back
        </Link>
        <div className="uppercase tracking-[0.35em] text-[10px] text-[#39FF14]">
          module 01 // practice
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left: controls */}
        <div className="md:col-span-4 space-y-6">
          <div className="border-2 border-white bg-[#111111] p-6 shadow-[6px_6px_0_0_#39FF14]">
            <div className="uppercase tracking-[0.3em] text-[10px] text-[#52525B] mb-3">
              // objective
            </div>
            <div className="text-sm text-white font-bold uppercase tracking-wider">
              Word → Number
            </div>
            <div className="text-[10px] uppercase tracking-[0.25em] text-[#A1A1AA] mt-1">
              see the word, submit the pair
            </div>
            <div className="mt-4 border-2 border-[#1A1A1A] p-3 text-[11px] text-[#A1A1AA] leading-relaxed">
              Example: card shows <span className="text-white">&quot;tree&quot;</span>{" "}
              → type <span className="font-arcade text-[#39FF14]">23</span>.
            </div>
          </div>

          <div className="border-2 border-white bg-[#111111] p-6 shadow-[6px_6px_0_0_#FF00FF]">
            <div className="uppercase tracking-[0.3em] text-[10px] text-[#52525B] mb-2">
              // session
            </div>
            <Timer running={running} seconds={seconds} onTick={setSeconds} />
            <div className="grid grid-cols-3 gap-3 mt-5">
              <Stat label="score" value={score} color="#39FF14" testId="practice-score" />
              <Stat label="tried" value={attempts} color="#FFFFFF" testId="practice-attempts" />
              <Stat label="acc%" value={accuracy} color="#FF00FF" testId="practice-accuracy" />
            </div>
            <div className="mt-5 flex gap-2">
              {!running ? (
                <button
                  data-testid="practice-start-btn"
                  onClick={startSession}
                  className="brut flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#39FF14] text-black font-bold uppercase tracking-widest text-xs border-2 border-[#39FF14] shadow-[4px_4px_0_0_#FFFFFF] hover:shadow-[2px_2px_0_0_#FFFFFF] hover:translate-x-[2px] hover:translate-y-[2px] transition-transform"
                >
                  <Play size={14} /> start
                </button>
              ) : (
                <button
                  data-testid="practice-pause-btn"
                  onClick={() => setRunning(false)}
                  className="brut flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-transparent text-white font-bold uppercase tracking-widest text-xs border-2 border-white hover:bg-white hover:text-black transition-colors"
                >
                  <Pause size={14} /> pause
                </button>
              )}
              <button
                data-testid="practice-reset-btn"
                onClick={reset}
                className="brut inline-flex items-center justify-center px-4 py-3 bg-transparent text-[#FF3366] border-2 border-[#FF3366] hover:bg-[#FF3366] hover:text-black transition-colors"
                aria-label="reset"
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Right: card + input */}
        <div className="md:col-span-8">
          <div className="border-2 border-white bg-[#050505] p-6 md:p-8 shadow-[8px_8px_0_0_#FFFFFF]">
            <div className="flex items-center justify-between mb-4">
              <div className="uppercase tracking-[0.3em] text-[10px] text-[#52525B]">
                // card
              </div>
              <div className="text-[10px] uppercase tracking-[0.3em] text-[#A1A1AA]">
                {pool.length} anchors in pool
              </div>
            </div>

            <div className="flex justify-center">
              <div
                data-testid="practice-flip-card"
                onClick={() => running && current && setFlipped((f) => !f)}
                className={`flip-card w-[280px] h-[320px] ${flipped ? "flipped" : ""} ${running && current ? "cursor-pointer" : "cursor-not-allowed"}`}
              >
                <div className="flip-card-inner">
                  <div
                    className="flip-face border-4 border-white bg-[#050505]"
                    style={{ boxShadow: "8px 8px 0 0 #FF00FF" }}
                  >
                    {!current ? (
                      <div className="text-center px-6">
                        <div className="uppercase tracking-[0.3em] text-[10px] text-[#39FF14]">
                          ready
                        </div>
                        <div className="font-arcade text-6xl text-white mt-3">
                          ↳
                        </div>
                        <div className="text-[#A1A1AA] mt-3 text-xs uppercase tracking-widest">
                          press start
                        </div>
                      </div>
                    ) : (
                      <span
                        className="font-arcade text-white text-center px-4"
                        style={{ fontSize: frontFace && frontFace.length > 6 ? 60 : 96 }}
                        data-testid="practice-card-front"
                      >
                        {frontFace}
                      </span>
                    )}
                  </div>
                  <div
                    className="flip-face flip-back border-4 border-[#39FF14] bg-[#050505]"
                    style={{ boxShadow: "8px 8px 0 0 #39FF14" }}
                  >
                    <div className="text-center px-4">
                      <div className="uppercase tracking-[0.3em] text-[10px] text-[#39FF14]">
                        answer
                      </div>
                      <div
                        className="font-arcade text-[#39FF14] mt-3 text-[96px] leading-none"
                        data-testid="practice-card-back"
                      >
                        {backFace}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 max-w-md mx-auto">
              <input
                ref={inputRef}
                data-testid="practice-answer-input"
                type="text"
                inputMode="numeric"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                disabled={!running || !current || lastResult !== null}
                placeholder="type the pair (e.g. 27)..."
                className="brut w-full bg-[#050505] border-2 border-white text-white p-3 font-arcade text-2xl tracking-widest focus:outline-none focus:border-[#39FF14] focus:shadow-[4px_4px_0_0_#39FF14] transition-shadow"
              />
              <div className="mt-3 flex gap-2">
                {lastResult === null ? (
                  <>
                    <button
                      data-testid="practice-submit-btn"
                      onClick={submit}
                      disabled={!running || !current}
                      className="brut flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#39FF14] text-black font-bold uppercase tracking-widest text-xs border-2 border-[#39FF14] shadow-[4px_4px_0_0_#FFFFFF] hover:shadow-[2px_2px_0_0_#FFFFFF] hover:translate-x-[2px] hover:translate-y-[2px] transition-transform disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Check size={14} /> submit
                    </button>
                    <button
                      data-testid="practice-skip-btn"
                      onClick={skipCard}
                      disabled={!running || !current}
                      className="brut inline-flex items-center justify-center gap-2 px-4 py-3 bg-transparent text-white border-2 border-white hover:bg-white hover:text-black transition-colors text-xs uppercase tracking-widest font-bold disabled:opacity-40"
                    >
                      <X size={14} /> skip
                    </button>
                  </>
                ) : (
                  <button
                    data-testid="practice-next-btn"
                    onClick={nextCard}
                    className="brut flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#FF00FF] text-black font-bold uppercase tracking-widest text-xs border-2 border-[#FF00FF] shadow-[4px_4px_0_0_#FFFFFF] hover:shadow-[2px_2px_0_0_#FFFFFF] hover:translate-x-[2px] hover:translate-y-[2px] transition-transform"
                  >
                    <Shuffle size={14} /> next card
                  </button>
                )}
              </div>
              {lastResult && (
                <div
                  data-testid="practice-result-banner"
                  className={`mt-3 px-3 py-2 border-2 font-bold uppercase tracking-widest text-xs ${
                    lastResult === "right"
                      ? "border-[#39FF14] text-[#39FF14]"
                      : "border-[#FF3366] text-[#FF3366]"
                  }`}
                >
                  {lastResult === "right" ? ">> correct" : ">> wrong / skipped"}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, color, testId }) {
  return (
    <div className="border-2 border-white p-2 text-center bg-[#050505]">
      <div
        className="font-arcade text-2xl"
        style={{ color }}
        data-testid={testId}
      >
        {value}
      </div>
      <div className="text-[9px] uppercase tracking-[0.25em] text-[#A1A1AA]">
        {label}
      </div>
    </div>
  );
}
