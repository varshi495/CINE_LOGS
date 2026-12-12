import React, { useState, useEffect, useRef } from 'react';
import { User, BarChart3, Settings, LogOut, ChevronDown } from 'lucide-react';

export function UserNavDropdown({ user, onNavigate, onOpenSettings, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 bg-[#2C3440]/70 hover:bg-[#2C3440] pl-1 pr-2.5 py-1 rounded-[4px] border border-white/10 transition-colors cursor-pointer"
      >
        <img
          src={user.avatar}
          alt={user.name}
          className="w-6 h-6 rounded-[3px] object-cover bg-[#14181C]"
        />
        <span className="text-[11px] font-bold uppercase tracking-wider text-white hidden sm:inline max-w-[100px] truncate">
          {user.username}
        </span>
        <ChevronDown size={12} className="text-[#9AB]" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-52 bg-[#2C3440] border border-[#445566] rounded-[4px] shadow-2xl py-1.5 z-50 animate-fade-up">
          <div className="px-3.5 py-2 border-b border-[#445566]/60">
            <p className="text-xs font-bold text-white truncate">{user.name}</p>
            <p className="text-[11px] text-[#9AB] truncate">@{user.username}</p>
          </div>
          <button
            onClick={() => { setOpen(false); onNavigate('profile'); }}
            className="w-full text-left px-3.5 py-2 text-xs font-semibold text-[#DDE4EC] hover:bg-[#445566]/50 hover:text-[#00E054] flex items-center gap-2.5 cursor-pointer"
          >
            <User size={13} /> Profile & Watchlist
          </button>
          <button
            onClick={() => { setOpen(false); onNavigate('profile:stats'); }}
            className="w-full text-left px-3.5 py-2 text-xs font-semibold text-[#DDE4EC] hover:bg-[#445566]/50 hover:text-[#00E054] flex items-center gap-2.5 cursor-pointer"
          >
            <BarChart3 size={13} /> Stats
          </button>
          <button
            onClick={() => { setOpen(false); onOpenSettings(); }}
            className="w-full text-left px-3.5 py-2 text-xs font-semibold text-[#DDE4EC] hover:bg-[#445566]/50 flex items-center gap-2.5 cursor-pointer"
          >
            <Settings size={13} /> Settings
          </button>
          <div className="border-t border-[#445566]/60 mt-1 pt-1">
            <button
              onClick={() => { setOpen(false); onLogout(); }}
              className="w-full text-left px-3.5 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/15 flex items-center gap-2.5 cursor-pointer"
            >
              <LogOut size={13} /> Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
