"use client"

import { useEffect, useRef, useState } from "react"

interface LatexRendererProps {
  content: string
  className?: string
}

declare global {
  interface Window {
    katex: {
      render: (tex: string, element: HTMLElement, options?: object) => void
      renderToString: (tex: string, options?: object) => string
    }
  }
}

export default function LatexRenderer({ content, className = '' }: LatexRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isKatexLoaded, setIsKatexLoaded] = useState(false)

  useEffect(() => {
    // Load KaTeX CSS
    if (!document.querySelector('link[href*="katex"]')) {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = 'https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css'
      document.head.appendChild(link)
    }

    // Load KaTeX JS
    if (!window.katex) {
      const script = document.createElement('script')
      script.src = 'https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js'
      script.onload = () => setIsKatexLoaded(true)
      document.head.appendChild(script)
    } else {
      setIsKatexLoaded(true)
    }
  }, [])

  useEffect(() => {
    if (!isKatexLoaded || !containerRef.current) return

    const processContent = () => {
      if (!containerRef.current || !window.katex) return

      // Process block math ($$...$$)
      let processed = content.replace(/\$\$([\s\S]*?)\$\$/g, (_, tex) => {
        try {
          return `<div class="katex-block my-2">${window.katex.renderToString(tex.trim(), {
            displayMode: true,
            throwOnError: false,
          })}</div>`
        } catch {
          return `<code>${tex}</code>`
        }
      })

      // Process inline math ($...$)
      processed = processed.replace(/\$([^$\n]+?)\$/g, (_, tex) => {
        try {
          return window.katex.renderToString(tex.trim(), {
            displayMode: false,
            throwOnError: false,
          })
        } catch {
          return `<code>${tex}</code>`
        }
      })

      // Convert markdown-style formatting
      // Bold
      processed = processed.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      // Italic
      processed = processed.replace(/\*([^*]+)\*/g, '<em>$1</em>')
      // Code blocks
      processed = processed.replace(/```(\w*)\n?([\s\S]*?)```/g, '<pre class="bg-muted p-3 rounded-lg my-2 overflow-x-auto"><code>$2</code></pre>')
      // Inline code
      processed = processed.replace(/`([^`]+)`/g, '<code class="bg-muted px-1.5 py-0.5 rounded text-sm">$1</code>')
      // Line breaks
      processed = processed.replace(/\n/g, '<br />')

      containerRef.current.innerHTML = processed
    }

    processContent()
  }, [content, isKatexLoaded])

  if (!isKatexLoaded) {
    return <div className={`whitespace-pre-wrap ${className}`}>{content}</div>
  }

  return (
    <div
      ref={containerRef}
      className={`prose prose-sm dark:prose-invert max-w-none leading-relaxed ${className}`}
    />
  )
}
