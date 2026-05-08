import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Trash2, Bot, User } from 'lucide-react';
import { HfInference } from '@huggingface/inference';

const STORAGE_KEY = 'dashboard_chat_history';

export const Chatbot = ({ issData, astronauts, articles, locationName }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setMessages(JSON.parse(saved));
    } else {
      setMessages([{ role: 'assistant', content: 'Hello! Ask me about the ISS or latest news.' }]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const clearChat = () => {
    const initMsg = [{ role: 'assistant', content: 'Chat cleared. How can I help you?' }];
    setMessages(initMsg);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initMsg));
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsTyping(true);

    const hfToken = import.meta.env.VITE_AI_TOKEN;
    if (!hfToken) {
      setMessages([...newMessages, { role: 'assistant', content: 'Error: Hugging Face API token is not configured.' }]);
      setIsTyping(false);
      return;
    }

    try {
      const hf = new HfInference(hfToken);
      
      // Construct context based on dashboard data
      const context = `
You are an AI assistant for a space and tech dashboard.
RULES:
1. You can ONLY answer using the provided dashboard data below.
2. DO NOT use outside knowledge. DO NOT guess.
3. Keep answers concise.

DASHBOARD DATA:
- ISS Current Location Name: ${locationName}
- ISS Speed: ${issData?.speed ? Math.round(issData.speed) : 'Unknown'} km/h
- ISS Coordinates: Lat ${issData?.lat?.toFixed(4)}, Lon ${issData?.lon?.toFixed(4)}
- Astronauts in space: ${astronauts?.number || 0}. Names: ${astronauts?.people?.map(p => p.name).join(', ') || 'None'}
- News Articles Available: ${articles?.length || 0}
- Latest News Headlines:
${articles?.slice(0, 5).map(a => `- ${a.title} (Source: ${a.source?.name})`).join('\n')}
      `.trim();

      const systemPrompt = { role: 'system', content: context };
      
      // Only send system prompt and recent history to keep context window small
      const recentHistory = newMessages.slice(-5).map(m => ({
        role: m.role,
        content: m.content
      }));

      // For Qwen-72B (since Mistral-7B was removed from HF free tier), the chat completion API formatting is handled by HfInference
      const response = await hf.chatCompletion({
        model: 'Qwen/Qwen2.5-72B-Instruct',
        messages: [systemPrompt, ...recentHistory],
        max_tokens: 250,
        temperature: 0.2,
      });

      const botReply = response.choices[0].message.content;
      setMessages([...newMessages, { role: 'assistant', content: botReply }]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages([...newMessages, { role: 'assistant', content: `Error: ${error.message || 'Please try again later.'}` }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 p-4 rounded-full bg-primary text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all z-50 ${isOpen ? 'scale-0 opacity-0 pointer-events-none' : 'scale-100 opacity-100'}`}
      >
        <MessageSquare size={24} />
      </button>

      <div className={`fixed bottom-6 right-6 w-[350px] max-w-[calc(100vw-3rem)] h-[500px] max-h-[calc(100vh-6rem)] bg-surface border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl flex flex-col z-50 transition-all duration-300 transform origin-bottom-right ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0 pointer-events-none'}`}>
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 rounded-t-2xl">
          <div className="flex items-center space-x-2 text-primary font-bold">
            <Bot size={20} />
            <span>Dashboard AI</span>
          </div>
          <div className="flex items-center space-x-2">
            <button onClick={clearChat} title="Clear Chat" className="p-1.5 text-textMuted hover:text-red-500 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md transition-colors">
              <Trash2 size={16} />
            </button>
            <button onClick={() => setIsOpen(false)} className="p-1.5 text-textMuted hover:text-textMain hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md transition-colors">
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${msg.role === 'user' ? 'bg-primary text-white rounded-br-none' : 'bg-gray-100 dark:bg-gray-800 text-textMain rounded-bl-none'}`}>
                {msg.content}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-bl-none px-4 py-3 text-sm flex space-x-1">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSend} className="p-3 border-t border-gray-200 dark:border-gray-800">
          <div className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about ISS or News..."
              className="w-full pl-4 pr-12 py-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-textMain"
              disabled={isTyping}
            />
            <button
              type="submit"
              disabled={isTyping || !input.trim()}
              className="absolute right-2 p-2 bg-primary text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send size={16} />
            </button>
          </div>
        </form>
      </div>
    </>
  );
};
