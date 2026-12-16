/**
 * SeeZn ID admin navigation.
 *
 * Desktop: horizontal nav with primary links + "更多".
 * Mobile (<768px): 44px menu button + right-side drawer (overlay, ESC, scroll lock).
 */

/* eslint-disable */

// @ts-nocheck

import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
    Activity,
    AppWindow,
    Building2,
    ChevronDown,
    Database,
    FileText,
    KeyRound,
    Layers,
    LayoutDashboard,
    Link2,
    Menu,
    Monitor,
    Settings,
    Shield,
    ShieldCheck,
    Users,
    UsersRound,
    Workflow,
    X
} from "lucide-react";
import { useRealm } from "./context/realm-context/RealmContext";
import { toDashboard } from "./dashboard/routes/Dashboard";

type NavItem = {
    label: string;
    path: string;
    icon: React.ReactNode;
};

const primary: NavItem[] = [
    { label: "概览", path: "", icon: <LayoutDashboard size={15} /> },
    { label: "用户", path: "/users", icon: <Users size={15} /> },
    { label: "客户端", path: "/clients", icon: <AppWindow size={15} /> },
    { label: "Realm 设置", path: "/realm-settings", icon: <Settings size={15} /> },
    { label: "会话", path: "/sessions", icon: <Monitor size={15} /> },
    { label: "事件", path: "/events", icon: <Activity size={15} /> }
];

const more: NavItem[] = [
    { label: "用户组", path: "/groups", icon: <UsersRound size={15} /> },
    { label: "角色", path: "/roles", icon: <ShieldCheck size={15} /> },
    { label: "客户端范围", path: "/client-scopes", icon: <Layers size={15} /> },
    { label: "身份提供者", path: "/identity-providers", icon: <Link2 size={15} /> },
    { label: "用户联合", path: "/user-federation", icon: <Database size={15} /> },
    { label: "认证", path: "/authentication", icon: <KeyRound size={15} /> },
    { label: "组织", path: "/organizations", icon: <Building2 size={15} /> },
    { label: "工作流", path: "/workflows", icon: <Workflow size={15} /> },
    { label: "权限", path: "/permissions", icon: <Shield size={15} /> },
    { label: "页面", path: "/page", icon: <FileText size={15} /> }
];

const all = [...primary, ...more];

export function AdminTopNav() {
    const { realm } = useRealm();
    const location = useLocation();
    const [moreOpen, setMoreOpen] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const toggleRef = useRef<HTMLButtonElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const base = `/${encodeURIComponent(realm)}`;

    const href = (path: string) =>
        path === "" ? toDashboard({ realm }) : `${base}${path}`;

    const isActive = (path: string) => {
        const target = href(path);
        if (path === "") {
            return location.pathname === target || location.pathname === `${target}/`;
        }
        return location.pathname === target || location.pathname.startsWith(`${target}/`);
    };

    useEffect(() => {
        if (!drawerOpen) {
            return;
        }
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setDrawerOpen(false);
            }
        };
        document.addEventListener("keydown", onKeyDown);
        closeRef.current?.focus();
        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", onKeyDown);
            toggleRef.current?.focus();
        };
    }, [drawerOpen]);

    useEffect(() => {
        const media = window.matchMedia("(min-width: 768px)");
        const onChange = () => {
            if (media.matches) {
                setDrawerOpen(false);
            }
        };
        media.addEventListener("change", onChange);
        return () => media.removeEventListener("change", onChange);
    }, []);

    return (
        <>
            <nav className="sz-admin-topnav" aria-label="SeeZn ID 管理导航">
                <div className="sz-admin-topnav-inner">
                    <div className="sz-admin-topnav-desktop">
                        {primary.map(item => (
                            <Link
                                key={item.path}
                                to={href(item.path)}
                                className={`sz-admin-topnav-link${isActive(item.path) ? " is-active" : ""}`}
                            >
                                {item.icon}
                                <span>{item.label}</span>
                            </Link>
                        ))}
                        <details
                            className="sz-admin-topnav-more"
                            open={moreOpen}
                            onToggle={event =>
                                setMoreOpen((event.target as HTMLDetailsElement).open)
                            }
                        >
                            <summary className="sz-admin-topnav-link">
                                <Layers size={15} />
                                <span>更多</span>
                                <ChevronDown size={13} />
                            </summary>
                            <div className="sz-admin-topnav-menu">
                                {more.map(item => (
                                    <Link
                                        key={item.path}
                                        to={href(item.path)}
                                        className={`sz-admin-topnav-menu-item${isActive(item.path) ? " is-active" : ""}`}
                                        onClick={() => setMoreOpen(false)}
                                    >
                                        {item.icon}
                                        <span>{item.label}</span>
                                    </Link>
                                ))}
                            </div>
                        </details>
                    </div>

                    <button
                        ref={toggleRef}
                        type="button"
                        className="sz-admin-topnav-toggle"
                        aria-label="打开管理导航"
                        aria-expanded={drawerOpen}
                        aria-controls="sz-admin-nav-drawer"
                        onClick={() => setDrawerOpen(true)}
                    >
                        <Menu size={20} aria-hidden="true" />
                        <span>菜单</span>
                    </button>
                </div>
            </nav>

            <div
                className={`sz-admin-nav-overlay${drawerOpen ? " is-open" : ""}`}
                aria-hidden="true"
                onClick={() => setDrawerOpen(false)}
            />

            <aside
                id="sz-admin-nav-drawer"
                className={`sz-admin-nav-drawer${drawerOpen ? " is-open" : ""}`}
                aria-hidden={!drawerOpen}
                aria-label="移动端管理导航"
            >
                <div className="sz-admin-nav-drawer-header">
                    <strong>菜单</strong>
                    <button
                        ref={closeRef}
                        type="button"
                        className="sz-admin-nav-drawer-close"
                        aria-label="关闭菜单"
                        onClick={() => setDrawerOpen(false)}
                    >
                        <X size={22} aria-hidden="true" />
                    </button>
                </div>
                <ul className="sz-admin-nav-drawer-list">
                    {all.map(item => (
                        <li key={item.path}>
                            <Link
                                to={href(item.path)}
                                className={`sz-admin-nav-drawer-item${isActive(item.path) ? " is-active" : ""}`}
                                onClick={() => setDrawerOpen(false)}
                            >
                                {item.icon}
                                <span>{item.label}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </aside>
        </>
    );
}
