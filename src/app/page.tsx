'use client';

// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Frontend_Architecture §3, §4
// Purpose: Main page — three-panel layout with sidebar, chat, and live feed
// Date: 2026-02-24

import { useState, useRef, useEffect, useCallback } from 'react';
import styles from './page.module.css';

// ─── Types ───────────────────────────────────────────────────────────────────

interface Agent {
  id: string;
  name: string;
  role: string;
  state: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  created_at: string;
}

interface FeedEvent {
  id: string;
  icon: string;
  title: string;
  detail?: string;
  level: string;
  created_at: string;
}

// ─── API Helpers ─────────────────────────────────────────────────────────────

function getAuthHeaders(): HeadersInit {
  const token = typeof window !== 'undefined'
    ? localStorage.getItem('gravity_claw_token') || ''
    : '';
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(path, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function HomePage() {
  // ── State ──
  const [token, setToken] = useState('');
  const [isAuthed, setIsAuthed] = useState(false);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [feedEvents, setFeedEvents] = useState<FeedEvent[]>([]);
  const [newAgentName, setNewAgentName] = useState('');
  const [systemStatus, setSystemStatus] = useState<any>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // ── Auth ──
  const handleAuth = useCallback(() => {
    localStorage.setItem('gravity_claw_token', token);
    setIsAuthed(true);
  }, [token]);

  // ── Load agents ──
  const loadAgents = useCallback(async () => {
    try {
      const data = await apiGet<{ agents: Agent[] }>('/api/agents');
      setAgents(data.agents);
    } catch (err) {
      console.error('Failed to load agents', err);
    }
  }, []);

  // ── Load feed ──
  const loadFeed = useCallback(async () => {
    try {
      const data = await apiGet<{ events: FeedEvent[] }>('/api/feed');
      setFeedEvents(data.events);
    } catch (err) {
      console.error('Failed to load feed', err);
    }
  }, []);

  // ── Load health ──
  const loadStatus = useCallback(async () => {
    try {
      const data = await apiGet<any>('/api/health');
      setSystemStatus(data);
    } catch (err) {
      console.error('Failed to load health', err);
    }
  }, []);

  // ── On auth ──
  useEffect(() => {
    if (isAuthed) {
      loadAgents();
      loadFeed();
      loadStatus();

      const interval = setInterval(loadFeed, 5000);
      return () => clearInterval(interval);
    }
  }, [isAuthed, loadAgents, loadFeed, loadStatus]);

  // ── Auto-scroll ──
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ── Create agent ──
  const createAgent = async () => {
    if (!newAgentName.trim()) return;
    try {
      await apiPost('/api/agents', { name: newAgentName.trim() });
      setNewAgentName('');
      loadAgents();
    } catch (err) {
      console.error('Failed to create agent', err);
    }
  };

  // ── Select agent ──
  const selectAgent = (agent: Agent) => {
    setSelectedAgent(agent);
    setMessages([]);
    setConversationId(null);
  };

  // ── Send message ──
  const sendMessage = async () => {
    if (!input.trim() || !selectedAgent || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setIsLoading(true);

    // Optimistic update
    setMessages((prev) => [
      ...prev,
      {
        id: `temp-${Date.now()}`,
        role: 'user',
        content: userMessage,
        created_at: new Date().toISOString(),
      },
    ]);

    try {
      const data = await apiPost<{
        conversationId: string;
        response: string;
        tokenUsage: any;
      }>('/api/chat', {
        agentId: selectedAgent.id,
        message: userMessage,
        conversationId: conversationId || undefined,
      });

      setConversationId(data.conversationId);
      setMessages((prev) => [
        ...prev,
        {
          id: `resp-${Date.now()}`,
          role: 'assistant',
          content: data.response,
          created_at: new Date().toISOString(),
        },
      ]);

      loadFeed();
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'system',
          content: `Error: ${(err as Error).message}`,
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  // ── Key handler ──
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // ── Auth screen ──
  if (!isAuthed) {
    return (
      <div className={styles.authScreen}>
        <div className={styles.authCard}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>🦀</span>
            <h1>Gravity Claw</h1>
          </div>
          <p className={styles.authSubtitle}>
            Local-First AI Operating System
          </p>
          <div className={styles.authForm}>
            <label htmlFor="token-input">Auth Token</label>
            <input
              id="token-input"
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAuth()}
              placeholder="Paste your AUTH_TOKEN from .env.local"
              autoFocus
            />
            <button
              className={styles.authButton}
              onClick={handleAuth}
              disabled={!token.trim()}
            >
              Connect
            </button>
          </div>
          <p className={styles.authHint}>
            Find your token in <code>.env.local</code> (auto-generated on first run)
          </p>
        </div>
      </div>
    );
  }

  // ── Main App ──
  return (
    <div className={styles.app}>
      {/* ─── Sidebar ──────────────────────────────────────────────────────── */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <span className={styles.logoSmall}>🦀</span>
          <h2>Gravity Claw</h2>
        </div>

        <div className={styles.section}>
          <h3>Agents</h3>
          <div className={styles.createAgent}>
            <input
              value={newAgentName}
              onChange={(e) => setNewAgentName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && createAgent()}
              placeholder="New agent name..."
            />
            <button
              className={styles.createButton}
              onClick={createAgent}
              disabled={!newAgentName.trim()}
            >
              +
            </button>
          </div>

          <div className={styles.agentList}>
            {agents.map((agent) => (
              <button
                key={agent.id}
                className={`${styles.agentItem} ${
                  selectedAgent?.id === agent.id ? styles.agentSelected : ''
                }`}
                onClick={() => selectAgent(agent)}
              >
                <span className={styles.agentDot}
                  style={{
                    background:
                      agent.state === 'idle'
                        ? 'var(--color-success)'
                        : agent.state === 'thinking'
                          ? 'var(--color-warning)'
                          : 'var(--color-text-muted)',
                  }}
                />
                <span className={styles.agentName}>{agent.name}</span>
                <span className={styles.agentRole}>{agent.role}</span>
              </button>
            ))}
            {agents.length === 0 && (
              <p className={styles.emptyState}>No agents yet. Create one above.</p>
            )}
          </div>
        </div>

        {systemStatus && (
          <div className={styles.statusBar}>
            <span className={`${styles.statusDot} ${
              systemStatus.status === 'ok' ? styles.statusOk : styles.statusErr
            }`} />
            <span>
              {systemStatus.services?.providers?.filter((p: any) => p.available).length || 0} providers
            </span>
          </div>
        )}
      </aside>

      {/* ─── Main Chat Area ──────────────────────────────────────────────── */}
      <main className={styles.main}>
        {selectedAgent ? (
          <>
            <div className={styles.chatHeader}>
              <h2>{selectedAgent.name}</h2>
              <span className={styles.chatModel}>
                {selectedAgent.role}
              </span>
            </div>

            <div className={styles.messages}>
              {messages.length === 0 && (
                <div className={styles.welcomeMsg}>
                  <span className={styles.welcomeIcon}>💬</span>
                  <h3>Chat with {selectedAgent.name}</h3>
                  <p>Send a message to start the conversation.</p>
                </div>
              )}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`${styles.message} ${styles[`message_${msg.role}`]}`}
                >
                  <div className={styles.messageRole}>
                    {msg.role === 'user' ? '👤' : msg.role === 'assistant' ? '🤖' : '⚙️'}
                  </div>
                  <div className={styles.messageContent}>
                    <pre>{msg.content}</pre>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className={`${styles.message} ${styles.message_assistant}`}>
                  <div className={styles.messageRole}>🤖</div>
                  <div className={styles.messageContent}>
                    <span className={styles.thinking}>Thinking...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className={styles.inputArea}>
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Message ${selectedAgent.name}...`}
                rows={1}
                disabled={isLoading}
              />
              <button
                className={styles.sendButton}
                onClick={sendMessage}
                disabled={!input.trim() || isLoading}
              >
                ↑
              </button>
            </div>
          </>
        ) : (
          <div className={styles.noAgent}>
            <span className={styles.noAgentIcon}>🦀</span>
            <h2>Welcome to Gravity Claw</h2>
            <p>Select or create an agent from the sidebar to begin.</p>
          </div>
        )}
      </main>

      {/* ─── Live Feed Panel ──────────────────────────────────────────────── */}
      <aside className={styles.feedPanel}>
        <div className={styles.feedHeader}>
          <h3>Live Feed</h3>
          <button onClick={loadFeed} className={styles.refreshBtn}>↻</button>
        </div>

        <div className={styles.feedList}>
          {feedEvents.map((event) => (
            <div
              key={event.id}
              className={`${styles.feedItem} ${styles[`feed_${event.level}`]}`}
            >
              <span className={styles.feedIcon}>{event.icon}</span>
              <div>
                <p className={styles.feedTitle}>{event.title}</p>
                {event.detail && (
                  <p className={styles.feedDetail}>{event.detail}</p>
                )}
              </div>
            </div>
          ))}
          {feedEvents.length === 0 && (
            <p className={styles.emptyState}>No events yet</p>
          )}
        </div>
      </aside>
    </div>
  );
}
