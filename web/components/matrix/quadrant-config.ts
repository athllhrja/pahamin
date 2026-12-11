import { AlertCircle, Calendar, Trash2, Users } from "lucide-react";
import type { QuadrantKey } from "@/lib/schemas/matrix";

export interface QuadrantMeta {
  key: QuadrantKey;
  label: string;
  desc: string;
  badgeClass: string;
  iconClass: string;
  dropActiveClass: string;
  icon: typeof AlertCircle;
}

export const QUADRANT_CONFIG: QuadrantMeta[] = [
  {
    key: "DO",
    label: "Do",
    desc: "URGENT & IMPORTANT",
    badgeClass: "bg-[#fca5a5]/70 text-[#991b1b]",
    iconClass: "bg-[#fee2e2] text-[#dc2626]",
    dropActiveClass: "ring-2 ring-red-300 bg-red-50/30",
    icon: AlertCircle,
  },
  {
    key: "DECIDE",
    label: "Decide",
    desc: "IMPORTANT, NOT URGENT",
    badgeClass: "bg-[#93c5fd]/70 text-[#1e40af]",
    iconClass: "bg-[#dbeafe] text-[#2563eb]",
    dropActiveClass: "ring-2 ring-blue-300 bg-blue-50/30",
    icon: Calendar,
  },
  {
    key: "DELEGATE",
    label: "Delegate",
    desc: "URGENT, NOT IMPORTANT",
    badgeClass: "bg-[#fcd34d]/75 text-[#92400e]",
    iconClass: "bg-[#fef3c7] text-[#d97706]",
    dropActiveClass: "ring-2 ring-amber-300 bg-amber-50/30",
    icon: Users,
  },
  {
    key: "DELETE",
    label: "Delete",
    desc: "NEITHER",
    badgeClass: "bg-[#e5e7eb] text-[#4b5563]",
    iconClass: "bg-[#e5e7eb] text-[#6b7280]",
    dropActiveClass: "ring-2 ring-slate-300 bg-slate-50/50",
    icon: Trash2,
  },
];
