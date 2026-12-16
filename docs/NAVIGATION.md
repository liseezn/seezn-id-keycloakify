# SeeZn ID 响应式导航（1.1.16）

账号中心和管理后台在 1.1.16 统一为「桌面顶部导航 + 手机右侧抽屉」。

## 桌面（≥768px）

- 左侧品牌（点击回首页）
- 中间主导航：当前项高亮；分组可展开
- 右侧用户头像/退出登录等操作
- 导航栏 sticky 顶部，高度 ≥64px
- Hover 只改变颜色/背景，不做大幅位移

## 手机（<768px）

- 顶部左侧品牌，右侧 44×44px 菜单按钮
- 点击菜单按钮，右侧抽屉滑出，带半透明遮罩
- 抽屉：关闭按钮、分组/链接、当前项高亮
- 点击遮罩、关闭按钮、ESC、导航链接均关闭
- 抽屉打开时锁定页面滚动（body overflow hidden）
- 关闭后焦点回到菜单按钮
- 触控区域 ≥44×44px，导航字号 16px

## 可访问性

- 菜单按钮：`aria-expanded`、`aria-controls`
- 抽屉：`aria-hidden`、`aria-label`
- 当前链接：`aria-current="page"`
- 键盘：Tab 可在抽屉内移动，ESC 关闭

## 实现位置

- 账号中心：`src/account/root/PageNav.tsx`、`src/account/seezn-account.css`
- 管理后台：`src/admin/AdminTopNav.tsx`、`src/admin/seezn-admin.css`
- 测试：`tests/e2e/acceptance.spec.ts` 移动抽屉用例
