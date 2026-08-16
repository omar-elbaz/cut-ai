import { Link } from "react-router-dom";
import { useAppData } from "../context/AppDataContext";
import { Avatar } from "../components/Avatar";
import { Badge, Button, Card } from "../components/ui";
import { Icon } from "../components/Icon";

export function Home() {
  const { executives, agents, agentRuns } = useAppData();

  const withoutEA = executives.filter((e) => !e.hasEA);
  const totalMinutesSaved = agentRuns
    .filter((r) => r.status === "complete")
    .reduce((sum, r) => sum + r.timeSavedMinutes, 0);
  const featuredAgents = agents.slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl">
      {/* Hero */}
      <section className="mb-12 rounded-3xl bg-gradient-to-br from-violet-600 to-indigo-700 px-6 py-14 text-white sm:px-12">
        <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
          <Icon name="Sparkles" size={14} />
          AI agents built for how executives actually work
        </p>
        <h1 className="max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">
          The go-to place for executives and their assistants
        </h1>
        <p className="mt-4 max-w-xl text-base text-violet-100 sm:text-lg">
          One home for every executive's profile, preferences, and the AI agents that automate
          the busywork around them — so EAs move faster, and executives without one can finally
          reclaim their time.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/agents">
            <Button size="md" className="bg-white text-violet-700 hover:bg-violet-50">
              Browse agents
              <Icon name="ChevronRight" size={16} />
            </Button>
          </Link>
          <Link to="/executives">
            <Button size="md" variant="secondary" className="border-white/30 bg-transparent text-white hover:bg-white/10">
              View executive profiles
            </Button>
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="mb-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Executive profiles" value={executives.length.toString()} icon="Users" />
        <Stat label="AI agents available" value={agents.length.toString()} icon="Bot" />
        <Stat label="Without a dedicated EA" value={withoutEA.length.toString()} icon="UserRound" />
        <Stat label="Minutes saved so far" value={totalMinutesSaved.toString()} icon="Clock" />
      </section>

      {/* Two audiences */}
      <section className="mb-12 grid gap-6 sm:grid-cols-2">
        <Card className="p-6">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100 text-violet-700">
            <Icon name="ShieldCheck" size={20} />
          </div>
          <h2 className="text-lg font-semibold text-neutral-900">For Executive Assistants</h2>
          <p className="mt-2 text-sm text-neutral-500">
            Keep every executive's preferences in one place, and hand off scheduling, inbox
            triage, travel, and meeting prep to agents that already know how each principal likes
            things done.
          </p>
        </Card>
        <Card className="p-6">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
            <Icon name="Zap" size={20} />
          </div>
          <h2 className="text-lg font-semibold text-neutral-900">For Executives without an EA</h2>
          <p className="mt-2 text-sm text-neutral-500">
            Not everyone has an assistant. Set your preferences once, then let agents handle the
            scheduling, research, and follow-up that would otherwise eat your day.
          </p>
        </Card>
      </section>

      {/* Featured agents */}
      <section className="mb-12">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-neutral-900">Popular agents</h2>
          <Link to="/agents" className="text-sm font-medium text-violet-600 hover:text-violet-700">
            View all →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featuredAgents.map((agent) => (
            <Link key={agent.id} to={`/agents/${agent.id}`}>
              <Card className="h-full p-5 transition-shadow hover:shadow-md">
                <div
                  className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${agent.color}1a`, color: agent.color }}
                >
                  <Icon name={agent.icon} size={20} />
                </div>
                <h3 className="font-semibold text-neutral-900">{agent.name}</h3>
                <p className="mt-1 text-sm text-neutral-500">{agent.tagline}</p>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent executives */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-neutral-900">Executive profiles</h2>
          <Link to="/executives" className="text-sm font-medium text-violet-600 hover:text-violet-700">
            View all →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {executives.slice(0, 3).map((exec) => (
            <Link key={exec.id} to={`/executives/${exec.id}`}>
              <Card className="flex h-full items-center gap-3 p-5 transition-shadow hover:shadow-md">
                <Avatar name={exec.name} color={exec.color} />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-neutral-900">{exec.name}</p>
                  <p className="truncate text-sm text-neutral-500">{exec.title}</p>
                </div>
                {!exec.hasEA && (
                  <Badge tone="amber">No EA</Badge>
                )}
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <Card className="p-5">
      <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600">
        <Icon name={icon} size={16} />
      </div>
      <p className="text-2xl font-semibold text-neutral-900">{value}</p>
      <p className="text-xs text-neutral-500">{label}</p>
    </Card>
  );
}
