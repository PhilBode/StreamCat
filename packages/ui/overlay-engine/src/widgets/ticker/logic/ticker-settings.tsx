import type {EditorWidget} from "@streamcat/interfaces"
import type {WidgetSettingsProps} from "../../types"
import {Select} from "../../../ui/dialog"
import {useWidgetParams} from "../../shared/use-widget-params"

type TickerWidget = Extract<EditorWidget, {type: "TICKER"}>

export function TickerSettings({widget: value, onChange}: WidgetSettingsProps) {
    const [widget, updateParams] = useWidgetParams(value as TickerWidget, onChange)
    const params = widget.params
    return (
        <>
            <label className="overlay-field">
                <span className="overlay-field-label">Text</span>
                <input
                    className="overlay-field-input"
                    maxLength={500}
                    value={params.text}
                    onChange={(event) => updateParams({text: event.target.value})}
                />
            </label>
            <label className="overlay-field">
                <span className="overlay-field-label">Trenner</span>
                <input
                    className="overlay-field-input"
                    maxLength={20}
                    value={params.separator}
                    onChange={(event) => updateParams({separator: event.target.value})}
                />
            </label>
            <label className="overlay-field">
                <span className="overlay-field-label">Dauer pro Durchlauf</span>
                <input
                    className="overlay-field-input"
                    type="number"
                    min={2}
                    max={120}
                    step={1}
                    value={params.speedSeconds}
                    onChange={(event) => updateParams({speedSeconds: Number(event.target.value)})}
                />
            </label>
            <Select
                label="Richtung"
                value={params.direction}
                options={[
                    {value: "left", label: "Nach links"},
                    {value: "right", label: "Nach rechts"}
                ]}
                onChange={(value) => updateParams({direction: value as "left" | "right"})}
            />
        </>
    )
}
