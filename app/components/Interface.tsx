"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import GraphVisualizer from "./GraphVisualizer";

export default function Interface() {
    // 1. Add the state for the Welcome Modal
    const [showWelcomeModal, setShowWelcomeModal] = useState(true);

    const [ragMode, setRagMode] = useState("hybrid");
    const [query, setQuery] = useState("");
    const [response, setResponse] = useState<string | null>(null);
    const [graphData, setGraphData] = useState<{ nodes: any[]; links: any[] } | null>(null);
    const [agentRoute, setAgentRoute] = useState<"graph" | "vector" | "crag" | "multimodal" | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [chatHistory, setChatHistory] = useState<{ role: string, content: string }[]>([]);
    const [image, setImage] = useState<string | null>(null);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = (reader.result as string).split(',')[1];
                setImage(base64String);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!query.trim() || isLoading) return;

        if (ragMode === "multimodal" && !image) {
            setResponse("Error: Please attach an image for Multi-Modal analysis.");
            return;
        }

        setIsLoading(true);
        setResponse(null);
        setGraphData(null);
        setAgentRoute(null);

        const currentQuery = query;
        setQuery("");

        try {
            const res = await fetch("http://127.0.0.1:8000/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    question: currentQuery,
                    mode: ragMode,
                    history: chatHistory,
                    image: image
                }),
            });

            if (!res.ok) throw new Error(`Server status ${res.status}`);

            const data = await res.json();
            setResponse(data.answer);

            if (data.graphData) setGraphData(data.graphData);
            if (ragMode === "agentic" && data.route) setAgentRoute(data.route);

            setChatHistory(prev => [
                ...prev,
                { role: "user", content: image ? `[Image Attached] ${currentQuery}` : currentQuery },
                { role: "assistant", content: data.answer }
            ]);

        } catch (err: any) {
            setResponse(`Error: ${err.message || "Failed to connect to backend server."}`);
        } finally {
            setIsLoading(false);
            setImage(null);
        }
    };

    const clearHistory = () => {
        setChatHistory([]);
        setResponse(null);
        setGraphData(null);
        setAgentRoute(null);
        setImage(null);
        setQuery("");
    };

    const showGraph = ragMode === "graph" || (ragMode === "agentic" && agentRoute === "graph");

    const routeMap = {
        graph: { icon: "🕸️", label: "Graph RAG", color: "#a5b4fc", bg: "rgba(99,102,241,0.15)", border: "rgba(99,102,241,0.4)" },
        vector: { icon: "🔍", label: "Hybrid Vector RAG", color: "#6ee7b7", bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.4)" },
        crag: { icon: "🛡️", label: "Corrective RAG", color: "#fca5a5", bg: "rgba(248,113,113,0.15)", border: "rgba(248,113,113,0.4)" },
        multimodal: { icon: "👁️", label: "Multi-Modal Vision", color: "#fcd34d", bg: "rgba(251,191,36,0.15)", border: "rgba(251,191,36,0.4)" }
    };

    const userQueries = chatHistory.filter(msg => msg.role === 'user');

    return (
        <div className="w-full h-screen flex text-gray-200 font-sans overflow-hidden bg-transparent pointer-events-none relative z-10">

            {/* Left Sidebar */}
            <div
                className="w-[280px] h-full backdrop-blur-xl border-r border-white/10 flex flex-col p-4 shrink-0 relative z-20 shadow-2xl pointer-events-auto"
                style={{ backgroundColor: "rgba(0, 0, 0, 0.08)" }}
            >
                {/* Logo & Edit Icon */}
                <div className="flex items-center justify-between mb-6 px-2 pt-2">
                    <div className="flex items-center gap-2">
                        <svg className="w-6 h-6 text-indigo-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" /></svg>
                        <h1 className="text-lg font-semibold tracking-tight text-white">Neural <span className="text-indigo-400">Engine</span></h1>
                    </div>
                    <button onClick={clearHistory} className="text-gray-400 hover:text-white transition-colors cursor-pointer">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                </div>

                {/* New Chat Button */}
                <button
                    onClick={clearHistory}
                    className="w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl py-2.5 mb-6 text-sm font-medium transition-colors border border-white/5 cursor-pointer"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                    New Chat
                </button>

                {/* Chat History List */}
                <div className="flex-1 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                    <p className="text-xs font-semibold text-gray-500 mb-3 px-2">Today</p>
                    {userQueries.length === 0 ? (
                        <p className="text-xs text-gray-600 px-2 italic">No recent chats.</p>
                    ) : (
                        userQueries.map((msg, idx) => (
                            <button key={idx} className="w-full text-left flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors group cursor-pointer">
                                <svg className="w-4 h-4 text-gray-500 group-hover:text-indigo-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                                <span className="text-sm text-gray-300 truncate">{msg.content.replace('[Image Attached] ', '')}</span>
                            </button>
                        ))
                    )}
                </div>

                {/* User Profile */}
                <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between px-2 cursor-pointer hover:bg-white/5 rounded-lg py-2 transition-colors">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-sm">FI</div>
                        <span className="text-sm font-medium text-gray-200">Faaiz Imtiaz</span>
                    </div>
                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" /></svg>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col h-full relative z-10 pointer-events-none">

                {/* Scrollable Output/Cards Area */}
                <div className="flex-1 overflow-y-auto px-6 py-10 flex flex-col items-center custom-scrollbar pointer-events-auto">

                    {/* Empty State / Welcome Screen */}
                    {chatHistory.length === 0 && !isLoading && !response && (
                        <div className="m-auto w-full max-w-4xl flex flex-col items-center text-center animate-in fade-in duration-700">
                            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 tracking-tight">
                                Neural <span className="text-indigo-500">Engine</span>
                            </h1>
                            <p className="text-lg text-gray-400 mb-12">Orchestrating AI retrieval pipelines.</p>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 w-full">
                                {[
                                    { icon: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z", title: "Ask Anything", desc: "Get clear, accurate answers." },
                                    { icon: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10", title: "RAG & Knowledge", desc: "Search and reason with your data." },
                                    { icon: "M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4", title: "Build & Automate", desc: "Create agents, workflows and more." },
                                    { icon: "M13 10V3L4 14h7v7l9-11h-7z", title: "Solve Problems", desc: "Turn ideas into real solutions." }
                                ].map((card, i) => (
                                    <div key={i} className="bg-[#131524]/50 border border-white/5 rounded-2xl p-5 text-left hover:bg-white/5 transition-colors cursor-pointer">
                                        <svg className="w-6 h-6 text-indigo-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={card.icon} /></svg>
                                        <h3 className="text-sm font-semibold text-gray-200 mb-2">{card.title}</h3>
                                        <p className="text-xs text-gray-500 leading-relaxed">{card.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Chat Output Area */}
                    {(response || isLoading || showGraph) && (
                        <div className="w-full max-w-4xl mx-auto flex flex-col gap-6 pb-20">

                            {/* Agentic Routing Badge */}
                            <AnimatePresence>
                                {ragMode === "agentic" && agentRoute && routeMap[agentRoute] && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                                        className="self-center flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-semibold backdrop-blur-md"
                                        style={{ background: routeMap[agentRoute].bg, borderColor: routeMap[agentRoute].border, color: routeMap[agentRoute].color }}
                                    >
                                        <span className="text-base">{routeMap[agentRoute].icon}</span>
                                        <span>Agent routed to <strong>{routeMap[agentRoute].label}</strong></span>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Graph Visualizer - Aligned to the Left */}
                            <AnimatePresence>
                                {showGraph && graphData && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                                        className="w-full flex justify-start pointer-events-auto"
                                    >
                                        <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#0a0a10]/60 backdrop-blur-md shadow-xl w-fit">
                                            <GraphVisualizer graphData={graphData} />
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Loading / Response */}
                            {isLoading ? (
                                <div className="flex items-center gap-3 text-indigo-400 bg-white/5 p-4 rounded-xl w-fit border border-white/5">
                                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-pulse"></span>
                                    <span className="text-sm font-medium">{ragMode === "agentic" ? "Agent is analyzing & routing..." : "Processing neural response..."}</span>
                                </div>
                            ) : response ? (
                                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full text-sm text-gray-300 leading-relaxed bg-white/5 border border-white/5 p-6 rounded-2xl shadow-lg whitespace-pre-wrap">
                                    {response}
                                </motion.div>
                            ) : null}
                        </div>
                    )}
                </div>

                {/* Fixed Input Bar */}
                <div className="w-full max-w-4xl mx-auto p-4 shrink-0 pb-8 pointer-events-auto">
                    <form onSubmit={handleSubmit} className="flex items-center gap-2 bg-[#131524]/90 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-2xl relative z-50">

                        {/* Clip Icon for Attachments */}
                        {(ragMode === "agentic" || ragMode === "multimodal") && (
                            <div className="relative flex items-center justify-center pl-2 z-50">
                                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" id="fileUpload" />
                                <label htmlFor="fileUpload" className={`cursor-pointer transition-colors p-2 rounded-lg hover:bg-white/5 ${image ? 'text-green-400' : 'text-gray-400'}`} title="Attach Image">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                                </label>
                                {image && (
                                    <button type="button" onClick={() => setImage(null)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-4 h-4 text-[10px] flex items-center justify-center cursor-pointer">✕</button>
                                )}
                            </div>
                        )}

                        {/* Text Input */}
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={image ? "Image attached. Ask a question..." : "Message Neural Engine..."}
                            className="flex-1 bg-transparent border-none text-white px-3 py-3 outline-none placeholder-gray-500 text-sm relative z-50"
                        />

                        {/* Integrated RAG Selector */}
                        <div className="relative flex items-center pr-2 z-50 min-w-[130px]">
                            <select
                                value={ragMode}
                                onChange={(e) => {
                                    setRagMode(e.target.value);
                                    setGraphData(null);
                                    setAgentRoute(null);
                                    setImage(null);
                                }}
                                className="w-full appearance-none bg-transparent !border-0 !outline-none !ring-0 !shadow-none text-sm text-gray-300 font-medium cursor-pointer hover:text-white transition-colors pl-3 pr-8 py-2 rounded-xl focus:!border-0 focus:!outline-none focus:!ring-0 focus:!shadow-none z-50"
                            >
                                <option value="hybrid" className="bg-[#131524] text-white">Hybrid RAG</option>
                                <option value="graph" className="bg-[#131524] text-white">Graph RAG</option>
                                <option value="crag" className="bg-[#131524] text-white">Corrective RAG</option>
                                <option value="multimodal" className="bg-[#131524] text-white">Vision RAG</option>
                                <option value="agentic" className="bg-[#131524] text-white">Auto-Agent</option>
                            </select>
                            <svg className="w-4 h-4 text-gray-400 absolute right-2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                        </div>

                        {/* Send Button */}
                        <button
                            type="submit"
                            disabled={isLoading || !query.trim()}
                            className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 disabled:text-white/50 text-white p-3 px-5 rounded-xl font-medium transition-all flex items-center gap-2 ml-1 cursor-pointer relative z-50"
                        >
                            <span className="text-sm">Send</span>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                        </button>
                    </form>
                </div>
            </div>

            {/* 2. Immersive Glassmorphic Welcome Modal */}
            <AnimatePresence>
                {showWelcomeModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 pointer-events-auto"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20, opacity: 0 }}
                            animate={{ scale: 1, y: 0, opacity: 1 }}
                            exit={{ scale: 0.95, y: 10, opacity: 0 }}
                            transition={{ type: "spring", duration: 0.6 }}
                            className="relative w-full max-w-3xl bg-[#0a0a10]/80 border border-white/10 backdrop-blur-2xl shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] rounded-3xl p-8 md:p-12 overflow-hidden"
                        >
                            {/* Decorative Glowing Orbs */}
                            <div className="absolute -top-24 -left-24 w-64 h-64 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none"></div>
                            <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-purple-600/20 rounded-full blur-3xl pointer-events-none"></div>

                            {/* Close Button */}
                            <button
                                onClick={() => setShowWelcomeModal(false)}
                                className="absolute top-6 right-6 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-full transition-colors z-10 cursor-pointer border border-white/5"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>

                            <div className="relative z-10 text-center">
                                <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
                                    Neural <span className="text-indigo-400">Engine</span>
                                </h2>
                                <p className="text-gray-400 text-sm md:text-base mb-10 max-w-xl mx-auto leading-relaxed">
                                    Your unified autonomous research orchestrator. Select a module below to understand its capabilities, or simply dismiss to begin.
                                </p>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                                    <div className="bg-black/30 border border-white/5 p-5 rounded-2xl flex items-start gap-4 hover:bg-white/5 transition-colors cursor-default">
                                        <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl text-emerald-400 shrink-0">
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                        </div>
                                        <div>
                                            <h4 className="text-gray-200 font-semibold text-sm mb-1">Hybrid Vector RAG</h4>
                                            <p className="text-xs text-gray-500 leading-relaxed">Semantic and keyword search powered by Postgres pgvector.</p>
                                        </div>
                                    </div>

                                    <div className="bg-black/30 border border-white/5 p-5 rounded-2xl flex items-start gap-4 hover:bg-white/5 transition-colors cursor-default">
                                        <div className="bg-indigo-500/10 border border-indigo-500/20 p-3 rounded-xl text-indigo-400 shrink-0">
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                                        </div>
                                        <div>
                                            <h4 className="text-gray-200 font-semibold text-sm mb-1">Graph RAG</h4>
                                            <p className="text-xs text-gray-500 leading-relaxed">Multi-hop relationship tracing through Neo4j knowledge graphs.</p>
                                        </div>
                                    </div>

                                    <div className="bg-black/30 border border-white/5 p-5 rounded-2xl flex items-start gap-4 hover:bg-white/5 transition-colors cursor-default">
                                        <div className="bg-rose-500/10 border border-rose-500/20 p-3 rounded-xl text-rose-400 shrink-0">
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                                        </div>
                                        <div>
                                            <h4 className="text-gray-200 font-semibold text-sm mb-1">Corrective RAG</h4>
                                            <p className="text-xs text-gray-500 leading-relaxed">Self-grading document verification and hallucination prevention.</p>
                                        </div>
                                    </div>

                                    <div className="bg-black/30 border border-white/5 p-5 rounded-2xl flex items-start gap-4 hover:bg-white/5 transition-colors cursor-default">
                                        <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl text-amber-400 shrink-0">
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                        </div>
                                        <div>
                                            <h4 className="text-gray-200 font-semibold text-sm mb-1">Vision RAG</h4>
                                            <p className="text-xs text-gray-500 leading-relaxed">Multimodal LLM analysis of charts, diagrams, and architecture images.</p>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={() => setShowWelcomeModal(false)}
                                    className="mt-10 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3 rounded-xl font-medium transition-all shadow-lg shadow-indigo-500/25 border border-indigo-400/50 cursor-pointer"
                                >
                                    Initialize Engine
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar { width: 6px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
            `}</style>
        </div>
    );
}