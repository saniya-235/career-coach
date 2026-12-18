import { useEffect, useRef, useState } from "react";
import {
  Flag,
  RotateCcw,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Phone,
  PhoneOff,
} from "lucide-react";
import apiClient from "../api/client";
import Markdown from "../components/Markdown";
import Spinner from "../components/Spinner";
import { errMsg } from "../utils";

const SUGGESTIONS = [
  "Software engineer",
  "Data analyst",
  "Embedded systems engineer",
  "Product manager",
];

export default function InterviewCoach() {
  const [role, setRole] = useState("");
  const [session, setSession] = useState(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [transcript, setTranscript] = useState([]);
  const [starting, setStarting] = useState(false);
  const [loadingQ, setLoadingQ] = useState(false);
  const [sending, setSending] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState("");
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const bottomRef = useRef(null);
  const recognitionRef = useRef(null);
  const voiceActiveRef = useRef(false);
  const busyRef = useRef(false);
  const startListeningRef = useRef(null);
  const restartTimerRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    setVoiceSupported(Boolean(SpeechRecognition) && Boolean(window.speechSynthesis));

    return () => {
      voiceActiveRef.current = false;
      clearTimeout(restartTimerRef.current);
      recognitionRef.current?.abort();
      window.speechSynthesis?.cancel();
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [transcript, question, feedback]);

  function stopSpeaking() {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }

  function speakText(text, onEnd) {
    if (!text || !window.speechSynthesis) {
      onEnd?.();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      text.replace(/[#*_\x60]/g, "").replace(/\n+/g, ". ")
    );
    utterance.lang = "en-IN";
    utterance.rate = 0.93;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => {
      setSpeaking(false);
      if (voiceActiveRef.current) onEnd?.();
    };
    utterance.onerror = () => {
      setSpeaking(false);
      if (voiceActiveRef.current) onEnd?.();
    };
    window.speechSynthesis.speak(utterance);
  }

  function stopVoiceInterview() {
    voiceActiveRef.current = false;
    setVoiceActive(false);
    setListening(false);
    clearTimeout(restartTimerRef.current);
    recognitionRef.current?.abort();
    recognitionRef.current = null;
    stopSpeaking();
  }

  function startListening() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition || !voiceActiveRef.current || busyRef.current) return;

    try {
      recognitionRef.current?.abort();
      const recognition = new SpeechRecognition();
      recognition.lang = "en-IN";
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setListening(true);
        setError("");
      };
      recognition.onresult = (event) => {
        const spokenAnswer = event.results?.[0]?.[0]?.transcript?.trim();
        if (spokenAnswer && voiceActiveRef.current) {
          setAnswer(spokenAnswer);
          submitRef.current?.(spokenAnswer, true);
        }
      };
      recognition.onerror = (event) => {
        if (event.error !== "no-speech" && event.error !== "aborted" && voiceActiveRef.current) {
          setError(`Microphone error: ${event.error}`);
        }
      };
      recognition.onend = () => {
        setListening(false);
        if (voiceActiveRef.current && !busyRef.current) {
          restartTimerRef.current = setTimeout(
            () => startListeningRef.current?.(),
            700
          );
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setListening(false);
      setError("Could not start the microphone. Please try again.");
    }
  }

  startListeningRef.current = startListening;

  async function fetchQuestion(id) {
    setLoadingQ(true);
    try {
      const res = await apiClient.get(`/interviews/${id}/next-question`);
      setQuestion(res.data.question);
      return res.data.question;
    } catch (err) {
      setError(errMsg(err, "Could not get the next question. The AI service did not respond."));
      return null;
    } finally {
      setLoadingQ(false);
    }
  }

  async function start(e, chosenRole) {
    e?.preventDefault();
    const selectedRole = (chosenRole ?? role).trim();
    if (!selectedRole) return;

    setStarting(true);
    setError("");
    try {
      const res = await apiClient.post("/interviews/", { role: selectedRole });
      setSession(res.data);
      setTranscript([]);
      setFeedback(null);
      setQuestion("");
      setAnswer("");
      await fetchQuestion(res.data.id);
    } catch (err) {
      setError(errMsg(err, "Could not start the interview. Please check the backend."));
    } finally {
      setStarting(false);
    }
  }

  async function submitAnswer(answerText, fromVoice = false) {
    const cleanAnswer = answerText.trim();
    if (!cleanAnswer || !question || busyRef.current) return;

    busyRef.current = true;
    clearTimeout(restartTimerRef.current);
    recognitionRef.current?.abort();
    setListening(false);
    stopSpeaking();
    setSending(true);
    setError("");

    const submittedQuestion = question;
    let receivedFeedback = false;

    try {
      const res = await apiClient.post(`/interviews/${session.id}/answer`, {
        question: submittedQuestion,
        answer: cleanAnswer,
      });
      const individualFeedback = res.data.feedback;

      setTranscript((items) => [
        ...items,
        {
          question: submittedQuestion,
          answer: cleanAnswer,
          feedback: individualFeedback,
        },
      ]);
      setAnswer("");
      receivedFeedback = true;

      const nextQuestion = await fetchQuestion(session.id);

      if (fromVoice && voiceActiveRef.current && nextQuestion) {
        const spokenFeedback = individualFeedback
          .replace(/[#*_\x60]/g, "")
          .replace(/\n+/g, ". ");
        speakText(
          `Thank you. Here is my feedback on your answer. ${spokenFeedback}. Let us continue. ${nextQuestion}`,
          startListening
        );
      }
    } catch (err) {
      setError(errMsg(err, "Could not submit your answer or generate feedback."));
      if (fromVoice && voiceActiveRef.current) {
        speakText(
          "I could not evaluate that answer. Please try answering again.",
          startListening
        );
      }
    } finally {
      busyRef.current = false;
      setSending(false);
      if (fromVoice && voiceActiveRef.current && !receivedFeedback) {
        restartTimerRef.current = setTimeout(
          () => startListeningRef.current?.(),
          900
        );
      }
    }
  }

  const submitRef = useRef(null);
  submitRef.current = submitAnswer;

  async function submitTyped(e) {
    e?.preventDefault();
    await submitAnswer(answer, false);
  }

  function startVoiceInterview() {
    if (!voiceSupported || !question || busyRef.current) return;
    setError("");
    voiceActiveRef.current = true;
    setVoiceActive(true);
    speakText(question, startListening);
  }

  async function finish() {
    stopVoiceInterview();
    setFinishing(true);
    setError("");
    try {
      const res = await apiClient.post(`/interviews/${session.id}/finish`);
      setFeedback(res.data.overall_feedback);
      setQuestion("");
    } catch (err) {
      setError(errMsg(err, "Could not get the final interview feedback."));
    } finally {
      setFinishing(false);
    }
  }

  function reset() {
    stopVoiceInterview();
    setSession(null);
    setTranscript([]);
    setQuestion("");
    setAnswer("");
    setFeedback(null);
    setError("");
    setRole("");
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-xl px-6 py-14 md:py-20">
        <h1 className="text-3xl font-semibold">Professional Mock Interview</h1>
        <p className="mt-2 text-muted">
          Practise a formal interview with an AI interviewer and receive feedback after every answer.
        </p>

        <form onSubmit={start} className="mt-8 space-y-4">
          <div>
            <label className="label" htmlFor="role">Position you are interviewing for</label>
            <input id="role" className="input" placeholder="e.g. Python Developer"
              value={role} onChange={(event) => setRole(event.target.value)} />
          </div>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((suggestion) => (
              <button type="button" key={suggestion} onClick={() => setRole(suggestion)}
                className="rounded-full border border-line bg-white px-3 py-1.5 text-sm hover:border-primary hover:text-primary">
                {suggestion}
              </button>
            ))}
          </div>
          {error && <p className="banner-error" role="alert">{error}</p>}
          <button disabled={starting || !role.trim()} className="btn btn-primary">
            {starting && <Spinner />} Start interview
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col px-6 py-8 md:min-h-full md:py-10">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{session.role}</h1>
          <p className="text-sm text-muted">
            {feedback ? `Completed ${transcript.length} questions` : `Question ${transcript.length + 1}`}
          </p>
        </div>
        {feedback ? (
          <button onClick={reset} className="btn btn-ghost"><RotateCcw size={15} /> New interview</button>
        ) : (
          <button onClick={finish}
            disabled={finishing || sending || transcript.length === 0 || loadingQ}
            className="btn btn-ghost">
            {finishing ? <Spinner /> : <Flag size={15} />} Finish interview
          </button>
        )}
      </div>

      <div className="mt-8 space-y-6">
        {transcript.map((turn, index) => (
          <div key={index} className="space-y-3">
            <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3 text-sm leading-relaxed">
              <p className="mb-1 text-xs font-semibold text-muted">INTERVIEWER</p>
              {turn.question}
            </div>
            <div className="ml-auto max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-primary-soft px-4 py-3 text-sm leading-relaxed">
              <p className="mb-1 text-xs font-semibold text-muted">YOUR ANSWER</p>
              {turn.answer}
            </div>
            {turn.feedback && (
              <div className="rounded-xl border border-ai-line bg-ai-bg p-4">
                <p className="mb-2 text-sm font-semibold text-ai-text">Feedback on your answer</p>
                <Markdown>{turn.feedback}</Markdown>
              </div>
            )}
          </div>
        ))}

        {!feedback && (
          <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3 text-sm leading-relaxed">
            <p className="mb-1 text-xs font-semibold text-muted">INTERVIEWER</p>
            {loadingQ || !question ? (
              <span className="inline-flex items-center gap-2 text-muted"><Spinner /> Preparing the next question...</span>
            ) : (
              <>
                {question}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" onClick={() => speakText(question)}
                    disabled={!voiceSupported || speaking} className="btn btn-ghost text-xs">
                    <Volume2 size={15} /> Read question
                  </button>
                  {speaking && (
                    <button type="button" onClick={stopSpeaking} className="btn btn-ghost text-xs">
                      <VolumeX size={15} /> Stop speaking
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {feedback && (
          <div className="rounded-xl border border-ai-line bg-ai-bg p-6">
            <p className="mb-3 text-sm font-semibold text-ai-text">Final Interview Assessment</p>
            <Markdown>{feedback}</Markdown>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {error && <p className="banner-error mt-6" role="alert">{error}</p>}

      {!feedback && (
        <form onSubmit={submitTyped} className="sticky bottom-0 mt-6 bg-canvas pb-2 pt-3">
          <div className="panel p-2">
            <textarea rows={3}
              className="w-full resize-none rounded-lg px-3 py-2 text-sm focus:outline-none"
              placeholder={voiceActive ? "Stop voice interview to type an answer." : "Type your answer. Press Ctrl+Enter to submit."}
              value={answer} disabled={!question || sending || voiceActive}
              onChange={(event) => setAnswer(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) submitTyped(event);
              }} />
            <div className="flex flex-wrap items-center justify-between gap-2 p-2">
              <div className="flex flex-wrap items-center gap-2">
                <button type="button"
                  onClick={voiceActive ? stopVoiceInterview : startVoiceInterview}
                  disabled={!voiceSupported || !question || sending || loadingQ}
                  className={`btn ${voiceActive ? "btn-primary" : "btn-ghost"}`}>
                  {voiceActive ? <><PhoneOff size={16} /> Stop voice interview</> : <><Phone size={16} /> Start voice interview</>}
                </button>
                {listening && <span className="text-xs text-primary"><Mic size={14} className="mr-1 inline" /> Listening</span>}
                {speaking && <span className="text-xs text-primary"><Volume2 size={14} className="mr-1 inline" /> Interviewer speaking</span>}
              </div>
              <button disabled={!answer.trim() || !question || sending || voiceActive}
                className="btn btn-primary">
                {sending ? <Spinner /> : <Send size={15} />} Submit answer
              </button>
            </div>
            {voiceActive && (
              <p className="px-3 pb-2 text-xs text-primary">
                Voice interview is active. Answer after the interviewer finishes speaking.
                Feedback and the next question will be spoken automatically.
              </p>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
