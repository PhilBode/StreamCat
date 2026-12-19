import {useEffect, useRef, useState, type CSSProperties} from "react"
import type {EditorWidget} from "@streamcat/interfaces"
import type {WidgetRenderProps} from "../../../types"
import "./marquee.css"

type TickerWidget = Extract<EditorWidget, {type: "TICKER"}>

export function TickerDesign({widget}: WidgetRenderProps) {
    const params = (widget as TickerWidget).params
    const viewportRef = useRef<HTMLDivElement>(null)
    const copyRef = useRef<HTMLSpanElement>(null)
    const [copies, setCopies] = useState(2)

    useEffect(() => {
        const viewport = viewportRef.current
        const copy = copyRef.current
        if (!viewport || !copy) return
        function measure() {
            if (!viewport || !copy) return
            const viewportWidth = viewport.getBoundingClientRect().width
            const copyWidth = copy.getBoundingClientRect().width
            if (viewportWidth <= 0 || copyWidth <= 0) return
            const needed = Math.max(2, Math.ceil(viewportWidth / copyWidth) + 1)
            setCopies((current) => (current === needed ? current : needed))
        }
        measure()
        const observer = new ResizeObserver(measure)
        observer.observe(viewport)
        observer.observe(copy)
        document.fonts?.ready.then(measure).catch(() => {})
        return () => observer.disconnect()
    }, [widget.width, params.text, params.separator])

    const style = {
        "--ticker-speed": `${params.speedSeconds}s`,
        "--ticker-shift": `${(-100 / copies).toFixed(6)}%`
    } as CSSProperties
    const content = `${params.text}${params.separator}`

    return (
        <div ref={viewportRef} className={`overlay-ticker overlay-ticker--${params.direction}`}>
            <div className="overlay-ticker-track" style={style}>
                {Array.from({length: copies}, (_, index) => (
                    <span
                        key={index}
                        ref={index === 0 ? copyRef : undefined}
                        className="overlay-ticker-copy"
                        aria-hidden={index > 0 ? true : undefined}
                    >
                        {content}
                    </span>
                ))}
            </div>
        </div>
    )
}
