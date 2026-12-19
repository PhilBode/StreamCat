import type {EditorWidget, TextAnimation, TextFontFamily, TextTransform} from "@streamcat/interfaces"
import type {WidgetSettingsProps} from "../../types"
import {Select} from "../../../ui/dialog"
import {useWidgetParams} from "../../shared/use-widget-params"
import {TEXT_ANIMATION_OPTIONS} from "./text-options"

type TextWidget = Extract<EditorWidget, {type: "TEXT"}>

const FONT_FAMILY_OPTIONS: {value: TextFontFamily; label: string}[] = [
    {value: "scene", label: "Szenenschrift"},
    {value: "tiny5", label: "Tiny5"},
    {value: "jersey10", label: "Jersey 10"},
    {value: "mono", label: "Monospace"},
    {value: "sans", label: "Sans Serif"},
    {value: "serif", label: "Serif"}
]

const TEXT_TRANSFORM_OPTIONS: {value: TextTransform; label: string}[] = [
    {value: "none", label: "Original"},
    {value: "uppercase", label: "Großbuchstaben"},
    {value: "lowercase", label: "Kleinbuchstaben"},
    {value: "capitalize", label: "Wortanfang groß"}
]

export function TextSettings({widget: value, onChange}: WidgetSettingsProps) {
    const [widget, updateParams] = useWidgetParams(value as TextWidget, onChange)
    const params = widget.params
    const staggerable = params.animation === "bounce" || params.animation === "wave" || params.animation === "pop"
    return (
        <>
            <label className="overlay-field">
                <span className="overlay-field-label">Text</span>
                <textarea
                    className="overlay-field-input overlay-field-textarea"
                    rows={3}
                    maxLength={200}
                    value={params.text}
                    onChange={(event) => updateParams({text: event.target.value})}
                />
            </label>
            <Select
                label="Schriftart"
                value={params.fontFamily}
                options={FONT_FAMILY_OPTIONS}
                onChange={(value) => updateParams({fontFamily: value as TextFontFamily})}
            />
            <div className="overlay-field-grid">
                <label className="overlay-field">
                    <span className="overlay-field-label">Schriftgröße</span>
                    <input
                        className="overlay-field-input"
                        type="number"
                        min={8}
                        max={400}
                        step={1}
                        value={params.fontSize}
                        onChange={(event) => updateParams({fontSize: Number(event.target.value)})}
                    />
                </label>
                <label className="overlay-field">
                    <span className="overlay-field-label">Zeilenhöhe</span>
                    <input
                        className="overlay-field-input"
                        type="number"
                        min={0.8}
                        max={2.4}
                        step={0.05}
                        value={params.lineHeight}
                        onChange={(event) => updateParams({lineHeight: Number(event.target.value)})}
                    />
                </label>
            </div>
            <label className="overlay-field">
                <span className="overlay-field-label">Laufweite</span>
                <input
                    className="overlay-field-input"
                    type="number"
                    min={-10}
                    max={50}
                    step={0.5}
                    value={params.letterSpacing}
                    onChange={(event) => updateParams({letterSpacing: Number(event.target.value)})}
                />
            </label>
            <Select
                label="Schreibweise"
                value={params.textTransform}
                options={TEXT_TRANSFORM_OPTIONS}
                onChange={(value) => updateParams({textTransform: value as TextTransform})}
            />
            <Select
                label="Schriftstärke"
                value={params.fontWeight}
                options={[
                    {value: "normal", label: "Normal"},
                    {value: "bold", label: "Fett"}
                ]}
                onChange={(value) => updateParams({fontWeight: value as "normal" | "bold"})}
            />
            <Select
                label="Ausrichtung"
                value={params.align}
                options={[
                    {value: "left", label: "Links"},
                    {value: "center", label: "Zentriert"},
                    {value: "right", label: "Rechts"}
                ]}
                onChange={(value) => updateParams({align: value as "left" | "center" | "right"})}
            />
            <Select
                label="Animation"
                value={params.animation}
                options={TEXT_ANIMATION_OPTIONS}
                onChange={(value) => updateParams({animation: value as TextAnimation})}
            />
            {params.animation !== "none" && (
                <div className="overlay-field-grid">
                    <label className="overlay-field">
                        <span className="overlay-field-label">Animationsdauer</span>
                        <input
                            className="overlay-field-input"
                            type="number"
                            min={0.2}
                            max={20}
                            step={0.1}
                            value={params.animationSeconds}
                            onChange={(event) => updateParams({animationSeconds: Number(event.target.value)})}
                        />
                    </label>
                    <label className="overlay-field">
                        <span className="overlay-field-label">Pause vor Wiederholung</span>
                        <input
                            className="overlay-field-input"
                            type="number"
                            min={0}
                            max={20}
                            step={0.1}
                            value={params.animationPause}
                            onChange={(event) => updateParams({animationPause: Number(event.target.value)})}
                        />
                    </label>
                    {staggerable && (
                        <label className="overlay-field">
                            <span className="overlay-field-label">Buchstabenversatz</span>
                            <input
                                className="overlay-field-input"
                                type="number"
                                min={0}
                                max={0.5}
                                step={0.01}
                                value={params.animationStagger}
                                onChange={(event) => updateParams({animationStagger: Number(event.target.value)})}
                            />
                        </label>
                    )}
                </div>
            )}
        </>
    )
}
