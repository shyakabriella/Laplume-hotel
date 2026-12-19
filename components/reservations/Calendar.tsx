import { useState } from "react";
import {
  formatDate,
  addMonths,
  addDays,
  kigaliToday,
  startOfMonth,
  startOfWeek,
  calendarDays,
} from "@/lib/availability";
import { type Booking, rooms, statuses } from "@/lib/dashboard/reservations";
export default function Calendar({
  data,
  show,
}: {
  data: Booking[];
  show: (id: string) => void;
}) {
  const today = kigaliToday();
  const [anchor, setAnchor] = useState(today);
  const [month, setMonth] = useState(true);
  const first = month ? startOfMonth(anchor) : startOfWeek(anchor);
  const last = month ? addMonths(first, 1) : addDays(first, 7);
  const days = calendarDays(
    startOfWeek(first),
    addDays(startOfWeek(addDays(last, -1)), 7),
  );
  function move(step: number) {
    setAnchor(month ? addMonths(first, step) : addDays(first, step * 7));
  }
  return (
    <>
      <div className="av-toolbar">
        <div className="av-toolbar-group">
          <button
            className="av-button"
            aria-label="Previous period"
            onClick={() => move(-1)}
          >
            ‹
          </button>
          <strong>
            {month
              ? formatDate(first, { month: "long", year: "numeric" })
              : formatDate(first) + " – " + formatDate(addDays(last, -1))}
          </strong>
          <button
            className="av-button"
            aria-label="Next period"
            onClick={() => move(1)}
          >
            ›
          </button>
        </div>
        <div className="av-toolbar-group">
          <button className="av-button" onClick={() => setAnchor(today)}>
            Today
          </button>
          {["Week", "Month"].map((v) => (
            <button
              key={v}
              className={
                "av-button " + (month === (v === "Month") ? "av-primary" : "")
              }
              onClick={() => setMonth(v === "Month")}
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        <div className="rs-calendar">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <strong key={d}>{d}</strong>
          ))}
          {days.map((day) => (
            <div
              key={day}
              className={
                day === today
                  ? "bg-amber-50"
                  : day < first || day >= last
                    ? "bg-slate-100"
                    : ""
              }
            >
              <b>{formatDate(day, { day: "numeric", month: "short" })}</b>
              {data
                .filter((b) =>
                  b.units.some(
                    (u) =>
                      u.stay_status !== "checked_out" &&
                      (u.stay_start ?? b.start_date) <= day &&
                      day < (u.stay_end ?? b.end_date),
                  ),
                )
                .map((b) => (
                  <button
                    key={b.public_id}
                    data-state={b.status}
                    onClick={() => show(b.public_id)}
                  >
                    {rooms({
                      ...b,
                      units: b.units.filter(
                        (u) =>
                          u.stay_status !== "checked_out" &&
                          (u.stay_start ?? b.start_date) <= day &&
                          day < (u.stay_end ?? b.end_date),
                      ),
                    })}{" "}
                    · {b.guest_name}
                    <br />
                    {statuses[b.status]}
                  </button>
                ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
