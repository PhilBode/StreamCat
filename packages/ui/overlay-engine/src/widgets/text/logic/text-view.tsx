import {useId, type CSSProperties, type ReactNode} from "react"
import type {EditorWidget, TextAnimation, TextFontFamily, TextWidgetParams} from "@streamcat/interfaces"

type TextWidget = Extract<EditorWidget, {type: "TEXT"}>

const PER_CHARACTER_ANIMATIONS = new Set<TextAnimation>(["bounce", "wave", "pop", "typewriter"])

const FONT_FAMILIES: Record<TextFontFamily, string | undefined> = {
    scene: undefined,
    tiny5: '"Tiny5", monospace',
    jersey10: '"Jersey 10", monospace',
    mono: 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace',
    sans: "ui-sans-serif, system-ui, sans-serif",
    serif: "ui-serif, Georgia, serif"
}

function splitGraphemes(text: string): string[] {
    if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
        const segmenter = new Intl.Segmenter(undefined, {granularity: "grapheme"})
        return Array.from(segmenter.segment(text), (part) => part.segment)
    }
    return Array.from(text)
}

function visibleCharacters(graphemes: string[]): number {
    return graphemes.reduce((count, character) => (character === "\n" ? count : count + 1), 0)
}

function animationKeyframes(
    name: string,
    animation: TextAnimation,
    activeSeconds: number,
    totalSeconds: number
): string {
    const ratio = activeSeconds / totalSeconds
    const at = (part: number) => `${(part * ratio * 100).toFixed(3)}%`
    if (animation === "bounce") {
        return `@keyframes ${name} { 0% { transform: translateY(0); } ${at(0.3)} { transform: translateY(-0.22em); } ${at(0.56)}, 100% { transform: translateY(0); } }`
    }
    if (animation === "wave") {
        return `@keyframes ${name} { 0% { transform: translateY(0); } ${at(0.5)} { transform: translateY(-0.16em); } ${at(1)}, 100% { transform: translateY(0); } }`
    }
    if (animation === "pop") {
        return `@keyframes ${name} { 0% { transform: scale(1); } ${at(0.45)} { transform: scale(1.18); } ${at(1)}, 100% { transform: scale(1); } }`
    }
    if (animation === "pulse") {
        return `@keyframes ${name} { 0% { opacity: 1; } ${at(0.5)} { opacity: 0.55; } ${at(1)}, 100% { opacity: 1; } }`
    }
    return `@keyframes ${name} { 0% { --text-progress: 0; } ${at(0.72)} { --text-progress: 1; } 100% { --text-progress: 1; } }`
}

function makeTextStyle(params: TextWidgetParams, animationName: string | undefined): CSSProperties {
    const graphemes = splitGraphemes(params.text)
    const fontFamily = FONT_FAMILIES[params.fontFamily]
    const totalSeconds = params.animationSeconds + params.animationPause
    return {
        "--text-size": `${params.fontSize}px`,
        "--text-weight": params.fontWeight,
        "--text-spacing": `${params.letterSpacing}px`,
        "--text-line-height": `${params.lineHeight}`,
        "--text-transform": params.textTransform,
        "--text-animation": `${totalSeconds}s`,
        "--text-stagger": `${params.animationStagger}s`,
        "--text-chars": `${Math.max(1, visibleCharacters(graphemes))}`,
        ...(fontFamily ? {"--text-font": fontFamily} : {}),
        ...(animationName ? {"--text-animation-name": animationName} : {})
    } as CSSProperties
}

function TextCharacters({text, caret}: {text: string; caret: boolean}) {
    const graphemes = splitGraphemes(text)
    const nodes: ReactNode[] = []
    let word: ReactNode[] = []
    let characterIndex = 0
    let key = 0

    function flushWord() {
        if (!word.length) return
        nodes.push(
            <span className="overlay-text-word" key={`word-${key++}`}>
                {word}
            </span>
        )
        word = []
    }

    function characterSpan(character: string, index: number, className = "overlay-text-char") {
        return (
            <span className={className} key={`char-${key++}`} style={{"--char-index": `${index}`} as CSSProperties}>
                {character}
            </span>
        )
    }

    for (const character of graphemes) {
        if (character === "\n") {
            flushWord()
            nodes.push(<br key={`break-${key++}`} />)
            continue
        }
        if (/\s/.test(character)) {
            flushWord()
            nodes.push(characterSpan(character, characterIndex++, "overlay-text-char overlay-text-whitespace"))
            continue
        }
        word.push(characterSpan(character, characterIndex++))
    }
    flushWord()

    return (
        <>
            {nodes}
            {caret && (
                <span className="overlay-text-caret" aria-hidden="true">
                    <span />
                </span>
            )}
        </>
    )
}

export function TextView({
    widget,
    rootClassName,
    mainClassName
}: {
    widget: TextWidget
    rootClassName: string
    mainClassName: string
}) {
    const id = useId().replace(/[^a-zA-Z0-9_-]/g, "")
    const params = widget.params
    const perCharacter = PER_CHARACTER_ANIMATIONS.has(params.animation)
    const animationName = params.animation !== "none" ? `overlay-text-${params.animation}-${id}` : undefined
    const keyframes = animationName
        ? animationKeyframes(
              animationName,
              params.animation,
              params.animationSeconds,
              params.animationSeconds + params.animationPause
          )
        : null
    return (
        <div
            className={`${rootClassName} overlay-text-align-${params.align} overlay-text-animation-${params.animation}`}
            style={makeTextStyle(params, animationName)}
        >
            {keyframes && <style>{keyframes}</style>}
            <span className={`${mainClassName}${perCharacter ? " overlay-text-chars" : ""}`}>
                {perCharacter ? (
                    <TextCharacters text={params.text} caret={params.animation === "typewriter"} />
                ) : (
                    params.text
                )}
            </span>
        </div>
    )
}
