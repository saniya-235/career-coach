import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, Bell, CalendarDays, Check, Circle, FileText, Map,
  MessageCircle, Mic, Settings, Target, TrendingUp,
} from "lucide-react";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import Spinner from "../components/Spinner";

const tools = [
  { title: "Resume Review", description: "Get AI-powered feedback", to: "/resumes", icon: FileText, tone: "blue" },
  { title: "Mock Interview", description: "Practise with real questions", to: "/interview", icon: Mic, tone: "lavender" },
  { title: "Career Chat", description: "Ask, learn and get guidance", to: "/chat", icon: MessageCircle, tone: "mint" },
  { title: "Career Roadmap", description: "A personalised learning path", to: "/chat", icon: Map, tone: "peach" },
];

const tones = {
  blue: "bg-[#E8F0FF] border-[#D5E2FF] text-[#1555E8]",
  lavender: "bg-[#F3E9FF] border-[#E8D8FF] text-[#7944D6]",
  mint: "bg-[#E8F7F2] border-[#D4EEE5] text-[#27957C]",
  peach: "bg-[#FFF0E9] border-[#F8DFD2] text-[#E98B42]",
};

export default function Dashboard() {
  const { user } = useAuth();
  const [resumes, setResumes] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [focus, setFocus] = useState([true, false, false]);

  useEffect(() => {
    Promise.all([apiClient.get("/resumes/"), apiClient.get("/interviews/")])
      .then(([resumeResponse, interviewResponse]) => {
        setResumes(resumeResponse.data);
        setInterviews(interviewResponse.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const firstName = user?.full_name?.split(" ")[0] || "there";
  const initials = (user?.full_name || "U").trim().charAt(0).toUpperCase();
  const unreviewed = resumes.find((resume) => !resume.ai_feedback);
  const next = resumes.length === 0
    ? { to: "/resumes", cta: "Review your resume" }
    : unreviewed
      ? { to: "/resumes", cta: "Continue to review" }
      : { to: "/interview", cta: "Start a mock interview" };

  return (
    <div className="min-h-full w-full bg-[#F8F5FF] text-[#111B3B]">
      <header className="flex items-center justify-between px-6 pb-3 pt-6 sm:px-8 xl:px-12">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#78809B]">Your career workspace</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-[30px]">Hi {firstName},</h1>
          <p className="mt-1 text-sm text-[#4D5877]">Your career workspace</p>
        </div>
        <div className="flex items-center gap-3 sm:gap-5">
          <button aria-label="Notifications" className="relative grid h-10 w-10 place-items-center rounded-full text-[#111B3B] hover:bg-white/70">
            <Bell size={22} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#174BFF]" />
          </button>
          <span className="grid h-12 w-12 place-items-center rounded-full bg-[#174BFF] text-lg font-semibold text-white">{initials}</span>
        </div>
      </header>

      <main className="w-full px-5 pb-10 pt-2 sm:px-8 xl:px-12">
        <section className="relative isolate flex min-h-[330px] overflow-hidden rounded-[28px] border border-white/80 bg-gradient-to-r from-[#F8D9EA] via-[#F7D8EC] to-[#DCEBFF] shadow-[0_14px_38px_rgba(74,79,145,0.08)] md:min-h-[390px] xl:min-h-[420px]">
          <img src="/pathfinder-hero.svg" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#FBE4F0]/95 via-[#F9DDF0]/75 to-transparent" />
          <div className="flex w-full max-w-[610px] flex-col items-start justify-center px-7 py-10 sm:px-10 xl:px-14">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#53618A]">Your next chapter starts here</p>
            <h2 className="mt-5 font-display text-[42px] font-bold leading-[1.04] tracking-tight text-[#101A3D] sm:text-[54px] xl:text-[62px]">
              Build a career<br />with <span className="italic text-[#1555E8]">direction.</span>
            </h2>
            <p className="mt-5 text-lg text-[#28365D] sm:text-xl">Plan. Practise. Improve. Get Hired.</p>
            <Link to={next.to} className="mt-7 inline-flex items-center gap-3 rounded-full bg-[#104CF5] px-7 py-3.5 text-base font-semibold text-white shadow-[0_8px_20px_rgba(16,76,245,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0C3FD2]">
              Continue Your Quest <ArrowRight size={21} />
            </Link>
          </div>
        </section>

        {loading ? (
          <div className="flex justify-center py-16 text-[#6B7890]"><Spinner size={26} /></div>
        ) : (
          <>
            <section className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.8fr)]">
              <div className="flex flex-col gap-5 rounded-[24px] border border-white bg-white/75 p-5 shadow-[0_8px_28px_rgba(61,71,130,0.06)] sm:flex-row sm:items-center sm:px-7">
                <div className="flex min-w-0 flex-1 items-center gap-5">
                  <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-[#E4F0FF] text-[#1260E8]"><Target size={34} /></span>
                  <div>
                    <p className="text-sm font-medium text-[#65708E]">Career Goal</p>
                    <h3 className="mt-1 text-2xl font-bold text-[#111B3B] sm:text-3xl">Data Analyst</h3>
                  </div>
                </div>
                <div className="hidden h-16 w-px bg-[#D8D9E8] sm:block" />
                <div className="min-w-0 flex-[1.1]">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="font-semibold text-[#111B3B]">Your activity</p>
                    <span className="text-sm text-[#66718E]">{resumes.length} resumes · {interviews.length} interviews</span>
                  </div>
                  <div className="h-3.5 overflow-hidden rounded-full bg-[#E7E6F3]">
                    <div className="h-full rounded-full bg-[#1555E8]" style={{ width: `${Math.min(100, resumes.length * 12 + interviews.length * 3)}%` }} />
                  </div>
                  <p className="mt-2 text-xs text-[#78809B]">Activity based on your saved resume and interview sessions</p>
                </div>
              </div>

              <div className="rounded-[24px] border border-white bg-white/75 p-5 shadow-[0_8px_28px_rgba(61,71,130,0.06)] sm:p-6">
                <div className="mb-4 flex items-center gap-3">
                  <CalendarDays size={25} className="text-[#1555E8]" />
                  <h3 className="text-xl font-bold text-[#111B3B]">Today’s Focus</h3>
                </div>
                {["Practise SQL (30 min)", "Revise project explanation", "Take a mock interview"].map((task, index) => (
                  <button key={task} onClick={() => setFocus((current) => current.map((value, i) => i === index ? !value : value))} className="flex w-full items-center gap-3 py-2 text-left text-[15px] text-[#182342]">
                    <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 ${focus[index] ? "border-[#1555E8] bg-[#1555E8] text-white" : "border-[#D5D8E7] bg-transparent text-transparent"}`}>
                      {focus[index] ? <Check size={17} strokeWidth={3} /> : <Circle size={16} />}
                    </span>
                    <span className={focus[index] ? "text-[#68728E]" : ""}>{task}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="mt-8">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-2xl font-bold tracking-tight text-[#111B3B]">Your Career Tools</h3>
                <Link to="/chat" className="inline-flex items-center gap-2 text-base font-semibold text-[#1555E8] hover:underline">Explore All <ArrowRight size={20} /></Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
                {tools.map(({ title, description, to, icon: Icon, tone }) => (
                  <Link key={title} to={to} className={`group min-h-[170px] rounded-[22px] border p-5 shadow-[0_8px_20px_rgba(61,71,130,0.045)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_14px_28px_rgba(61,71,130,0.10)] sm:p-6 ${tones[tone]}`}>
                    <div className="flex items-center justify-between">
                      <Icon size={36} strokeWidth={2.1} />
                      <ArrowRight size={24} className="transition group-hover:translate-x-1" />
                    </div>
                    <h4 className="mt-5 text-xl font-bold text-[#111B3B]">{title}</h4>
                    <p className="mt-1 text-[15px] text-[#263553]">{description}</p>
                  </Link>
                ))}
              </div>
            </section>

            <section className="mt-7 grid gap-5 xl:grid-cols-2">
              <div className="rounded-[22px] border border-white bg-white/80 p-5 shadow-[0_8px_24px_rgba(61,71,130,0.045)]">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-[#111B3B]">Recent resumes</h3>
                  <Link to="/resumes" className="text-sm font-semibold text-[#1555E8]">View all</Link>
                </div>
                {resumes.length ? resumes.slice(0, 3).map((resume) => (
                  <div key={resume.id} className="flex items-center justify-between gap-3 border-b border-[#EEF0F7] py-3 last:border-0">
                    <div className="flex min-w-0 items-center gap-3"><FileText size={18} className="shrink-0 text-[#1555E8]" /><span className="truncate text-sm">{resume.title}</span></div>
                    <span className="shrink-0 text-xs text-[#78809B]">{resume.ai_feedback ? "Reviewed" : "Needs review"}</span>
                  </div>
                )) : <p className="mt-4 text-sm text-[#78809B]">Your uploaded resumes will appear here.</p>}
              </div>
              <div className="rounded-[22px] border border-white bg-white/80 p-5 shadow-[0_8px_24px_rgba(61,71,130,0.045)]">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-[#111B3B]">Interview practice</h3>
                  <Link to="/interview" className="text-sm font-semibold text-[#1555E8]">Open practice</Link>
                </div>
                {interviews.length ? interviews.slice(0, 3).map((session) => (
                  <div key={session.id} className="flex items-center justify-between gap-3 border-b border-[#EEF0F7] py-3 last:border-0">
                    <div className="flex min-w-0 items-center gap-3"><Mic size={18} className="shrink-0 text-[#7944D6]" /><span className="truncate text-sm">{session.role}</span></div>
                    <span className="shrink-0 text-xs text-[#78809B]">{session.overall_feedback ? "Feedback ready" : "In progress"}</span>
                  </div>
                )) : <p className="mt-4 text-sm text-[#78809B]">Your interview sessions will appear here.</p>}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
