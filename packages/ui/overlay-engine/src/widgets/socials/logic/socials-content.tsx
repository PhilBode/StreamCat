import type {EditorWidget, OverlayChat} from "@streamcat/interfaces"
import "../designs/socials-base.css"
import {SocialIcon} from "./socials-icons"

type SocialsWidget = Extract<EditorWidget, {type: "SOCIALS"}>

const SOCIAL_PLATFORM_LABELS: Record<SocialsWidget["params"]["platform"], string> = {
    twitch: "Twitch",
    twitter: "Twitter",
    discord: "Discord"
}

function socialHandle(params: SocialsWidget["params"], chat: OverlayChat) {
    if (params.platform === "twitch")
        return params.twitch || (chat.channel ? `/${chat.channel}` : SOCIAL_PLATFORM_LABELS.twitch)
    return params[params.platform] || SOCIAL_PLATFORM_LABELS[params.platform]
}

export function SocialsContent({
    widget,
    chat,
    variant
}: {
    widget: SocialsWidget
    chat: OverlayChat
    variant: "inline" | "icons"
}) {
    const params = widget.params
    const platform = params.platform
    const handle = socialHandle(params, chat)
    const showLabels = variant === "inline" && params.showLabels
    return (
        <div
            className={`overlay-socials overlay-socials--${params.direction} overlay-socials--${variant} overlay-socials--single`}
        >
            <span className={`overlay-socials-link overlay-socials-${platform}`}>
                {params.showIcons && <SocialIcon provider={platform} />}
                {showLabels && <span className="overlay-socials-label">{handle}</span>}
            </span>
        </div>
    )
}
