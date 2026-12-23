import { NavLink } from "react-router-dom";
import { FileText, LayoutDashboard, LogOut, MessageCircle, Mic } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/", label: "Home", icon: LayoutDashboard, end: true },
  { to: "/resumes", label: "Resume Review", icon: FileText },
  { to: "/interview", label: "Mock Interview", icon: Mic },
  { to: "/chat", label: "Career Chat", icon: MessageCircle },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const initial = (user?.full_name || "?").trim().charAt(0).toUpperCase();

  return (
    <aside className="flex shrink-0 flex-col border-r border-[#E8EAF2] bg-[#FFFDFE] text-[#17243A] md:h-screen md:w-[258px] md:justify-between">
      <div>
        <div className="flex items-center justify-between px-5 py-5">
          <img src="/pathfinder-logo.svg" alt="Pathfinder Career Quest" className="h-[58px] w-auto max-w-[205px] object-contain object-left" />
          <button onClick={logout} aria-label="Sign out" className="rounded-lg p-2 text-[#60708C] hover:bg-[#F0F3FA] md:hidden"><LogOut size={18} /></button>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:mt-7 md:flex-col md:overflow-visible md:px-3 md:pb-0">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) =>
              `flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                isActive ? "bg-[#EAF0FF] text-[#174BFF]" : "text-[#53617A] hover:bg-[#F4F6FB] hover:text-[#17243A]"
              }`
            }>
              <Icon size={19} strokeWidth={1.9} />{label}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="hidden items-center gap-3 border-t border-[#E8EAF2] px-5 py-5 md:flex">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#174BFF] text-sm font-semibold text-white">{initial}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{user?.full_name}</p>
          <p className="truncate text-xs text-[#71809A]">{user?.email}</p>
        </div>
        <button onClick={logout} aria-label="Sign out" className="rounded-lg p-2 text-[#71809A] hover:bg-[#F0F3FA] hover:text-[#17243A]"><LogOut size={17} /></button>
      </div>
    </aside>
  );
}
