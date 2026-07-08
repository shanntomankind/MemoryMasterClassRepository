import { useEffect, useMemo, useState, useRef } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { Play, RotateCcw, Eye, EyeOff, ArrowLeft, Check, Plus, Trash2 } from "lucide-react";
import { API } from "@/App";
import Timer from "@/components/Timer";

export default function Sequence({ mappings }) {
  const [sequence, setSequence] = useState([]); // array of pair strings
  const [showing, setShowing] = useState(false);
  const [answer, setAnswer] = useState("");
  const [highscore, setHighscore] = useState(0);
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [phase, setPhase] = useState("idle"); // idle | building | answering | result
  const [result, setResult] = useState(null); // {ok, correct, given}
  const inputRef = useRef(null);

  const pool = useMemo(() => mappings.filter((m) => m.pair && m.word), [mappings]);

  useEffect(() => {
    axios
      .get(`${API}/highscore/sequence`)
      .then((res) => setHighscore(res.data?.length || 0))
      .catch(() => {});
  }, []);

  const startNew = () => {
    setSequence([]);
    setShowing(false);
    setAnswer("");
    setResult(null);
    setSeconds(0);
    setRunning(true);
    setPhase("building");
  };

  const revealNext = () => {
    if (pool.length === 0) {
      toast.error("no mappings available");
      return;
    }
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setSequence((prev) => [...prev, pick.pair]);
    setShowing(true);
  };

  const hide = () => setShowing(false);

  const startAnswering = () => {
    setShowing(false);
    setPhase("answering");
    setTimeout(() => inputRef.current?.focus(), 30);
  };

  const submitAnswer = async () => {
    const correct = sequence.join("");
    const clean = (s) => (s || "").replace(/\s+/g, "").trim();
    const ok = clean(answer) === correct;
    setResult({ ok, correct, given: clean(answer) });
    setPhase("result");
    setRunning(false);
    if (ok && sequence.length > highscore) {
      try {
        const res = await axios.post(`${API}/highscore`, {
          mode: "sequence",
          length: sequence.length,
        });
        setHighscore(res.data.length);
        toast.success(`NEW HIGHSCORE :: ${sequence.length}`);
      } catch (e) {
        toast.error("failed to save highscore");
      }
    } else if (ok) {
      toast.success(`correct :: length ${sequence.length}`);
    } else {
      toast.error(`wrong :: expected ${correct}`);
    }
  };

  const reset = () => {
    setSequence([]);
    setShowing(false);
    setAnswer("");
    setResult(null);
    setSeconds(0);
    setRunning(false);
    setPhase("idle");
  };

  const currentPair = showing && sequence.length > 0 ? sequence[sequence.length - 1] : null;

  return (
    <div className="rise-in">
      <div className="flex items-center justify-between mb-6">
        <Link
          to="/"
          data-testid="sequence-back-home"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-[#A1A1AA] hover:text-[#39FF14] transition-colors"
        >
          <ArrowLeft size={14} /> back
        </Link>
        <div className="uppercase tracking-[0.35em] text-[10px] text-[#FF00FF]">
          module 02 // sequence
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left panel */}
        <div className="md:col-span-4 space-y-6">
          <div className="border-2 border-white bg-[#111111] p-6 shadow-[6px_6px_0_0_#FF00FF]">
            <div className="uppercase tracking-[0.3em] text-[10px] text-[#52525B] mb-2">
              // stopwatch
            </div>
            <Timer running={running} seconds={seconds} onTick={setSeconds} />
            <div className="grid grid-cols-2 gap-3 mt-5">
              <Stat testId="sequence-length" label="length" value={sequence.length} color="#FF00FF" />
              <Stat testId="sequence-highscore" label="best" value={highscore} color="#39FF14" />
            </div>
            <div className="mt-5 flex gap-2">
              <button
                data-testid="sequence-start-btn"
                onClick={startNew}
                className="brut flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#FF00FF] text-black font-bold uppercase tracking-widest text-xs border-2 border-[#FF00FF] shadow-[4px_4px_0_0_#FFFFFF] hover:shadow-[2px_2px_0_0_#FFFFFF] hover:translate-x-[2px] hover:translate-y-[2px] transition-transform"
              >
                <Play size={14} /> new run
              </button>
              <button
                data-testid="sequence-reset-btn"
                onClick={reset}
                className="brut inline-flex items-center justify-center px-4 py-3 bg-transparent text-[#FF3366] border-2 border-[#FF3366] hover:bg-[#FF3366] hover:text-black transition-colors"
                aria-label="reset"
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>

          <div className="border-2 border-white bg-[#111111] p-6">
            <div className="uppercase tracking-[0.3em] text-[10px] text-[#39FF14] mb-3">
              // rules
            </div>
            <ol className="text-xs text-[#A1A1AA] leading-relaxed space-y-2 list-decimal list-inside">
              <li>Press <span className="text-white">new run</span> to start.</li>
              <li>Tap the card to reveal a random pair.</li>
              <li>Hide it. Tap again to add the next pair.</li>
              <li>When ready, press <span className="text-white">recall</span> and type the whole chain (e.g. <span className="font-arcade text-[#39FF14]">1123</span>).</li>
            </ol>
          </div>
        </div>

        {/* Right panel */}
        <div className="md:col-span-8">
          <div className="border-2 border-white bg-[#050505] p-6 md:p-8 shadow-[8px_8px_0_0_#FF00FF]">
            <div className="flex items-center justify-between mb-4">
              <div className="uppercase tracking-[0.3em] text-[10px] text-[#52525B]">
                // chain
              </div>
              <div className="text-[10px] uppercase tracking-[0.3em] text-[#A1A1AA]">
                {phase.toUpperCase()}
              </div>
            </div>

            {/* Big card */}
            <div className="flex justify-center">
              <div
                data-testid="sequence-card"
                onClick={() => {
                  if (phase !== "building") return;
                  if (showing) hide();
                  else revealNext();
                }}
                className={`w-[300px] h-[320px] border-4 flex items-center justify-center transition-transform ${
                  phase === "building" ? "cursor-pointer hover:-translate-y-1" : "cursor-not-allowed"
                }`}
                style={{
                  borderColor: showing ? "#39FF14" : "#FFFFFF",
                  boxShadow: showing ? "8px 8px 0 0 #39FF14" : "8px 8px 0 0 #FF00FF",
                }}
              >
                {currentPair ? (
                  <span className="font-arcade text-[#39FF14] text-[128px] leading-none" data-testid="sequence-card-value">
                    {currentPair}
                  </span>
                ) : (
                  <div className="text-center px-6">
                    <div className="uppercase tracking-[0.3em] text-[10px] text-[#FF00FF]">
                      {phase === "idle" ? "waiting" : "hidden"}
                    </div>
                    <div className="font-arcade text-white text-6xl mt-2">
                      {phase === "building" ? "TAP" : "—"}
                    </div>
                    <div className="text-[#A1A1AA] mt-3 text-xs uppercase tracking-widest">
                      {phase === "building"
                        ? "reveal / hide"
                        : phase === "idle"
                          ? "press new run"
                          : "recall mode"}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Sequence dots */}
            {sequence.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2 justify-center">
                {sequence.map((p, i) => (
                  <div
                    key={i}
                    className="border-2 border-[#1A1A1A] px-3 py-1 text-xs font-arcade text-[#52525B]"
                    data-testid={`sequence-dot-${i}`}
                  >
                    {phase === "answering" ? "??" : phase === "result" ? p : "•"}
                  </div>
                ))}
              </div>
            )}

            {/* Controls */}
            <div className="mt-6 flex flex-wrap gap-2 justify-center">
              {phase === "building" && (
                <>
                  <button
                    data-testid="sequence-toggle-btn"
                    onClick={() => (showing ? hide() : revealNext())}
                    className="brut inline-flex items-center gap-2 px-4 py-3 bg-transparent text-white border-2 border-white hover:bg-white hover:text-black font-bold uppercase tracking-widest text-xs transition-colors"
                  >
                    {showing ? <><EyeOff size={14}/> hide</> : <><Eye size={14}/> reveal next</>}
                  </button>
                  <button
                    data-testid="sequence-done-btn"
                    onClick={startAnswering}
                    disabled={sequence.length === 0}
                    className="brut inline-flex items-center gap-2 px-4 py-3 bg-[#39FF14] text-black font-bold uppercase tracking-widest text-xs border-2 border-[#39FF14] shadow-[4px_4px_0_0_#FFFFFF] hover:shadow-[2px_2px_0_0_#FFFFFF] hover:translate-x-[2px] hover:translate-y-[2px] transition-transform disabled:opacity-40"
                  >
                    <Check size={14} /> recall
                  </button>
                </>
              )}
            </div>

            {(phase === "answering" || phase === "result") && (
              <div className="mt-6 max-w-lg mx-auto">
                <input
                  ref={inputRef}
                  data-testid="sequence-answer-input"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  disabled={phase === "result"}
                  placeholder="type the full chain (digits only)..."
                  onKeyDown={(e) => e.key === "Enter" && phase === "answering" && submitAnswer()}
                  className="brut w-full bg-[#050505] border-2 border-white text-white p-3 font-arcade text-2xl tracking-widest focus:outline-none focus:border-[#39FF14] focus:shadow-[4px_4px_0_0_#39FF14] transition-shadow"
                />
                {phase === "answering" && (
                  <button
                    data-testid="sequence-submit-btn"
                    onClick={submitAnswer}
                    className="brut mt-3 w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#39FF14] text-black font-bold uppercase tracking-widest text-xs border-2 border-[#39FF14] shadow-[4px_4px_0_0_#FFFFFF] hover:shadow-[2px_2px_0_0_#FFFFFF] hover:translate-x-[2px] hover:translate-y-[2px] transition-transform"
                  >
                    <Check size={14} /> submit
                  </button>
                )}
                {phase === "result" && result && (
                  <div
                    data-testid="sequence-result-banner"
                    className={`mt-4 border-2 p-4 ${
                      result.ok ? "border-[#39FF14]" : "border-[#FF3366]"
                    }`}
                  >
                    <div
                      className={`uppercase tracking-[0.3em] text-[10px] ${
                        result.ok ? "text-[#39FF14]" : "text-[#FF3366]"
                      }`}
                    >
                      {result.ok ? ">> chain accepted" : ">> chain broken"}
                    </div>
                    <div className="mt-2 font-arcade text-white text-lg break-all">
                      correct: <span className="text-[#39FF14]">{result.correct}</span>
                    </div>
                    <div className="font-arcade text-white text-lg break-all">
                      you: <span className={result.ok ? "text-[#39FF14]" : "text-[#FF3366]"}>{result.given || "∅"}</span>
                    </div>
                    <button
                      data-testid="sequence-again-btn"
                      onClick={startNew}
                      className="brut mt-4 inline-flex items-center gap-2 px-4 py-2 bg-[#FF00FF] text-black font-bold uppercase tracking-widest text-xs border-2 border-[#FF00FF] hover:translate-x-[2px] hover:translate-y-[2px] transition-transform"
                    >
                      <Plus size={14}/> new run
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, color, testId }) {
  return (
    <div className="border-2 border-white p-2 text-center bg-[#050505]">
      <div className="font-arcade text-2xl" style={{ color }} data-testid={testId}>
        {value}
      </div>
      <div className="text-[9px] uppercase tracking-[0.25em] text-[#A1A1AA]">
        {label}
      </div>
    </div>
  );
}
