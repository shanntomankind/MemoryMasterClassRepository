import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { ArrowLeft, Plus, Image as ImageIcon, Trash2, Upload, X, Search } from "lucide-react";
import { API } from "@/App";

export default function WordMap({ mappings, refetchMappings, loading }) {
  const [newPair, setNewPair] = useState("");
  const [newWord, setNewWord] = useState("");
  const [query, setQuery] = useState("");
  const [uploading, setUploading] = useState(null); // pair being uploaded

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return mappings;
    return mappings.filter(
      (m) =>
        m.pair.toLowerCase().includes(q) ||
        m.word.toLowerCase().includes(q)
    );
  }, [mappings, query]);

  const addMapping = async (e) => {
    e?.preventDefault();
    const pair = newPair.trim();
    const word = newWord.trim();
    if (!pair || !word) {
      toast.error("pair and word required");
      return;
    }
    try {
      await axios.post(`${API}/mappings`, { pair, word });
      toast.success(`saved :: ${pair} → ${word}`);
      setNewPair("");
      setNewWord("");
      refetchMappings();
    } catch (e) {
      toast.error("failed to save");
    }
  };

  const deleteMapping = async (pair) => {
    try {
      await axios.delete(`${API}/mappings/${pair}`);
      toast(`removed :: ${pair}`);
      refetchMappings();
    } catch (e) {
      toast.error("failed to delete");
    }
  };

  const clearImage = async (pair) => {
    try {
      await axios.delete(`${API}/mappings/${pair}/image`);
      toast(`image cleared :: ${pair}`);
      refetchMappings();
    } catch (e) {
      toast.error("failed to clear image");
    }
  };

  const handleImageUpload = async (pair, file) => {
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      toast.error("max 3MB");
      return;
    }
    setUploading(pair);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const dataUrl = reader.result;
        try {
          await axios.put(`${API}/mappings/${pair}/image`, { image: dataUrl });
          toast.success(`image attached :: ${pair}`);
          refetchMappings();
        } catch (e) {
          toast.error("upload failed");
        } finally {
          setUploading(null);
        }
      };
      reader.onerror = () => {
        toast.error("read failed");
        setUploading(null);
      };
      reader.readAsDataURL(file);
    } catch (e) {
      setUploading(null);
      toast.error("upload failed");
    }
  };

  return (
    <div className="rise-in">
      <div className="flex items-center justify-between mb-6">
        <Link
          to="/"
          data-testid="wordmap-back-home"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-[#A1A1AA] hover:text-[#39FF14] transition-colors"
        >
          <ArrowLeft size={14} /> back
        </Link>
        <div className="uppercase tracking-[0.35em] text-[10px] text-[#00FFFF]">
          module 03 // word_map
        </div>
      </div>

      {/* Add form */}
      <form
        onSubmit={addMapping}
        className="border-2 border-white bg-[#111111] p-6 shadow-[6px_6px_0_0_#00FFFF] mb-8"
      >
        <div className="uppercase tracking-[0.3em] text-[10px] text-[#52525B] mb-3">
          // new anchor
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-3">
            <label className="text-[10px] uppercase tracking-[0.25em] text-[#A1A1AA]">
              pair
            </label>
            <input
              data-testid="wordmap-new-pair"
              value={newPair}
              onChange={(e) => setNewPair(e.target.value)}
              placeholder="e.g. 42"
              maxLength={6}
              className="brut w-full mt-2 bg-[#050505] border-2 border-white text-white p-3 font-arcade text-2xl focus:outline-none focus:border-[#39FF14] focus:shadow-[4px_4px_0_0_#39FF14] transition-shadow"
            />
          </div>
          <div className="md:col-span-7">
            <label className="text-[10px] uppercase tracking-[0.25em] text-[#A1A1AA]">
              word
            </label>
            <input
              data-testid="wordmap-new-word"
              value={newWord}
              onChange={(e) => setNewWord(e.target.value)}
              placeholder="mnemonic anchor word"
              className="brut w-full mt-2 bg-[#050505] border-2 border-white text-white p-3 font-mono focus:outline-none focus:border-[#39FF14] focus:shadow-[4px_4px_0_0_#39FF14] transition-shadow"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              data-testid="wordmap-add-btn"
              className="brut w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#39FF14] text-black font-bold uppercase tracking-widest text-xs border-2 border-[#39FF14] shadow-[4px_4px_0_0_#FFFFFF] hover:shadow-[2px_2px_0_0_#FFFFFF] hover:translate-x-[2px] hover:translate-y-[2px] transition-transform"
            >
              <Plus size={14} /> add
            </button>
          </div>
        </div>
      </form>

      {/* Search */}
      <div className="flex items-center gap-3 mb-6 border-2 border-white bg-[#050505] p-3">
        <Search size={16} className="text-[#39FF14]" />
        <input
          data-testid="wordmap-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="search pairs or words..."
          className="flex-1 bg-transparent focus:outline-none text-white placeholder:text-[#52525B] font-mono"
        />
        <div className="text-[10px] uppercase tracking-[0.3em] text-[#A1A1AA]">
          {filtered.length} / {mappings.length}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="text-[#A1A1AA] font-arcade text-2xl">loading...</div>
      ) : filtered.length === 0 ? (
        <div className="border-2 border-white bg-[#111111] p-10 text-center">
          <div className="font-arcade text-[#FF00FF] text-4xl">∅</div>
          <div className="mt-3 uppercase tracking-[0.3em] text-xs text-[#A1A1AA]">
            no anchors
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((m) => (
            <MappingCard
              key={m.pair}
              mapping={m}
              onDelete={() => deleteMapping(m.pair)}
              onClearImage={() => clearImage(m.pair)}
              onUpload={(file) => handleImageUpload(m.pair, file)}
              uploading={uploading === m.pair}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function MappingCard({ mapping, onDelete, onClearImage, onUpload, uploading }) {
  const fileRef = useRef(null);
  const { pair, word, image } = mapping;

  return (
    <div
      className="border-2 border-white bg-[#050505] p-4 relative group hover:-translate-y-1 transition-transform"
      style={{ boxShadow: "4px 4px 0 0 #FFFFFF" }}
      data-testid={`mapping-card-${pair}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="font-arcade text-[#39FF14] text-4xl leading-none">
            {pair}
          </div>
          <div className="mt-2 font-mono text-white text-base break-words">
            {word}
          </div>
        </div>
        <button
          onClick={onDelete}
          data-testid={`mapping-delete-${pair}`}
          className="opacity-0 group-hover:opacity-100 transition-opacity text-[#FF3366] hover:bg-[#FF3366] hover:text-black border-2 border-[#FF3366] p-1"
          aria-label="delete"
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div className="mt-4 border-2 border-[#1A1A1A] bg-[#111111] aspect-square flex items-center justify-center overflow-hidden relative">
        {image ? (
          <>
            <img
              src={image}
              alt={word}
              className="w-full h-full object-cover"
              style={{ filter: "contrast(115%) saturate(95%)" }}
            />
            <button
              onClick={onClearImage}
              data-testid={`mapping-clear-image-${pair}`}
              className="absolute top-1 right-1 bg-[#050505] text-white border-2 border-white p-1 opacity-0 group-hover:opacity-100 hover:bg-white hover:text-black transition-colors"
              aria-label="clear image"
            >
              <X size={12} />
            </button>
          </>
        ) : (
          <div className="text-center px-3 py-6">
            <ImageIcon size={22} className="text-[#52525B] mx-auto" />
            <div className="mt-2 text-[9px] uppercase tracking-[0.25em] text-[#52525B]">
              no image
            </div>
          </div>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        data-testid={`mapping-file-input-${pair}`}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onUpload(f);
          e.target.value = "";
        }}
      />
      <button
        onClick={() => fileRef.current?.click()}
        disabled={uploading}
        data-testid={`mapping-upload-btn-${pair}`}
        className="brut mt-3 w-full inline-flex items-center justify-center gap-2 px-3 py-2 bg-transparent text-white border-2 border-white hover:bg-[#FF00FF] hover:text-black hover:border-[#FF00FF] transition-colors text-[10px] uppercase tracking-[0.25em] font-bold disabled:opacity-40"
      >
        <Upload size={12} />
        {uploading ? "uploading..." : image ? "replace image" : "upload image"}
      </button>
    </div>
  );
}
