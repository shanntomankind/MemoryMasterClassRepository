import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Brain, Layers, Map, Timer, Sparkles, ArrowUpRight } from "lucide-react";

export default function Home({ mappings, loading }) {
  const stats = useMemo(() => {
    const total = mappings.length;
    const withImage = mappings.filter((m) => !!m.image).length;
    return { total, withImage };
  }, [mappings]);

  return (
    <div>
      {/* Hero */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8">
        <div className="md:col-span-8 rise-in">
          <div className="uppercase tracking-[0.35em] text-[10px] text-[#39FF14] mb-4">
            [ BLANNDANON.INSTITUTE // SESSION.LIVE ]
          </div>
          <h1 className="font-display font-black uppercase leading-[0.9] tracking-tighter text-5xl sm:text-7xl md:text-[92px]">
            blanndanon&apos;s
            <br />
            <span className="text-[#39FF14]">memory</span> <span className="text-[#FF00FF]">master</span>
            <br />
            class.
          </h1>
          <p className="mt-8 text-[#A1A1AA] max-w-xl text-sm md:text-base leading-relaxed">
            A brutalist drill-ground for the Major/Peg mnemonic method. Flip
            cards, spit back sequences, mount images to memory anchors. No
            pastel gradients. Only reps.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              to="/practice"
              data-testid="hero-start-practice"
              className="brut inline-flex items-center gap-2 px-6 py-3 bg-[#39FF14] text-black font-bold uppercase tracking-widest text-sm border-2 border-[#39FF14] shadow-[6px_6px_0_0_#FFFFFF] hover:shadow-[3px_3px_0_0_#FFFFFF] hover:translate-x-[3px] hover:translate-y-[3px] transition-transform"
            >
              Start Drill <ArrowUpRight size={16} />
            </Link>
            <Link
              to="/wordmap"
              data-testid="hero-open-map"
              className="brut inline-flex items-center gap-2 px-6 py-3 bg-transparent text-white font-bold uppercase tracking-widest text-sm border-2 border-white shadow-[6px_6px_0_0_#FF00FF] hover:shadow-[3px_3px_0_0_#FF00FF] hover:translate-x-[3px] hover:translate-y-[3px] transition-transform"
            >
              Edit Word Map
            </Link>
          </div>
        </div>

        <div className="md:col-span-4 rise-in" style={{ animationDelay: "120ms" }}>
          <div className="border-2 border-white bg-[#111111] p-6 shadow-[8px_8px_0_0_#39FF14]">
            <div className="uppercase tracking-[0.3em] text-[10px] text-[#52525B] mb-3">
              // status
            </div>
            <div className="font-arcade text-[#39FF14] text-6xl leading-none">
              {loading ? "..." : String(stats.total).padStart(3, "0")}
            </div>
            <div className="text-xs uppercase tracking-widest text-[#A1A1AA] mt-1">
              anchors indexed
            </div>
            <div className="h-px bg-[#1A1A1A] my-5" />
            <div className="flex items-baseline gap-3">
              <span className="font-arcade text-[#FF00FF] text-3xl">
                {loading ? "..." : String(stats.withImage).padStart(2, "0")}
              </span>
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#A1A1AA]">
                visualised
              </span>
            </div>
            <div className="h-px bg-[#1A1A1A] my-5" />
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-[#A1A1AA]">
              <span className="w-2 h-2 bg-[#39FF14] crt-blink" />
              db.online
            </div>
          </div>
        </div>
      </section>

      {/* Modes */}
      <section className="mt-16">
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="uppercase tracking-[0.3em] text-[10px] text-[#39FF14]">
              // modes
            </div>
            <h2 className="font-display font-bold uppercase tracking-tight text-3xl sm:text-4xl mt-2">
              Pick your drill
            </h2>
          </div>
          <div className="hidden md:block text-[10px] uppercase tracking-[0.3em] text-[#52525B]">
            ↳ 3 modules
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <ModeCard
            to="/practice"
            testId="mode-card-practice"
            index="01"
            icon={<Brain size={22} />}
            title="Practice"
            colspan="md:col-span-7"
            accent="#39FF14"
            description="Flip. Recall. Score. Choose direction: pair→word or word→pair. Live session timer."
          />
          <ModeCard
            to="/sequence"
            testId="mode-card-sequence"
            index="02"
            icon={<Layers size={22} />}
            title="Sequence"
            colspan="md:col-span-5"
            accent="#FF00FF"
            description="Grow a chain of pairs. Type it back verbatim. Personal highscore burns to disk."
          />
          <ModeCard
            to="/wordmap"
            testId="mode-card-wordmap"
            index="03"
            icon={<Map size={22} />}
            title="Word Map"
            colspan="md:col-span-12"
            accent="#00FFFF"
            description="Author your peg dictionary. Upload an image per anchor so it burns into the visual cortex."
          />
        </div>
      </section>

      {/* Info strip */}
      <section className="mt-16 border-2 border-white bg-[#111111] p-6 md:p-8 shadow-[6px_6px_0_0_#FFFFFF] grid grid-cols-1 md:grid-cols-3 gap-6">
        <InfoTile
          icon={<Timer size={18} />}
          label="live timer"
          text="Every drill runs a stopwatch. Track pace, not just accuracy."
        />
        <InfoTile
          icon={<Sparkles size={18} />}
          label="image anchors"
          text="Attach an image to any pair. Visual memory > verbal repetition."
        />
        <InfoTile
          icon={<Brain size={18} />}
          label="shared state"
          text="No accounts. Your map + highscores persist across devices."
        />
      </section>
    </div>
  );
}

function ModeCard({ to, testId, index, icon, title, description, colspan, accent }) {
  return (
    <Link
      to={to}
      data-testid={testId}
      className={`${colspan} group block border-2 border-white bg-[#050505] p-6 md:p-8 relative overflow-hidden hover:-translate-y-1 transition-transform`}
      style={{ boxShadow: `6px 6px 0 0 ${accent}` }}
    >
      <div className="flex items-start justify-between">
        <div className="font-arcade text-4xl" style={{ color: accent }}>
          {index}
        </div>
        <div
          className="border-2 p-2"
          style={{ borderColor: accent, color: accent }}
        >
          {icon}
        </div>
      </div>
      <div className="mt-8 font-display font-black uppercase tracking-tight text-3xl md:text-4xl">
        {title}
      </div>
      <div className="mt-3 text-[#A1A1AA] text-sm max-w-md">{description}</div>
      <div className="mt-6 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-white group-hover:text-[color:inherit]" style={{ color: accent }}>
        Enter module <ArrowUpRight size={14} />
      </div>
    </Link>
  );
}

function InfoTile({ icon, label, text }) {
  return (
    <div className="flex gap-4 items-start">
      <div className="border-2 border-[#39FF14] text-[#39FF14] p-2">{icon}</div>
      <div>
        <div className="uppercase tracking-[0.3em] text-[10px] text-[#39FF14]">
          {label}
        </div>
        <div className="text-sm text-[#A1A1AA] mt-1">{text}</div>
      </div>
    </div>
  );
}
