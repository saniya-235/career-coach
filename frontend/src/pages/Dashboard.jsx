import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, Bell, CalendarDays, CheckCircle2, Circle,
  FileText, Map, MessageCircle, Mic, Target,
} from "lucide-react";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import Spinner from "../components/Spinner";

const tools = [
  { title: "Resume Review", description: "Get AI-powered feedback", to: "/resumes", icon: FileText, tone: "blue" },
  { title: "Mock Interview", description: "Practise with real questions", to: "/interview", icon: Mic, tone: "lavender" },
  { title: "Career Chat", description: "Ask, learn and get guidance", to: "/chat", icon: MessageCircle, tone: "mint" },
  { title: "Career Quest", description: "Choose your next career step", to: "/chat", icon: Map, tone: "peach" },
];

const tones = {
  blue: "bg-[#EAF1FF] text-[#1555E8] border-[#D8E4FF]",
  lavender: "bg-[#F3EBFF] text-[#7950D8] border-[#E8DAFF]",
  mint: "bg-[#E8F7F3] text-[#258E7B] border-[#D5EEE7]",
  peach: "bg-[#FFF0E9] text-[#E88B51] border-[#FBE0D2]",
};

export default function Dashboard() {
  const { user } = useAuth();
  const [resumes, setResumes] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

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
  const unreviewed = resumes.find((resume) => !resume.ai_feedback);
  const next = resumes.length === 0
    ? { title: "Start with your resume", text: "Add your resume and get practical, AI-powered suggestions.", cta: "Review your resume", to: "/resumes" }
    : unreviewed
      ? { title: "Give your resume a closer look", text: "Your latest resume is ready for an AI review.", cta: "Continue to review", to: "/resumes" }
      : { title: "Prepare for your next interview", text: "Build confidence by practising role-specific questions and reviewing your feedback.", cta: "Start a mock interview", to: "/interview" };

  return (
    <div className="min-h-full bg-[#F7F8FC] text-[#17243A]">
      <div className="flex items-center justify-between px-6 pt-7 md:px-10">
        <div>
          <p className="text-sm font-medium text-[#71809A]">YOUR CAREER WORKSPACE</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-[28px]">Hi {firstName},</h1>
          <p className="mt-1 text-sm text-[#66738B]">A little progress every day moves you forward.</p>
        </div>
        <div className="flex items-center gap-3">
          <button aria-label="Notifications" className="grid h-10 w-10 place-items-center rounded-full border border-[#E4E9F3] bg-white text-[#34425B]">
            <Bell size={18} />
          </button>
          <span className="grid h-10 w-10 place-items-center rounded-full bg-[#174BFF] text-sm font-semibold text-white">
            {(user?.full_name || "U").trim().charAt(0).toUpperCase()}
          </span>
        </div>
      </div>

      <main className="mx-auto max-w-[1440px] px-5 pb-10 pt-6 md:px-10">
        <section className="relative isolate min-h-[310px] overflow-hidden rounded-[26px] border border-white/70 bg-[#F4DDEC] shadow-[0_12px_36px_rgba(76,92,145,0.08)] md:min-h-[350px]">
          <img src="/pathfinder-hero.svg" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#FFF9FC]/95 via-[#FFF4FA]/80 to-transparent md:w-[68%]" />
          <div className="flex min-h-[310px] max-w-[590px] flex-col items-start justify-center px-7 py-10 md:min-h-[350px] md:px-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#526A9A]">Your next chapter starts here</p>
            <h2 className="mt-4 text-4xl font-semibold leading-[1.08] tracking-tight text-[#17243A] md:text-[52px]">
              Build a career<br />with <span className="text-[#174BFF]">direction.</span>
            </h2>
            <p className="mt-4 text-base text-[#455675] md:text-lg">Plan. Practise. Improve. Get hired.</p>
            <Link to={next.to} className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#174BFF] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(23,75,255,0.22)] transition hover:bg-[#103FD8]">
              Continue Your Quest <ArrowRight size={17} />
            </Link>
          </div>
        </section>

        {loading ? (
          <div className="flex justify-center py-16 text-[#6B7890]"><Spinner size={24} /></div>
        ) : (
          <>
            <section className="mt-5 grid gap-4 lg:grid-cols-[1.6fr_0.9fr]">
              <div className="flex flex-col justify-between gap-5 rounded-2xl border border-[#E6EAF2] bg-white p-5 shadow-[0_4px_18px_rgba(35,54,94,0.035)] sm:flex-row sm:items-center sm:px-7">
                <div className="flex items-center gap-4">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#EAF1FF] text-[#174BFF]"><Target size={27} /></span>
                  <div>
                    <p className="text-sm text-[#71809A]">Your next career step</p>
                    <h3 className="mt-1 text-xl font-semibold text-[#17243A]">{next.title}</h3>
                    <p className="mt-1 max-w-md text-sm text-[#71809A]">{next.text}</p>
                  </div>
                </div>
                <Link to={next.to} className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#174BFF] hover:underline">
                  Take the next step <ArrowRight size={16} />
                </Link>
              </div>

              <div className="rounded-2xl border border-[#E6EAF2] bg-white p-5 shadow-[0_4px_18px_rgba(35,54,94,0.035)]">
                <div className="flex items-center gap-2 text-[#174BFF]">
                  <CalendarDays size={19} />
                  <h3 className="font-semibold text-[#17243A]">Your progress</h3>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#F3F6FF] p-3">
                    <p className="text-2xl font-semibold text-[#174BFF]">{resumes.length}</p>
                    <p className="mt-1 text-xs text-[#71809A]">Resumes added</p>
                  </div>
                  <div className="rounded-xl bg-[#F8F2FF] p-3">
                    <p className="text-2xl font-semibold text-[#7950D8]">{interviews.length}</p>
                    <p className="mt-1 text-xs text-[#71809A]">Interview sessions</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="mt-8">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold tracking-tight text-[#17243A]">Your Career Tools</h3>
                  <p className="mt-1 text-sm text-[#71809A]">Everything you need for your next move.</p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {tools.map(({ title, description, to, icon: Icon, tone }) => (
                  <Link key={title} to={to} className={`group rounded-2xl border p-5 transition duration-200 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(40,58,100,0.08)] ${tones[tone]}`}>
                    <div className="flex items-center justify-between">
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/80"><Icon size={23} /></span>
                      <ArrowRight size={18} className="opacity-60 transition group-hover:translate-x-1 group-hover:opacity-100" />
                    </div>
                    <h4 className="mt-5 text-base font-semibold text-[#17243A]">{title}</h4>
                    <p className="mt-1 text-sm text-[#64718A]">{description}</p>
                  </Link>
                ))}
              </div>
            </section>

            <section className="mt-7 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-[#E6EAF2] bg-white p-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">Recent resumes</h3>
                  <Link to="/resumes" className="text-sm font-medium text-[#174BFF]">View all</Link>
                </div>
                {resumes.length ? resumes.slice(0, 3).map((resume) => (
                  <div key={resume.id} className="flex items-center justify-between gap-3 border-b border-[#EEF1F6] py-3 last:border-0">
                    <div className="flex min-w-0 items-center gap-3"><FileText size={18} className="shrink-0 text-[#174BFF]" /><span className="truncate text-sm">{resume.title}</span></div>
                    <span className="shrink-0 text-xs text-[#71809A]">{resume.ai_feedback ? "Reviewed" : "Needs review"}</span>
                  </div>
                )) : <p className="mt-4 text-sm text-[#71809A]">Your uploaded resumes will appear here.</p>}
              </div>
              <div className="rounded-2xl border border-[#E6EAF2] bg-white p-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">Interview practice</h3>
                  <Link to="/interview" className="text-sm font-medium text-[#174BFF]">Open practice</Link>
                </div>
                {interviews.length ? interviews.slice(0, 3).map((session) => (
                  <div key={session.id} className="flex items-center justify-between gap-3 border-b border-[#EEF1F6] py-3 last:border-0">
                    <div className="flex min-w-0 items-center gap-3"><Mic size={18} className="shrink-0 text-[#7950D8]" /><span className="truncate text-sm">{session.role}</span></div>
                    <span className="shrink-0 text-xs text-[#71809A]">{session.overall_feedback ? "Feedback ready" : "In progress"}</span>
                  </div>
                )) : <p className="mt-4 text-sm text-[#71809A]">Your interview sessions will appear here.</p>}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
