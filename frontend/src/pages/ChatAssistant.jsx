import React, { useState, useRef, useEffect } from 'react';
import { sendChatMessage } from '../services/api';
import { Send, Bot, User, Leaf, Sparkles, Paperclip, Mic, FileText, Activity, Droplets, Zap, Building } from 'lucide-react';

const SUGGESTIONS = [
    { text: "Which building did use the high amount of electricity?", icon: Building },
    { text: "Generate Weekly Report", icon: FileText },
    { text: "Check for pending alerts", icon: Activity },
    { text: "What are the best energy-saving strategies?", icon: Zap },
    { text: "Why did water usage increase this week?", icon: Droplets }
];

const formatMessage = (text) => {
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong style="color:#e2e8f0">$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/\n/g, '<br/>');
};

export default function ChatAssistant() {
    const [messages, setMessages] = useState([
        {
            role: 'bot',
            content: "👋 Hello! I'm **EcoDecision AI**, your sustainability assistant.\n\nI can help you understand campus resource consumption, analyze trends, and suggest improvements. Try asking me something!",
            time: new Date()
        }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const send = async (text) => {
        const msg = text || input.trim();
        if (!msg || loading) return;
        setInput('');

        const userMsg = { role: 'user', content: msg, time: new Date() };
        setMessages(prev => [...prev, userMsg]);
        setLoading(true);

        try {
            const res = await sendChatMessage(msg);
            setMessages(prev => [...prev, {
                role: 'bot',
                content: res.data.response,
                source: res.data.source,
                time: new Date()
            }]);
        } catch {
            setMessages(prev => [...prev, {
                role: 'bot',
                content: 'Sorry, I encountered an error. Please make sure the backend server is running.',
                time: new Date()
            }]);
        }
        setLoading(false);
    };

    return (
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 64px)' }}>
            {/* Header */}
            <div style={{ marginBottom: '20px', borderBottom: '1px solid var(--color-border)', paddingBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                    <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Bot size={22} color="#000000" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '20px', fontWeight: 700, margin: 0, color: '#000000' }}>EcoDecision AI Assistant</h1>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
                            <span style={{ fontSize: '13px', color: '#10b981', fontWeight: 500 }}>Online</span>
                        </div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', flex: 1, minHeight: 0 }}>
                {/* Chat Area */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    {/* Messages */}
                    <div className="glass-card" style={{ flex: 1, padding: '20px', overflowY: 'auto', marginBottom: '12px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {messages.map((msg, i) => (
                            <div key={i} style={{ display: 'flex', gap: '12px', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row', alignItems: 'flex-start' }}>
                                <div style={{
                                    width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
                                    background: msg.role === 'user' ? '#0f172a' : '#115e59', // user dark, bot dark green icon bg
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    overflow: 'hidden'
                                }}>
                                    {msg.role === 'user' ?
                                        <img src={`https://ui-avatars.com/api/?name=Alex+Rivera&background=0D8ABC&color=fff`} alt="User" style={{ width: '100%', height: '100%' }} />
                                        : <Bot size={20} color="white" />
                                    }
                                </div>
                                <div>
                                    <div className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-bot'}
                                        dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
                                    />
                                    <div style={{ fontSize: '11px', color: '#000000', marginTop: '4px', textAlign: msg.role === 'user' ? 'right' : 'left' }}>
                                        {msg.time?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        {msg.source && <span style={{ marginLeft: '6px', color: '#000000' }}>· {msg.source}</span>}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {loading && (
                            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg,#1e3a5f,#162032)', border: '1px solid rgba(16,185,129,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Leaf size={16} color="#10b981" />
                                </div>
                                <div className="chat-bubble-bot" style={{ display: 'flex', gap: '4px', alignItems: 'center', padding: '14px 18px' }}>
                                    {[0, 1, 2].map(j => (
                                        <div key={j} style={{
                                            width: '7px', height: '7px', borderRadius: '50%', background: '#10b981',
                                            animation: `pulse-green 1.2s ease infinite ${j * 0.2}s`
                                        }} />
                                    ))}
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {/* Input */}
                    <div style={{
                        background: '#f8fafc', borderRadius: '24px', padding: '12px 16px',
                        display: 'flex', gap: '12px', alignItems: 'center',
                        border: '1px solid #e2e8f0'
                    }}>
                        <input
                            style={{ border: 'none', background: 'transparent', flex: 1, fontSize: '15px', color: '#000000', outline: 'none' }}
                            placeholder="Ask about sustainability insights..."
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
                        />
                        <button style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#000000', display: 'flex' }}>
                            <Paperclip size={20} />
                        </button>
                        <button style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#000000', display: 'flex' }}>
                            <Mic size={20} />
                        </button>
                        <button
                            onClick={() => send()}
                            disabled={!input.trim() || loading}
                            style={{
                                background: '#115e59', color: 'white', borderRadius: '50%',
                                width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                border: 'none', cursor: input.trim() ? 'pointer' : 'default',
                                opacity: input.trim() ? 1 : 0.5, flexShrink: 0
                            }}
                        >
                            <Send size={18} />
                        </button>
                    </div>
                </div>

                {/* Suggestions Panel on the Right */}
                <div style={{ width: '280px', display: 'flex', flexDirection: 'column', gap: '12px', flexShrink: 0 }}>
                    <div className="glass-card" style={{ padding: '18px' }}>
                        <div style={{ fontSize: '13px', color: '#000000', fontWeight: 700, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Bot size={16} /> SUGGESTED QUESTIONS
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {SUGGESTIONS.map((s, i) => {
                                const Icon = s.icon;
                                return (
                                    <button key={i} onClick={() => send(s.text)} style={{
                                        background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.12)',
                                        borderRadius: '8px', padding: '12px', cursor: 'pointer', textAlign: 'left',
                                        color: '#000000', fontSize: '13px', transition: 'all 0.15s',
                                        display: 'flex', gap: '10px', alignItems: 'flex-start'
                                    }}
                                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(16,185,129,0.1)'; e.currentTarget.style.color = '#115e59'; }}
                                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(16,185,129,0.04)'; e.currentTarget.style.color = '#000000'; }}
                                    >
                                        <div style={{ marginTop: '2px' }}><Icon size={16} color="#115e59" /></div>
                                        <span style={{ lineHeight: '1.4' }}>{s.text}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
