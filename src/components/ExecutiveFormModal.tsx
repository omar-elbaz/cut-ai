import { useState, type FormEvent, type ReactNode } from "react";
import type { CommunicationStyle, Executive } from "../types";
import { useAppData } from "../context/AppDataContext";
import { Button } from "./ui";
import { Icon } from "./Icon";

const COLORS = ["#7c3aed", "#0891b2", "#db2777", "#ea580c", "#16a34a", "#f59e0b", "#4f46e5", "#0d9488"];

type FormState = Omit<Executive, "id">;

function toList(value: string): string[] {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function emptyForm(): FormState {
  return {
    name: "",
    title: "",
    department: "",
    company: "",
    location: "",
    email: "",
    phone: "",
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    bio: "",
    hasEA: false,
    eaId: null,
    startDate: new Date().toISOString().slice(0, 10),
    preferences: {
      communicationStyle: "brief",
      preferredChannels: [],
      workingHours: { start: "09:00", end: "17:00", timezone: "America/Los_Angeles", daysOff: ["Saturday", "Sunday"] },
      meetingNotes: "",
      travel: { seat: "", airlines: [], hotelChain: "", homeAirport: "" },
      dietary: [],
      focusAreas: [],
      doNotDisturb: "",
    },
    enabledAgentIds: [],
  };
}

export function ExecutiveFormModal({
  executive,
  onClose,
}: {
  executive?: Executive;
  onClose: (savedId?: string) => void;
}) {
  const { addExecutive, updateExecutive, agents, executiveAssistants } = useAppData();
  const [form, setForm] = useState<FormState>(executive ? { ...executive } : emptyForm());

  const isEdit = Boolean(executive);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.title.trim()) return;

    if (isEdit && executive) {
      updateExecutive(executive.id, form);
      onClose(executive.id);
    } else {
      const created = addExecutive(form);
      onClose(created.id);
    }
  }

  function toggleAgent(agentId: string) {
    setForm((f) => ({
      ...f,
      enabledAgentIds: f.enabledAgentIds.includes(agentId)
        ? f.enabledAgentIds.filter((id) => id !== agentId)
        : [...f.enabledAgentIds, agentId],
    }));
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 py-8 sm:py-12">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-neutral-900">
            {isEdit ? "Edit executive profile" : "Add executive profile"}
          </h2>
          <button
            type="button"
            onClick={() => onClose()}
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600"
            aria-label="Close"
          >
            <Icon name="X" size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[75vh] overflow-y-auto px-6 py-5">
          <FormSection title="Basics">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" required>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input"
                  placeholder="Jamie Carter"
                />
              </Field>
              <Field label="Title" required>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="input"
                  placeholder="Chief Marketing Officer"
                />
              </Field>
              <Field label="Department">
                <input
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="input"
                />
              </Field>
              <Field label="Company">
                <input
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  className="input"
                />
              </Field>
              <Field label="Location">
                <input
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="input"
                />
              </Field>
              <Field label="Email">
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input"
                />
              </Field>
              <Field label="Phone">
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="input"
                />
              </Field>
              <Field label="Color tag">
                <div className="flex flex-wrap gap-2 pt-1.5">
                  {COLORS.map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setForm({ ...form, color: c })}
                      className={`h-7 w-7 rounded-full ${form.color === c ? "ring-2 ring-offset-2 ring-neutral-400" : ""}`}
                      style={{ backgroundColor: c }}
                      aria-label={`Choose color ${c}`}
                    />
                  ))}
                </div>
              </Field>
            </div>
            <Field label="Bio" className="mt-4">
              <textarea
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="input min-h-20"
              />
            </Field>
          </FormSection>

          <FormSection title="Assistant">
            <label className="flex items-center gap-2 text-sm text-neutral-700">
              <input
                type="checkbox"
                checked={form.hasEA}
                onChange={(e) => setForm({ ...form, hasEA: e.target.checked, eaId: e.target.checked ? form.eaId : null })}
              />
              Has a dedicated Executive Assistant
            </label>
            {form.hasEA && (
              <Field label="Assigned EA" className="mt-3 max-w-xs">
                <select
                  value={form.eaId ?? ""}
                  onChange={(e) => setForm({ ...form, eaId: e.target.value || null })}
                  className="input"
                >
                  <option value="">Select an EA…</option>
                  {executiveAssistants.map((ea) => (
                    <option key={ea.id} value={ea.id}>
                      {ea.name}
                    </option>
                  ))}
                </select>
              </Field>
            )}
          </FormSection>

          <FormSection title="Preferences">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Communication style">
                <select
                  value={form.preferences.communicationStyle}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      preferences: { ...form.preferences, communicationStyle: e.target.value as CommunicationStyle },
                    })
                  }
                  className="input"
                >
                  <option value="brief">Brief</option>
                  <option value="detailed">Detailed</option>
                  <option value="visual">Visual</option>
                </select>
              </Field>
              <Field label="Preferred channels (comma separated)">
                <input
                  value={form.preferences.preferredChannels.join(", ")}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      preferences: { ...form.preferences, preferredChannels: toList(e.target.value) },
                    })
                  }
                  className="input"
                  placeholder="Slack, Email"
                />
              </Field>
              <Field label="Working hours start">
                <input
                  type="time"
                  value={form.preferences.workingHours.start}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      preferences: {
                        ...form.preferences,
                        workingHours: { ...form.preferences.workingHours, start: e.target.value },
                      },
                    })
                  }
                  className="input"
                />
              </Field>
              <Field label="Working hours end">
                <input
                  type="time"
                  value={form.preferences.workingHours.end}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      preferences: {
                        ...form.preferences,
                        workingHours: { ...form.preferences.workingHours, end: e.target.value },
                      },
                    })
                  }
                  className="input"
                />
              </Field>
              <Field label="Timezone">
                <input
                  value={form.preferences.workingHours.timezone}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      preferences: {
                        ...form.preferences,
                        workingHours: { ...form.preferences.workingHours, timezone: e.target.value },
                      },
                    })
                  }
                  className="input"
                  placeholder="America/Los_Angeles"
                />
              </Field>
              <Field label="Do not disturb">
                <input
                  value={form.preferences.doNotDisturb}
                  onChange={(e) => setForm({ ...form, preferences: { ...form.preferences, doNotDisturb: e.target.value } })}
                  className="input"
                  placeholder="After 6pm and weekends"
                />
              </Field>
            </div>
            <Field label="Meeting notes" className="mt-4">
              <textarea
                value={form.preferences.meetingNotes}
                onChange={(e) => setForm({ ...form, preferences: { ...form.preferences, meetingNotes: e.target.value } })}
                className="input min-h-16"
              />
            </Field>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Dietary (comma separated)">
                <input
                  value={form.preferences.dietary.join(", ")}
                  onChange={(e) => setForm({ ...form, preferences: { ...form.preferences, dietary: toList(e.target.value) } })}
                  className="input"
                />
              </Field>
              <Field label="Focus areas (comma separated)">
                <input
                  value={form.preferences.focusAreas.join(", ")}
                  onChange={(e) => setForm({ ...form, preferences: { ...form.preferences, focusAreas: toList(e.target.value) } })}
                  className="input"
                />
              </Field>
            </div>
          </FormSection>

          <FormSection title="Travel preferences">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Seat preference">
                <input
                  value={form.preferences.travel.seat}
                  onChange={(e) => setForm({ ...form, preferences: { ...form.preferences, travel: { ...form.preferences.travel, seat: e.target.value } } })}
                  className="input"
                  placeholder="Aisle"
                />
              </Field>
              <Field label="Home airport">
                <input
                  value={form.preferences.travel.homeAirport}
                  onChange={(e) => setForm({ ...form, preferences: { ...form.preferences, travel: { ...form.preferences.travel, homeAirport: e.target.value } } })}
                  className="input"
                  placeholder="SFO"
                />
              </Field>
              <Field label="Preferred airlines (comma separated)">
                <input
                  value={form.preferences.travel.airlines.join(", ")}
                  onChange={(e) => setForm({ ...form, preferences: { ...form.preferences, travel: { ...form.preferences.travel, airlines: toList(e.target.value) } } })}
                  className="input"
                />
              </Field>
              <Field label="Hotel loyalty program">
                <input
                  value={form.preferences.travel.hotelChain}
                  onChange={(e) => setForm({ ...form, preferences: { ...form.preferences, travel: { ...form.preferences.travel, hotelChain: e.target.value } } })}
                  className="input"
                />
              </Field>
            </div>
          </FormSection>

          <FormSection title="Enabled agents">
            <div className="grid gap-2 sm:grid-cols-2">
              {agents.map((agent) => (
                <label key={agent.id} className="flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-700">
                  <input
                    type="checkbox"
                    checked={form.enabledAgentIds.includes(agent.id)}
                    onChange={() => toggleAgent(agent.id)}
                  />
                  {agent.name}
                </label>
              ))}
            </div>
          </FormSection>

          <div className="mt-6 flex justify-end gap-3 border-t border-neutral-200 pt-4">
            <Button type="button" variant="secondary" onClick={() => onClose()}>
              Cancel
            </Button>
            <Button type="submit">{isEdit ? "Save changes" : "Create profile"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mb-6">
      <h3 className="mb-3 text-sm font-semibold text-neutral-900">{title}</h3>
      {children}
    </div>
  );
}

function Field({
  label,
  required,
  className = "",
  children,
}: {
  label: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="mb-1 block text-xs font-medium text-neutral-600">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      {children}
    </label>
  );
}
