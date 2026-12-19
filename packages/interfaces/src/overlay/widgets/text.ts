import {WidgetParamError, type WidgetAppearance, type WidgetSpec} from "./types"

export type TextAnimation = "none" | "bounce" | "wave" | "pop" | "pulse" | "typewriter"
export type TextFontFamily = "scene" | "tiny5" | "jersey10" | "mono" | "sans" | "serif"
export type TextTransform = "none" | "uppercase" | "lowercase" | "capitalize"

export type TextWidgetParams = WidgetAppearance & {
    text: string
    fontSize: number
    fontWeight: "normal" | "bold"
    fontFamily: TextFontFamily
    textTransform: TextTransform
    lineHeight: number
    align: "left" | "center" | "right"
    animation: TextAnimation
    animationSeconds: number
    animationPause: number
    animationStagger: number
    letterSpacing: number
}

const ALIGNMENTS = ["left", "center", "right"] as const
const ANIMATIONS = ["none", "bounce", "wave", "pop", "pulse", "typewriter"] as const
const FONT_FAMILIES = ["scene", "tiny5", "jersey10", "mono", "sans", "serif"] as const
const TRANSFORMS = ["none", "uppercase", "lowercase", "capitalize"] as const

function stringValue(value: unknown, fallback: string, max: number): string {
    if (value === undefined) return fallback
    if (typeof value !== "string" || value.length > max) throw new WidgetParamError("Ungültiger Text.")
    return value
}

function numberValue(value: unknown, fallback: number, min: number, max: number): number {
    if (value === undefined) return fallback
    if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max)
        throw new WidgetParamError("Ungültige Text-Einstellung.")
    return value
}

function choice<T extends readonly string[]>(value: unknown, options: T, fallback: T[number]): T[number] {
    if (value === undefined) return fallback
    if (typeof value === "string" && options.includes(value)) return value
    throw new WidgetParamError("Ungültige Text-Einstellung.")
}

function safeNumber(value: unknown, fallback: number, min: number, max: number): number {
    return typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback
}

function safeChoice<T extends readonly string[]>(value: unknown, options: T, fallback: T[number]): T[number] {
    return typeof value === "string" && options.includes(value) ? (value as T[number]) : fallback
}

export const textSpec: WidgetSpec<TextWidgetParams> = {
    width: 1100,
    height: 180,
    defaults(appearance) {
        return {
            ...appearance,
            text: "Text",
            fontSize: 134.4,
            fontWeight: "bold",
            fontFamily: "scene",
            textTransform: "none",
            lineHeight: 1.3,
            align: "left",
            animation: "none",
            animationSeconds: 1.4,
            animationPause: 0,
            animationStagger: 0.06,
            letterSpacing: 0
        }
    },
    parse(raw, {appearance}) {
        const weight = raw.fontWeight === "normal" ? "normal" : "bold"
        if (raw.fontWeight !== undefined && raw.fontWeight !== "normal" && raw.fontWeight !== "bold")
            throw new WidgetParamError("Ungültige Text-Einstellung.")
        return {
            ...appearance,
            text: stringValue(raw.text, "Text", 200),
            fontSize: numberValue(raw.fontSize, 134.4, 8, 400),
            fontWeight: weight,
            fontFamily: choice(raw.fontFamily, FONT_FAMILIES, "scene"),
            textTransform: choice(raw.textTransform, TRANSFORMS, "none"),
            lineHeight: numberValue(raw.lineHeight, 1.3, 0.8, 2.4),
            align: choice(raw.align, ALIGNMENTS, "left"),
            animation: choice(raw.animation, ANIMATIONS, "none"),
            animationSeconds: numberValue(raw.animationSeconds, 1.4, 0.2, 20),
            animationPause: numberValue(raw.animationPause, 0, 0, 20),
            animationStagger: numberValue(raw.animationStagger, 0.06, 0, 0.5),
            letterSpacing: numberValue(raw.letterSpacing, 0, -10, 50)
        }
    },
    normalize(stored, appearance) {
        const raw = stored ?? {}
        return {
            ...appearance,
            text: typeof raw.text === "string" ? raw.text.slice(0, 200) : "Text",
            fontSize: safeNumber(raw.fontSize, 134.4, 8, 400),
            fontWeight: raw.fontWeight === "normal" ? "normal" : "bold",
            fontFamily: safeChoice(raw.fontFamily, FONT_FAMILIES, "scene"),
            textTransform: safeChoice(raw.textTransform, TRANSFORMS, "none"),
            lineHeight: safeNumber(raw.lineHeight, 1.3, 0.8, 2.4),
            align: safeChoice(raw.align, ALIGNMENTS, "left"),
            animation: safeChoice(raw.animation, ANIMATIONS, "none"),
            animationSeconds: safeNumber(raw.animationSeconds, 1.4, 0.2, 20),
            animationPause: safeNumber(raw.animationPause, 0, 0, 20),
            animationStagger: safeNumber(raw.animationStagger, 0.06, 0, 0.5),
            letterSpacing: safeNumber(raw.letterSpacing, 0, -10, 50)
        }
    }
}
