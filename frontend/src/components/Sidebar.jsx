import { NavLink } from "react-router-dom";
import {
  FileText, LayoutDashboard, LogOut, MessageCircle, Mic, Map,
  Settings, Compass,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/", label: "Home", icon: LayoutDashboard, end: true },
  { to: "/chat", label: "Career Quest", icon: Compass },
  { to: "/resumes", label: "Resume Review", icon: FileText },
  { to: "/interview", label: "Mock Interview", icon: Mic },
  { to: "/chat", label: "Career Chat", icon: MessageCircle },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const initial = (user?.full_name || "?").trim().charAt(0).toUpperCase();

  return (
    <aside className="flex shrink-0 flex-col border-r border-[#E7E2F1] bg-[#FBF8FF] text-[#111B3B] md:h-screen md:w-[280px] md:justify-between">
      <div>
        <div className="flex items-center justify-between px-5 py-5">
          <img src="/pathfinder-logo.svg" alt="Pathfinder" className="h-[62px] w-auto max-w-[220px] object-contain object-left" />
          <button onClick={logout} aria-label="Sign out" className="rounded-lg p-2 text-[#60708C] hover:bg-[#F0F3FA] md:hidden"><LogOut size={18} /></button>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:mt-7 md:flex-col md:overflow-visible md:px-4 md:pb-0">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={label} to={to} end={end} className={({ isActive }) =>
              `flex shrink-0 items-center gap-3 rounded-xl px-4 py-3.5 text-[15px] font-semibold transition-colors ${
                isActive ? "bg-[#E2E6FF] text-[#104CF5]" : "text-[#182342] hover:bg-[#F0EDFA]"
              }`
            }>
              <Icon size={21} strokeWidth={2} />{label}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="mt-4 border-t border-[#E7E2F1] px-4 py-4">
        <div className="mb-3 flex items-center gap-3">
          <Settings size={21} className="text-[#182342]" />
          <span className="text-[15px] font-semibold">Settings</span>
        </div>
        <div className="flex items-center gap-3 border-t border-[#E7E2F1] pt-4">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#174BFF] text-sm font-semibold text-white">{initial}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user?.full_name}</p>
            <p className="truncate text-xs text-[#71809A]">{user?.email}</p>
          </div>
          <button onClick={logout} aria-label="Sign out" className="rounded-lg p-2 text-[#71809A] hover:bg-[#F0F3FA] hover:text-[#17243A]"><LogOut size={17} /></button>
        </div>
      </div>
    </aside>
  );
}
