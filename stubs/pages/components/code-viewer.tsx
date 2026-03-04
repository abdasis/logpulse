import { CodeIcon, Copy01Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import Prism from 'prismjs'
import 'prismjs/components/prism-markup'
import 'prismjs/components/prism-markup-templating'
import 'prismjs/components/prism-json'
import 'prismjs/components/prism-log'
import 'prismjs/components/prism-php'
import 'prismjs/components/prism-bash'
import * as React from 'react'

interface Props {
    code: string
    language?: string
    title?: string
    startLine?: number
    highlightLines?: number[]
    maxHeight?: number
}

function detectLanguage(code: string): string {
    if (code.includes('<?php') || code.includes('namespace ') || code.includes('->')) return 'php'
    if (code.startsWith('{') || code.startsWith('[')) return 'json'
    if (code.includes('Stack trace:') || code.includes('[stacktrace]') || /^\[\d{4}-\d{2}-\d{2}/.test(code)) return 'log'
    return 'log'
}

export function CodeViewer({ code, language, title, startLine = 1, highlightLines = [], maxHeight = 400 }: Props) {
    const [copied, setCopied] = React.useState(false)
    const lang = language ?? detectLanguage(code)

    const highlighted = React.useMemo(() => {
        const grammar = Prism.languages[lang]
        if (!grammar) return Prism.util.encode(code) as string
        return Prism.highlight(code, grammar, lang)
    }, [code, lang])

    const handleCopy = async () => {
        await navigator.clipboard.writeText(code)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const lines = highlighted.split('\n')
    const lineNumberWidth = String(startLine + lines.length - 1).length

    return (
        <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            {title && (
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 px-4 py-2.5">
                    <div className="flex items-center gap-2">
                        <HugeiconsIcon icon={CodeIcon} size={16} className="text-slate-400 dark:text-slate-500" strokeWidth={1.5} />
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{title}</p>
                    </div>
                    <button
                        onClick={handleCopy}
                        className="flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                        <HugeiconsIcon icon={Copy01Icon} size={12} color="currentColor" strokeWidth={1.5} />
                        {copied ? 'Copied!' : 'Copy'}
                    </button>
                </div>
            )}
            <div className="overflow-auto font-mono text-xs" style={{ maxHeight }}>
                {lines.map((lineHtml, i) => {
                    const lineNum = startLine + i
                    const isHighlighted = highlightLines.includes(lineNum)
                    return (
                        <div
                            key={i}
                            className={`flex items-start gap-3 border-b border-slate-100 dark:border-slate-800 px-4 py-1 last:border-0 ${
                                isHighlighted
                                    ? 'bg-red-50/40 dark:bg-red-900/10'
                                    : 'bg-white dark:bg-slate-900'
                            }`}
                        >
                            <span
                                className="w-5 flex-shrink-0 select-none text-right leading-6 text-slate-300 dark:text-slate-600"
                                style={{ minWidth: `${lineNumberWidth + 1}ch` }}
                            >
                                {lineNum}
                            </span>
                            <span
                                className="min-w-0 flex-1 leading-6 text-slate-700 dark:text-slate-300"
                                style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}
                                dangerouslySetInnerHTML={{ __html: lineHtml || ' ' }}
                            />
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
