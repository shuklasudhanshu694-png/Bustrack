import { formatTime, formatCoord, formatShortDate } from '@/lib/dates';

export type MetadataDay = {
  date: string;
  status: 'DROPPED' | 'ON_BUS' | 'ABSENT';
  pickup: { time: Date; lat: number; lng: number } | null;
  drop: { time: Date; lat: number; lng: number } | null;
};

export function MetadataTable({ days }: { days: MetadataDay[] }) {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
      {days.map((d, i) => {
        const date = new Date(d.date + 'T00:00:00');
        return (
          <div
            key={d.date}
            className={`p-4 flex gap-4 ${
              i < days.length - 1 ? 'border-b border-slate-100' : ''
            }`}
          >
            <div className="w-14 shrink-0 text-center">
              <div className="text-lg font-bold leading-none">{date.getDate()}</div>
              <div className="text-[10px] uppercase text-slate-500 mt-1">
                {date.toLocaleString('en', { month: 'short' })}
              </div>
            </div>

            <div className="flex-1 min-w-0 space-y-2">
              {d.status === 'ABSENT' ? (
                <div className="inline-block bg-slate-100 text-slate-500 text-[11px] font-semibold px-3 py-1.5 rounded-lg">
                  Absent
                </div>
              ) : (
                <>
                  {d.pickup && (
                    <div className="flex items-start gap-2 text-[12px]">
                      <span className="w-2 h-2 rounded-full bg-green-500 mt-1.5 shrink-0" />
                      <div>
                        <div className="font-semibold">
                          Pickup · {formatTime(d.pickup.time)}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {formatCoord(d.pickup.lat, d.pickup.lng)}
                        </div>
                      </div>
                    </div>
                  )}
                  {d.drop && (
                    <div className="flex items-start gap-2 text-[12px]">
                      <span className="w-2 h-2 rounded-full bg-red-500 mt-1.5 shrink-0" />
                      <div>
                        <div className="font-semibold">
                          Drop · {formatTime(d.drop.time)}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {formatCoord(d.drop.lat, d.drop.lng)}
                        </div>
                      </div>
                    </div>
                  )}
                  {d.status === 'ON_BUS' && !d.drop && (
                    <div className="text-[11px] text-green-700 font-semibold">
                      ● Currently on bus
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="shrink-0 text-[11px] text-slate-400 pt-0.5">
              {formatShortDate(date)}
            </div>
          </div>
        );
      })}
    </div>
  );
}
