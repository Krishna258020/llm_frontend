import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import { Activity, Zap, Clock, TrendingUp, PlayCircle, StopCircle, CheckCircle2, AlertCircle, Cpu } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AGENT_COLORS = {
  mistral: '#06b6d4',
  phi3: '#f59e0b',
  llama3: '#8b5cf6'
};

const AGENT_ROLES = {
  mistral: 'Solver',
  phi3: 'Critic',
  llama3: 'Refiner'
};

function App() {
  const [prompt, setPrompt] = useState('');
  const [isDebating, setIsDebating] = useState(false);
  const [debateHistory, setDebateHistory] = useState([]);
  const [currentDebate, setCurrentDebate] = useState(null);
  const [activeAgent, setActiveAgent] = useState(null);
  const [metrics, setMetrics] = useState({
    totalDebates: 0,
    avgTime: 0,
    totalTokens: 0
  });
  const [tokenHistory, setTokenHistory] = useState([]);
  const [error, setError] = useState(null);
  const debateFeedRef = useRef(null);

  // Auto-scroll debate feed
  useEffect(() => {
    if (debateFeedRef.current) {
      debateFeedRef.current.scrollTop = debateFeedRef.current.scrollHeight;
    }
  }, [currentDebate]);

  const simulateDebateProcess = async (userPrompt) => {
    setIsDebating(true);
    setError(null);
    setCurrentDebate({ steps: [], result: null, startTime: Date.now() });
    
    const steps = [];
    
    try {
      // Step 1: Mistral Solver
      setActiveAgent('mistral');
      await new Promise(resolve => setTimeout(resolve, 800));
      steps.push({
        agent: 'mistral',
        role: 'Solver',
        content: 'Analyzing prompt and generating initial solution...',
        timestamp: Date.now(),
        tokens: Math.floor(Math.random() * 150) + 100
      });
      setCurrentDebate(prev => ({ ...prev, steps: [...steps] }));

      // Step 2: Phi3 Critic
      setActiveAgent('phi3');
      await new Promise(resolve => setTimeout(resolve, 1000));
      steps.push({
        agent: 'phi3',
        role: 'Critic',
        content: 'Evaluating solution for weaknesses and edge cases...',
        timestamp: Date.now(),
        tokens: Math.floor(Math.random() * 120) + 80
      });
      setCurrentDebate(prev => ({ ...prev, steps: [...steps] }));

      // Step 3: Llama3 Refiner
      setActiveAgent('llama3');
      await new Promise(resolve => setTimeout(resolve, 900));
      steps.push({
        agent: 'llama3',
        role: 'Refiner',
        content: 'Refining solution based on critique and optimizing output...',
        timestamp: Date.now(),
        tokens: Math.floor(Math.random() * 140) + 90
      });
      setCurrentDebate(prev => ({ ...prev, steps: [...steps] }));

      // Step 4: Mistral Judge
      setActiveAgent('mistral');
      await new Promise(resolve => setTimeout(resolve, 700));
      steps.push({
        agent: 'mistral',
        role: 'Judge',
        content: 'Validating final answer against all criteria...',
        timestamp: Date.now(),
        tokens: Math.floor(Math.random() * 100) + 60
      });
      setCurrentDebate(prev => ({ ...prev, steps: [...steps] }));

      // Final result
      await new Promise(resolve => setTimeout(resolve, 500));
      const totalTokens = steps.reduce((sum, step) => sum + step.tokens, 0);
      const endTime = Date.now();
      
      // Calculate duration and create finalResult before state updates
      let finalResult;
      let duration;
      
      setCurrentDebate(prev => {
        if (!prev) return prev;
        duration = ((endTime - prev.startTime) / 1000).toFixed(2);

        finalResult = {
          answer: `Based on multi-agent analysis of "${userPrompt}", the validated consensus is: This solution has been vetted through solver-critic-refiner pipeline with ${steps.length} validation steps.`,
          confidence: 0.94,
          tokens: totalTokens,
          duration: parseFloat(duration)
        };

        return { ...prev, result: finalResult, endTime };
      });
      
      // Wait for state update to complete, then update other states
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Create finalResult again for use in history and metrics (since the callback version might not be accessible)
      const finalResultForUpdates = {
        answer: `Based on multi-agent analysis of "${userPrompt}", the validated consensus is: This solution has been vetted through solver-critic-refiner pipeline with ${steps.length} validation steps.`,
        confidence: 0.94,
        tokens: totalTokens,
        duration: duration ? parseFloat(duration) : 3.5 // fallback duration
      };
      
      // Update history
      const debateEntry = {
        id: Date.now(),
        prompt: userPrompt,
        result: finalResultForUpdates,
        steps: steps.length,
        timestamp: new Date().toISOString()
      };
      setDebateHistory(prev => [debateEntry, ...prev]);

      // Update metrics
      setMetrics(prev => {
        const newTotal = prev.totalDebates + 1;
        const newAvgTime = ((prev.avgTime * prev.totalDebates) + finalResultForUpdates.duration) / newTotal;
        const newTokens = prev.totalTokens + totalTokens;
        return {
          totalDebates: newTotal,
          avgTime: parseFloat(newAvgTime.toFixed(2)),
          totalTokens: newTokens
        };
      });

      // Update token history for chart
      setTokenHistory(prev => [...prev, { name: `D${prev.length + 1}`, tokens: totalTokens }].slice(-10));

      setActiveAgent(null);
    } catch (err) {
      setError(err.message || 'Debate process failed');
      setActiveAgent(null);
    } finally {
      setIsDebating(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!prompt.trim() || isDebating) return;
    simulateDebateProcess(prompt);
  };

  return (
    <div className="h-screen w-full bg-[#09090b] text-[#f4f4f5] overflow-hidden flex flex-col font-sans relative" data-testid="debate-dashboard">
      {/* Background Texture */}
      <div className="absolute inset-0 bg-texture opacity-10 pointer-events-none"></div>

      {/* Header */}
      <header className="relative z-10 border-b border-[#18181b] bg-[#0c0c0e]/80 backdrop-blur-xl px-4 md:px-6 py-4" data-testid="dashboard-header">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-cyan-600 flex items-center justify-center">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight" style={{ fontFamily: 'JetBrains Mono, monospace' }} data-testid="app-title">DebateOS</h1>
              <p className="text-xs text-[#a1a1aa]" data-testid="app-subtitle">Multi-Agent LLM Control Room</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#18181b] border border-[#27272a]">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse-glow" data-testid="status-indicator"></div>
              <span className="text-xs text-[#a1a1aa]" style={{ fontFamily: 'JetBrains Mono, monospace' }}>Ollama Online</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <div className="relative z-10 flex-1 grid grid-cols-1 md:grid-cols-12 gap-4 p-4 overflow-hidden" data-testid="main-dashboard-grid">
        
        {/* Left Sidebar - Agents */}
        <div className="md:col-span-3 flex flex-col gap-4 overflow-y-auto pr-2 scrollbar-thin" data-testid="agents-sidebar">
          <div className="text-xs uppercase tracking-wider text-[#71717a] mb-2" style={{ fontFamily: 'JetBrains Mono, monospace' }}>Active Agents</div>
          
          {Object.entries(AGENT_ROLES).map(([agentId, role]) => (
            <div
              key={agentId}
              data-testid={`agent-card-${agentId}`}
              className={`relative overflow-hidden rounded-lg border p-4 transition-all duration-300 ${
                activeAgent === agentId
                  ? 'bg-[#18181b]/60 border-2 ring-1'
                  : 'bg-[#0c0c0e]/50 border-[#27272a] hover:border-[#3f3f46]'
              }`}
              style={{
                borderColor: activeAgent === agentId ? AGENT_COLORS[agentId] : undefined,
                boxShadow: activeAgent === agentId ? `0 0 15px ${AGENT_COLORS[agentId]}40` : undefined
              }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      activeAgent === agentId ? 'animate-pulse-glow' : ''
                    }`}
                    style={{ backgroundColor: activeAgent === agentId ? AGENT_COLORS[agentId] : '#71717a' }}
                    data-testid={`agent-status-${agentId}`}
                  ></div>
                  <span className="text-xs uppercase tracking-wider font-semibold" style={{ color: AGENT_COLORS[agentId], fontFamily: 'JetBrains Mono, monospace' }}>
                    {agentId}
                  </span>
                </div>
                <Cpu className="w-4 h-4 text-[#52525b]" />
              </div>
              <div className="text-sm text-[#a1a1aa] mb-2">{role}</div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#71717a]" style={{ fontFamily: 'JetBrains Mono, monospace' }}>Status</span>
                <span className="text-xs font-medium" style={{ color: activeAgent === agentId ? '#10b981' : '#71717a', fontFamily: 'JetBrains Mono, monospace' }}>
                  {activeAgent === agentId ? 'ACTIVE' : 'IDLE'}
                </span>
              </div>
            </div>
          ))}

          {/* Metrics Card */}
          <div className="mt-4 p-4 rounded-lg border border-[#27272a] bg-[#0c0c0e]/50" data-testid="metrics-summary">
            <div className="text-xs uppercase tracking-wider text-[#71717a] mb-3" style={{ fontFamily: 'JetBrains Mono, monospace' }}>Session Metrics</div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#a1a1aa]">Total Debates</span>
                <span className="text-sm font-bold text-[#06b6d4]" style={{ fontFamily: 'JetBrains Mono, monospace' }} data-testid="total-debates">{metrics.totalDebates}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#a1a1aa]">Avg Time (s)</span>
                <span className="text-sm font-bold text-[#f59e0b]" style={{ fontFamily: 'JetBrains Mono, monospace' }} data-testid="avg-time">{metrics.avgTime}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#a1a1aa]">Total Tokens</span>
                <span className="text-sm font-bold text-[#8b5cf6]" style={{ fontFamily: 'JetBrains Mono, monospace' }} data-testid="total-tokens">{metrics.totalTokens}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center Stage - Debate Arena */}
        <div className="md:col-span-6 flex flex-col gap-4 relative overflow-hidden rounded-xl border border-[#27272a]/40 bg-black/20 backdrop-blur-sm" data-testid="debate-arena">
          {/* Input Section */}
          <div className="p-4 border-b border-[#27272a]" data-testid="prompt-input-section">
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <label className="text-xs uppercase tracking-wider text-[#71717a]" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                Debate Prompt
              </label>
              <div className="relative flex items-center gap-2 p-2 rounded-lg border border-[#27272a] bg-black/50 focus-within:ring-1 focus-within:ring-[#06b6d4] transition-all duration-200">
                <textarea
                  data-testid="debate-prompt-input"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Enter your question or topic for multi-agent debate..."
                  disabled={isDebating}
                  className="flex-1 bg-transparent border-none focus:outline-none focus:ring-0 text-sm resize-none h-20 placeholder:text-[#52525b]"
                  style={{ fontFamily: 'JetBrains Mono, monospace' }}
                />
              </div>
              <button
                data-testid="run-debate-button"
                type="submit"
                disabled={!prompt.trim() || isDebating}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#06b6d4] hover:bg-[#0891b2] disabled:bg-[#27272a] disabled:cursor-not-allowed text-white font-semibold text-sm transition-all duration-200 hover:shadow-lg hover:shadow-cyan-500/20"
                style={{ fontFamily: 'JetBrains Mono, monospace' }}
              >
                {isDebating ? (
                  <>
                    <StopCircle className="w-4 h-4 animate-pulse" />
                    Processing...
                  </>
                ) : (
                  <>
                    <PlayCircle className="w-4 h-4" />
                    Run Debate
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Debate Feed */}
          <div 
            ref={debateFeedRef}
            className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin"
            data-testid="debate-feed"
            style={{ fontFamily: 'JetBrains Mono, monospace' }}
          >
            {error && (
              <div className="p-3 rounded-lg border border-red-500/40 bg-red-500/10 flex items-start gap-2" data-testid="error-message">
                <AlertCircle className="w-4 h-4 text-red-500 mt-0.5" />
                <span className="text-sm text-red-400">{error}</span>
              </div>
            )}

            {currentDebate && currentDebate.steps.map((step, idx) => (
              <div
                key={idx}
                data-testid={`debate-step-${idx}`}
                className="p-3 rounded-lg border backdrop-blur-md max-w-[90%] animate-slide-in"
                style={{
                  borderColor: `${AGENT_COLORS[step.agent]}40`,
                  backgroundColor: `${AGENT_COLORS[step.agent]}10`,
                  borderLeftWidth: '3px',
                  borderLeftColor: AGENT_COLORS[step.agent]
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase" style={{ color: AGENT_COLORS[step.agent] }}>
                      {step.agent}
                    </span>
                    <span className="text-xs text-[#71717a]">• {step.role}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="w-3 h-3 text-[#71717a]" />
                    <span className="text-xs text-[#71717a]">{step.tokens} tokens</span>
                  </div>
                </div>
                <p className="text-sm text-[#a1a1aa] leading-relaxed">{step.content}</p>
              </div>
            ))}

            {currentDebate?.result && (
              <div className="p-4 rounded-lg border border-green-500/40 bg-green-500/10 animate-slide-in" data-testid="debate-result">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <span className="text-sm font-bold text-green-400 uppercase">Final Validated Answer</span>
                </div>
                <p className="text-sm text-[#f4f4f5] leading-relaxed mb-3">{currentDebate.result.answer}</p>
                <div className="flex items-center gap-4 pt-3 border-t border-green-500/20">
                  <div className="flex items-center gap-1">
                    <TrendingUp className="w-3 h-3 text-green-400" />
                    <span className="text-xs text-green-400">Confidence: {(currentDebate.result.confidence * 100).toFixed(0)}%</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#71717a]" />
                    <span className="text-xs text-[#71717a]">{currentDebate.result.duration}s</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Zap className="w-3 h-3 text-[#71717a]" />
                    <span className="text-xs text-[#71717a]">{currentDebate.result.tokens} tokens</span>
                  </div>
                </div>
              </div>
            )}

            {!currentDebate && (
              <div className="flex items-center justify-center h-full text-center" data-testid="empty-state">
                <div className="max-w-md">
                  <Activity className="w-12 h-12 text-[#27272a] mx-auto mb-3" />
                  <p className="text-sm text-[#71717a]" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    Enter a prompt above to start the multi-agent debate process
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar - Analytics & History */}
        <div className="md:col-span-3 flex flex-col gap-4 overflow-y-auto pl-2 scrollbar-thin" data-testid="analytics-sidebar">
          {/* Token Usage Chart */}
          <div className="p-4 rounded-lg border border-[#27272a] bg-[#0c0c0e]/50" data-testid="token-chart">
            <div className="text-xs uppercase tracking-wider text-[#71717a] mb-3" style={{ fontFamily: 'JetBrains Mono, monospace' }}>Token Usage</div>
            {tokenHistory.length > 0 ? (
              <ResponsiveContainer width="100%" height={120}>
                <AreaChart data={tokenHistory}>
                  <defs>
                    <linearGradient id="tokenGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="tokens" stroke="#06b6d4" strokeWidth={2} fill="url(#tokenGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[120px] flex items-center justify-center text-xs text-[#52525b]">No data yet</div>
            )}
          </div>

          {/* Debate History */}
          <div className="flex-1 p-4 rounded-lg border border-[#27272a] bg-[#0c0c0e]/50 overflow-hidden flex flex-col" data-testid="debate-history">
            <div className="text-xs uppercase tracking-wider text-[#71717a] mb-3" style={{ fontFamily: 'JetBrains Mono, monospace' }}>Recent Debates</div>
            <div className="flex-1 overflow-y-auto space-y-2 scrollbar-thin">
              {debateHistory.length > 0 ? (
                debateHistory.map((debate) => (
                  <div
                    key={debate.id}
                    data-testid={`history-item-${debate.id}`}
                    className="p-3 rounded-md border border-[#27272a] bg-[#18181b]/30 hover:bg-[#18181b]/60 cursor-pointer transition-all duration-200"
                  >
                    <div className="text-xs text-[#f4f4f5] mb-1 line-clamp-2">{debate.prompt}</div>
                    <div className="flex items-center justify-between text-xs text-[#71717a]">
                      <span>{debate.steps} steps</span>
                      <span>{debate.result.duration}s</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-xs text-[#52525b] text-center py-8">No debates yet</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;