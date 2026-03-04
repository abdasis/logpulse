import { Link } from '@inertiajs/react'
import {
    Archive02Icon,
    ArrowLeft01Icon,
    CheckmarkCircle02Icon,
    DangerIcon,
    File01Icon,
    GridViewIcon,
    Pulse01Icon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import type { IconSvgElement } from '@hugeicons/react'
import * as React from 'react'

interface LogFile {
    name: string
    size: string
    modified: string
}

interface Props {
    logFiles: LogFile[]
    filters: { status?: string }
    onStatusChange: (status: string | undefined) => void
}

const viewItems: { label: string; status: string | undefined; icon: IconSvgElement }[] = [
    { label: 'All Issues', status: undefined, icon: GridViewIcon },
    { label: 'Ongoing', status: 'ongoing', icon: DangerIcon },
    { label: 'Resolved', status: 'resolved', icon: CheckmarkCircle02Icon },
    { label: 'Archived', status: 'archived', icon: Archive02Icon },
]

export function LogPulseSidebar({ logFiles, filters, onStatusChange }: Props) {
    return (
        <aside className="flex h-full w-56 flex-shrink-0 flex-col border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            <div className="border-b border-slate-200 dark:border-slate-700 px-4 py-4">
                <Link href={route('logpulse.index')} className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
                        <HugeiconsIcon icon={Pulse01Icon} size={16} color="#fff" strokeWidth={2} />
                    </div>
                    <div>
                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100">LogPulse</span>
                        <p className="text-xs text-slate-400 dark:text-slate-500">Error Observability</p>
                    </div>
                </Link>
            </div>

            <div className="border-b border-slate-200 dark:border-slate-700 p-3">
                <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Log Files</p>
                <div className="space-y-0.5">
                    {logFiles.length === 0 ? (
                        <p className="px-1 text-xs text-slate-400 dark:text-slate-500">No log files found</p>
                    ) : (
                        logFiles.map((file) => (
                            <div key={file.name} className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800">
                                <HugeiconsIcon icon={File01Icon} size={14} className="flex-shrink-0 text-slate-400 dark:text-slate-500" strokeWidth={1.5} />
                                <div className="min-w-0">
                                    <p className="truncate text-xs font-medium text-slate-700 dark:text-slate-300">{file.name}</p>
                                    <p className="text-xs text-slate-400 dark:text-slate-500">{file.size}</p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <nav className="flex-1 space-y-0.5 p-3">
                <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Views</p>
                {viewItems.map(({ label, status, icon }) => {
                    const isActive = (filters.status ?? undefined) === status
                    return (
                        <button
                            key={label}
                            onClick={() => onStatusChange(status)}
                            className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors ${
                                isActive
                                    ? 'bg-indigo-50 dark:bg-indigo-900/30 font-medium text-indigo-700 dark:text-indigo-400'
                                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
                            }`}
                        >
                            <HugeiconsIcon icon={icon} size={14} color="currentColor" strokeWidth={1.5} />
                            {label}
                        </button>
                    )
                })}
            </nav>

            <div className="border-t border-slate-200 dark:border-slate-700 p-3">
                <Link href="/" className="flex items-center justify-center gap-1 text-xs text-slate-400 dark:text-slate-500 transition-colors hover:text-slate-600 dark:hover:text-slate-300">
                    <HugeiconsIcon icon={ArrowLeft01Icon} size={14} color="currentColor" strokeWidth={1.5} />
                    Back to Dashboard
                </Link>
            </div>
        </aside>
    )
}
