import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

type LoginHeroProps = {
    locale?: string;
    pageId?: string;
};

/**
 * Editorial brand panel for the login page (1.2.0 split layout). It is ported
 * into the Keycloakify `.login-pf-page` container so the official Template DOM
 * stays untouched and all existing Keycloak semantics keep working.
 */
export function LoginHero({ locale, pageId }: LoginHeroProps) {
    const [container, setContainer] = useState<HTMLElement | null>(null);
    const isLogin = pageId === "login.ftl";

    useEffect(() => {
        if (!isLogin) {
            return;
        }

        let host = document.querySelector<HTMLElement>(".login-pf-page");
        let observer: MutationObserver | undefined;

        const attach = (element: HTMLElement) => {
            element.classList.add("sz-login-split");
            setContainer(element);
        };

        if (host) {
            attach(host);
        } else {
            // The Keycloakify Template renders null until its async initialization
            // finishes, so the login shell can appear after this component mounts.
            observer = new MutationObserver(() => {
                host = document.querySelector<HTMLElement>(".login-pf-page");
                if (host) {
                    observer?.disconnect();
                    attach(host);
                }
            });
            observer.observe(document.body, { childList: true, subtree: true });
        }

        return () => {
            observer?.disconnect();
            host?.classList.remove("sz-login-split");
        };
    }, [isLogin]);

    if (!isLogin || !container) {
        return null;
    }

    const zh = (locale ?? "").toLowerCase().startsWith("zh");

    return createPortal(
        <aside className="sz-login-hero" aria-label="SeeZn ID">
            <span className="sz-login-hero-badge">
                <i aria-hidden="true" />
                SeeZn ID 1.2.0 · Liquid Glass
            </span>
            <h1>
                {zh ? (
                    <>
                        一个账号，
                        <br />
                        访问所有 <em>SeeZn 应用</em>。
                    </>
                ) : (
                    <>
                        One account,
                        <br />
                        for every <em>SeeZn app</em>.
                    </>
                )}
            </h1>
            <p>
                {zh
                    ? "统一认证、通行密钥、第三方登录，都在同一个入口完成。玻璃质感与交互来自 Lucian UX/UI Prompt 的真实组件。"
                    : "Unified sign-in, passkeys and third-party login in one place. Glass and motion follow Lucian UX/UI Prompt."}
            </p>
            <ul className="sz-login-hero-features">
                <li>
                    <span className="sz-login-hero-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
                            <path d="M9 12l2 2 4-4" />
                        </svg>
                    </span>
                    <div>
                        <b>{zh ? "统一认证" : "Unified sign-in"}</b>
                        <small>{zh ? "一次登录，访问所有接入应用" : "One login for every connected app"}</small>
                    </div>
                </li>
                <li>
                    <span className="sz-login-hero-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 11a3 3 0 0 0-3 3c0 2 1.5 3.2 3 5 1.5-1.8 3-3 3-5a3 3 0 0 0-3-3z" />
                            <path d="M7 8V6a5 5 0 0 1 10 0v2" />
                            <path d="M4 13c0-1 .2-2 .5-3M20 13c0 4-3 6-8 8-5-2-8-4-8-8" />
                        </svg>
                    </span>
                    <div>
                        <b>{zh ? "通行密钥" : "Passkeys"}</b>
                        <small>{zh ? "指纹、面容或设备 PIN，无需密码" : "Fingerprint, face or device PIN"}</small>
                    </div>
                </li>
                <li>
                    <span className="sz-login-hero-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 15l6-6" />
                            <path d="M7.5 12.5l-2 2a3.5 3.5 0 0 0 5 5l2-2" />
                            <path d="M16.5 11.5l2-2a3.5 3.5 0 0 0-5-5l-2 2" />
                        </svg>
                    </span>
                    <div>
                        <b>{zh ? "第三方登录" : "Third-party login"}</b>
                        <small>{zh ? "Google、GitHub、BlogsClub 一次绑定" : "Google, GitHub and BlogsClub"}</small>
                    </div>
                </li>
            </ul>
            <div className="sz-login-hero-note">
                <span>● {zh ? "受 SeeZn 应用保护" : "Protected by SeeZn apps"}</span>
                <span>·</span>
                <span>{zh ? "MIT 组件预览" : "MIT components"}</span>
            </div>
        </aside>,
        container
    );
}
