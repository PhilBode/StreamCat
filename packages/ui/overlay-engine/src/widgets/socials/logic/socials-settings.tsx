import type {EditorWidget, SocialsWidgetParams} from "@streamcat/interfaces"
import type {WidgetSettingsProps} from "../../types"
import {Select} from "../../../ui/dialog"
import {useWidgetParams} from "../../shared/use-widget-params"

type SocialsWidget = Extract<EditorWidget, {type: "SOCIALS"}>

export function SocialsSettings({widget: value, onChange}: WidgetSettingsProps) {
    const [widget, updateParams] = useWidgetParams(value as SocialsWidget, onChange)
    const params = widget.params
    const field = {
        twitch: {label: "Twitch-Kanal", placeholder: "Standard: registrierter Twitch-Kanal"},
        twitter: {label: "Twitter-Handle", placeholder: "@name"},
        discord: {label: "Discord-Einladung", placeholder: "Einladung"}
    }[params.platform]

    return (
        <>
            <Select
                label="Plattform"
                value={params.platform}
                options={[
                    {value: "twitch", label: "Twitch"},
                    {value: "twitter", label: "Twitter"},
                    {value: "discord", label: "Discord"}
                ]}
                onChange={(platform) => updateParams({platform: platform as SocialsWidgetParams["platform"]})}
            />
            <label className="overlay-field">
                <span className="overlay-field-label">{field.label}</span>
                <input
                    className="overlay-field-input"
                    maxLength={100}
                    value={params[params.platform]}
                    placeholder={field.placeholder}
                    onChange={(event) => updateParams({[params.platform]: event.target.value})}
                />
            </label>
            {widget.params.design !== "icons" && (
                <label className="overlay-check">
                    <input
                        type="checkbox"
                        className="overlay-check-input"
                        checked={params.showLabels}
                        onChange={(event) => updateParams({showLabels: event.target.checked})}
                    />
                    <span className="overlay-check-box" aria-hidden="true" />
                    Namen anzeigen
                </label>
            )}
            <label className="overlay-check">
                <input
                    type="checkbox"
                    className="overlay-check-input"
                    checked={params.showIcons}
                    onChange={(event) => updateParams({showIcons: event.target.checked})}
                />
                <span className="overlay-check-box" aria-hidden="true" />
                Symbol anzeigen
            </label>
        </>
    )
}
