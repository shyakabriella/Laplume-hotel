import {
  Building2,
  CircleCheck,
  CalendarX2,
  Wrench,
  Ban,
  ChartNoAxesCombined,
} from "lucide-react";

import type {
  AvailabilityStatistics,
} from "@/lib/availability";

type Props = {
  statistics: AvailabilityStatistics | null;
  loading: boolean;
};

export default function AvailabilityStats({
  statistics,
  loading,
}: Props) {
  const cards = [
    {
      label: "Total Apartments",
      value: statistics?.total_units,
      icon: Building2,
      color: "#0B3553",
      background: "#EAF1F7",
    },
    {
      label: "Available",
      value: statistics?.available_units,
      icon: CircleCheck,
      color: "#15803D",
      background: "#E7F7EF",
    },
    {
      label: "Blocked",
      value: statistics?.blocked_units,
      icon: CalendarX2,
      color: "#B91C1C",
      background: "#FEECEC",
    },
    {
      label: "Maintenance",
      value: statistics?.maintenance_units,
      icon: Wrench,
      color: "#B45309",
      background: "#FFF3DF",
    },
    {
      label: "Out of Service",
      value: statistics?.out_of_service_units,
      icon: Ban,
      color: "#64748B",
      background: "#EDF1F5",
    },
    {
      label: "Availability Rate",
      value: statistics
        ? `${statistics.availability_percentage}%`
        : undefined,
      icon: ChartNoAxesCombined,
      color: "#796748",
      background: "#F5F0E8",
    },
  ];

  return (
    <div className="av-stats">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <article className="av-stat" key={card.label}>
            <div
              className="av-stat-icon"
              style={{
                color: card.color,
                background: card.background,
              }}
            >
              <Icon size={21} strokeWidth={1.8} />
            </div>

            <div>
              <p>{card.label}</p>

              <strong>
                {loading ? "…" : card.value ?? "—"}
              </strong>
            </div>
          </article>
        );
      })}
    </div>
  );
}
