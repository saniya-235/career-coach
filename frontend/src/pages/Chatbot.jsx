import { useEffect, useRef, useState } from "react";
import {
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

const STARTERS = [
  "How do I negotiate a higher offer?",
  "What should I put on a fresher's resume?",
  "How do I switch into data science?",
  "How do I explain a gap in my experience?",
];

export default function Chatbot() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState(null);

  const bottomRef = useRef(null);
  const recognitionRef = useRef(null);
  const voiceActiveRef = useRef(false);
  const busyRef = useRef(false);
  const restartTimerRef = useRef(null);
  const startListeningRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    setVoiceSupported(Boolean(SpeechRecognition) && Boolean(window.speechSynthesis));

    apiClient
      .get("/chat/")
      .then((res) => setMessages(res.data))
      .catch((err) => setError(errMsg(err, "Could not load the chat.")))
      .finally(() => setLoading(false));

    return () => {
      voiceActiveRef.current = false;
      clearTimeout(restartTimerRef.current);
      recognitionRef.current?.abort();
      window.speechSynthesis?.cancel();
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  function stopSpeaking() {
    window.speechSynthesis?.cancel();
    setSpeakingId(null);
  }

  function speak(text, id, onEnd) {
    if (!text || !window.speechSynthesis) {
      onEnd?.();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      text.replace(/[#*_\x60]/g, "").replace(/\n+/g, ". ")
    );
    utterance.lang = "en-IN";
    utterance.rate = 1;
    utterance.onstart = () => setSpeakingId(id);
    utterance.onend = () => {
      setSpeakingId(null);
      if (voiceActiveRef.current) onEnd?.();
    };
    utterance.onerror = () => {
      setSpeakingId(null);
      if (voiceActiveRef.current) onEnd?.();
    };
    window.speechSynthesis.speak(utterance);
  }

  function stopVoice() {
    voiceActiveRef.current = false;
    setVoiceActive(false);
    setListening(false);
    clearTimeout(restartTimerRef.current);
    recognitionRef.current?.abort();
    recognitionRef.current = null;
    stopSpeaking();
  }

  async function send(text, fromVoice = false) {
    const content = (text ?? input).trim();
    if (!content || busyRef.current) return;

    busyRef.current = true;
    clearTimeout(restartTimerRef.current);
    recognitionRef.current?.abort();
    setListening(false);
    setInput("");
    setError("");
    setMessages((items) => [
      ...items,
      { id: `user-${Date.now()}`, role: "user", content },
    ]);
    setBusy(true);

    let reply = "";
    try {
      const res = await apiClient.post("/chat/", { content });
      reply = res.data.content || "";
      setMessages((items) => [...items, res.data]);
      if (fromVoice && voiceActiveRef.current && reply) {
        speak(reply, res.data.id || "assistant", () => {
          restartTimerRef.current = setTimeout(
            () => startListeningRef.current?.(),
            450
          );
        });
      }
    } catch (err) {
      setError(errMsg(err, "Could not get a reply. Please try again."));
    } finally {
      busyRef.current = false;
      setBusy(false);
      if (fromVoice && voiceActiveRef.current && !reply) {
        restartTimerRef.current = setTimeout(
          () => startListeningRef.current?.(),
          800
        );
      }
    }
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

      recognition.onstart = () => {
        setListening(true);
        setError("");
      };
      recognition.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript?.trim();
        if (spoken) send(spoken, true);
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

  function startVoice() {
    if (!voiceSupported) {
      setError("Voice is not supported in this browser. Please use Chrome or Edge.");
      return;
    }
    setError("");
    voiceActiveRef.current = true;
    setVoiceActive(true);
    startListening();
  }

  return (
    <div className="flex h-[calc(100dvh-7rem)] flex-col md:h-full">
      <header className="border-b border-line bg-white px-6 py-4 md:px-10">
        <h1 className="text-lg font-semibold">Career chat</h1>
        <p className="text-sm text-muted">Ask about job search, offers, switching fields or skills.</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={voiceActive ? stopVoice : startVoice}
            disabled={!voiceSupported || busy}
            className={`btn ${voiceActive ? "btn-primary" : "btn-ghost"}`}
          >
            {voiceActive ? <><PhoneOff size={16} /> Stop voice conversation</> : <><Phone size={16} /> Start voice conversation</>}
          </button>
          {listening && <span className="text-xs text-primary"><Mic size={14} className="mr-1 inline" /> Listening</span>}
          {speakingId && <span className="text-xs text-primary"><Volume2 size={14} className="mr-1 inline" /> Speaking</span>}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-6 md:px-10">
        <div className="mx-auto max-w-3xl space-y-4">
          {loading ? (
            <div className="flex justify-center py-10 text-muted"><Spinner size={22} /></div>
          ) : messages.length === 0 ? (
            <div className="py-10">
              <h2 className="text-2xl font-semibold">What's on your mind?</h2>
              <p className="mt-1 text-muted">Start with a question of your own, or try one of these.</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {STARTERS.map((starter) => (
                  <button key={starter} type="button" onClick={() => send(starter)}
                    className="rounded-full border border-line bg-white px-4 py-2 text-sm hover:border-primary hover:text-primary">
                    {starter}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message) => (
              message.role === "user" ? (
                <div key={message.id} className="ml-auto max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm text-white">
                  {message.content}
                </div>
              ) : (
                <div key={message.id} className="max-w-[85%] rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3">
                  <Markdown>{message.content}</Markdown>
                  <div className="mt-2">
                    <button type="button" className="btn btn-ghost text-xs"
                      onClick={() => speakingId === message.id ? stopSpeaking() : speak(message.content, message.id)}>
                      {speakingId === message.id ? <><VolumeX size={14} /> Stop speaking</> : <><Volume2 size={14} /> Listen</>}
                    </button>
                  </div>
                </div>
              )
            ))
          )}
          {busy && <div className="inline-flex gap-1 rounded-2xl border border-line bg-white px-4 py-3"><Spinner size={16} /> Thinking...</div>}
          {error && <p className="banner-error" role="alert">{error}</p>}
          <div ref={bottomRef} />
        </div>
      </div>

      <form onSubmit={(event) => { event.preventDefault(); send(); }}
        className="border-t border-line bg-white px-6 py-4 md:px-10">
        <div className="mx-auto flex max-w-3xl items-end gap-3">
          <textarea rows={1} className="input max-h-32 resize-none"
            placeholder={voiceActive ? "Stop voice conversation to type a message." : "Type a message. Enter to send, Shift+Enter for a new line."}
            value={input} disabled={voiceActive}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                send();
              }
            }} />
          <button disabled={busy || !input.trim() || voiceActive} className="btn btn-primary shrink-0" aria-label="Send message">
            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}
