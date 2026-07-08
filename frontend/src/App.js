import { useEffect, useState } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { Toaster, toast } from "sonner";
import Home from "@/pages/Home";
import Practice from "@/pages/Practice";
import Sequence from "@/pages/Sequence";
import WordMap from "@/pages/WordMap";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

function Shell({ children }) {
  return (
    <div className="min-h-screen bg-[#050505] text-white font-mono relative overflow-x-hidden">
      {/* CRT scanlines overlay */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-40"
        style={{
          background:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 3px)",
        }}
      />
      {/* Grain */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-30 opacity-[0.04] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence baseFrequency='0.9' numOctaves='2'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
        }}
      />
      <Header />
      <main className="relative z-10 max-w-7xl mx-auto px-6 md:px-10 pt-24 pb-16">
        {children}
      </main>
      <Toaster
        theme="dark"
        toastOptions={{
          style: {
            background: "#050505",
            color: "#39FF14",
            border: "2px solid #39FF14",
            borderRadius: 0,
            fontFamily: "'IBM Plex Mono', monospace",
            boxShadow: "4px 4px 0 0 #FF00FF",
          },
        }}
      />
    </div>
  );
}

function Header() {
  const navigate = useNavigate();
  return (
    <header className="fixed top-0 left-0 w-full bg-[#050505] border-b-4 border-white z-50 px-6 md:px-10 py-4 flex justify-between items-center">
      <button
        data-testid="header-logo"
        onClick={() => navigate("/")}
        className="flex items-center gap-3 group"
      >
        <div className="w-8 h-8 border-2 border-[#39FF14] flex items-center justify-center bg-[#050505] group-hover:bg-[#39FF14] transition-colors">
          <span className="text-[#39FF14] group-hover:text-black font-black text-lg leading-none">
            β
          </span>
        </div>
        <span className="font-black uppercase tracking-tighter text-lg md:text-xl">
          BLANNDANON&apos;S<span className="text-[#39FF14]">.MASTER_CLASS</span>
        </span>
      </button>
      <nav className="hidden md:flex items-center gap-1 text-xs uppercase tracking-[0.2em]">
        <Link
          to="/practice"
          data-testid="nav-practice"
          className="px-3 py-2 hover:text-[#39FF14] transition-colors"
        >
          Practice
        </Link>
        <span className="text-[#52525B]">/</span>
        <Link
          to="/sequence"
          data-testid="nav-sequence"
          className="px-3 py-2 hover:text-[#39FF14] transition-colors"
        >
          Sequence
        </Link>
        <span className="text-[#52525B]">/</span>
        <Link
          to="/wordmap"
          data-testid="nav-wordmap"
          className="px-3 py-2 hover:text-[#39FF14] transition-colors"
        >
          Word_Map
        </Link>
      </nav>
    </header>
  );
}

function App() {
  const [mappings, setMappings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMappings = async () => {
    try {
      const res = await axios.get(`${API}/mappings`);
      setMappings(res.data || []);
    } catch (e) {
      toast.error("failed to load mappings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMappings();
  }, []);

  const shared = { mappings, refetchMappings: fetchMappings, loading };

  return (
    <div className="App">
      <BrowserRouter>
        <Shell>
          <Routes>
            <Route path="/" element={<Home {...shared} />} />
            <Route path="/practice" element={<Practice {...shared} />} />
            <Route path="/sequence" element={<Sequence {...shared} />} />
            <Route path="/wordmap" element={<WordMap {...shared} />} />
          </Routes>
        </Shell>
      </BrowserRouter>
    </div>
  );
}

export default App;
