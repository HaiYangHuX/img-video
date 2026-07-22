import type { ThemeConfig } from "antd";
import { theme as antdTheme } from "antd";

/**
 * Dark Studio —— Ant Design 主题
 * 与 globals.css 的 token 保持一致：电光紫主色 + 暗底玻璃容器 + 大圆角。
 */
const studio = {
    light: {
        primary: "#7c5cff",
        primaryHover: "#6d5cff",
        primaryActive: "#5b4ce0",
        primaryText: "#ffffff",
        bgLayout: "#fafafa",
        bgContainer: "#ffffff",
        bgElevated: "#ffffff",
        border: "rgba(15,15,22,0.1)",
        borderSecondary: "rgba(15,15,22,0.07)",
        menuBg: "#f1eeff",
        menuText: "#4a3aa8",
        selectActiveBg: "#f4f4f6",
        selectSelectedBg: "#f1eeff",
        selectText: "#4a3aa8",
        tableSelectedBg: "rgba(124,92,255,0.08)",
        tableSelectedHoverBg: "rgba(124,92,255,0.12)",
    },
    dark: {
        primary: "#8b6dff",
        primaryHover: "#a48cff",
        primaryActive: "#7c5cff",
        primaryText: "#ffffff",
        bgLayout: "#08080b",
        bgContainer: "#131319",
        bgElevated: "#1a1a22",
        border: "rgba(255,255,255,0.12)",
        borderSecondary: "rgba(255,255,255,0.07)",
        menuBg: "#1a1a22",
        menuText: "#f3f3f6",
        selectActiveBg: "#22222c",
        selectSelectedBg: "rgba(139,109,255,0.16)",
        selectText: "#f3f3f6",
        tableSelectedBg: "rgba(139,109,255,0.12)",
        tableSelectedHoverBg: "rgba(139,109,255,0.18)",
    },
};

export function getAntThemeConfig(dark: boolean): ThemeConfig {
    const color = dark ? studio.dark : studio.light;

    return {
        algorithm: dark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        cssVar: { key: dark ? "infinite-canvas-dark" : "infinite-canvas-light" },
        token: {
            colorPrimary: color.primary,
            colorInfo: color.primary,
            colorLink: color.primary,
            colorLinkHover: color.primaryHover,
            colorLinkActive: color.primaryActive,
            colorTextLightSolid: color.primaryText,
            colorBgLayout: color.bgLayout,
            colorBgContainer: color.bgContainer,
            colorBgElevated: color.bgElevated,
            colorBorder: color.border,
            colorBorderSecondary: color.borderSecondary,
            borderRadius: 10,
            borderRadiusLG: 14,
            borderRadiusSM: 8,
            controlHeight: 34,
            wireframe: false,
        },
        components: {
            Button: {
                primaryShadow: "none",
                fontWeight: 540,
                controlHeight: 34,
                borderRadius: 10,
            },
            Input: {
                borderRadius: 12,
                activeShadow: `0 0 0 3px ${dark ? "rgba(139,109,255,0.2)" : "rgba(124,92,255,0.16)"}`,
            },
            InputNumber: {
                borderRadius: 10,
            },
            Select: {
                borderRadius: 10,
                optionActiveBg: color.selectActiveBg,
                optionSelectedBg: color.selectSelectedBg,
                optionSelectedColor: color.selectText,
            },
            Menu: {
                itemActiveBg: color.menuBg,
                itemHoverBg: color.menuBg,
                itemSelectedBg: color.menuBg,
                itemSelectedColor: color.menuText,
                darkItemHoverBg: studio.dark.menuBg,
                darkItemSelectedBg: studio.dark.menuBg,
                darkItemSelectedColor: studio.dark.menuText,
            },
            Modal: {
                borderRadiusLG: 18,
            },
            Drawer: {
                /* keep default */
            },
            Segmented: {
                borderRadius: 10,
                itemSelectedBg: color.selectSelectedBg,
                itemSelectedColor: color.selectText,
            },
            Table: {
                rowSelectedBg: color.tableSelectedBg,
                rowSelectedHoverBg: color.tableSelectedHoverBg,
            },
            Tooltip: {
                borderRadius: 10,
            },
        },
    };
}
