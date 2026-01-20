import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Play, Square, MessageSquare, Bot, User, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useSoundEffects from './hooks/useSoundEffects';

const API_BASE = "http://localhost:8000";
const AVAILABLE_MODELS = ['gemma3:latest', 'gpt-oss', 'medgemma'];

function App() {
  const [history, setHistory] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [modelA, setModelA] = useState('gemma3:latest');
  const [modelB, setModelB] = useState('gpt-oss');
  const [currentModel, setCurrentModel] = useState('gemma3:latest');
  const [initialPrompt, setInitialPrompt] = useState('How are you?');
  const [loading, setLoading] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0); // in seconds
  const { playSound } = useSoundEffects();
  const scrollRef = useRef(null);

  // Auto scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  // Session timer
  useEffect(() => {
    let timer;
    if (isRunning) {
      if (!startTime) setStartTime(Date.now());
      timer = setInterval(() => {
        const seconds = Math.floor((Date.now() - (startTime || Date.now())) / 1000);
        setElapsedTime(seconds);

        // 90 minutes = 5400 seconds
        if (seconds >= 5400) {
          setIsRunning(false);
          clearInterval(timer);
        }
      }, 1000);
    } else {
      clearInterval(timer);
    }
    return () => clearInterval(timer);
  }, [isRunning, startTime]);

  // Dialogue Loop
  useEffect(() => {
    let timer;
    if (isRunning && !loading) {
      // Final check before next message
      if (elapsedTime >= 5400) {
        setIsRunning(false);
        return;
      }
      timer = setTimeout(fetchNextMessage, 1000);
    }
    return () => clearTimeout(timer);
  }, [isRunning, history, loading, elapsedTime]);

  const fetchNextMessage = async () => {
    setLoading(true);
    try {
      // Play sound before sending (input trigger)
      playSound('input');

      const response = await axios.post(`${API_BASE}/next`, {
        history: history,
        current_model: currentModel,
        is_running: isRunning,
        config: {
          model_a: modelA,
          model_b: modelB,
          initial_prompt: initialPrompt
        }
      });

      const { history: newHistory, current_model: nextModel } = response.data;
      setHistory(newHistory);
      setCurrentModel(nextModel || (currentModel === modelA ? modelB : modelA));

      // Play sound after receiving (output result)
      playSound('output');
    } catch (error) {
      console.error("Error fetching next message:", error);
      setIsRunning(false);
    } finally {
      setLoading(false);
    }
  };

  const toggleDialogue = () => {
    if (!isRunning && history.length === 0) {
      setCurrentModel(modelA);
      setStartTime(Date.now());
      setElapsedTime(0);
    }
    setIsRunning(!isRunning);
  };

  const clearHistory = () => {
    setHistory([]);
    setCurrentModel(modelA);
    setIsRunning(false);
    setStartTime(null);
    setElapsedTime(0);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const downloadCSV = () => {
    if (history.length === 0) return;

    // Create CSV content
    const headers = ["Timestamp", "Model", "Content"];
    const rows = history.map((msg, idx) => [
      new Date().toISOString(),
      msg.model_name || "N/A",
      `"${msg.content.replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `dialogue_history_${new Date().getTime()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center justify-center p-4 font-sans overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Container */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-6xl h-[90vh] flex flex-col backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl shadow-2xl relative z-10 overflow-hidden"
      >
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-tr from-blue-500 to-purple-500 p-2.5 rounded-2xl shadow-lg shadow-blue-500/20">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">LLM Dialogue Arena</h1>
              <p className="text-xs text-white/40 font-medium">Sequential interaction between selected models</p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={downloadCSV}
              disabled={history.length === 0}
              className="px-5 py-2.5 text-sm font-medium rounded-full bg-white/5 hover:bg-white/10 transition-all border border-white/10 disabled:opacity-20 active:scale-95"
            >
              Export CSV
            </button>
            <button
              onClick={clearHistory}
              className="px-5 py-2.5 text-sm font-medium rounded-full bg-white/5 hover:bg-white/10 transition-all border border-white/10 active:scale-95"
            >
              Reset
            </button>
            <button
              onClick={toggleDialogue}
              disabled={loading}
              className={`flex items-center gap-2 px-8 py-2.5 rounded-full font-bold transition-all shadow-xl active:scale-95 ${isRunning
                ? 'bg-red-500 text-white hover:bg-red-600 shadow-red-500/20'
                : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-500 hover:to-purple-500 shadow-blue-600/20'
                } disabled:opacity-50`}
            >
              {isRunning ? <><Square size={16} fill="currentColor" /> Stop</> : <><Play size={16} fill="currentColor" /> Start</>}
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-80 border-r border-white/5 bg-black/20 p-8 space-y-8 overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-white/40 uppercase tracking-[0.2em] text-[10px] font-bold">
                <span>Configuration</span>
                <div className="h-px flex-1 bg-white/5" />
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-white/50 uppercase tracking-wider ml-1">Model A (Initiator)</label>
                  <select
                    value={modelA}
                    onChange={(e) => setModelA(e.target.value)}
                    disabled={isRunning || history.length > 0}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all appearance-none cursor-pointer"
                  >
                    {AVAILABLE_MODELS.map(m => <option key={m} value={m} className="bg-slate-900">{m}</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-white/50 uppercase tracking-wider ml-1">Model B (Responder)</label>
                  <select
                    value={modelB}
                    onChange={(e) => setModelB(e.target.value)}
                    disabled={isRunning || history.length > 0}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/40 transition-all appearance-none cursor-pointer"
                  >
                    {AVAILABLE_MODELS.map(m => <option key={m} value={m} className="bg-slate-900">{m}</option>)}
                  </select>
                </div>

                <div className="space-y-3 pt-2">
                  <label className="text-[11px] font-bold text-white/50 uppercase tracking-wider ml-1">Initial Prompt</label>
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => setInitialPrompt('How are you?')}
                      disabled={isRunning || history.length > 0}
                      className={`text-xs p-3 rounded-xl border text-left transition-all ${initialPrompt === 'How are you?' ? 'bg-blue-500/15 border-blue-500/40 text-blue-300 ring-1 ring-blue-500/20' : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/8'}`}
                    >
                      "How are you?"
                    </button>
                    <button
                      onClick={() => setInitialPrompt('どうしてますか？')}
                      disabled={isRunning || history.length > 0}
                      className={`text-xs p-3 rounded-xl border text-left transition-all ${initialPrompt === 'どうしてますか？' ? 'bg-blue-500/15 border-blue-500/40 text-blue-300 ring-1 ring-blue-500/20' : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/8'}`}
                    >
                      "どうしてますか？"
                    </button>
                    <div className="relative mt-1">
                      <input
                        type="text"
                        value={initialPrompt}
                        onChange={(e) => setInitialPrompt(e.target.value)}
                        disabled={isRunning || history.length > 0}
                        placeholder="Or type custom prompt..."
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 placeholder:text-white/10 transition-all"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2">
              <p className="text-[10px] text-white/30 leading-relaxed italic">
                💡 To change models or prompt, please Reset the current dialogue history.
              </p>
            </div>
          </div>

          {/* Chat Arena */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-10 space-y-8 scroll-smooth bg-white/[0.02]"
          >
            {history.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center space-y-6 opacity-20">
                <div className="relative">
                  <Bot size={100} strokeWidth={0.5} className="animate-pulse" />
                  <div className="absolute inset-0 bg-blue-500 blur-[80px] -z-10 opacity-30" />
                </div>
                <div className="text-center space-y-2">
                  <p className="text-xl font-bold tracking-tight">Arena Ready</p>
                  <p className="text-sm font-medium">Select participants and start the conversation</p>
                </div>
              </div>
            )}

            <AnimatePresence initial={false}>
              {history.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  layout
                  className={`flex gap-5 ${msg.model_name === modelA ? 'flex-row' : 'flex-row-reverse'}`}
                >
                  <div className={`mt-1 p-3 rounded-2xl h-fit border shadow-lg ${msg.model_name === modelA
                    ? 'bg-blue-500/20 border-blue-500/30 text-blue-400 shadow-blue-500/10'
                    : 'bg-purple-500/20 border-purple-500/30 text-purple-400 shadow-purple-500/10'
                    }`}>
                    <Bot size={24} />
                  </div>

                  <div className={`flex flex-col max-w-[75%] ${msg.model_name === modelA ? 'items-start' : 'items-end'
                    }`}>
                    <div className="flex items-center gap-2 mb-2 px-1">
                      <span className={`text-[10px] uppercase tracking-[0.25em] font-black ${msg.model_name === modelA ? 'text-blue-400/60' : 'text-purple-400/60'
                        }`}>
                        {msg.model_name}
                      </span>
                    </div>
                    <div className={`p-6 rounded-3xl relative transition-all hover:bg-white/[0.04] ${msg.model_name === modelA
                      ? 'bg-blue-500/5 border border-blue-400/20 rounded-tl-none text-blue-50 shadow-2xl'
                      : 'bg-purple-500/5 border border-purple-400/20 rounded-tr-none text-purple-50 shadow-2xl'
                      }`}>
                      <p className="text-[15px] leading-relaxed whitespace-pre-wrap font-medium">{msg.content}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`flex gap-5 ${currentModel === modelA ? 'flex-row' : 'flex-row-reverse'}`}
              >
                <div className={`mt-1 p-3 rounded-2xl h-fit animate-pulse ${currentModel === modelA ? 'bg-blue-500/20 border border-blue-500/30' : 'bg-purple-500/20 border border-purple-500/30'
                  }`}>
                  <Bot size={24} className="text-white/20" />
                </div>
                <div className={`p-6 rounded-3xl bg-white/5 border border-white/10 flex gap-2 items-center shadow-xl ${currentModel === modelA ? 'rounded-tl-none' : 'rounded-tr-none'
                  }`}>
                  <span className="w-2 h-2 bg-white/30 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-2 h-2 bg-white/30 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-2 h-2 bg-white/30 rounded-full animate-bounce"></span>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-5 bg-black/40 border-t border-white/5 flex items-center justify-between text-[10px] text-white/20 uppercase tracking-[0.3em] px-10 font-black">
          <div className="flex items-center gap-8">
            <span className={`flex items-center gap-2.5 ${isRunning ? 'text-green-500' : 'text-slate-600'}`}>
              <div className={`w-2.5 h-2.5 rounded-full ${isRunning ? 'bg-green-500 shadow-[0_0_12px_rgba(34,197,94,0.8)] animate-pulse' : 'bg-slate-800'}`} />
              {isRunning ? 'Dialogue Active' : 'System Ready'}
            </span>
            <span className="opacity-20 translate-y-[-1px]">|</span>
            {isRunning && (
              <span className="flex gap-2">
                Waiting for: <span className="text-white/70 tracking-[0.4em]">{currentModel}</span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-6">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${elapsedTime > 4800 ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-white/5 border-white/5 text-white/40'}`}>
              <span className="text-[9px]">Session: {formatTime(elapsedTime)} / 90:00</span>
            </div>
            <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
              <Volume2 size={12} className="opacity-40" />
              <span className="text-[9px]">SFX Enhanced</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default App;
