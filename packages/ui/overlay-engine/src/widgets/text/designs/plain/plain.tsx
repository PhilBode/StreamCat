import type {EditorWidget} from "@streamcat/interfaces"
import type {WidgetRenderProps} from "../../../types"
import "../text-base.css"
import "./plain.css"
import {TextView} from "../../logic/text-view"

type TextWidget = Extract<EditorWidget, {type: "TEXT"}>

export function TextPlainDesign({widget}: WidgetRenderProps) {
    return (
        <TextView
            widget={widget as TextWidget}
            rootClassName="overlay-text-plain"
            mainClassName="overlay-text-plain-main"
        />
    )
}
