import {WidgetParamError, type WidgetAppearance, type WidgetSpec} from "./types"

export type SocialPlatform = "twitch" | "twitter" | "discord"

export type SocialsWidgetParams = WidgetAppearance & {
    platform: SocialPlatform
    twitch: string
    twitter: string
    discord: string
    direction: "row" | "column"
    showLabels: boolean
    showIcons: boolean
}

const PLATFORMS = ["twitch", "twitter", "discord"] as const
const DIRECTIONS = ["row", "column"] as const

function handle(value: unknown): string {
    if (value === undefined) return ""
    if (typeof value !== "string" || value.length > 100) throw new WidgetParamError("Ungültiger Social-Handle.")
    return value.trim()
}

function booleanValue(value: unknown, fallback: boolean): boolean {
    if (value === undefined) return fallback
    if (typeof value !== "boolean") throw new WidgetParamError("Ungültige Social-Einstellung.")
    return value
}

export const socialsSpec: WidgetSpec<SocialsWidgetParams> = {
    width: 320,
    height: 54,
    defaults(appearance) {
        return {
            ...appearance,
            platform: "twitch",
            twitch: "",
            twitter: "",
            discord: "",
            direction: "row",
            showLabels: true,
            showIcons: true
        }
    },
    parse(raw, {appearance}) {
        if (raw.direction !== undefined && raw.direction !== "row" && raw.direction !== "column")
            throw new WidgetParamError("Ungültige Social-Einstellung.")
        if (raw.platform !== undefined && !PLATFORMS.includes(raw.platform as (typeof PLATFORMS)[number]))
            throw new WidgetParamError("Ungültige Social-Plattform.")
        return {
            ...appearance,
            platform: (raw.platform as SocialPlatform | undefined) ?? "twitch",
            twitch: handle(raw.twitch),
            twitter: handle(raw.twitter),
            discord: handle(raw.discord),
            direction: raw.direction === "column" ? "column" : "row",
            showLabels: booleanValue(raw.showLabels, true),
            showIcons: booleanValue(raw.showIcons, true)
        }
    },
    normalize(stored, appearance) {
        const raw = stored ?? {}
        return {
            ...appearance,
            platform: PLATFORMS.includes(raw.platform as (typeof PLATFORMS)[number])
                ? (raw.platform as SocialPlatform)
                : "twitch",
            twitch: typeof raw.twitch === "string" ? raw.twitch.slice(0, 100) : "",
            twitter: typeof raw.twitter === "string" ? raw.twitter.slice(0, 100) : "",
            discord: typeof raw.discord === "string" ? raw.discord.slice(0, 100) : "",
            direction: DIRECTIONS.includes(raw.direction as (typeof DIRECTIONS)[number])
                ? (raw.direction as (typeof DIRECTIONS)[number])
                : "row",
            showLabels: raw.showLabels !== false,
            showIcons: raw.showIcons !== false
        }
    }
}
