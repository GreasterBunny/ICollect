"use client";

import { useState } from "react";
import Link from "next/link";
import { useBinders, useCreateBinder, useDeleteBinder } from "@/hooks/useBinders";
import { BookOpen, Plus, Trash2, Loader2, FolderOpen, Box, Star } from "lucide-react";
import type { BinderType } from "@/types";

const BINDER_TYPES: { value: BinderType; label: string; icon: React.ElementType }[] = [
  { value: "BINDER", label: "Binder", icon: BookOpen },
  { value: "DECK_BOX", label: "Deck Box", icon: Box },
  { value: "FOLDER", label: "Folder", icon: FolderOpen },
  { value: "WISHLIST", label: "Wishlist", icon: Star },
];

const COLORS = [
  "#7c5cfc", "#e87c33", "#c4a44a", "#3fbf7f",
  "#4a9eff", "#e05c72", "#8888a0", "#ffffff",
];

function BinderTypeIcon({ type }: { type: BinderType }) {
  const found = BINDER_TYPES.find((b) => b.value === type);
  const Icon = found?.icon ?? BookOpen;
  return <Icon size={18} />;
}

export function BindersClient() {
  const { data: binders, isLoading } = useBinders();
  const createBinder = useCreateBinder();
  const deleteBinder = useDeleteBinder();

  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<BinderType>("BINDER");
  const [color, setColor] = useState(COLORS[0]);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await createBinder.mutateAsync({ name, description, type, color });
    setName("");
    setDescription("");
    setType("BINDER");
    setColor(COLORS[0]);
    setShowCreate(false);
  }

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Binders</h1>
          <p className="text-sm text-zinc-500 mt-0.5">Organize your cards into collections</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#7c5cfc] hover:bg-[#6a4de8] text-white text-sm font-medium transition-all duration-200 active:scale-95"
        >
          <Plus size={14} /> New Binder
        </button>
      </div>

      {/* Binder grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-32 rounded-2xl" />
          ))}
        </div>
      ) : binders?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#7c5cfc]/10 flex items-center justify-center mb-4">
            <BookOpen size={24} className="text-[#7c5cfc]" />
          </div>
          <p className="text-zinc-300 font-medium">No binders yet</p>
          <p className="text-sm text-zinc-500 mt-1">Create a binder to organize your cards</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {binders?.map((binder) => (
            <div key={binder.id} className="group relative bg-[#141418] border border-white/[0.06] rounded-2xl p-5 hover:border-white/20 transition-all duration-200">
              <Link href={`/binders/${binder.id}`} className="block">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                  style={{ background: `${binder.color ?? COLORS[0]}20`, color: binder.color ?? COLORS[0] }}
                >
                  <BinderTypeIcon type={binder.type as BinderType} />
                </div>
                <p className="text-sm font-semibold text-white truncate">{binder.name}</p>
                {binder.description && (
                  <p className="text-xs text-zinc-500 mt-0.5 truncate">{binder.description}</p>
                )}
                <p className="text-xs text-zinc-600 mt-2">{binder._count.cards} cards</p>
              </Link>

              {confirmDelete === binder.id ? (
                <div className="absolute top-3 right-3 flex gap-1">
                  <button
                    onClick={() => { deleteBinder.mutate(binder.id); setConfirmDelete(null); }}
                    className="text-xs text-red-400 hover:text-red-300 font-medium px-1.5 py-0.5 rounded hover:bg-red-500/10"
                  >
                    Delete
                  </button>
                  <button
                    onClick={() => setConfirmDelete(null)}
                    className="text-xs text-zinc-500 hover:text-zinc-300 px-1.5 py-0.5 rounded"
                  >
                    ×
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmDelete(binder.id)}
                  className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-500/10 text-zinc-500 hover:text-red-400 transition-all"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowCreate(false)} />
          <div className="relative z-10 w-full max-w-sm bg-[#1c1c22] border border-white/[0.08] rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
              <h2 className="text-sm font-semibold text-white">New Binder</h2>
              <button onClick={() => setShowCreate(false)} className="text-zinc-400 hover:text-white text-lg leading-none">×</button>
            </div>
            <form onSubmit={handleCreate} className="px-5 py-4 space-y-4">
              <label className="block">
                <span className="text-xs text-zinc-400 mb-1 block">Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="My Binder"
                  required
                  className="w-full bg-[#141418] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#7c5cfc]/50 transition-colors"
                />
              </label>
              <label className="block">
                <span className="text-xs text-zinc-400 mb-1 block">Description (optional)</span>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#141418] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#7c5cfc]/50 transition-colors"
                />
              </label>
              <div>
                <span className="text-xs text-zinc-400 mb-2 block">Type</span>
                <div className="grid grid-cols-2 gap-2">
                  {BINDER_TYPES.map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setType(value)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-all ${
                        type === value
                          ? "border-[#7c5cfc]/50 bg-[#7c5cfc]/10 text-white"
                          : "border-white/[0.08] text-zinc-400 hover:text-white hover:border-white/20"
                      }`}
                    >
                      <Icon size={14} />
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span className="text-xs text-zinc-400 mb-2 block">Color</span>
                <div className="flex gap-2 flex-wrap">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`w-6 h-6 rounded-full transition-all ${color === c ? "ring-2 ring-white/50 ring-offset-1 ring-offset-[#1c1c22] scale-110" : "hover:scale-105"}`}
                      style={{ background: c }}
                    />
                  ))}
                </div>
              </div>
              <button
                type="submit"
                disabled={createBinder.isPending || !name.trim()}
                className="w-full py-2.5 rounded-xl bg-[#7c5cfc] hover:bg-[#6a4de8] disabled:opacity-50 text-white text-sm font-semibold transition-all flex items-center justify-center gap-2"
              >
                {createBinder.isPending ? <><Loader2 size={14} className="animate-spin" /> Creating...</> : "Create Binder"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
