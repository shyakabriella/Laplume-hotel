import { statusLabels } from "@/lib/availability";

export default function AvailabilityLegend() {
  return (
    <div className="av-legend">
      {Object.entries(statusLabels).map(
        ([status, label]) => (
          <div
            key={status}
            className="av-legend-item"
          >
            <span
              className={`av-legend-color av-${status}`}
            />

            {label}
          </div>
        ),
      )}
    </div>
  );
}
