"use client"

import {useCallback, useEffect, useRef, useState} from "react"
import {
    normalizeLayoutWidgets,
    type GuildOverlay,
    type OverlayLink,
    type OverlayScene,
    type OverlayTheme
} from "@streamcat/interfaces"
import {isAuthError, postJson, type OverlayRequest} from "../api/transport"
import {useLayoutHistory} from "../history/use-layout-history"

function normalizeOverlay(overlay: GuildOverlay): GuildOverlay {
    return {...overlay, layout: normalizeLayoutWidgets(overlay.layout)}
}

function rememberScene(id: string) {
    const url = new URL(window.location.href)
    url.searchParams.set("scene", id)
    window.history.replaceState(null, "", url.pathname + url.search)
}

export function useOverlayScenes(basePath: string, request: OverlayRequest, demoMode = false) {
    const [overlay, setOverlay] = useState<GuildOverlay | null>(null)
    const [scenes, setScenes] = useState<GuildOverlay[]>([])
    const [loading, setLoading] = useState(true)
    const [busy, setBusy] = useState<"create" | "save" | "rotate" | "rename" | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [links, setLinks] = useState<Record<string, string>>({})
    const [notice, setNotice] = useState<string | null>(null)
    const [pendingScene, setPendingScene] = useState<string | null>(null)
    const clearNotice = useCallback(() => setNotice(null), [])
    const history = useLayoutHistory(!!overlay && !busy, clearNotice)
    const {layout, reset: resetLayout, replace: replaceLayout} = history
    const lifetime = useRef<AbortController | null>(null)
    const path = basePath
    const dirty = !!layout && !!overlay && JSON.stringify(layout) !== JSON.stringify(overlay.layout)

    const reportError = useCallback(
        (cause: unknown) => {
            setError(cause instanceof Error ? cause.message : "Das Overlay ist momentan nicht erreichbar.")
            if (isAuthError(cause)) {
                setOverlay(null)
                resetLayout(null)
                setLinks({})
            }
        },
        [resetLayout]
    )

    useEffect(() => {
        if (!dirty) return
        const warn = (event: BeforeUnloadEvent) => event.preventDefault()
        window.addEventListener("beforeunload", warn)
        return () => window.removeEventListener("beforeunload", warn)
    }, [dirty])

    useEffect(() => {
        const controller = new AbortController()
        lifetime.current = controller
        void Promise.all([
            request<GuildOverlay[]>(`${path}/scenes`, {signal: controller.signal}),
            request<Record<string, string>>(`${path}/scene-links`, {signal: controller.signal}).catch(
                () => ({}) as Record<string, string>
            )
        ])
            .then(([result, sceneLinks]) => {
                if (controller.signal.aborted) return
                const normalized = result.map(normalizeOverlay)
                const requested = new URLSearchParams(window.location.search).get("scene")
                const selected = normalized.find((scene) => scene.id === requested) ?? normalized[0] ?? null
                setScenes(normalized)
                setLinks(sceneLinks)
                setOverlay(selected)
                resetLayout(selected?.layout ?? null)
            })
            .catch((cause) => {
                if (!controller.signal.aborted) reportError(cause)
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false)
            })
        return () => controller.abort()
    }, [path, request, reportError, resetLayout])

    async function run(
        action: "create" | "save" | "rotate" | "rename",
        operation: (signal: AbortSignal) => Promise<void>
    ) {
        const controller = lifetime.current
        if (!controller || controller.signal.aborted || busy) return false
        setBusy(action)
        setError(null)
        setNotice(null)
        try {
            await operation(controller.signal)
            return !controller.signal.aborted
        } catch (cause) {
            if (!controller.signal.aborted) reportError(cause)
            return false
        } finally {
            if (!controller.signal.aborted) setBusy(null)
        }
    }

    function selectScene(id: string) {
        if (busy || id === overlay?.id) return
        if (dirty) {
            setPendingScene(id)
            return
        }
        openScene(id)
    }

    function openScene(id: string) {
        const selected = scenes.find((scene) => scene.id === id)
        if (!selected) return
        setOverlay(selected)
        resetLayout(selected.layout)
        rememberScene(selected.id)
        setPendingScene(null)
        setNotice(null)
        setError(null)
    }

    function createScene(name: string, scene: OverlayScene, theme: OverlayTheme = "default") {
        return run("create", async (signal) => {
            const result = await request<{overlay: GuildOverlay; browserSourceUrl: string}>(
                `${path}/scenes`,
                postJson({name, scene, theme}, signal)
            )
            if (signal.aborted) return
            const saved = normalizeOverlay(result.overlay)
            setOverlay(saved)
            resetLayout(saved.layout)
            rememberScene(saved.id)
            setScenes((current) => [...current, saved])
            setLinks((current) => ({...current, [saved.id]: result.browserSourceUrl}))
        })
    }

    function saveScene() {
        if (!layout || !overlay) return Promise.resolve(false)
        const revision = history.getRevision()
        return run("save", async (signal) => {
            const result = await request<GuildOverlay>(
                `${path}/scenes/${encodeURIComponent(overlay.id)}/layout`,
                postJson(layout, signal)
            )
            if (signal.aborted) return
            const saved = normalizeOverlay(result)
            setOverlay(saved)
            replaceLayout((current) => (JSON.stringify(current) === JSON.stringify(layout) ? saved.layout : current))
            setScenes((current) => current.map((item) => (item.id === saved.id ? saved : item)))
            setNotice(
                demoMode
                    ? history.getRevision() === revision
                        ? "Im Demo-Modus gespeichert. Deine Änderungen bleiben in diesem Browser."
                        : "Im Demo-Modus gespeichert. Deine neueren Änderungen sind noch nicht gespeichert."
                    : history.getRevision() === revision
                      ? "Overlay gespeichert. Deine Browser-Quelle lädt das Layout automatisch."
                      : "Overlay gespeichert. Deine neueren Änderungen sind noch nicht gespeichert."
            )
        }).then((saved) => saved && history.getRevision() === revision)
    }

    function rotateScene() {
        if (!overlay) return Promise.resolve(false)
        return run("rotate", async (signal) => {
            const result = await request<OverlayLink>(
                `${path}/scenes/${encodeURIComponent(overlay.id)}/rotate`,
                postJson({}, signal)
            )
            if (!signal.aborted) setLinks((current) => ({...current, [overlay.id]: result.browserSourceUrl}))
        })
    }

    function renameScene(name: string) {
        if (!overlay) return Promise.resolve(false)
        return run("rename", async (signal) => {
            const result = await request<GuildOverlay>(
                `${path}/scenes/${encodeURIComponent(overlay.id)}/name`,
                postJson({name}, signal)
            )
            if (signal.aborted) return
            const renamed = normalizeOverlay(result)
            setOverlay(renamed)
            setScenes((current) => current.map((item) => (item.id === renamed.id ? renamed : item)))
        })
    }

    async function deleteScene(id: string): Promise<boolean> {
        const target = scenes.find((scene) => scene.id === id)
        if (!target || busy) return false
        setBusy("rename")
        setError(null)
        setNotice(null)
        const controller = lifetime.current
        try {
            if (!controller || controller.signal.aborted) return false
            await request(`${path}/scenes/${encodeURIComponent(id)}`, {method: "DELETE", signal: controller.signal})
            if (controller.signal.aborted) return false
            const remaining = scenes.filter((scene) => scene.id !== id)
            setScenes(remaining)
            setLinks((current) => {
                const next = {...current}
                delete next[id]
                return next
            })
            if (overlay?.id === id) {
                const next = remaining[0] ?? null
                setOverlay(next)
                resetLayout(next?.layout ?? null)
                if (next) rememberScene(next.id)
            }
            setNotice(`Szene „${target.name}“ gelöscht.`)
            return true
        } catch (cause) {
            if (!controller?.signal.aborted) reportError(cause)
            return false
        } finally {
            if (controller && !controller.signal.aborted) setBusy(null)
        }
    }

    return {
        overlay,
        scenes,
        loading,
        busy,
        error,
        setError,
        links,
        notice,
        setNotice,
        pendingScene,
        setPendingScene,
        history,
        dirty,
        path,
        reportError,
        selectScene,
        openScene,
        createScene,
        saveScene,
        rotateScene,
        renameScene,
        deleteScene
    }
}
