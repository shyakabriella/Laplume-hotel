"use client";

import Link from "next/link";

import {
  Building2,
  CalendarDays,
  Plus,
} from "lucide-react";

import {
  blockForDay,
  dayStatus,
  formatDate,
  statusLabels,
  dateObject,
} from "@/lib/availability";

import type {
  CalendarBlock,
  CalendarUnit,
} from "@/lib/availability";

type Props = {
  units: CalendarUnit[];
  days: string[];
  today: string;
  loading: boolean;
  filtered: boolean;
  canCreate: boolean;
  onCreate: (unit: CalendarUnit, day: string) => void;
  onBlock: (block: CalendarBlock) => void;
};

export default function AvailabilityCalendar({
  units,
  days,
  today,
  loading,
  filtered,
  canCreate,
  onCreate,
  onBlock,
}: Props) {
  if (loading) {
    return (
      <div className="av-empty" role="status">
        <CalendarDays size={38} />
        <h3>Loading availability</h3>
        <p>Preparing your apartment calendar.</p>
      </div>
    );
  }

  if (!units.length) {
    return (
      <div className="av-empty">
        <div className="av-empty-icon">
          <Building2 size={34} />
        </div>

        <h3>
          {filtered
            ? "No matching apartments"
            : "No apartment units registered"}
        </h3>

        <p>
          {filtered
            ? "Try another apartment number or category."
            : "Register your physical apartments to manage availability, maintenance and date restrictions."}
        </p>

        {!filtered && (
          <Link
            href="/dashboard/apartment-units/"
            className="av-button av-primary"
          >
            <Plus size={17} />
            Manage Apartment Units
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="av-calendar-scroll">
      <table className="av-calendar">
        <thead>
          <tr>
            <th className="av-unit-column">
              <div className="av-unit-heading">
                <Building2 size={18} />
                Apartment
              </div>
            </th>

            {days.map((day) => {
              const weekday = dateObject(day).getUTCDay();

              const weekend =
                weekday === 0 || weekday === 6;

              return (
                <th
                  key={day}
                  scope="col"
                  className={[
                    "av-day-heading",
                    weekend ? "av-weekend" : "",
                    day === today ? "av-today" : "",
                  ].join(" ")}
                >
                  <span>
                    {formatDate(day, {
                      weekday: "short",
                    })}
                  </span>

                  <strong>
                    {formatDate(day, {
                      day: "2-digit",
                    })}
                  </strong>
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody>
          {units.map((unit) => (
            <tr key={unit.public_id}>
              <th
                scope="row"
                className="av-unit-column"
              >
                <div className="av-unit-info">
                  <strong>
                    {unit.unit_number}
                  </strong>

                  <span>
                    {unit.category.name ||
                      unit.name ||
                      unit.unit_code}
                  </span>

                  {unit.building && (
                    <small>{unit.building}</small>
                  )}
                </div>
              </th>

              {days.map((day) => {
                const block = blockForDay(unit, day);

                const status = dayStatus(unit, day);

                const canAdd =
                  canCreate && status === "available";

                const description = [
                  `Apartment ${unit.unit_number}`,
                  formatDate(day),
                  statusLabels[status],
                  block?.title,
                ]
                  .filter(Boolean)
                  .join(" · ");

                return (
                  <td
                    key={day}
                    className={
                      day === today
                        ? "av-today-cell"
                        : ""
                    }
                  >
                    <button
                      type="button"
                      title={description}
                      aria-label={description}
                      disabled={block?.block_type==="occupied" || (!block && !canAdd) || status==="reserved" || status==="hold" || block?.block_type==="reserved" || block?.block_type==="hold"}
                      className={`av-cell av-${status}`}
                      onClick={() => {
                        if (block) {
                          onBlock(block);
                        } else if (canAdd) {
                          onCreate(unit, day);
                        }
                      }}
                    >
                      {status === "available" ? (
                        <span className="av-cell-dot" />
                      ) : (
                        <span>
                          {status==="occupied"?"Occ":status==="reserved"?"Bkd":status==="hold"?"Hold":status === "maintenance"
                            ? "M"
                            : status === "renovation"
                              ? "R"
                              : status === "owner_use"
                                ? "O"
                                : status === "out_of_service"
                                  ? "×"
                                  : status === "inactive"
                                    ? "–"
                                    : status === "other"
                                      ? "B"
                                      : "A"}
                        </span>
                      )}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
