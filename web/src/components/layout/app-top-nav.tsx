"use client";

import { App, Input, Modal } from "antd";
import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { visibleNavigationTools, type NavigationToolSlug } from "@/constant/navigation-tools";
import { AppConfigModal } from "@/components/layout/app-config-modal";
import { MobileNavDrawer } from "@/components/layout/mobile-nav-drawer";
import { UserStatusActions } from "@/components/layout/user-status-actions";
import { cn } from "@/lib/utils";
import { configuredApiKeyValue, hasConfiguredApiKey, useConfigStore, withQuickApiKey } from "@/stores/use-config-store";

export function AppTopNav() {
    const pathname = usePathname();
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const hideHeader = /^\/canvas\/[^/]+/.test(pathname);
    const slug = pathname.split("/").filter(Boolean)[0];
    const activeToolSlug = visibleNavigationTools.some((tool) => tool.slug === slug) ? (slug as NavigationToolSlug) : undefined;

    return (
        <>
            {!hideHeader ? (
                <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-5 border-b border-[var(--hairline)] bg-background/70 px-5 backdrop-blur-xl backdrop-saturate-150">
                    <div className="flex min-w-0 flex-1 items-center">
                        <Link href="/" className="group flex shrink-0 items-center gap-2.5 leading-none tracking-tight transition">
                            <span
                                className="grid size-7 shrink-0 place-items-center rounded-[10px] p-[1.5px] shadow-[0_8px_20px_-6px_rgba(109,92,255,.6),0_0_0_3px_rgba(124,92,255,.08)] transition group-hover:shadow-[0_10px_24px_-6px_rgba(109,92,255,.75),0_0_0_3px_rgba(124,92,255,.14)]"
                                style={{ background: "var(--brand-grad)" }}
                            >
                                <img src="/logo.png" alt="" className="size-full rounded-[8.5px] object-cover" />
                            </span>
                            <span className="text-[15px] font-semibold text-foreground transition group-hover:opacity-90">无限画布</span>
                            <span className="ml-0.5 hidden h-[18px] items-center rounded-md border border-[var(--glass-border)] bg-[var(--glass)] px-1.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground sm:inline-flex">
                                Studio
                            </span>
                        </Link>

                        <button
                            type="button"
                            className="ml-2 inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] text-muted-foreground transition hover:bg-[var(--glass)] hover:text-foreground md:hidden"
                            onClick={() => setMobileNavOpen(true)}
                            aria-label="打开导航菜单"
                            title="导航菜单"
                        >
                            <Menu className="size-5" />
                        </button>

                        <nav className="hide-scrollbar ml-7 hidden min-w-0 items-center gap-1 overflow-x-auto md:flex">
                            {visibleNavigationTools.map((tool) => {
                                const Icon = tool.icon;
                                const active = tool.slug === activeToolSlug;
                                return (
                                    <Link
                                        key={tool.slug}
                                        href={`/${tool.slug}`}
                                        className={cn(
                                            "relative flex h-[34px] shrink-0 items-center gap-2 rounded-full px-3.5 text-[13.5px] transition",
                                            active
                                                ? "bg-gradient-to-b from-[rgba(139,109,255,0.22)] to-[rgba(139,109,255,0.08)] font-medium !text-[var(--brand-hi)] ring-1 ring-inset ring-[var(--brand-ring)] shadow-[inset_0_1px_0_rgba(255,255,255,.06),0_6px_20px_-8px_rgba(124,92,255,.55)]"
                                                : "!text-muted-foreground hover:bg-[var(--glass)] hover:!text-foreground",
                                        )}
                                    >
                                        <Icon className={cn("size-4", active && "text-[var(--brand-hi)]")} />
                                        <span className="truncate">{tool.label}</span>
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    <div className="flex h-9 min-w-0 items-center justify-end gap-2 whitespace-nowrap">
                        <ApiKeyQuickActions />
                        <UserStatusActions />
                    </div>
                </header>
            ) : null}

            <MobileNavDrawer open={mobileNavOpen} activeToolSlug={activeToolSlug} onClose={() => setMobileNavOpen(false)} />
            <AppConfigModal />
        </>
    );
}

function ApiKeyQuickActions() {
    const { message } = App.useApp();
    const config = useConfigStore((state) => state.config);
    const updateConfig = useConfigStore((state) => state.updateConfig);
    const [open, setOpen] = useState(false);
    const [apiKey, setApiKey] = useState("");
    const configured = hasConfiguredApiKey(config);

    const openDialog = () => {
        setApiKey(configuredApiKeyValue(config));
        setOpen(true);
    };

    const saveApiKey = () => {
        const next = withQuickApiKey(config, apiKey);
        updateConfig("channels", next.channels);
        updateConfig("apiKey", next.apiKey);
        setOpen(false);
        message.success("API Key 已保存");
    };

    return (
        <>
            <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
                <a href="https://jibenwuhai3.cc.cd/keys" target="_blank" rel="noreferrer" className={topPillClass}>
                    获取 API KEY
                </a>
                <button type="button" className={cn(topPillClass, configured && "text-foreground")} onClick={openDialog}>
                    <span
                        className={cn(
                            "size-1.5 rounded-full transition",
                            configured ? "bg-[var(--ok)] shadow-[0_0_0_3px_rgba(52,211,166,.18)]" : "bg-[var(--warn)] shadow-[0_0_0_3px_rgba(245,158,11,.18)]",
                        )}
                    />
                    {configured ? "API KEY 已配置" : "配置 API KEY"}
                </button>
            </div>
            <Modal title="配置 API KEY" open={open} okText="保存" cancelText="取消" centered onOk={saveApiKey} onCancel={() => setOpen(false)}>
                <Input.Password autoFocus value={apiKey} placeholder="请输入 API Key" onChange={(event) => setApiKey(event.target.value)} onPressEnter={saveApiKey} />
            </Modal>
        </>
    );
}

const topPillClass =
    "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-[var(--glass)] px-3 text-[12.5px] font-medium text-muted-foreground transition hover:border-[var(--brand-ring)] hover:bg-[var(--brand-soft)] hover:text-foreground";
