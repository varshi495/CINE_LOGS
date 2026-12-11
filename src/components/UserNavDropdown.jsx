import React, { useState, useEffect, useRef } from 'react';
import { User, BarChart3, Settings, LogOut } from 'lucide-react';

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
        className="flex items-center gap-2 bg-[#242C34] hover:bg-[#2C3440] pl-1.5 pr-3 py-1 rounded-full border border-[#2C3440] transition-colors"
      >
        <img
          src={user.avatar}
          alt={user.name}
          className="w-7 h-7 rounded-full object-cover bg-[#14181C]"
        />
        <span className="text-xs font-bold text-white hidden sm:inline max-w-[100px] truncate">
          {user.username}
        </span>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-56 bg-[#1C2228] border border-[#2C3440] rounded-xl shadow-2xl py-2 z-50">
          <div className="px-4 py-2.5 border-b border-[#2C3440]">
            <p className="text-sm font-bold text-white truncate">{user.name}</p>
            <p className="text-xs text-[#678] truncate">@{user.username}</p>
          </div>
          <button
            onClick={() => { setOpen(false); onNavigate('profile'); }}
            className="w-full text-left px-4 py-2 text-xs font-semibold text-[#E1E7EF] hover:bg-[#242C34] hover:text-[#00E054] flex items-center gap-2.5"
          >
            <User size={14} /> Profile & Watchlist
          </button>
          <button
            onClick={() => { setOpen(false); onNavigate('stats'); }}
            className="w-full text-left px-4 py-2 text-xs font-semibold text-[#E1E7EF] hover:bg-[#242C34] hover:text-[#00E054] flex items-center gap-2.5"
          >
            <BarChart3 size={14} /> Film Statistics
          </button>
          <button
            onClick={() => { setOpen(false); onOpenSettings(); }}
            className="w-full text-left px-4 py-2 text-xs font-semibold text-[#E1E7EF] hover:bg-[#242C34] flex items-center gap-2.5"
          >
            <Settings size={14} /> API & Settings
          </button>
          <div className="border-t border-[#2C3440] mt-1 pt-1">
            <button
              onClick={() => { setOpen(false); onLogout(); }}
              className="w-full text-left px-4 py-2 text-xs font-bold text-rose-400 hover:bg-rose-500/10 flex items-center gap-2.5"
            >
              <LogOut size={14} /> Log Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
