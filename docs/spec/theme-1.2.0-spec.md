# SeeZn ID Theme 1.2.0 — 规格说明（Spec）

> 状态：草案 v2（已按决策修订）
> 目标版本：`1.2.0`
> 上一版：`1.0.16`（`main` 保持稳定，新版本在 `v1.2` 分支开发）

---

## 1. 目标

在 1.x「品牌统一 + 可维护 + 可验收」的基础上，把 SeeZn ID 视觉升级为 **Liquid Glass（液态玻璃）**，并直接采用 liquid-glass 的 WebGL 玻璃语言：

- **玻璃质感**：登录卡片与公共站点采用真实 WebGL 折射镜头 + 弹簧物理。
- **交互升级**：按钮、输入、切换、菜单、加载、错误状态遵循 Lucian UX/UI Prompt 的真实可动交互规格（light/dark、键盘/触摸、减少动效）。
- **延续 1.x 资产**：四种主题类型（login / account / admin / email）、版本注入、404、语言切换、部署与验收流程全部保留。

---

## 2. 参考资料

### 2.1 Lucian UX/UI Prompt（交互与动效规格）

- 画廊：https://lucianlabs.dev/uxui-prompt/
- 仓库：https://github.com/Seokwoooo/lucian-uxui-prompt
- 480 个自包含 HTML/CSS/JS 元素，MIT，无外部依赖，light/dark，`--ux-*` 令牌，支持 pointer/touch/keyboard 与 `prefers-reduced-motion`。
- 用法：`npx skills add Seokwoooo/lucian-uxui`，按编号/描述把元素「原样移植」。

### 2.2 Liquid Glass（玻璃质感与弹簧物理）

- 仓库：https://github.com/bilalgursen/liquid-glass
- 文档：https://liquidglass.onemorethink.dev
- React + WebGL2 折射镜头 + spring physics；组件以动词命名（press / merge / travel / flow / drag / hold / share / open / grow / rise / part / arrive / spin / turn / slide / flip / tick / find / type / stretch）。

### 2.3 依赖冲突（已核实，必须在编码前解决）

| 依赖 | React 要求 | 现状 |
| --- | --- | --- |
| `@ui-sdk/react`（liquid-glass 运行时） | `react >= 19`，`react-dom >= 19` | 需要 React 19.2.x |
| liquid-glass 自身 | `react ^19.2.8`，Tailwind v4，Vite 8 | 需要 React 19 + Tailwind v4 |
| `@keycloakify/keycloak-account-ui` | `react ^18.3.1` | 锁 React 18 |
| `@keycloakify/keycloak-admin-ui` | `react ^18.3.1` | 锁 React 18 |
| `@keycloakify/keycloak-ui-shared` | `react ^18.3.1` | 锁 React 18 |
| `keycloakify`（核心） | 无 React peer 约束（仅依赖 `tsafe`） | 登录主题可相对自由 |

**结论**：liquid-glass 与 account/admin 主题在同一 React 版本下**无法共存**。login 主题（keycloakify 核心 + 自有 React）可以承载 React 19，但 account/admin 被 Keycloakify 包锁在 React 18。

---

## 3. 技术决策

### 决策 1：采用 liquid-glass（已确认），但用「隔离岛」落地

用户已确认**直接采用 liquid-glass**，不退回 CSS 毛玻璃近似。为绕开 React 18/19 冲突，采用 **island（微前端）架构**：

- 把 liquid-glass 组件（`GlassButton` / `GlassInput` / `GlassCard` / `GlassDialog` / `GlassToaster` / `GlassTabs` / `GlassMenu` 等）打包成一个 **Web Component**，内部跑独立的 React 19 实例 + WebGL2。
- 该 Web Component 通过自定义元素（如 `<seezn-glass-button>`）嵌入 React 18 的 Keycloakify 页面，通过 props/事件与宿主通信。
- **login 主题 + 公共站点**：真实 WebGL 玻璃（用户最直接看到的部分）。
- **account / admin 主题**：因被 PatternFly + React 18 锁死，先做**令牌对齐的 CSS 玻璃**（视觉与 login 一致，不含 WebGL）；待 Keycloakify 发布 React 19 版 account/admin 包后再升级为同款 WebGL。

> 这样既尊重「直接引入 liquid-glass」的决定，又不破坏 Keycloakify 现有 account/admin 主题。

### 决策 2：品牌色换新（提供 3 套玻璃方案，见 §4.2）

### 决策 3：公共站点纳入 P2 改造

登录/账号/后台/邮件四个主题先交付，公共站点 Hero/FAQ/Footer 在 P2 用 Lucian 分区元素改造。

---

## 4. 设计令牌与品牌色

### 4.1 令牌体系

- `--seezn-*`：SeeZn ID 自有令牌（品牌色、玻璃、圆角、阴影、动效）。
- `--ux-*`：Lucian 元素内部引用，映射到 `--seezn-*`。
- `--glass-*`：liquid-glass 桥接令牌（背景、模糊、折射强度、描边、饱和度）。

四类主题共用，light/dark 双态，`data-theme` 可显式覆盖。

### 4.2 玻璃品牌色方案（三选一）

| 方案 | 名称 | 主强调色 | 玻璃渐变（light） | 玻璃渐变（dark） | 气质 |
| --- | --- | --- | --- | --- | --- |
| A | Aurora Ice 极光冰 | `#5B8CFF` | `#EAF1FF → #DFEAFF → #F6F9FF` | `#0B1220 → #101A2E → #16223A` | 通透、现代、偏冷 |
| B | Deep Cobalt 深钴蓝 | `#4F6DFF` | `#E7ECFF → #DCE4FF → #F2F4FF` | `#0A0F1E → #0E1530 → #131B3D` | 沉稳、科技、高对比 |
| C | Frosted Mint 冰薄荷 | `#2FC1B4` | `#E7F8F4 → #DEF4F0 → #F4FBF9` | `#071712 → #0A1D18 → #0E2621` | 轻盈、清爽、低饱和 |

> 推荐 **A（Aurora Ice）**：与现有 SeeZn 蓝衔接最顺，暗色下可读性最好。最终以你在真机登录页的观感为准。

---

## 5. 组件映射（1.2.0 目标）

### 5.1 登录主题（真实 WebGL 玻璃）

| 场景 | Lucian 参考 | liquid-glass 组件 | 说明 |
| --- | --- | --- | --- |
| 登录卡片 | 403 | `GlassCard` | WebGL 玻璃卡片 |
| 用户名/密码 | 403 | `GlassInput` | 玻璃输入框，错误抖动 |
| 主登录按钮 | 438 | `GlassButton` | 提交中转完成态 |
| 第三方登录 | 401/402 | `GlassButtonGroup` | 分组玻璃按钮 |
| Passkey | 407 | `GlassButton` | 保持在登录下方 |
| 密码重置 / 验证码 | 405/406 | `GlassInput` + `GlassButton` | — |
| 页面过期 | — | `GlassDialog`（语义） | 玻璃卡片 + 按钮 |
| 语言切换 | 448 | `GlassDropdownMenu` | globe 图标 |

### 5.2 账号中心（令牌对齐 CSS 玻璃）

| 场景 | Lucian 参考 | 目标 |
| --- | --- | --- |
| 顶部导航 | 412/413 | 单行导航 + 玻璃下拉 |
| 帐户安全分组 | 416 | 玻璃分组下拉/折叠 |
| 头像账户菜单 | 408 | 玻璃菜单，保留退出登录 |
| 表单控件 | 433 | 玻璃输入/开关/复选 |
| 确认弹窗 | 436 | 玻璃模态 |
| 404/错误 | 089/092 | 品牌 404 + 语言切换 |
| 语言/暗色 | 447/448 | 玻璃开关 |

### 5.3 管理后台（令牌对齐 CSS 玻璃）

- 顶部横向导航换玻璃下拉；按钮/输入/开关/复选/表格 hover 用玻璃语义，**不引入 WebGL**。
- 版本标签保留 `SeeZn ID v1.2.0`。

### 5.4 邮件主题

- 不跑 JS，不做玻璃/动效；仅同步 1.2.0 配色令牌与品牌视觉，页脚仍用 `.html` 法律链接、无邮箱。

### 5.5 公共站点（P2）

- 首页 Hero、FAQ、Footer 使用 Lucian 分区元素（419/424/418），维持 `.html` 静态页与 Nginx clean URL。

---

## 6. 实施阶段

| 阶段 | 内容 | 交付 |
| --- | --- | --- |
| 0 | 建 `v1.2` 分支，`package.json` 版本 → `1.2.0` | 分支 + 版本 |
| 1 | `--seezn-*` / `--ux-*` / `--glass-*` 令牌 + liquid-glass Web Component 桥 | 令牌 + 玻璃基元 |
| 2 | 登录主题改造（WebGL 玻璃卡片、输入、按钮、第三方、Passkey、过期、语言） | 登录主题 |
| 3 | 账号中心改造（导航、分组、菜单、表单、404） | 账号中心 |
| 4 | 管理后台改造（顶部导航、控件、404） | 管理后台 |
| 5 | 邮件 + 公共站点（P2）视觉同步 | 邮件/站点 |
| 6 | 验收套件扩充 + 文档 + 发布 1.2.0 | Release |

每个阶段先过**规格评审**再动代码；阶段 1 的令牌与玻璃基元是后续所有页面依赖，单独验收。

---

## 7. 验收标准

1. **令牌单一来源**：四类主题都引用 `--seezn-*`，无散落硬编码颜色。
2. **light/dark 双态**：所有新组件两种主题下可读、对比度达标。
3. **减少动效**：`prefers-reduced-motion` 下功能与最终状态不变。
4. **键盘可达**：按钮、菜单、开关、对话框可用键盘操作，焦点可见。
5. **移动端**：≤ 900px 不溢出，触控目标 ≥ 40px。
6. **四种类型可构建**：`keycloak-themes.json` 含 login/account/admin/email，CI 校验通过。
7. **回归 + 新增**：1.x 用例全绿，2.0 新增玻璃态、暗色、减少动效、语言切换、404 用例全绿。
8. **版本可见**：后台右上角与主题选择页显示 `SeeZn ID v1.2.0`。

---

## 8. 风险与开放问题

| 风险/问题 | 影响 | 应对 |
| --- | --- | --- |
| React 18（account/admin）vs React 19（liquid-glass） | 高 | island 架构：login/站点用 WebGL，account/admin 用令牌对齐 CSS 玻璃 |
| WebGL2 兼容与 bundle 体积 | 中 | WebGL 仅在 login/站点；不支持 WebGL2 或 reduced-motion 时降级为静态玻璃 |
| 毛玻璃暗色下可读性 | 中 | 令牌分层 + 对比度检查 |
| PatternFly 组件样式强绑定 | 中 | admin 用令牌覆盖，不重写组件 |
| 动效影响验收稳定性 | 中 | 固定时长/曲线，测试等待终态 |

**待确认**：
1. 品牌色选 A / B / C 哪一个？（推荐 A）
2. 是否接受「login/站点用真 WebGL 玻璃，account/admin 先用令牌对齐的 CSS 玻璃」这一 island 落地方式？
3. `v1.2` 分支名是否 OK（或直接用 `main` 开发、1.0.16 打 tag 留存）？

---

## 9. 参考资料链接

- Lucian UX/UI Prompt：https://lucianlabs.dev/uxui-prompt/
- lucian-uxui 技能：https://github.com/Seokwoooo/lucian-uxui
- Liquid Glass：https://github.com/bilalgursen/liquid-glass
- Liquid Glass 文档：https://liquidglass.onemorethink.dev
- SeeZn ID 主题仓库：https://github.com/liseezn/seezn-id-keycloakify
