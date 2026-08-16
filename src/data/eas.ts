import type { ExecutiveAssistant } from "../types";

export const executiveAssistants: ExecutiveAssistant[] = [
  {
    id: "ea-1",
    name: "Priya Nair",
    title: "Executive Assistant to the CEO",
    email: "priya.nair@northwind.co",
    color: "#7c3aed",
    executiveIds: ["exec-1"],
  },
  {
    id: "ea-2",
    name: "Marcus Cole",
    title: "Executive Assistant, Operations",
    email: "marcus.cole@northwind.co",
    color: "#0891b2",
    executiveIds: ["exec-2", "exec-4"],
  },
  {
    id: "ea-3",
    name: "Sofia Reyes",
    title: "Executive Assistant to the CFO",
    email: "sofia.reyes@northwind.co",
    color: "#db2777",
    executiveIds: ["exec-3"],
  },
];
