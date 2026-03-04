import { Head, usePage } from '@inertiajs/react'
import { SignalFull01Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { ActivitySidebar } from './components/activity-sidebar'
import { BreadcrumbTrail } from './components/breadcrumb-trail'
import { CodeViewer } from './components/code-viewer'
import { EventTimelineChart } from './components/event-timeline-chart'
import { IssueHeader } from './components/issue-header'
import { LogPulseSidebar } from './components/logpulse-sidebar'
import { StackTraceViewer } from './components/stack-trace-viewer'
import { TagsContextPanel } from './components/tags-context-panel'

interface StackFrame {
    number: number
    file: string
    line: number
    class: string | null
    method: string | null
    is_vendor: boolean
}

interface EventItem {
    id: number
    level: string
    message: string
    occurred_at: string
    request_method: string | null
    request_url: string | null
    request_headers: Record<string, string> | null
    request_body: Record<string, unknown> | null
    stack_trace: StackFrame[] | null
    context: Record<string, unknown> | null
    raw_entry: string | null
}

interface Issue {
    id: number
    fingerprint: string
    level: string
    status: string
    exception_class: string | null
    message: string
    file: string | null
    line: number | null
    stack_trace: StackFrame[] | null
    context: Record<string, unknown> | null
    event_count: number
    first_seen_at: string
    last_seen_at: string
    resolved_at: string | null
}

interface PaginatedEvents {
    data: EventItem[]
    current_page: number
    last_page: number
    total: number
}

interface PageProps {
    issue: Issue
    events: PaginatedEvents
    chartData: { date: string; count: number }[]
    latestEvent: EventItem | null
    logFiles: { name: string; size: string; modified: string }[]
    [key: string]: unknown
}

function LogPulseShow() {
    const { issue, events, chartData, latestEvent, logFiles } = usePage<PageProps>().props

    return (
        <>
            <Head title={`${issue.exception_class ?? 'Issue'} -- LogPulse`} />
            <div className="flex h-screen overflow-hidden bg-white dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-200">

                {/* Left Sidebar */}
                <LogPulseSidebar
                    logFiles={logFiles ?? []}
                    filters={{}}
                    onStatusChange={() => {}}
                />

                {/* Main Content */}
                <main className="flex flex-1 flex-col overflow-y-auto">
                    <IssueHeader issue={issue} rawEntry={latestEvent?.raw_entry} />

                    <div className="space-y-6 p-6">
                        <EventTimelineChart data={chartData} />

                        {latestEvent?.raw_entry && (
                            <CodeViewer
                                code={latestEvent.raw_entry}
                                title="Raw Log Entry"
                                startLine={1}
                                highlightLines={issue.line ? [issue.line] : []}
                                maxHeight={300}
                            />
                        )}

                        <StackTraceViewer frames={issue.stack_trace ?? []} />
                        <BreadcrumbTrail events={events.data} />
                        <TagsContextPanel context={issue.context ?? {}} />

                        {latestEvent?.request_method && (
                            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
                                <div className="mb-3 flex items-center gap-2">
                                    <HugeiconsIcon icon={SignalFull01Icon} size={16} className="text-slate-400 dark:text-slate-500" strokeWidth={1.5} />
                                    <p className="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">HTTP Request</p>
                                </div>
                                <div className="space-y-2 text-sm">
                                    <div className="flex items-center gap-2">
                                        <span className="rounded bg-indigo-100 dark:bg-indigo-900/30 px-2 py-0.5 text-xs font-bold text-indigo-700 dark:text-indigo-400">
                                            {latestEvent.request_method}
                                        </span>
                                        <span className="font-mono text-slate-700 dark:text-slate-300">{latestEvent.request_url}</span>
                                    </div>
                                    {latestEvent.request_headers && Object.keys(latestEvent.request_headers).length > 0 && (
                                        <CodeViewer
                                            code={Object.entries(latestEvent.request_headers)
                                                .map(([k, v]) => `${k}: ${v}`)
                                                .join('\n')}
                                            language="log"
                                            title="Request Headers"
                                            maxHeight={200}
                                        />
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </main>

                {/* Right Sidebar */}
                <aside className="hidden w-[300px] flex-shrink-0 overflow-y-auto border-l border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 xl:block">
                    <ActivitySidebar issue={issue} />
                </aside>
            </div>
        </>
    )
}

export default LogPulseShow
