import { AlertCircle, Calendar, Trash2, Users } from "lucide-react";

export type QuadrantKey = "DO" | "DECIDE" | "DELEGATE" | "DELETE";

export interface MatrixTaskItem {
  id: string;
  judul: string;
  mendesak: boolean;
  penting: boolean;
  selesai: boolean;
}

export const QUADRANT_CONFIG = [
  {
    key: "DO" as const,
    label: "Do",
    desc: "URGENT & IMPORTANT",
    mendesak: true,
    penting: true,
    borderClass: "border-t-[3px] border-t-red-500",
    badgeClass: "bg-red-100 text-red-600",
    iconClass: "bg-red-100 text-red-500",
    icon: AlertCircle,
  },
  {
    key: "DECIDE" as const,
    label: "Decide",
    desc: "IMPORTANT, NOT URGENT",
    mendesak: false,
    penting: true,
    borderClass: "border-t-[3px] border-t-blue-500",
    badgeClass: "bg-blue-100 text-blue-600",
    iconClass: "bg-blue-100 text-blue-500",
    icon: Calendar,
  },
  {
    key: "DELEGATE" as const,
    label: "Delegate",
    desc: "URGENT, NOT IMPORTANT",
    mendesak: true,
    penting: false,
    borderClass: "border-t-[3px] border-t-amber-500",
    badgeClass: "bg-amber-100 text-amber-600",
    iconClass: "bg-amber-100 text-amber-500",
    icon: Users,
  },
  {
    key: "DELETE" as const,
    label: "Delete",
    desc: "NEITHER",
    mendesak: false,
    penting: false,
    borderClass: "border-t-[3px] border-t-gray-500",
    badgeClass: "bg-gray-100 text-gray-600",
    iconClass: "bg-gray-100 text-gray-500",
    icon: Trash2,
  },
];

export function getTaskQuadrant(task: MatrixTaskItem): QuadrantKey {
  if (task.mendesak && task.penting) return "DO";
  if (!task.mendesak && task.penting) return "DECIDE";
  if (task.mendesak && !task.penting) return "DELEGATE";
  return "DELETE";
}
