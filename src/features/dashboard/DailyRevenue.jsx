import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { formatMoney } from "../../lib/format";
import { Card } from "../../components/Controls";

function civil(date) {
  return date.split("-").reverse().join("/");
}
const compact = new Intl.NumberFormat("pt-BR", {
  notation: "compact",
  maximumFractionDigits: 2,
});

function Chart({ rows }) {
  const [active, setActive] = useState(null);
  const amounts = rows.map((row) => row.amount);
  const min = Math.min(0, ...amounts),
    max = Math.max(0, ...amounts);
  const step = Math.max(1, Math.ceil((max - min) / 4));
  const unit = Math.max(1, 10 ** (Math.floor(Math.log10(step)) - 1) * 5);
  const interval = Math.ceil(step / unit) * unit;
  const low = Math.floor(min / interval) * interval;
  const high = Math.max(
    low + 4 * interval,
    Math.ceil(max / interval) * interval,
  );
  const position = (value) => (100 * (value - low)) / (high - low) + "%";
  const ticks = Array.from(
    { length: (high - low) / interval + 1 },
    (_, i) => high - i * interval,
  );
  const selected = rows.find((row) => row.date === active);
  const stride = Math.ceil(rows.length / 3);
  const x = (i) => (rows.length === 1 ? 50 : (100 * i) / (rows.length - 1));
  const y = (value) => (100 * (high - value)) / (high - low);
  const segments = [];
  rows.forEach(({ date, amount }, i) => {
    if (i === 0 || Date.parse(date) - Date.parse(rows[i - 1].date) !== 86400000)
      segments.push([]);
    segments.at(-1).push([x(i), y(amount)]);
  });
  return (
    <div
      className="relative mt-1"
      onKeyDown={(event) => {
        if (event.key === "Escape") setActive(null);
      }}
      onMouseLeave={() => setActive(null)}
    >
      <div className="flex min-h-11 items-center justify-center pb-3">
        {selected && (
          <span
            role="tooltip"
            className="rounded-control bg-sidebar px-2 py-1 text-center text-xs font-bold text-surface"
          >
            {civil(selected.date)} · {formatMoney(selected.amount)}
          </span>
        )}
      </div>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 pb-8 text-xs font-semibold text-support">
        <div className="flex h-[180px] flex-col justify-between text-right md:h-[240px]">
          {ticks.map((value) => (
            <div key={value} className="h-0">
              <div className="-translate-y-1/2 whitespace-nowrap">
                R$ {compact.format(value / 100)}
              </div>
            </div>
          ))}
        </div>
        <div className="relative mx-4 [container-type:inline-size]">
          {ticks.map((value) => (
            <div
              key={value}
              className="absolute w-full border-t border-dashed border-border"
              style={{ bottom: position(value) }}
            />
          ))}
          <svg
            aria-hidden="true"
            className="absolute inset-0 h-full w-full overflow-visible"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {segments.map(
              (points) =>
                points.length > 1 && (
                  <g key={points[0][0]}>
                    <polygon
                      points={[
                        [points[0][0], y(0)],
                        ...points,
                        [points.at(-1)[0], y(0)],
                      ].join(" ")}
                      className="fill-accent opacity-15"
                    />
                    <polyline
                      points={points.join(" ")}
                      vectorEffect="non-scaling-stroke"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                      className="fill-none stroke-primary"
                    />
                  </g>
                ),
            )}
          </svg>
          {rows.map(({ date, amount }, i) => (
            <div
              key={date}
              className="absolute inset-y-0"
              style={{ left: x(i) + "%" }}
            >
              <button
                aria-label={civil(date) + ", " + formatMoney(amount)}
                onFocus={() => setActive(date)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(date)}
                onMouseEnter={() => setActive(date)}
                className="group absolute top-0 h-full w-11 -translate-x-1/2 rounded-sm focus-visible:z-10"
                style={{
                  width:
                    rows.length > 1
                      ? "min(2.75rem, " + 100 / (rows.length - 1) + "cqw)"
                      : undefined,
                }}
              >
                <span
                  className={`absolute left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary group-hover:bg-primary ${active === date ? "bg-primary" : "bg-surface"}`}
                  style={{ top: y(amount) + "%" }}
                />
              </button>
              {i % stride === 0 && (
                <span
                  className={`absolute top-full mt-3 -translate-x-1/2 whitespace-nowrap ${i === 0 ? "daily-first" : "daily-label"}`}
                >
                  {civil(date).slice(0, 5)}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function DailyRevenue({ data }) {
  const [open, setOpen] = useState(false);
  const rows = data.revenueByDate;
  const empty = ![
    data.monthRevenue,
    data.todayRevenue,
    data.averageTicket,
    data.countPaid,
    data.countRefunded,
  ].some(Boolean);
  return (
    <Card wide>
      <h2 className="text-base font-extrabold text-heading">Receita por dia</h2>
      {!rows.length ? (
        <p className="grid min-h-48 place-items-center text-center text-support">
          {empty
            ? "Ainda não há movimentação financeira."
            : "Sem dados diários para exibir."}
        </p>
      ) : (
        <>
          <p className="mt-1 text-xs text-support">
            {civil(rows[0].date)}
            {rows.length > 1 && " a " + civil(rows.at(-1).date)} · Somente datas
            informadas
          </p>
          <Chart rows={rows} />
          <button
            className="mt-3 flex min-h-11 w-full items-center justify-between border-t border-border pt-2 text-sm font-bold text-primary hover:text-heading"
            aria-expanded={open}
            aria-controls="days"
            onClick={() => setOpen(!open)}
          >
            {open ? "Ocultar valores" : "Ver valores por dia"}
            <ChevronDown
              aria-hidden
              size={18}
              className={open ? "rotate-180" : ""}
            />
          </button>
          <dl hidden={!open} id="days">
            {rows.map(({ date, amount }) => (
              <div
                key={date}
                className="flex flex-wrap justify-between gap-2 border-t border-border py-3 text-sm"
              >
                <dt>{civil(date)}</dt>
                <dd className="font-bold">{formatMoney(amount)}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </Card>
  );
}
