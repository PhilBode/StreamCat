import type {EditorWidget} from "@streamcat/interfaces"
import type {WidgetModule} from "../types"
import {socialsIconsDesign} from "./designs/icons"
import {socialsInlineDesign} from "./designs/inline"
import {SocialsGlyph} from "./logic/socials-glyph"
import {SocialsSettings} from "./logic/socials-settings"

function socialsSummary(widget: EditorWidget) {
    if (widget.type !== "SOCIALS") return null
    const label = {twitch: "Twitch", twitter: "Twitter", discord: "Discord"}[widget.params.platform]
    const handle = widget.params[widget.params.platform] || (widget.params.platform === "twitch" ? "Standard" : "Leer")
    return `${label} · ${handle}`
}

export const socialsModule: WidgetModule = {
    type: "SOCIALS",
    label: "Socials",
    description: "Twitch-, Twitter- oder Discord-Link mit wählbarem Symbol.",
    category: "Szene",
    glyph: SocialsGlyph,
    addable: true,
    defaultDesign: "inline",
    designs: {
        inline: socialsInlineDesign,
        icons: socialsIconsDesign
    },
    settings: SocialsSettings,
    sectionLabel: "Social",
    sectionSummary: socialsSummary,
    nameFor: () => "Socials",
    titleFor: () => "Socials",
    frame: "none"
}
