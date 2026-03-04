import { Tag01Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import * as React from 'react'

export function TagsContextPanel({ context }: { context: Record<string, unknown> }) {
    if (!context || Object.keys(context).length === 0) return null
    return (
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
            <div className="mb-3 flex items-center gap-2">
                <HugeiconsIcon icon={Tag01Icon} size={16} className="text-slate-400 dark:text-slate-500" strokeWidth={1.5} />
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Tags & Context</p>
            </div>
            <div className="grid grid-cols-2 gap-x-6">
                {Object.entries(context).map(([key, value]) => (
                    <div key={key} className="flex justify-between gap-2 border-b border-slate-50 dark:border-slate-800 py-1.5 last:border-0">
                        <span className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">{key}</span>
                        <span className="max-w-[200px] truncate font-mono text-xs text-slate-700 dark:text-slate-300">
                            {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    )
}
