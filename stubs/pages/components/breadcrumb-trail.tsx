import { Activity01Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import * as React from 'react'

interface EventItem {
    id: number
    level: string
    message: string
    occurred_at: string
    request_method: string | null
    request_url: string | null
}

const dotColor: Record<string, string> = {
    error: 'bg-red-400',
    critical: 'bg-red-500',
    warning: 'bg-amber-400',
    info: 'bg-blue-400',
    debug: 'bg-slate-300 dark:bg-slate-600',
}

export function BreadcrumbTrail({ events }: { events: EventItem[] }) {
    if (!events || events.length === 0) return null
    return (
        <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 px-4 py-2.5">
                <HugeiconsIcon icon={Activity01Icon} size={16} className="text-slate-400 dark:text-slate-500" strokeWidth={1.5} />
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Breadcrumbs</p>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {events.slice(0, 20).map((event) => (
                    <div key={event.id} className="flex items-start gap-3 px-4 py-2.5">
                        <div className={`mt-1.5 h-2 w-2 flex-shrink-0 rounded-full ${dotColor[event.level] ?? 'bg-slate-300 dark:bg-slate-600'}`} />
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-medium uppercase text-slate-500 dark:text-slate-400">{event.level}</span>
                                {event.request_method && (
                                    <span className="font-mono text-xs text-slate-400 dark:text-slate-500">{event.request_method} {event.request_url}</span>
                                )}
                            </div>
                            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">{event.message}</p>
                        </div>
                        <span className="flex-shrink-0 text-xs text-slate-400 dark:text-slate-500">
                            {new Date(event.occurred_at).toLocaleTimeString()}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    )
}
