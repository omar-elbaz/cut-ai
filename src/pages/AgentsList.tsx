import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useAppData } from "../context/AppDataContext";
import { Badge, Card, SectionHeading } from "../components/ui";
import { Icon } from "../components/Icon";
import type { AgentCategory } from "../types";

const categoryLabels: Record<AgentCategory, string> = {
  scheduling: "Scheduling",
  travel: "Travel",
  communication: "Communication",
  research: "Research",
  finance: "Finance",
  meetings: "Meetings",
};

export function AgentsList() {
  const { agents } = useAppData();
  const [category, setCategory] = useState<AgentCategory | "all">("all");

  const categories = useMemo(() => {
    const set = new Set(agents.map((a) => a.category));
    return Array.from(set);
  }, [agents]);

  const filtered = category === "all" ? agents : agents.filter((a) => a.category === category);

  return (
    <div className="mx-auto max-w-6xl">
      <SectionHeading
        eyebrow="Automation"
        title="AI agents"
        description="Purpose-built agents for the work that eats an executive's day — scheduling, inbox, travel, research, and follow-up."
      />

      <div className="mb-6 flex flex-wrap gap-2">
        <Pill active={category === "all"} onClick={() => setCategory("all")}>
          All ({agents.length})
        </Pill>
        {categories.map((c) => (
          <Pill key={c} active={category === c} onClick={() => setCategory(c)}>
            {categoryLabels[c]} ({agents.filter((a) => a.category === c).length})
          </Pill>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((agent) => (
          <Link key={agent.id} to={`/agents/${agent.id}`}>
            <Card className="flex h-full flex-col p-5 transition-shadow hover:shadow-md">
              <div className="flex items-start justify-between">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl"
                  style={{ backgroundColor: `${agent.color}1a`, color: agent.color }}
                >
                  <Icon name={agent.icon} size={22} />
                </div>
                <Badge>{categoryLabels[agent.category]}</Badge>
              </div>
              <h3 className="mt-3 font-semibold text-neutral-900">{agent.name}</h3>
              <p className="mt-1 text-sm text-neutral-500">{agent.tagline}</p>
              <div className="mt-auto flex items-center gap-1.5 pt-4 text-xs text-neutral-400">
                <Icon name="Clock" size={13} />
                Saves ~{agent.avgTimeSavedMinutes} min per run
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
        active ? "bg-violet-600 text-white" : "bg-white text-neutral-600 border border-neutral-300 hover:bg-neutral-50"
      }`}
    >
      {children}
    </button>
  );
}
