import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useAppData } from "../context/AppDataContext";
import { Avatar } from "../components/Avatar";
import { Badge, Button, Card, SectionHeading } from "../components/ui";
import { Icon } from "../components/Icon";
import { ExecutiveFormModal } from "../components/ExecutiveFormModal";

export function ExecutivesList() {
  const { executives } = useAppData();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "with-ea" | "without-ea">("all");
  const [showForm, setShowForm] = useState(false);

  const filtered = useMemo(() => {
    return executives.filter((exec) => {
      const matchesQuery =
        !query.trim() ||
        [exec.name, exec.title, exec.department, exec.company]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase());
      const matchesFilter =
        filter === "all" || (filter === "with-ea" ? exec.hasEA : !exec.hasEA);
      return matchesQuery && matchesFilter;
    });
  }, [executives, query, filter]);

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <SectionHeading
          eyebrow="Directory"
          title="Executive profiles"
          description="Every executive's role, preferences, and assigned agents in one place."
        />
        <Button onClick={() => setShowForm(true)}>
          <Icon name="Plus" size={16} />
          Add executive
        </Button>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Icon name="Search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, title, department…"
            className="input pl-9"
          />
        </div>
        <div className="flex gap-2">
          <FilterPill active={filter === "all"} onClick={() => setFilter("all")}>
            All ({executives.length})
          </FilterPill>
          <FilterPill active={filter === "with-ea"} onClick={() => setFilter("with-ea")}>
            Has EA ({executives.filter((e) => e.hasEA).length})
          </FilterPill>
          <FilterPill active={filter === "without-ea"} onClick={() => setFilter("without-ea")}>
            No EA ({executives.filter((e) => !e.hasEA).length})
          </FilterPill>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="p-10 text-center text-sm text-neutral-500">
          No executives match your search.
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((exec) => (
            <Link key={exec.id} to={`/executives/${exec.id}`}>
              <Card className="h-full p-5 transition-shadow hover:shadow-md">
                <div className="flex items-start justify-between">
                  <Avatar name={exec.name} color={exec.color} size="lg" />
                  {exec.hasEA ? <Badge tone="green">Has EA</Badge> : <Badge tone="amber">No EA</Badge>}
                </div>
                <p className="mt-3 font-semibold text-neutral-900">{exec.name}</p>
                <p className="text-sm text-neutral-500">{exec.title}</p>
                <p className="mt-3 flex items-center gap-1.5 text-xs text-neutral-400">
                  <Icon name="MapPin" size={13} />
                  {exec.location}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {exec.preferences.focusAreas.slice(0, 2).map((area) => (
                    <Badge key={area} tone="violet">
                      {area}
                    </Badge>
                  ))}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {showForm && <ExecutiveFormModal onClose={() => setShowForm(false)} />}
    </div>
  );
}

function FilterPill({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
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
