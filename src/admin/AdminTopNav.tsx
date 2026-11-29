/**
 * SeeZn ID admin top navigation.
 * Mirrors the account center: brand in the masthead, horizontal nav with icons,
 * overflow items behind a "更多" menu, scrollable on mobile.
 */

/* eslint-disable */

// @ts-nocheck

import { useState } from "react";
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
    Monitor,
    Settings,
    Shield,
    ShieldCheck,
    Users,
    UsersRound,
    Workflow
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

export function AdminTopNav() {
    const { realm } = useRealm();
    const location = useLocation();
    const [moreOpen, setMoreOpen] = useState(false);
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

    return (
        <nav className="sz-admin-topnav" aria-label="SeeZn ID 管理导航">
            <div className="sz-admin-topnav-inner">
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
                    onToggle={event => setMoreOpen((event.target as HTMLDetailsElement).open)}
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
        </nav>
    );
}
