import {useRef} from "react"
import type {EditorWidget} from "@streamcat/interfaces"

export function useWidgetParams<T extends EditorWidget>(widget: T, onChange: (widget: T) => void) {
    const latest = useRef(widget)
    latest.current = widget
    function updateParams(patch: Partial<T["params"]>) {
        const current = latest.current
        const next = {...current, params: {...current.params, ...patch}} as T
        latest.current = next
        onChange(next)
    }
    return [latest.current, updateParams] as const
}
