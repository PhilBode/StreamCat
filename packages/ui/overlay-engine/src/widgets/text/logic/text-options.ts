import type {TextAnimation} from "@streamcat/interfaces"

export const TEXT_ANIMATION_LABELS: Record<TextAnimation, string> = {
    none: "Keine",
    bounce: "Hüpfen",
    wave: "Welle",
    pop: "Aufploppen",
    pulse: "Pulsieren",
    typewriter: "Schreibmaschine"
}

export const TEXT_ANIMATION_OPTIONS: {value: TextAnimation; label: string}[] = (
    Object.entries(TEXT_ANIMATION_LABELS) as [TextAnimation, string][]
).map(([value, label]) => ({value, label}))
