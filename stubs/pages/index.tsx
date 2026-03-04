import { Head, Link, router, usePage } from '@inertiajs/react'
import {
    ArrowLeft01Icon,
    Cancel01Icon,
    File01Icon,
    FilterHorizontalIcon,
    Pulse01Icon,
    RefreshIcon,
    Search01Icon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import * as React from 'react'
import { CodeViewer } from './components/code-viewer'
import { LevelBadge } from './components/level-badge'
import { StackTraceViewer } from './components/stack-trace-viewer'

interface StackFrame {
    number: number
    file: string
    line: number
    class: string | null
    method: string | null
    is_vendor: boolean
}

interface LogEntry {
    level: string
    message: string
    exception_class: string | null
    file: string | null
    line: number | null
    stack_trace: StackFrame[]
    context: Record<string, unknown> | null
    occurred_at: string
    raw_entry: string | null
}

interface LogFile {
    name: string
    path: string
    size: string
    modified: string
}

interface Pagination {
    total: number
    per_page: number
    current_page: number
    last_page: number
}

interface PageProps {
    entries: LogEntry[]
    pagination: Pagination
    logFiles: LogFile[]
    selectedFile: string | null
    filters: { search?: string; level?: string; file?: string }
    [key: string]: unknown
}

function formatTimeAgo(dateStr: string): string {
    const mins = Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000)
    if (mins < 1) return 'just now'
    if (mins < 60) return `${mins}m ago`
    const h = Math.floor(mins / 60)
    if (h < 24) return `${h}h ago`
    return `${Math.floor(h / 24)}d ago`
}

function formatDateTime(dateStr: string): string {
    return new Date(dateStr).toLocaleString(undefined, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    })
}

function LogPulseIndex() {
    const { entries, pagination, logFiles, selectedFile, filters } = usePage<PageProps>().props
    const [search, setSearch] = React.useState(filters.search ?? '')
    const [expandedIdx, setExpandedIdx] = React.useState<number | null>(null)

    const applyFilter = (extra: Record<string, string | undefined>) => {
        setExpandedIdx(null)
        router.get(route('logpulse.index'), { ...filters, ...extra, page: undefined }, { preserveState: true })
    }

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        applyFilter({ search: search || undefined })
    }

    const goToPage = (page: number) => {
        setExpandedIdx(null)
        router.get(route('logpulse.index'), { ...filters, page: String(page) }, { preserveState: true })
    }

    const toggleEntry = (idx: number) => {
        setExpandedIdx(expandedIdx === idx ? null : idx)
    }

    return (
        <>
            <Head title="LogPulse" />
            <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-200">

                {/* Sidebar */}
                <aside className="flex h-full w-56 flex-shrink-0 flex-col border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                    <div className="border-b border-slate-200 dark:border-slate-700 px-4 py-4">
                        <Link href={route('logpulse.index')} className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
                                <HugeiconsIcon icon={Pulse01Icon} size={16} color="#fff" strokeWidth={2} />
                            </div>
                            <div>
                                <span className="text-sm font-bold text-slate-900 dark:text-slate-100">LogPulse</span>
                                <p className="text-xs text-slate-400 dark:text-slate-500">Log Viewer</p>
                            </div>
                        </Link>
                    </div>

                    <nav className="flex-1 overflow-y-auto p-3">
                        <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Log Files</p>
                        <div className="space-y-0.5">
                            {logFiles.length === 0 ? (
                                <p className="px-1 text-xs text-slate-400 dark:text-slate-500">No log files found</p>
                            ) : (
                                logFiles.map((file) => {
                                    const isActive = selectedFile === file.path
                                    return (
                                        <button
                                            key={file.name}
                                            onClick={() => applyFilter({ file: file.path })}
                                            className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors ${
                                                isActive
                                                    ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 font-medium'
                                                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                                            }`}
                                        >
                                            <HugeiconsIcon icon={File01Icon} size={14} className="flex-shrink-0" color="currentColor" strokeWidth={1.5} />
                                            <div className="min-w-0">
                                                <p className="truncate text-xs font-medium">{file.name}</p>
                                                <p className="text-xs text-slate-400 dark:text-slate-500">{file.size}</p>
                                            </div>
                                        </button>
                                    )
                                })
                            )}
                        </div>
                    </nav>

                    <div className="border-t border-slate-200 dark:border-slate-700 p-3">
                        <Link href="/" className="flex items-center justify-center gap-1 text-xs text-slate-400 dark:text-slate-500 transition-colors hover:text-slate-600 dark:hover:text-slate-300">
                            <HugeiconsIcon icon={ArrowLeft01Icon} size={14} color="currentColor" strokeWidth={1.5} />
                            Back to Dashboard
                        </Link>
                    </div>
                </aside>

                {/* Main */}
                <div className="flex flex-1 flex-col overflow-hidden">

                    {/* Header / Filter Bar */}
                    <header className="flex flex-shrink-0 items-center gap-3 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-3">
                        <form onSubmit={handleSearch} className="flex gap-2">
                            <div className="relative">
                                <HugeiconsIcon
                                    icon={Search01Icon}
                                    size={16}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                                    strokeWidth={1.5}
                                />
                                <input
                                    type="text"
                                    placeholder="Search errors, exceptions..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="h-8 w-72 rounded-md border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 pl-9 pr-3 text-sm text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                                />
                            </div>
                            <button type="submit" className="h-8 rounded-md border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700">
                                Search
                            </button>
                        </form>

                        <div className="flex items-center gap-1">
                            <HugeiconsIcon icon={FilterHorizontalIcon} size={14} className="text-slate-400 dark:text-slate-500" strokeWidth={1.5} />
                            <select
                                value={filters.level ?? 'all'}
                                onChange={(e) => applyFilter({ level: e.target.value === 'all' ? undefined : e.target.value })}
                                className="h-8 rounded-md border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 text-xs text-slate-600 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                            >
                                <option value="all">All Levels</option>
                                <option value="emergency">Emergency</option>
                                <option value="critical">Critical</option>
                                <option value="error">Error</option>
                                <option value="warning">Warning</option>
                                <option value="notice">Notice</option>
                                <option value="info">Info</option>
                                <option value="debug">Debug</option>
                            </select>
                        </div>

                        <div className="ml-auto flex items-center gap-2">
                            <span className="text-xs text-slate-400 dark:text-slate-500">
                                {pagination.total} entries
                            </span>
                            <button
                                onClick={() => router.reload()}
                                className="flex h-8 items-center gap-1.5 rounded-md bg-indigo-600 px-3 text-xs font-medium text-white transition-colors hover:bg-indigo-700"
                            >
                                <HugeiconsIcon icon={RefreshIcon} size={14} color="currentColor" strokeWidth={1.5} />
                                Refresh
                            </button>
                        </div>
                    </header>

                    {/* Scrollable Content */}
                    <main className="flex-1 overflow-y-auto">
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {entries.length === 0 ? (
                                <div className="py-16 text-center text-sm text-slate-400 dark:text-slate-500">
                                    No log entries found.
                                </div>
                            ) : (
                                entries.map((entry, idx) => {
                                    const isExpanded = expandedIdx === idx
                                    return (
                                        <div key={idx}>
                                            {/* Row */}
                                            <button
                                                onClick={() => toggleEntry(idx)}
                                                className={`flex w-full items-center gap-4 px-5 py-3 text-left transition-colors ${
                                                    isExpanded
                                                        ? 'bg-indigo-50/50 dark:bg-indigo-900/10'
                                                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                                                }`}
                                            >
                                                <div className="flex-shrink-0">
                                                    <LevelBadge level={entry.level} />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                                                        {entry.exception_class ?? 'Log Entry'}
                                                    </p>
                                                    <p className="truncate text-xs text-slate-500 dark:text-slate-400 mt-0.5">{entry.message}</p>
                                                </div>
                                                {entry.file && (
                                                    <span className="hidden flex-shrink-0 font-mono text-xs text-slate-400 dark:text-slate-500 lg:block">
                                                        {entry.file}:{entry.line}
                                                    </span>
                                                )}
                                                <span className="flex-shrink-0 text-xs text-slate-400 dark:text-slate-500">
                                                    {formatTimeAgo(entry.occurred_at)}
                                                </span>
                                            </button>

                                            {/* Expanded Detail Panel */}
                                            {isExpanded && (
                                                <div className="border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
                                                    <div className="space-y-4 p-5">
                                                        {/* Meta bar: full datetime + file:line + close */}
                                                        <div className="flex items-center justify-between">
                                                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                                                {formatDateTime(entry.occurred_at)}
                                                                {entry.file && (
                                                                    <span className="ml-3 font-mono text-slate-400 dark:text-slate-500">
                                                                        {entry.file}:{entry.line}
                                                                    </span>
                                                                )}
                                                            </p>
                                                            <button
                                                                onClick={() => setExpandedIdx(null)}
                                                                className="rounded-md p-1 text-slate-400 dark:text-slate-500 transition-colors hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-300"
                                                            >
                                                                <HugeiconsIcon icon={Cancel01Icon} size={16} color="currentColor" strokeWidth={1.5} />
                                                            </button>
                                                        </div>

                                                        {/* Raw Log Entry with Prism */}
                                                        {entry.raw_entry && (
                                                            <CodeViewer
                                                                code={entry.raw_entry}
                                                                title="Raw Log Entry"
                                                                startLine={1}
                                                                highlightLines={entry.line ? [entry.line] : []}
                                                                maxHeight={400}
                                                            />
                                                        )}

                                                        {/* Stack Trace */}
                                                        {entry.stack_trace && entry.stack_trace.length > 0 && (
                                                            <StackTraceViewer frames={entry.stack_trace} />
                                                        )}

                                                        {/* Context */}
                                                        {entry.context && Object.keys(entry.context).length > 0 && (
                                                            <CodeViewer
                                                                code={JSON.stringify(entry.context, null, 2)}
                                                                language="json"
                                                                title="Context"
                                                                maxHeight={300}
                                                            />
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )
                                })
                            )}
                        </div>

                        {/* Pagination */}
                        {pagination.last_page > 1 && (
                            <div className="border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-3 flex items-center justify-center gap-1">
                                <button
                                    disabled={pagination.current_page <= 1}
                                    onClick={() => goToPage(pagination.current_page - 1)}
                                    className="min-w-7 h-7 rounded border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40"
                                >
                                    Prev
                                </button>
                                <span className="px-2 text-xs text-slate-500 dark:text-slate-400">
                                    Page {pagination.current_page} of {pagination.last_page}
                                </span>
                                <button
                                    disabled={pagination.current_page >= pagination.last_page}
                                    onClick={() => goToPage(pagination.current_page + 1)}
                                    className="min-w-7 h-7 rounded border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40"
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </>
    )
}

export default LogPulseIndex
