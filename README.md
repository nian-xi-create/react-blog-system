# My Blog · React 博客系统（软件开发基础课程设计）

一个使用 **React 19 + Vite + Ant Design 6 + React Router 7** 开发的博客系统，
文章与用户数据通过 **mockAPI 云端接口**读写，接口不可用时自动降级为本地缓存，保证演示不中断。

- 接口根地址：`https://6b1f8fdd1cafc5cf6f03d205.mockapi.io`
- 接口封装：`src/api/blogApi.js`
- 演示账号：`admin / admin123`（管理员）、`pigStar / 123456`、`xiaotian / 123456`
## 访问说明（线上部署与演示）
- 线上博客网址：https://graceful-bavarois-02b51f.netlify.app （免密码直接访问，支持写文章、编辑、删除、注册登录、归档图表、管理员用户管理、暗色模式）
- 默认演示账号（查看全站公共 10 篇文章）：`admin / admin123`（管理员，可编辑/删除全部文章，并可在「用户管理」页管理所有注册账号）、`pigStar / 123456`、`xiaotian / 123456`
- 账号空间规则：未登录游客与上述 3 个默认账号展示全站公共文章；新注册的账号默认进入「我的空间」，只展示本人发布的文章（可从 0 篇开始创作），也可点击「全站公共文章」按钮切换浏览公共内容。
- 管理员用户管理：使用 `admin` 登录后，点击右上角头像 →「用户管理」（或直接访问 `/admin/users`），可查看所有注册账号（用户名、昵称、角色、邮箱、文章数、状态），支持搜索与按角色/状态筛选，可禁用/启用账号、删除账号。被禁用的账号无法登录；删除账号后其已发布的文章会保留；管理员不能禁用或删除当前登录的账号。

---

## 一、运行项目

```bash
npm install          # 首次运行安装依赖（已有 node_modules 可跳过）
npm run dev          # 开发环境，默认 http://localhost:5173
npm run build        # 生产构建，产物在 dist/
npm run preview      # 本地预览构建产物
npm run check-api    # 自检 mockAPI 资源是否建好、字段是否齐全
```

> 项目使用 Vite，构建产物目录是 **dist**（不是 CRA 的 build）。
> 建好 mockAPI 资源后先跑 `npm run check-api`，全部 ✅ 再刷新页面。

---

## 二、功能清单（对应评分阶段）

| 阶段 | 实现情况 |
| --- | --- |
| 一、基础组件与页面结构 | Header / Footer / PostCard / ArchiveItem / RichContent 组件拆分；`/`、`/auth`、`/post/:id`、`/archive`、`/about`、`/write`、`/edit/:id`、`/admin/users`、`*` 路由；Ant Design Layout 布局 |
| 二、状态管理与表单 | Ant Design Form 登录/注册，用户名、密码、昵称、邮箱规则校验；`AuthContext` 管理用户状态；localStorage 记住登录 |
| 三、文章列表与详情 | 文章卡片列表、关键字搜索、分类/标签筛选、排序、Pagination 分页；详情页展示正文、标签、作者、字数、上下篇导航 |
| 四、用户信息与归档 | “关于我”页展示并编辑个人资料、统计本人文章；归档页按年/月分组时间线展示，含近 12 个月发文趋势柱状图与分类占比环形饼图（Recharts） |
| 五、文章发布与编辑 | 写文章 / 编辑 / 删除；分类 + 最多 5 个标签；正文编辑与预览切换；仅作者或管理员可编辑删除 |
| 六、路由守卫与权限 | `PrivateRoute` 保护归档、关于我、写文章、编辑、用户管理以及 404 页面；未登录跳转登录页并通过 `state.from` 记录来源，登录后跳回；管理员角色标识与权限判断；管理员在「用户管理」页可查看全部注册账号、禁用/启用账号、删除账号（非管理员访问显示 403） |
| 七、项目文档 | 本 README + 课程设计报告 |

### 额外加分项

- **响应式设计**：`Grid.useBreakpoint` 判断断点，小屏收起为抽屉菜单，卡片列表自适应列数
- **暗色主题**：`ThemeContext` + Ant Design `darkAlgorithm`，主题写入 localStorage
- **图表统计**：归档页使用 Recharts 展示近 12 个月发文趋势柱状图与分类占比环形饼图
- **搜索优化**：标题、摘要、正文、标签、作者全文匹配 + 分类/标签组合筛选
- **动画效果**：卡片悬浮、路由切换滚动、列表渐入等过渡
- **云端数据**：接入 mockAPI，GET/POST/PUT/DELETE 全链路，页眉显示“云端数据/本地数据”状态

---

## 三、项目结构

```
my-blog-app
├─ mockapi/                  # 导入 mockAPI 的种子数据
│  ├─ posts.seed.json        # 10 篇文章
│  └─ users.seed.json        # 3 个演示用户
├─ public/
├─ src/
│  ├─ api/
│  │  ├─ blogApi.js          # 接口层：request / 文章 / 用户 共 9 个函数
│  │  └─ mockData.js         # 默认演示数据、分类常量、资料模板
│  ├─ components/
│  │  ├─ Header/             # 页眉：导航、主题切换、数据来源标识、管理员入口
│  │  ├─ Footer/
│  │  ├─ PostCard/           # 文章卡片
│  │  ├─ ArchiveItem/        # 归档条目
│  │  ├─ RichContent/        # 正文轻量 Markdown 渲染（标题/加粗/代码块等）
│  │  └─ PrivateRoute.jsx    # 路由守卫
│  ├─ context/
│  │  ├─ AuthContext.jsx     # 登录、注册、资料更新、管理员禁用/删除账号、退出
│  │  ├─ PostsContext.jsx    # 文章增删改查 + 云端同步
│  │  └─ ThemeContext.jsx    # 深浅主题
│  ├─ pages/
│  │  ├─ Home/               # 首页：搜索、筛选、分页
│  │  ├─ Auth/               # 登录 / 注册
│  │  ├─ PostDetail/         # 文章详情
│  │  ├─ Archive/            # 归档 + 图表
│  │  ├─ About/              # 个人中心
│  │  ├─ WritePost/          # 写文章 / 编辑
│  │  ├─ AdminUsers/         # 用户管理（仅管理员）：账号列表、搜索筛选、禁用/启用、删除
│  │  └─ NotFound/           # 404
│  ├─ utils/
│  │  ├─ format.js           # 时间、字数、头像文字
│  │  └─ storage.js          # localStorage 读写与缓存
│  ├─ App.jsx                # 布局 + 路由表
│  └─ main.jsx               # 入口，挂载三层 Provider
└─ vite.config.js
```

---

## 四、mockAPI 配置

接口资源未创建时，页面会自动使用本地缓存（页眉显示“本地数据”）。
按下表在自己的 mockAPI 项目里建好两个资源后，刷新页面即显示“云端数据”。

### 1. posts 资源

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | 系统生成 | 详情页、编辑、删除都用它 |
| title | String | 标题 |
| author | String | 作者用户名（用于权限判断） |
| authorName | String | 作者昵称 |
| date | String | `YYYY-MM-DD HH:mm:ss`，列表按它倒序 |
| category | String | 分类 |
| tags | Array<String> | 标签数组 |
| summary | String | 摘要 |
| content | String | 正文（空行分段） |
| updatedAt | String | 最后修改时间，可为空 |

建好资源后打开 **Data → 编辑集合**，把 `mockapi/posts.seed.json` 的完整数组粘贴进去保存。

### 2. users 资源

| 字段 | 类型 |
| --- | --- |
| id | 系统生成 |
| username | String |
| password | String |
| nickname | String |
| role | String（`admin` / `user`） |
| disabled | Boolean（管理员禁用账号时为 `true`，缺省视为正常） |
| aboutInfo | Object（name、avatar、intro、details、email、techStack、interests、github、linkedin、personalHomepage） |

`mockapi/users.seed.json` 提供了三个演示账号的导入数据（也可以留空 `[]`，直接在页面注册）。

### 3. 接口对照

| 函数 | 方法 | 路径 |
| --- | --- | --- |
| fetchPosts | GET | `/posts` |
| createPost | POST | `/posts` |
| updatePost | PUT | `/posts/:id` |
| deletePost | DELETE | `/posts/:id` |
| fetchUsers | GET | `/users` |
| createUser | POST | `/users` |
| updateUser | PUT | `/users/:id`（含管理员禁用/启用时写入 `disabled`） |
| deleteUser | DELETE | `/users/:id`（仅管理员用户管理页调用） |

---

## 五、页面跳转流程

```
未登录 → 首页（只读）→ 点“写文章/归档/关于我” → PrivateRoute 拦截 → /auth
   → 登录成功 → 回到原来想去的页面

首页 → 点文章卡片 → /post/:id
     → 作者本人或管理员可见“编辑 / 删除” → /edit/:id → 保存后回详情
     → 写文章 → 发布成功 → 跳转新文章详情

页眉 → 归档（按年月时间线 + 图表）
     → 关于我（资料编辑、我的文章）
     → 头像下拉菜单 → 用户管理（仅管理员）→ /admin/users
          → 禁用/启用账号（PUT /users/:id 的 disabled 字段）
          → 删除账号（DELETE /users/:id，被删账号的文章保留）
```

---

## 六、部署上线

**线上访问地址**：https://graceful-bavarois-02b51f.netlify.app



本项目是纯前端静态站点，`npm run build` 后把 **dist** 目录上传即可。
使用的是 `BrowserRouter`，托管平台需要配置 **SPA 路由回退**（否则刷新 `/about` 会 404）。

- **Netlify**：把 `dist` 拖到 https://app.netlify.com/drop ；在 `public/` 建 `_redirects`，内容 `/* /index.html 200`，重新构建后上传。
- **Cloudflare Pages**：Workers & Pages → Create → Pages → 直接上传 `dist`；无根级 404.html 时默认回退到 index.html。
- **Vercel**：`npm i -g vercel` 后执行 `vercel --prod`，框架选 Vite，产物目录 `dist`。

上线后注意：浏览器的 localStorage 不跟着上传，需要在新域名重新登录；
如果改了 `API_BASE_URL`，必须重新构建再上传。

---

## 七、说明

- 本项目为课程设计作品，用户密码以明文保存在 mockAPI 中，仅用于课堂模拟登录，不具备生产级安全性。
- 数据策略：**读**失败时回退本地缓存（页眉显示“本地数据”）；**写**失败时直接报错、不写本地，避免出现“提示发布成功但刷新后文章消失”“删掉的文章又回来”的数据错乱。
- 云端资源建好但还没有数据时，页面保留本地示例数据并给出提示，不会突然变成空白页。
- 管理员权限：`admin` 账号的 `role` 为 `admin`，可进入「用户管理」页（`/admin/users`）。非管理员访问该页显示 403；管理员不能禁用或删除当前登录的账号；被禁用的账号在登录时会被拦截并提示“该账号已被管理员禁用”；如果当前登录账号被其他管理员禁用，刷新后会强制退出登录。


