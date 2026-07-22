export type CanvasColorTheme = "light" | "dark";
export type CanvasBackgroundMode = "dots" | "lines" | "blank";

export const canvasThemes = {
    light: {
        canvas: {
            background: "#f6f5fb",
            dot: "rgba(60,55,90,.22)",
            line: "rgba(60,55,90,.1)",
            selectionStroke: "#7c5cff",
            selectionFill: "rgba(124,92,255,.08)",
        },
        node: {
            label: "#6c6c7c",
            fill: "#ececf3",
            panel: "#ffffff",
            stroke: "rgba(15,15,22,.1)",
            activeStroke: "#7c5cff",
            placeholder: "#9a9aab",
            text: "#16161c",
            muted: "#6c6c7c",
            faint: "#a4a4b2",
        },
        toolbar: {
            panel: "rgba(255,255,255,.85)",
            border: "rgba(15,15,22,.1)",
            item: "#6c6c7c",
            itemHover: "#f1eeff",
            activeBg: "rgba(124,92,255,.14)",
            activeText: "#4a3aa8",
        },
    },
    dark: {
        canvas: {
            background: "#0c0c11",
            dot: "rgba(255,255,255,.12)",
            line: "rgba(255,255,255,.06)",
            selectionStroke: "#8b6dff",
            selectionFill: "rgba(139,109,255,.12)",
        },
        node: {
            label: "#a4a4b2",
            fill: "#1a1a22",
            panel: "#131319",
            stroke: "rgba(255,255,255,.1)",
            activeStroke: "#8b6dff",
            placeholder: "#6c6c7c",
            text: "#f3f3f6",
            muted: "#a4a4b2",
            faint: "#6c6c7c",
        },
        toolbar: {
            panel: "rgba(19,19,25,.82)",
            border: "rgba(255,255,255,.09)",
            item: "#a4a4b2",
            itemHover: "#22222c",
            activeBg: "rgba(139,109,255,.16)",
            activeText: "#f3f3f6",
        },
    },
} as const;

export type CanvasTheme = (typeof canvasThemes)[CanvasColorTheme];
