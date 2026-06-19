import { cn } from "@/lib/utils";
import type { WorkSchedule } from "@/types/work-schedule";

interface WorkScheduleTableProps {
  schedule: WorkSchedule;
  className?: string;
}

export function WorkScheduleTable({ schedule, className }: WorkScheduleTableProps) {
  return (
    <div className={cn("space-y-4", className)}>
      <div className="-mx-4 overflow-x-auto rounded-xl border border-white/10 px-4 sm:mx-0 sm:px-0">
        <p className="mb-2 text-xs text-zinc-500 sm:hidden">Swipe to view full schedule →</p>
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.04]">
              <th className="px-4 py-3 font-semibold text-white sm:px-5">Phase</th>
              <th className="px-4 py-3 font-semibold text-white sm:px-5">Tasks</th>
              <th className="px-4 py-3 font-semibold text-white sm:px-5">
                Estimated Duration
              </th>
              <th className="px-4 py-3 font-semibold text-white sm:px-5">
                Dependencies
              </th>
            </tr>
          </thead>
          <tbody>
            {schedule.rows.map((row, index) => (
              <tr
                key={`${row.phase}-${index}`}
                className="border-b border-white/5 transition-colors last:border-b-0 hover:bg-white/[0.02]"
              >
                <td className="px-4 py-4 align-top font-medium text-violet-200 sm:px-5">
                  {row.phase}
                </td>
                <td className="px-4 py-4 align-top text-zinc-300 sm:px-5">
                  <ul className="space-y-1.5">
                    {row.tasks.map((task, taskIndex) => (
                      <li key={`${task}-${taskIndex}`} className="flex items-start gap-2">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-cyan-400" />
                        <span className="leading-relaxed">{task}</span>
                      </li>
                    ))}
                  </ul>
                </td>
                <td className="px-4 py-4 align-top whitespace-nowrap text-zinc-300 sm:px-5">
                  {row.estimatedDuration}
                </td>
                <td className="px-4 py-4 align-top text-zinc-400 sm:px-5">
                  {row.dependencies}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-zinc-500 sm:text-sm">
        Total estimated duration:{" "}
        <span className="font-medium text-zinc-400">{schedule.totalDuration}</span>
      </p>
    </div>
  );
}
