import { CheckmarkCircle02Icon, Clock01Icon, DangerIcon, FlashIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import * as React from 'react'

interface Issue {
    status: string
    event_count: number
    first_seen_at: string
    last_seen_at: string
    resolved_at: string | null
    exception_class: string | null
    file: string | null
}

function fmt(d: string | null): string {
    if (!d) return '--'
    return new Date(d).toLocaleString(undefined, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function ActivitySidebar({ issue }: { issue: Issue }) {
    return (
        <div className="space-y-4 p-4">
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
                <div className="mb-3 flex items-center gap-2">
                    <HugeiconsIcon icon={Clock01Icon} size={14} className="text-slate-400 dark:text-slate-500" strokeWidth={1.5} />
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Issue Info</p>
                </div>
                <div className="space-y-2 text-sm">
                    {[
                        { label: 'First seen', value: fmt(issue.first_seen_at) },
                        { label: 'Last seen', value: fmt(issue.last_seen_at) },
                        { label: 'Events', value: issue.event_count.toLocaleString() },
                        ...(issue.resolved_at ? [{ label: 'Resolved', value: fmt(issue.resolved_at) }] : []),
                    ].map(({ label, value }) => (
                        <div key={label} className="flex justify-between gap-2">
                            <span className="text-slate-500 dark:text-slate-400">{label}</span>
                            <span className="font-medium text-slate-700 dark:text-slate-300">{value}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="rounded-lg border border-indigo-100 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-900/30 p-4">
                <div className="mb-1.5 flex items-center gap-2">
                    <HugeiconsIcon icon={FlashIcon} size={14} className="text-indigo-400 dark:text-indigo-500" strokeWidth={1.5} />
                    <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400 dark:text-indigo-500">Suggested Fix</p>
                </div>
                <p className="text-xs leading-relaxed text-indigo-700 dark:text-indigo-300">
                    {issue.exception_class
                        ? `Check the ${issue.exception_class} handler and verify the data passed to ${issue.file ?? 'the affected file'}.`
                        : 'Review the log context and stack trace for debugging clues.'}
                </p>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Activity</p>
                <div className="space-y-3">
                    <div className="flex items-start gap-2">
                        <HugeiconsIcon icon={DangerIcon} size={14} className="mt-0.5 flex-shrink-0 text-red-400" strokeWidth={1.5} />
                        <div>
                            <p className="text-xs font-medium text-slate-700 dark:text-slate-300">Issue detected</p>
                            <p className="text-xs text-slate-400 dark:text-slate-500">{fmt(issue.first_seen_at)}</p>
                        </div>
                    </div>
                    {issue.resolved_at && (
                        <div className="flex items-start gap-2">
                            <HugeiconsIcon icon={CheckmarkCircle02Icon} size={14} className="mt-0.5 flex-shrink-0 text-emerald-400" strokeWidth={1.5} />
                            <div>
                                <p className="text-xs font-medium text-slate-700 dark:text-slate-300">Resolved</p>
                                <p className="text-xs text-slate-400 dark:text-slate-500">{fmt(issue.resolved_at)}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
