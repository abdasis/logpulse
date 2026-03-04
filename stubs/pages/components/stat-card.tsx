import { HugeiconsIcon } from '@hugeicons/react'
import type { IconSvgElement } from '@hugeicons/react'
import * as React from 'react'

interface StatCardProps {
    label: string
    value: number | string
    color?: string
    icon?: IconSvgElement
    iconBg?: string
}

export function StatCard({ label, value, color = 'text-slate-900 dark:text-slate-100', icon, iconBg = 'bg-slate-100 dark:bg-slate-800' }: StatCardProps) {
    return (
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
                    <p className={`mt-1 text-2xl font-bold tabular-nums ${color}`}>
                        {typeof value === 'number' ? value.toLocaleString() : value}
                    </p>
                </div>
                {icon && (
                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconBg}`}>
                        <HugeiconsIcon icon={icon} size={20} color="currentColor" strokeWidth={1.5} />
                    </div>
                )}
            </div>
        </div>
    )
}
