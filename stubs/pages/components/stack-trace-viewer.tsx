import { EyeIcon, Layers01Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import * as React from 'react'

interface StackFrame {
    number: number
    file: string
    line: number
    class: string | null
    method: string | null
    is_vendor: boolean
}

export function StackTraceViewer({ frames }: { frames: StackFrame[] }) {
    const [showVendor, setShowVendor] = React.useState(false)
    if (!frames || frames.length === 0) return null

    const appFrames = frames.filter((f) => !f.is_vendor)
    const displayed = showVendor ? frames : appFrames

    return (
        <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 px-4 py-2.5">
                <div className="flex items-center gap-2">
                    <HugeiconsIcon icon={Layers01Icon} size={16} className="text-slate-400 dark:text-slate-500" strokeWidth={1.5} />
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Stack Trace</p>
                </div>
                <button
                    onClick={() => setShowVendor(!showVendor)}
                    className="flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                    <HugeiconsIcon icon={EyeIcon} size={12} color="currentColor" strokeWidth={1.5} />
                    {showVendor ? 'Hide' : 'Show'} vendor frames ({frames.length - appFrames.length})
                </button>
            </div>
            <div className="font-mono text-xs">
                {displayed.map((frame) => (
                    <div
                        key={frame.number}
                        className={`flex items-start gap-3 border-b border-slate-100 dark:border-slate-800 px-4 py-2 last:border-0 ${
                            frame.is_vendor
                                ? 'bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500'
                                : 'bg-red-50/40 dark:bg-red-900/10 text-slate-700 dark:text-slate-300'
                        }`}
                    >
                        <span className="w-5 flex-shrink-0 text-right text-slate-300 dark:text-slate-600">#{frame.number}</span>
                        <div className="min-w-0 flex-1">
                            <span className="text-slate-500 dark:text-slate-400">{frame.file}</span>
                            <span className="text-indigo-500 dark:text-indigo-400">:{frame.line}</span>
                            {frame.class && (
                                <span className="ml-2">
                                    <span className="text-amber-600 dark:text-amber-400">{frame.class}</span>
                                    {frame.method && (
                                        <>
                                            <span className="text-slate-400 dark:text-slate-500">-&gt;</span>
                                            <span className="text-emerald-600 dark:text-emerald-400">{frame.method}()</span>
                                        </>
                                    )}
                                </span>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
