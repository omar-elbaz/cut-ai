import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAppData } from "../context/AppDataContext";
import { Avatar } from "../components/Avatar";
import { Badge, Button, Card } from "../components/ui";
import { Icon } from "../components/Icon";
import { ExecutiveFormModal } from "../components/ExecutiveFormModal";

export function ExecutiveDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getExecutive, getEA, agents, deleteExecutive, runsForExecutive } = useAppData();
  const [editing, setEditing] = useState(false);

  const exec = id ? getExecutive(id) : undefined;

  if (!exec) {
    return (
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-neutral-500">Executive not found.</p>
        <Link to="/executives" className="mt-3 inline-block text-sm font-medium text-violet-600">
          ← Back to executives
        </Link>
      </div>
    );
  }

  const ea = getEA(exec.eaId);
  const enabledAgents = agents.filter((a) => exec.enabledAgentIds.includes(a.id));
  const runs = runsForExecutive(exec.id).slice(0, 5);

  function handleDelete() {
    if (!exec) return;
    if (confirm(`Remove ${exec.name}'s profile? This can't be undone.`)) {
      deleteExecutive(exec.id);
      navigate("/executives");
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <Link to="/executives" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 hover:text-neutral-800">
        <Icon name="ArrowLeft" size={15} />
        All executives
      </Link>

      <Card className="mb-6 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <Avatar name={exec.name} color={exec.color} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold text-neutral-900">{exec.name}</h1>
                {exec.hasEA ? <Badge tone="green">Has EA</Badge> : <Badge tone="amber">No EA</Badge>}
              </div>
              <p className="text-neutral-500">{exec.title} · {exec.department}</p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-neutral-500">
                <span className="flex items-center gap-1.5"><Icon name="Building2" size={14} />{exec.company}</span>
                <span className="flex items-center gap-1.5"><Icon name="MapPin" size={14} />{exec.location}</span>
                <span className="flex items-center gap-1.5"><Icon name="Mail" size={14} />{exec.email}</span>
                <span className="flex items-center gap-1.5"><Icon name="Phone" size={14} />{exec.phone}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
              <Icon name="Pencil" size={14} />
              Edit
            </Button>
            <Button variant="danger" size="sm" onClick={handleDelete}>
              <Icon name="Trash2" size={14} />
              Delete
            </Button>
          </div>
        </div>
        {exec.bio && <p className="mt-4 max-w-3xl text-sm text-neutral-600">{exec.bio}</p>}
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6">
            <h2 className="mb-4 text-sm font-semibold text-neutral-900">Preferences</h2>
            <dl className="grid gap-4 sm:grid-cols-2">
              <PrefRow icon="MessageSquare" label="Communication style" value={capitalize(exec.preferences.communicationStyle)} />
              <PrefRow icon="MessageSquare" label="Preferred channels" value={exec.preferences.preferredChannels.join(", ") || "—"} />
              <PrefRow
                icon="Clock"
                label="Working hours"
                value={`${exec.preferences.workingHours.start}–${exec.preferences.workingHours.end} (${exec.preferences.workingHours.timezone})`}
              />
              <PrefRow icon="BellOff" label="Do not disturb" value={exec.preferences.doNotDisturb || "—"} />
              <PrefRow icon="Utensils" label="Dietary" value={exec.preferences.dietary.join(", ") || "None specified"} />
              <PrefRow icon="Target" label="Focus areas" value={exec.preferences.focusAreas.join(", ") || "—"} />
            </dl>
            {exec.preferences.meetingNotes && (
              <div className="mt-4 rounded-lg bg-neutral-50 p-3 text-sm text-neutral-600">
                <span className="font-medium text-neutral-800">Meeting notes: </span>
                {exec.preferences.meetingNotes}
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="mb-4 text-sm font-semibold text-neutral-900">Travel preferences</h2>
            <dl className="grid gap-4 sm:grid-cols-2">
              <PrefRow icon="Plane" label="Seat" value={exec.preferences.travel.seat || "—"} />
              <PrefRow icon="Plane" label="Home airport" value={exec.preferences.travel.homeAirport || "—"} />
              <PrefRow icon="Plane" label="Preferred airlines" value={exec.preferences.travel.airlines.join(", ") || "—"} />
              <PrefRow icon="Building2" label="Hotel loyalty" value={exec.preferences.travel.hotelChain || "—"} />
            </dl>
          </Card>

          {runs.length > 0 && (
            <Card className="p-6">
              <h2 className="mb-4 text-sm font-semibold text-neutral-900">Recent agent activity</h2>
              <ul className="space-y-3">
                {runs.map((run) => {
                  const agent = agents.find((a) => a.id === run.agentId);
                  return (
                    <li key={run.id} className="flex items-start gap-3 text-sm">
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600">
                        <Icon name={agent?.icon ?? "Bot"} size={14} />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-neutral-800">{agent?.name ?? "Agent"}</p>
                        <p className="truncate text-neutral-500">{run.input}</p>
                      </div>
                      <Badge tone={run.status === "complete" ? "green" : "amber"}>
                        {run.status === "complete" ? "Done" : "Running…"}
                      </Badge>
                    </li>
                  );
                })}
              </ul>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          {ea && (
            <Card className="p-6">
              <h2 className="mb-3 text-sm font-semibold text-neutral-900">Executive Assistant</h2>
              <div className="flex items-center gap-3">
                <Avatar name={ea.name} color={ea.color} />
                <div>
                  <p className="font-medium text-neutral-900">{ea.name}</p>
                  <p className="text-sm text-neutral-500">{ea.title}</p>
                </div>
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-sm text-neutral-500">
                <Icon name="Mail" size={14} />
                {ea.email}
              </p>
            </Card>
          )}

          <Card className="p-6">
            <h2 className="mb-3 text-sm font-semibold text-neutral-900">Enabled agents</h2>
            {enabledAgents.length === 0 ? (
              <p className="text-sm text-neutral-500">No agents enabled yet.</p>
            ) : (
              <div className="space-y-2">
                {enabledAgents.map((agent) => (
                  <Link
                    key={agent.id}
                    to={`/agents/${agent.id}?exec=${exec.id}`}
                    className="flex items-center gap-3 rounded-lg border border-neutral-200 p-3 text-sm transition-colors hover:border-violet-300 hover:bg-violet-50/50"
                  >
                    <div
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `${agent.color}1a`, color: agent.color }}
                    >
                      <Icon name={agent.icon} size={16} />
                    </div>
                    <span className="font-medium text-neutral-800">{agent.name}</span>
                    <Icon name="ChevronRight" size={15} className="ml-auto text-neutral-400" />
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {editing && <ExecutiveFormModal executive={exec} onClose={() => setEditing(false)} />}
    </div>
  );
}

function PrefRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div>
      <dt className="mb-1 flex items-center gap-1.5 text-xs font-medium text-neutral-400">
        <Icon name={icon} size={13} />
        {label}
      </dt>
      <dd className="text-sm text-neutral-800">{value}</dd>
    </div>
  );
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
