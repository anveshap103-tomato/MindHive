import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Bot, User, Trash2 } from 'lucide-react';
import { generateChatResponse } from '../services/chat';
import { getItem, setItem, removeItem } from '../utils/storage';
import './Chatbot.css';

const WELCOME_MSG = {
  role: 'assistant',
  content: 'Hi! I\'m MindHive AI 🤖\nAsk me about the ISS location, speed, astronauts in space, or the latest news headlines on your dashboard.',
};

export default function Chatbot({ context }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef(null);

  // Load from localStorage
  useEffect(() => {
    const saved = getItem('chat_history');
    setMessages(saved && saved.length > 0 ? saved : [WELCOME_MSG]);
  }, []);

  // Persist (max 30)
  useEffect(() => {
    if (messages.length > 0) {
      setItem('chat_history', messages.slice(-30), 60 * 24);
    }
  }, [messages]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || isTyping) return;

    setInput('');
    const updated = [...messages, { role: 'user', content: text }];
    setMessages(updated);
    setIsTyping(true);

    try {
      const reply = await generateChatResponse(updated, context);
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, an error occurred while contacting the AI.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  const clearChat = () => {
    removeItem('chat_history');
    setMessages([WELCOME_MSG]);
  };

  return (
    <>
      {/* Floating FAB */}
      <button
        onClick={() => setIsOpen(true)}
        className={`chat-fab ${isOpen ? 'chat-fab--hidden' : ''}`}
        title="Open AI chat"
      >
        <MessageSquare size={24} />
      </button>

      {/* Chat Window */}
      <div className={`chat-window glass-card ${isOpen ? 'chat-window--open' : ''}`}>
        {/* Header */}
        <div className="chat-header">
          <div className="chat-header-info">
            <Bot size={22} className="chat-bot-icon" />
            <div>
              <h3 className="chat-header-name">MindHive AI</h3>
              <span className="chat-header-status">
                <span className="status-dot"></span> Online
              </span>
            </div>
          </div>
          <div className="chat-header-actions">
            <button className="btn-icon" onClick={clearChat} title="Clear chat"><Trash2 size={15} /></button>
            <button className="btn-icon" onClick={() => setIsOpen(false)} title="Close"><X size={18} /></button>
          </div>
        </div>

        {/* Messages */}
        <div className="chat-messages">
          {messages.map((msg, i) => (
            <div key={i} className={`chat-bubble-row ${msg.role === 'user' ? 'chat-bubble-row--user' : ''}`}>
              <div className={`chat-avatar ${msg.role === 'user' ? 'chat-avatar--user' : 'chat-avatar--bot'}`}>
                {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
              </div>
              <div className={`chat-bubble ${msg.role === 'user' ? 'chat-bubble--user' : 'chat-bubble--bot'}`}>
                {msg.content}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="chat-bubble-row">
              <div className="chat-avatar chat-avatar--bot"><Bot size={14} /></div>
              <div className="chat-bubble chat-bubble--bot typing-indicator">
                <span className="dot"></span><span className="dot"></span><span className="dot"></span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <form className="chat-input-bar" onSubmit={handleSend}>
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Ask about ISS or News…"
            className="chat-input"
            disabled={isTyping}
          />
          <button
            type="submit"
            disabled={isTyping || !input.trim()}
            className="chat-send-btn"
          >
            <Send size={16} />
          </button>
        </form>
        <div className="chat-footer">Powered by Mistral-7B-Instruct</div>
      </div>
    </>
  );
}
