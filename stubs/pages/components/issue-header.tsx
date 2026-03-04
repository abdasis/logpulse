import { Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import * as React from 'react'
import { LevelBadge } from './level-badge'

interface StackFrame {
    number: number
    file: string
    line: number
    class: string | null
    method: string | null
    is_vendor: boolean
}

interface Issue {
    id: number
    level: string
    status: string
    exception_class: string | null
    message: string
    file: string | null
    line: number | null
    event_count: number
    first_seen_at: string
    last_seen_at: string
    stack_trace: StackFrame[] | null
    context: Record<string, unknown> | null
}

interface Props {
    issue: Issue
    rawEntry?: string | null
}

const statusBadgeCls: Record<string, string> = {
    ongoing: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800',
    resolved: 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800',
    archived: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600',
}

function buildMarkdown(issue: Issue, rawEntry?: string | null): string {
    const lines: string[] = []
    lines.push(`# ${issue.exception_class ?? 'Error'}: ${issue.message}`)
    lines.push('')
    lines.push(`- **Level**: ${issue.level}`)
    lines.push(`- **Status**: ${issue.status}`)
    lines.push(`- **Occurrences**: ${issue.event_count}`)
    if (issue.file) lines.push(`- **File**: \`${issue.file}:${issue.line}\``)
    lines.push(`- **First seen**: ${issue.first_seen_at}`)
    lines.push(`- **Last seen**: ${issue.last_seen_at}`)
    if (issue.stack_trace && issue.stack_trace.length > 0) {
        lines.push('', '## Stack Trace', '```')
        for (const f of issue.stack_trace) {
            const call = [f.class, f.method].filter(Boolean).join('->')
            lines.push(`#${f.number} ${f.file}:${f.line}${call ? ` ${call}()` : ''}`)
        }
        lines.push('```')
    }
    if (issue.context && Object.keys(issue.context).length > 0) {
        lines.push('', '## Context', '```json', JSON.stringify(issue.context, null, 2), '```')
    }
    if (rawEntry) lines.push('', '## Raw Log Entry', '```', rawEntry, '```')
    return lines.join('\n')
}

export function IssueHeader({ issue, rawEntry }: Props) {
    const [copied, setCopied] = React.useState(false)

    const handleCopy = async () => {
        await navigator.clipboard.writeText(buildMarkdown(issue, rawEntry))
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const statusCls = statusBadgeCls[issue.status] ?? 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600'

    return (
        <div className="border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6">
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                    <div className="mb-2 flex items-center gap-2">
                        <LevelBadge level={issue.level} />
                        <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${statusCls}`}>
                            {issue.status}
                        </span>
                        <span className="font-mono text-xs text-slate-400 dark:text-slate-500">{issue.event_count} events</span>
                    </div>
                    <h1 className="truncate text-xl font-bold text-slate-900 dark:text-slate-100">{issue.exception_class ?? 'Log Entry'}</h1>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{issue.message}</p>
                    {issue.file && (
                        <p className="mt-1.5 font-mono text-xs text-slate-400 dark:text-slate-500">{issue.file}:{issue.line}</p>
                    )}
                </div>
                <button
                    onClick={handleCopy}
                    className="flex flex-shrink-0 items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 transition-colors hover:border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 active:bg-slate-100 dark:active:bg-slate-600"
                >
                    <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} size={14} color="currentColor" strokeWidth={1.5} />
                    {copied ? 'Copied!' : 'Copy as Markdown'}
                </button>
            </div>
        </div>
    )
}
