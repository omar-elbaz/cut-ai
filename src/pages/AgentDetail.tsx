import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useAppData } from "../context/AppDataContext";
import { Avatar } from "../components/Avatar";
import { Badge, Button, Card } from "../components/ui";
import { Icon } from "../components/Icon";

export function AgentDetail() {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { getAgent, executives, runAgent, agentRuns, getExecutive } = useAppData();

  const agent = id ? getAgent(id) : undefined;
  const preselectedExec = searchParams.get("exec") ?? "";
  const [executiveId, setExecutiveId] = useState(preselectedExec);
  const [input, setInput] = useState("");
  const [activeRunId, setActiveRunId] = useState<string | null>(null);

  if (!agent) {
    return (
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-neutral-500">Agent not found.</p>
        <Link to="/agents" className="mt-3 inline-block text-sm font-medium text-violet-600">
          ← Back to agents
        </Link>
      </div>
    );
  }

  const eligibleExecutives = executives.filter((e) => e.enabledAgentIds.includes(agent.id));
  const activeRun = agentRuns.find((r) => r.id === activeRunId);
  const history = agentRuns.filter((r) => r.agentId === agent.id).slice(0, 6);

  function handleRun() {
    if (!agent) return;
    const runId = runAgent(agent.id, executiveId || null, input.trim() || agent.inputPlaceholder);
    setActiveRunId(runId);
  }

  function handleExecChange(value: string) {
    setExecutiveId(value);
    setSearchParams(value ? { exec: value } : {});
  }

  return (
    <div className="mx-auto max-w-5xl">
      <Link to="/agents" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 hover:text-neutral-800">
        <Icon name="ArrowLeft" size={15} />
        All agents
      </Link>

      <Card className="mb-6 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-2xl"
              style={{ backgroundColor: `${agent.color}1a`, color: agent.color }}
            >
              <Icon name={agent.icon} size={26} />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-neutral-900">{agent.name}</h1>
              <p className="text-neutral-500">{agent.tagline}</p>
            </div>
          </div>
          <Badge tone="violet">Saves ~{agent.avgTimeSavedMinutes} min per run</Badge>
        </div>
        <p className="mt-4 max-w-3xl text-sm text-neutral-600">{agent.description}</p>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6">
            <h2 className="mb-4 text-sm font-semibold text-neutral-900">Run this agent</h2>

            {eligibleExecutives.length > 0 && (
              <label className="mb-3 block text-sm">
                <span className="mb-1 block text-xs font-medium text-neutral-600">Run for executive (optional)</span>
                <select value={executiveId} onChange={(e) => handleExecChange(e.target.value)} className="input">
                  <option value="">No specific executive</option>
                  {eligibleExecutives.map((exec) => (
                    <option key={exec.id} value={exec.id}>
                      {exec.name} — {exec.title}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="mb-4 block text-sm">
              <span className="mb-1 block text-xs font-medium text-neutral-600">What do you need?</span>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={agent.inputPlaceholder}
                className="input min-h-20"
              />
            </label>

            <Button onClick={handleRun} disabled={activeRun?.status === "running"}>
              {activeRun?.status === "running" ? (
                <>
                  <Icon name="Loader2" size={16} className="animate-spin" />
                  Running…
                </>
              ) : (
                <>
                  <Icon name="Zap" size={16} />
                  Run agent
                </>
              )}
            </Button>

            {activeRun && (
              <div className="mt-5 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
                <p className="mb-2 text-xs font-medium text-neutral-500">{activeRun.input}</p>
                {activeRun.status === "running" ? (
                  <p className="flex items-center gap-2 text-sm text-neutral-500">
                    <Icon name="Loader2" size={15} className="animate-spin" />
                    {agent.name} is working on it…
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {activeRun.output.map((line, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-neutral-700">
                        <Icon name="Check" size={15} className="mt-0.5 shrink-0 text-green-600" />
                        {line}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="mb-4 text-sm font-semibold text-neutral-900">Capabilities</h2>
            <ul className="space-y-2.5">
              {agent.capabilities.map((cap) => (
                <li key={cap} className="flex items-start gap-2.5 text-sm text-neutral-600">
                  <Icon name="Check" size={15} className="mt-0.5 shrink-0 text-violet-600" />
                  {cap}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="mb-3 text-sm font-semibold text-neutral-900">Built for</h2>
            <div className="flex flex-wrap gap-2">
              {agent.audience.map((a) => (
                <Badge key={a} tone="neutral">
                  {a === "executive" ? "Executives" : "Executive Assistants"}
                </Badge>
              ))}
            </div>
          </Card>

          {eligibleExecutives.length > 0 && (
            <Card className="p-6">
              <h2 className="mb-3 text-sm font-semibold text-neutral-900">Enabled for</h2>
              <div className="space-y-2">
                {eligibleExecutives.map((exec) => (
                  <Link key={exec.id} to={`/executives/${exec.id}`} className="flex items-center gap-2.5 text-sm hover:text-violet-600">
                    <Avatar name={exec.name} color={exec.color} size="sm" />
                    {exec.name}
                  </Link>
                ))}
              </div>
            </Card>
          )}

          {history.length > 0 && (
            <Card className="p-6">
              <h2 className="mb-3 text-sm font-semibold text-neutral-900">Recent runs</h2>
              <ul className="space-y-3">
                {history.map((run) => {
                  const exec = run.executiveId ? getExecutive(run.executiveId) : undefined;
                  return (
                    <li key={run.id} className="text-sm">
                      <p className="truncate text-neutral-700">{run.input}</p>
                      <p className="mt-0.5 text-xs text-neutral-400">
                        {exec ? exec.name : "No executive"} · {run.status === "complete" ? "Completed" : "Running"}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
