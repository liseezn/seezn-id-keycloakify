---
title: "从默认 Keycloak 到 SeeZn ID：一套可维护的 Keycloakify 主题重构记录"
date: 2026-11-29
tags: ["Keycloak", "Keycloakify", "React", "TypeScript", "自托管", "1Panel"]
summary: "把 Keycloak 的登录、账号中心、管理后台和邮件模板统一成 SeeZn ID 品牌，并解决版本号、404、语言切换、第三方登录图标和升级部署中的一系列问题。"
---

# 从默认 Keycloak 到 SeeZn ID：一套可维护的 Keycloakify 主题重构记录

自建统一认证最尴尬的时刻，往往不是 OAuth 配置出错，而是用户点开登录页，看到一个大大的 **Keycloak**。

SeeZn ID 是基于 Keycloak 的统一认证服务，底层使用 Keycloak 26.8.2，部署在 1Panel 的 Docker 环境里。功能一直能用，但界面和品牌是割裂的：登录页、账号中心、管理后台、找回密码邮件，各自长成不同的样子。于是有了这次主题重构。

这篇文章记录整个过程：为什么做、怎么组织主题、踩过哪些坑，以及最后如何把升级和验收做成可重复的流程。

---

## 一、目标：不只是“换个 Logo”

最初的需求看起来很简单：把 Keycloak 默认页面换成 SeeZn ID 的视觉。

真正开始做之后，目标逐渐扩展到四个层面：

1. **品牌统一**：登录、账号中心、管理后台、邮件模板都使用 SeeZn ID 的配色、字体和页脚。
2. **体验一致**：账号中心和管理后台的导航、图标、用户菜单、404 页面遵循同一套交互逻辑。
3. **可维护**：主题版本号从 `package.json` 自动注入，后台选择主题时能直接看到版本。
4. **可验证**：每次发版都有自动化验收，而不是靠人肉点页面。

技术栈最终确定为：

| 层 | 选型 |
| --- | --- |
| 身份服务 | Keycloak 26.8.2 |
| 主题框架 | Keycloakify 11.16.x |
| 前端 | React 18 + TypeScript + Vite 5 |
| 组件 | PatternFly 5 + MUI（登录页） |
| 图标 | lucide-react + 品牌 SVG |
| 部署 | 1Panel + Docker Compose |
| 验收 | Playwright + GitHub Actions |

一个 JAR，包含四种主题类型：

```text
login   登录、注册、找回密码、OTP、Passkey、错误页
account 账号中心
admin   管理后台
email   事务邮件
```

---

## 二、主题结构：一个 `seezn-id`，四种类型

Keycloakify 的好处是可以用 React 写登录页和账号中心，同时保留 Keycloak 的 FTL 生命周期。项目结构大致如下：

```text
src/
  login/          登录主题
    pages/        LoginPage、PageExpiredPage、ErrorPage...
    components/   AuthFooter、ProviderIcons、Fields...
    seezn.css
  account/        账号中心
    root/         Header、PageNav、Root、AccountErrorPage
    assets/       content.ts、logo.svg
    seezn-account.css
  admin/          管理后台
    AdminTopNav.tsx
    PageHeader.tsx
    PageNotFoundSection.tsx
    realm-settings/themes/ThemeSettings.tsx
    seezn-admin.css
  email/          原生 FreeMarker 邮件主题
    html/template.ftl
    messages/
```

构建产物中的 `META-INF/keycloak-themes.json` 同时声明 `login`、`account`、`admin`、`email` 四种类型。这样部署时只需要放一个 JAR。

### 版本号从哪里来

主题版本不写死在模板里，而是从 `package.json` 读取：

```ts
import { version as seeznVersion } from "../../package.json";

<Label className="sz-admin-version-label">
  SeeZn ID v{seeznVersion}
</Label>
```

管理后台右上角会显示 `SeeZn ID v1.0.16`；Realm Settings → Themes 的主题下拉项也会带上版本描述。发版时只需要改 `package.json`，不用到处搜版本号。

---

## 三、登录页：把“能用”变成“顺眼、顺手”

登录页是用户接触最多的页面，也是改动最细的地方。

### 1. 自定义页脚与法律链接

页脚统一为：

```text
© 2026 SeeZn ID
首页 · 隐私政策 · 服务条款
```

链接使用显式 `.html`：

```text
/privacy.html
/terms.html
```

同时 Nginx 保留 clean URL 到 `.html` 的跳转，旧链接不会断。

页脚不再展示邮箱。登录页不是联系客服的入口，把邮箱放在页脚既占空间，也容易被爬虫抓取。

### 2. Passkey 放在“登录”下面，而不是第三方登录里

Passkey 是主登录方式的补充，不是社交登录。最终布局：

```text
[ 用户名 ]
[ 密码   ]
[ 登录   ]
[ 通行密钥 ]
—— 或使用以下方式继续 ——
[ GitHub ]
[ Google ]
[ BlogsClub ]
```

Passkey 按钮加了指纹图标，和第三方登录明确分开。

### 3. 第三方登录图标

Google、GitHub、Microsoft、Apple 使用品牌 SVG。BlogsClub 的图标来自 iconfont 上的公开 SVG（图标 ID `48871126`），提取路径后封装成 React 组件：

```tsx
export function BlogsClubIcon({ width = 18, height = 18, alt, ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 1024 1024" {...props}>
      <path fill="#1E55A5" d="..." />
    </svg>
  );
}
```

这里踩过一个很典型的坑：**只写 `viewBox`、不写宽高**。SVG 在 DOM 里存在，但按钮里看不见。补上 `width` / `height` 后，登录页和账号中心“已连接帐号”才都能正常显示。

### 4. 语言切换图标

Keycloak 自带的语言菜单只有一个下拉箭头，视觉上很弱。主题里用 CSS mask 加了一个 lucide 的 globe 图标：

```css
#kc-current-locale-link::before {
  content: "";
  width: 14px;
  height: 14px;
  background: currentColor;
  mask: url("data:image/svg+xml,...") center / contain no-repeat;
}
```

这样不用改 Keycloak 的语言菜单结构，也能得到正确的图标。

### 5. 页面过期：把文字链接改成按钮

Keycloak 默认的“页面已过期”只有两行小字链接。用户刚经历 session 过期，最需要的是明确的下一步。

改成两个按钮：

- **重新开始登录**（RotateCcw 图标）
- **继续登录**（LogIn 图标）

按钮横向等宽，移动端自动换行。

---

## 四、账号中心：一行导航，和一套真正能用的 404

账号中心最初是 Keycloak 默认的左侧栏 + 顶部 masthead。改造后变成：

```text
[ SeeZn ID ]  [ 帐户安全 ▾ ] [ 应用 ] [ 用户组 ] ...   [ 头像 ▾ ]
```

### 1. 品牌、导航、用户菜单合并为一行

品牌放在左侧，点击回首页；中间是横向导航；右侧是头像和退出登录。

移动端不再硬塞进一行，而是：

- 品牌和头像保留在第一行；
- 导航折叠成“菜单”按钮；
- 展开后是纵向列表，最大高度 `60vh`，可滚动；
- 每个导航项最小触控高度 42px。

这样比“把桌面导航等比缩小”更可用。

### 2. “个人信息”并入“帐户安全”

导航里的安全相关项最终收进一个分组：

```text
帐户安全
  个人信息
  登陆凭证
  设备活动
  已连接帐号
```

分组在桌面端是下拉菜单，移动端是纵向折叠列表。两端的交互逻辑一致，不再出现“桌面有、移动端没有”的割裂。

### 3. 404 和错误页

Keycloak 默认的“We are sorry / Page not found”是纯文本，和品牌完全脱节。

主题里新增 `AccountErrorPage`：

- 支持 `notFound` 和 `error` 两种状态；
- 404 图标 + 标题 + 说明；
- “返回首页 / 返回账户中心”按钮；
- 中文 / English 即时切换；
- 匿名错误页也带品牌 Header 和导航。

管理员后台也有对应的 `PageNotFoundSection`。

### 4. 语言切换按钮

账号中心的 404 不依赖 Keycloak 的语言菜单，而是直接调用 i18n：

```tsx
const changeLanguage = (language: string) => {
  void i18n.changeLanguage(language);
  document.documentElement.lang = language;
};
```

两个按钮：

```text
[ 中文 ] [ English ]
```

切换后文案立即更新，不需要刷新页面。

---

## 五、管理后台：把“默认后台”也纳入品牌

管理后台的主题控制方式和账号中心不同：

- `login` / `account` / `email` 主题挂在业务 Realm（`seezn`）上；
- `admin` 主题挂在 **master Realm** 上。

需要在 master Realm 的 Realm Settings → Themes 里选择：

```text
Admin theme = seezn-id
```

启用后，管理后台会显示：

- SeeZn 品牌顶栏；
- 右上角版本号 `SeeZn ID v1.0.16`；
- 后台 404 页面；
- 顶部横向导航：概览、用户、客户端、Realm 设置、会话、事件，更多项收进“更多”菜单；
- 侧栏被移除，导航逻辑和账号中心保持一致；
- 移动端导航横向滚动。

一个需要说明的限制：**管理员登录页本身**仍然可能显示 Keycloak 默认页。Keycloak 对 master Realm 的登录页有额外保护，主题 JAR 不一定能覆盖。管理后台登录后的界面是正常的 SeeZn 主题。

---

## 六、邮件主题：最后一块品牌拼图

邮件模板使用 Keycloak 原生的 FreeMarker 主题，放在 `src/email`，通过 `theme.properties` 声明语言列表。

核心是 `html/template.ftl`：

```ftl
<#macro emailLayout>
<html>
<body style="background:#f5f5f7; ...">
  <table width="600" ...>
    <tr><td>SeeZn ID</td></tr>
    <tr><td><#nested></td></tr>
    <tr>
      <td>
        © 2026 SeeZn ID ·
        <a href="https://auth.liseezn.top/privacy.html">Privacy</a> ·
        <a href="https://auth.liseezn.top/terms.html">Terms</a>
      </td>
    </tr>
  </table>
</body>
</html>
</#macro>
```

邮件客户端对 CSS 支持参差不齐，所以样式全部内联，不依赖外部样式表。

启用方式：

```text
Realm seezn → Realm Settings → Themes → Email theme = seezn-id
```

这样验证邮件、重置密码、通知邮件都会使用同一套品牌模板。

---

## 七、部署：真正容易出问题的不是主题代码

主题开发完成后，升级部署反而更容易出错。1Panel 里最常见的两个问题：

### 1. 容器挂载的不是项目目录里的 JAR

先确认实际挂载路径：

```bash
docker inspect keycloak \
  --format '{{range .Mounts}}{{println .Source " -> " .Destination}}{{end}}' \
  | grep seezn
```

如果输出是：

```text
/seezn-id-theme.jar -> /opt/keycloak/providers/seezn-id-theme.jar
```

就要更新 `/seezn-id-theme.jar`，而不是项目目录里的同名文件。

### 2. `mv` 替换 JAR 后只重启，没有重建

这是最隐蔽的坑。

`mv` 会替换目录项，容器原来的 bind mount 仍然指向旧 inode。此时 `docker restart` 看起来成功了，但容器读到的还是旧文件。

正确做法：

```bash
COMPOSE_DIR=$(docker inspect keycloak \
  --format '{{index .Config.Labels "com.docker.compose.project.working_dir"}}')
cd "$COMPOSE_DIR"

curl -fL -o seezn-id-theme.jar.new \
  https://github.com/liseezn/seezn-id-keycloakify/releases/download/v1.0.16/keycloak-theme-for-kc-all-other-versions.jar

sha256sum seezn-id-theme.jar.new

mv -f seezn-id-theme.jar.new seezn-id-theme.jar
chmod 644 seezn-id-theme.jar

docker compose up -d --force-recreate keycloak
```

必须 `cd` 到 compose 目录，必须 `--force-recreate`。

### 3. Cloudflare 缓存

主题资源在 `/resources/*` 下。升级后如果样式没变，先清 Cloudflare 的 `/resources/*` 缓存，再用无痕窗口验证。

### 4. 备份清理

1Panel 教程里补了一段备份清理命令，避免旧 JAR 和 compose 备份无限堆积：

```bash
# 主题 JAR 保留最近 2 份
ls -1t backup/seezn-id-theme-*.jar 2>/dev/null | tail -n +3 | xargs -r rm -f

# compose 备份保留最近 5 份
ls -1t backup/docker-compose-*.yml 2>/dev/null | tail -n +6 | xargs -r rm -f

rm -f seezn-id-theme.jar.new
docker image prune -f
```

不要执行 `docker volume prune`，也不要删除 Postgres 数据卷。

---

## 八、验收：把“我觉得没问题”变成 CI 结果

主题类项目很容易陷入“本地看着没问题，线上样式没生效”的循环。最终建立了一套 Playwright 验收：

1. 构建 JAR；
2. 启动 Keycloak（端口 8100，`admin/admin`）；
3. 导入 `seezn` Realm；
4. 启动 mock SMTP；
5. 跑浏览器测试；
6. 失败时上传 Playwright report。

覆盖范围包括：

- 账号中心外壳、单行导航、头像菜单；
- 404 页面、语言切换；
- 登录、注册、找回密码；
- TOTP、Google、BlogsClub；
- 中英文切换；
- 移动端视口；
- 暗色模式；
- 管理后台主题与版本号。

CI 还会检查 JAR 里的主题类型：

```bash
unzip -p "$JAR" META-INF/keycloak-themes.json | grep -q '"login"'
unzip -p "$JAR" META-INF/keycloak-themes.json | grep -q '"account"'
unzip -p "$JAR" META-INF/keycloak-themes.json | grep -q '"admin"'
unzip -p "$JAR" META-INF/keycloak-themes.json | grep -q '"email"'
```

这一步可以避免“代码改了但 JAR 没打进去”的低级错误。

---

## 九、踩坑清单

把这次重构里最值得记录的坑集中列一下：

| 问题 | 原因 | 解决 |
| --- | --- | --- |
| 管理员登录页仍是 Keycloak | master Realm 登录页有额外限制 | 接受限制，管理后台主题正常 |
| 设置全局默认主题后邮件报错 | 主题没有 email 模板 | 不再全局强制，单独配置 emailTheme |
| 已连接帐号 404 | 安全分组从导航移除时，路由也一起没注册 | 保留分组用于路由，仅从导航隐藏 |
| BlogsClub 图标不显示 | SVG 只有 viewBox，没有宽高 | 补 `width` / `height` |
| 升级后样式没变 | `mv` 替换导致 bind mount 指向旧 inode | `--force-recreate` |
| 后台版本号不显示 | admin 主题选择在 master Realm | master → Admin theme = seezn-id |
| 404 语言切换无效 | 自定义页面没有语言入口 | 增加 i18n 即时切换按钮 |

---

## 十、结果

现在 SeeZn ID 的认证界面已经形成一套统一的视觉和交互：

- 登录页：品牌、导航、Passkey、第三方登录、语言图标、页脚；
- 账号中心：单行导航、帐户安全分组、品牌 404、语言切换；
- 管理后台：顶部导航、版本号、后台 404；
- 邮件：SeeZn 品牌模板、`.html` 法律链接、无邮箱；
- 发布：语义化版本 + GitHub Release + 自动化验收。

当前版本：**1.0.16**

- Release：https://github.com/liseezn/seezn-id-keycloakify/releases/tag/v1.0.16
- 验收：https://github.com/liseezn/seezn-id-keycloakify/actions/runs/46219239018

主题项目开源在：

https://github.com/liseezn/seezn-id-keycloakify

---

## 十一、下一步

还有一些可以继续做的方向：

1. 管理员登录页的替代方案（反向代理自定义入口，或 Keycloak 升级后的新能力）；
2. 更多第三方登录图标与深色模式适配；
3. 邮件模板的多语言文案细化；
4. 主题选择界面展示更完整的版本/变更说明；
5. 把 1Panel 部署流程进一步脚本化。

如果你也在维护自建 Keycloak，希望这篇文章能帮你少踩几个坑。主题本身不复杂，真正花时间的是那些“看起来应该生效、实际上没有”的细节：挂载路径、inode、缓存、路由注册、SVG 尺寸，以及 master Realm 和业务 Realm 的主题边界。

这些细节解决之后，Keycloak 才真正像自己产品的一部分。
