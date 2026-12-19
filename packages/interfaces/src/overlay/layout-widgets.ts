import {MIN_WIDGET_HEIGHT, MIN_WIDGET_WIDTH} from "./constants"
import {
    WIDGET_SPECS,
    isWidgetType,
    normalizeAppearance,
    type EditorWidget,
    type SocialPlatform,
    type WidgetAppearance
} from "./widgets"
import type {OverlayLayout} from "./overlay-dashboard"

type LegacySocialType = "TWITCH_SOCIAL" | "TWITTER_SOCIAL" | "DISCORD_SOCIAL"

const LEGACY_SOCIAL_PLATFORMS: Record<LegacySocialType, SocialPlatform> = {
    TWITCH_SOCIAL: "twitch",
    TWITTER_SOCIAL: "twitter",
    DISCORD_SOCIAL: "discord"
}

function clamp(value: number, min: number, max: number) {
    return Math.min(max, Math.max(min, value))
}

function legacySocialMigration(layout: OverlayLayout, widgets: EditorWidget[]) {
    const legacy: {widget: EditorWidget; provider: SocialPlatform; params: Record<string, unknown>}[] = []
    for (const widget of widgets) {
        if (!widget || typeof widget !== "object" || isWidgetType(widget.type)) continue
        const type = String((widget as {type?: unknown}).type ?? "") as LegacySocialType
        const provider = LEGACY_SOCIAL_PLATFORMS[type]
        if (!provider) continue
        legacy.push({
            widget,
            provider,
            params: widget.params && typeof widget.params === "object" ? (widget.params as Record<string, unknown>) : {}
        })
    }
    if (!legacy.length || widgets.some((widget) => widget?.type === "SOCIALS")) return null
    const primary = legacy.find((item) => item.provider === "twitch") ?? legacy[0]
    const handles: Record<SocialPlatform, string> = {twitch: "", twitter: "", discord: ""}
    for (const item of legacy) {
        const handle = item.params.handle
        if (typeof handle === "string" && handle.trim()) handles[item.provider] = handle.trim().slice(0, 100)
    }
    const primaryParams = primary.params
    const appearance: WidgetAppearance = {
        design: primaryParams.design === "icons" ? "icons" : "inline",
        color: typeof primaryParams.color === "string" ? primaryParams.color : "#ffffff",
        backgroundColor:
            typeof primaryParams.backgroundColor === "string" ? primaryParams.backgroundColor : "transparent",
        designColors:
            primaryParams.designColors && typeof primaryParams.designColors === "object"
                ? (primaryParams.designColors as Record<`--${string}`, string>)
                : undefined
    }
    const spec = WIDGET_SPECS.SOCIALS
    const params = {
        ...spec.defaults(appearance),
        platform: primary.provider,
        ...handles,
        showLabels: primaryParams.showLabels !== false,
        showIcons: primaryParams.showIcons !== false
    }
    const source = primary.widget
    const maxX = Math.max(0, layout.width - spec.width)
    const maxY = Math.max(0, layout.height - spec.height)
    const x = clamp(Number.isFinite(source.x) ? source.x : 0, 0, maxX)
    const y = clamp(Number.isFinite(source.y) ? source.y : 0, 0, maxY)
    const width = clamp(Math.max(spec.width, MIN_WIDGET_WIDTH), MIN_WIDGET_WIDTH, layout.width - x)
    const height = clamp(Math.max(spec.height, MIN_WIDGET_HEIGHT), MIN_WIDGET_HEIGHT, layout.height - y)
    const migrated: EditorWidget = {
        id: source.id,
        type: "SOCIALS",
        x,
        y,
        width,
        height,
        zIndex: Number.isInteger(source.zIndex) ? source.zIndex : 0,
        ...(source.label ? {label: source.label} : {}),
        ...(source.hidden ? {hidden: true} : {}),
        params
    } as EditorWidget
    return migrated
}

export function normalizeLayoutWidgets(layout: OverlayLayout): OverlayLayout {
    const widgets = Array.isArray(layout.widgets) ? layout.widgets : []
    const legacy = widgets.filter((widget) => !isWidgetType(widget?.type))
    const hasLegacySocials = legacy.some((widget) =>
        Object.hasOwn(LEGACY_SOCIAL_PLATFORMS, String((widget as {type?: unknown})?.type ?? ""))
    )
    let source = widgets.filter((widget) => isWidgetType(widget?.type))
    if (hasLegacySocials) {
        const migrated = legacySocialMigration(layout, widgets)
        if (migrated) source = [...source, migrated]
    }
    const normalized = source.map((widget) => {
        const raw =
            widget.params && typeof widget.params === "object" && !Array.isArray(widget.params)
                ? (widget.params as Record<string, unknown>)
                : {}
        const appearance = normalizeAppearance(raw, "default")
        const params = WIDGET_SPECS[widget.type].normalize(raw, appearance)
        return {...widget, params} as EditorWidget
    })
    return {...layout, widgets: normalized}
}
