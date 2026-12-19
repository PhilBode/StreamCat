import type {EditorWidget} from "@streamcat/interfaces"
import type {WidgetRenderProps} from "../../../types"
import "../text-base.css"
import "./headline.css"
import {TextView} from "../../logic/text-view"

type TextWidget = Extract<EditorWidget, {type: "TEXT"}>

export function TextHeadlineDesign({widget}: WidgetRenderProps) {
    return (
        <TextView
            widget={widget as TextWidget}
            rootClassName="overlay-text-headline"
            mainClassName="overlay-text-main"
        />
    )
}
