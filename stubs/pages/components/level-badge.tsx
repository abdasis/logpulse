import {
    Alert02Icon,
    AlertCircleIcon,
    Bug01Icon,
    DangerIcon,
    FireIcon,
    InboxIcon,
    Search01Icon,
    AlertDiamondIcon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import type { IconSvgElement } from '@hugeicons/react'
import * as React from 'react'

const levelConfig: Record<string, { cls: string; icon: IconSvgElement }> = {
    emergency: { cls: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800', icon: FireIcon },
    alert: { cls: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800', icon: Alert02Icon },
    critical: { cls: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800', icon: DangerIcon },
    error: { cls: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800', icon: Bug01Icon },
    warning: { cls: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800', icon: AlertDiamondIcon },
    notice: { cls: 'bg-blue-100 text-blue-600 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800', icon: AlertCircleIcon },
    info: { cls: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600', icon: InboxIcon },
    debug: { cls: 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700', icon: Search01Icon },
}

const defaultConfig = { cls: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600', icon: InboxIcon }

export function LevelBadge({ level }: { level: string }) {
    const config = levelConfig[level] ?? defaultConfig
    return (
        <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${config.cls}`}>
            <HugeiconsIcon icon={config.icon} size={12} color="currentColor" strokeWidth={2} />
            {level}
        </span>
    )
}
