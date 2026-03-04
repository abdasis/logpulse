import { Head } from '@inertiajs/react'
import * as React from 'react'

interface Props {
    title: string
    children: React.ReactNode
    rightSidebar?: React.ReactNode
}

export function LogPulseLayout({ title, children, rightSidebar }: Props) {
    return (
        <>
            <Head title={`${title} -- LogPulse`} />
            <div className="flex h-screen overflow-hidden bg-white dark:bg-slate-950">
                <main className="flex-1 overflow-y-auto">{children}</main>
                {rightSidebar && (
                    <aside className="hidden w-[300px] flex-shrink-0 overflow-y-auto border-l border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 xl:block">
                        {rightSidebar}
                    </aside>
                )}
            </div>
        </>
    )
}
