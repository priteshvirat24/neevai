"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function Sidebar() {
  const pathname = usePathname();
  const [userName, setUserName] = useState("User");
  
  useEffect(() => {
    const savedName = localStorage.getItem("neevai_user_name");
    if (savedName) setUserName(savedName);
  }, []);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUserName(e.target.value);
    localStorage.setItem("neevai_user_name", e.target.value);
  };

  const navLinks = [
    { name: "Overview", href: "/", icon: "🧱" },
    { name: "Projects", href: "/", icon: "📁" },
    { name: "New Analysis", href: "/analysis/new", icon: "➕" },
    { name: "Specifications", href: "#", icon: "📄" },
    { name: "Building Codes", href: "/building-codes", icon: "📚" },
  ];

  return (
    <aside className="w-[260px] bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 h-screen overflow-y-auto">
      <div>
        <div className="p-6 pb-2">
           <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center shadow-inner ring-4 ring-blue-100">
                 <span className="text-white font-black text-sm">N</span>
              </div>
              <span className="text-xl font-semibold text-slate-800 tracking-tight">Neev AI</span>
           </Link>
        </div>

        <nav className="px-4 py-6 space-y-1">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link 
                key={link.name} 
                href={link.href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${isActive ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'}`}
              >
                <span className="text-lg grayscale">{link.icon}</span>
                {link.name}
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-100 space-y-2">

        <div className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 rounded-lg border border-slate-100 mt-2">
           <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-xs shadow-sm">
                 {userName.charAt(0).toUpperCase()}
              </div>
              <div className="flex flex-col">
                 <input 
                   type="text" 
                   value={userName} 
                   onChange={handleNameChange} 
                   className="bg-transparent text-sm font-semibold text-slate-800 outline-none w-28 truncate"
                 />
                 <span className="text-xs text-slate-400">Personal Account</span>
              </div>
           </div>
        </div>
      </div>
    </aside>
  );
}
