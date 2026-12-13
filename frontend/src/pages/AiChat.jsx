import { useState, useRef, useEffect } from "react";
import { Sparkles, Send, Plus, ArrowLeft, LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api, { getErrorMessage } from "../api/axios";

const suggestions = {
  CITIZEN: ["What is the status of my complaints?", "What are the major issues in my area?", "How do I report a civic issue?"],
  REPRESENTATIVE: ["What are citizens expecting from me?", "Which complaints need urgent attention?", "Summarize the complaints in my assigned areas."],
  ADMIN: ["Summarize published complaints across India.", "Which complaint categories are most common?", "What is the overall resolution status?"]
};
export default function AiChat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const bottom = useRef(null);
  const pending = useRef(false);
  useEffect(() => { bottom.current?.scrollIntoView({behavior:"smooth"}); }, [messages,busy]);
  async function send(text) {
    text = text.trim();
    if (!text || pending.current || text.length > 2000) return;
    pending.current = true; setBusy(true); setError(""); setQuestion("");
    const history = messages.slice(-8);
    setMessages([...messages,{role:"user",text}]);
    try {
      const {data} = await api.post("/ai/chat",{message:text,history},{timeout:70000});
      setMessages(old=>[...old,{role:"assistant",text:data.answer}]);
    } catch(e) { setError(getErrorMessage(e,"AI unavailable. Please try again.")); setQuestion(text); }
    finally { pending.current=false; setBusy(false); }
  }
  return <main className="mx-auto flex h-[calc(100dvh-56px)] max-w-4xl flex-col bg-bg text-text px-4">
    <header className="flex items-center gap-3 border-b border-border py-4">
      <Link to="/" aria-label="Back to feed"><ArrowLeft size={22}/></Link><Sparkles className="text-accent"/>
      <div className="flex-1"><h1 className="font-semibold text-lg">CivicEye AI</h1><p className="text-xs text-muted">Your civic assistant · {user?.role}</p></div>
      <button disabled={busy} onClick={()=>{setMessages([]);setError("");setQuestion("");}} className="flex gap-2 items-center rounded-lg border border-border px-3 py-2 disabled:opacity-50"><Plus size={17}/> New chat</button>
    </header>
    <section className="flex-1 overflow-y-auto py-6 space-y-5" aria-live="polite">
      {!messages.length && <div className="mx-auto max-w-xl pt-12 text-center"><Sparkles size={42} className="mx-auto mb-4 text-accent"/><h2 className="text-2xl font-semibold">How can I help you today?</h2><p className="my-4 text-muted">Ask about civic issues and complaint records.</p><div className="grid gap-3">{(suggestions[user?.role]||[]).map(s=><button key={s} onClick={()=>send(s)} className="rounded-xl border border-border p-4 text-left hover:bg-surface-hover">{s}</button>)}</div></div>}
      {messages.map((m,i)=><div key={i} className={`flex ${m.role==="user"?"justify-end":"justify-start"}`}><div className={`max-w-[90%] whitespace-pre-wrap break-words rounded-2xl p-4 ${m.role==="user"?"bg-active":"border border-border"}`}><p className="mb-2 text-xs font-semibold text-muted">{m.role==="user"?"You":"CivicEye AI"}</p>{m.text}</div></div>)}
      {busy && <div className="flex gap-2 items-center text-muted"><LoaderCircle className="animate-spin" size={18}/> Analysing civic data...</div>}
      {error && <p role="alert" className="text-red-500">{error}</p>}<div ref={bottom}/>
    </section>
    <form onSubmit={e=>{e.preventDefault();send(question);}} className="border-t border-border py-3"><div className="flex gap-2 rounded-xl border border-border p-2"><textarea rows={2} maxLength={2000} value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Ask CivicEye AI..." className="min-w-0 flex-1 resize-none bg-transparent p-2 outline-none"/><button type="submit" aria-label="Send message" disabled={busy||!question.trim()} className="rounded-lg bg-accent text-white p-3 self-end disabled:opacity-50"><Send size={20}/></button></div><p className="mt-2 text-center text-xs text-muted">AI can make mistakes. Questions and selected published civic records are sent to Gemini. Do not enter private information.</p></form>
  </main>;
}
