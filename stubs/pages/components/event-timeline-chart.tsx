import { ChartColumnIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import * as React from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

interface Props {
    data: { date: string; count: number }[]
}

export function EventTimelineChart({ data }: Props) {
    return (
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
            <div className="mb-3 flex items-center gap-2">
                <HugeiconsIcon icon={ChartColumnIcon} size={16} className="text-slate-400 dark:text-slate-500" strokeWidth={1.5} />
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Event Frequency (14 days)</p>
            </div>
            <div style={{ height: 180 }}>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} margin={{ top: 0, right: 0, bottom: 0, left: -10 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="date" fontSize={11} tickLine={false} axisLine={false} tick={{ fill: '#94a3b8' }} />
                        <YAxis fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} tick={{ fill: '#94a3b8' }} />
                        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6, border: '1px solid #e2e8f0' }} labelStyle={{ fontWeight: 600 }} />
                        <Bar dataKey="count" name="Events" fill="#6366f1" radius={[3, 3, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}
