# My Blog · React 博客系统（软件开发基础课程设计）

一个使用 **React 19 + Vite + Ant Design 6 + React Router 7** 开发的博客系统，
文章与用户数据通过 **mockAPI 云端接口**读写，接口不可用时自动降级为本地缓存，保证演示不中断。

- 接口根地址：`https://6b1f8fdd1cafc5cf6f03d205.mockapi.io`
- 接口封装：`src/api/blogApi.js`
- 演示账号：`admin / admin123`（管理员）、`pigStar / 123456`、`xiaotian / 123456`

---

## 一、运行项目
- GitHub 源码仓库：https://github.com/nian-xi-create/react-blog-system
- 克隆命令：`git clone https://github.com/nian-xi-create/react-blog-system.git``n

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
| 一、基础组件与页面结构 | Header / Footer / PostCard / ArchiveItem 组件拆分；`/`、`/auth`、`/post/:id`、`/archive`、`/about`、`/write`、`/edit/:id`、`*` 路由；Ant Design Layout 布局 |
| 二、状态管理与表单 | Ant Design Form 登录/注册，用户名、密码、昵称、邮箱规则校验；`AuthContext` 管理用户状态；localStorage 记住登录 |
| 三、文章列表与详情 | 文章卡片列表、关键字搜索、分类/标签筛选、排序、Pagination 分页；详情页展示正文、标签、作者、字数、上下篇导航 |
| 四、用户信息与归档 | “关于我”页展示并编辑个人资料、统计本人文章；归档页按年/月分组时间线展示，含分类占比与标签统计图表（Recharts） |
| 五、文章发布与编辑 | 写文章 / 编辑 / 删除；分类 + 最多 5 个标签；正文编辑与预览切换；仅作者或管理员可编辑删除 |
| 六、路由守卫与权限 | `PrivateRoute` 保护归档、关于我、写文章、编辑页；未登录跳转登录页并通过 `state.from` 记录来源，登录后跳回；管理员角色标识与权限判断 |
| 七、项目文档 | 本 README + 课程设计报告 |

### 额外加分项

- **响应式设计**：`Grid.useBreakpoint` 判断断点，小屏收起为抽屉菜单，卡片列表自适应列数
- **暗色主题**：`ThemeContext` + Ant Design `darkAlgorithm`，主题写入 localStorage
- **图表统计**：归档页使用 Recharts 展示分类占比、标签分布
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
│  │  ├─ blogApi.js          # 接口层：request / 文章 / 用户 共 8 个函数
│  │  └─ mockData.js         # 默认演示数据、分类常量、资料模板
│  ├─ components/
│  │  ├─ Header/             # 页眉：导航、主题切换、数据来源标识
│  │  ├─ Footer/
│  │  ├─ PostCard/           # 文章卡片
│  │  ├─ ArchiveItem/        # 归档条目
│  │  └─ PrivateRoute.jsx    # 路由守卫
│  ├─ context/
│  │  ├─ AuthContext.jsx     # 登录、注册、资料更新、退出
│  │  ├─ PostsContext.jsx    # 文章增删改查 + 云端同步
│  │  └─ ThemeContext.jsx    # 深浅主题
│  ├─ pages/
│  │  ├─ Home/               # 首页：搜索、筛选、分页
│  │  ├─ Auth/               # 登录 / 注册
│  │  ├─ PostDetail/         # 文章详情
│  │  ├─ Archive/            # 归档 + 图表
│  │  ├─ About/              # 个人中心
│  │  ├─ WritePost/          # 写文章 / 编辑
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
| updateUser | PUT | `/users/:id` |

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
```

---

## 六、部署上线

**线上访问地址**：https://graceful-bavarois-02b51f.netlify.app



本项目使用 Vite，`npm run build` 产物目录是 **dist**。路由为 `BrowserRouter`，托管平台需配置 **SPA 路由回退**。

### 方式一：Netlify（推荐，大陆可直接访问）

1. 本地执行 `npm run build`（`public/_redirects` 会自动拷进 `dist`，保证刷新子页面 404 问题不出现）。
2. 打开 https://app.netlify.com/drop ，登录后把整个 `dist` 文件夹拖进去。
3. 获得 `xxx.netlify.app` 正式网址，绑定在账号下永久有效。

### 方式二：Cloudflare Workers（用本目录的 wrangler.jsonc）

注意：Workers 自带 `not_found_handling: "single-page-application"`，与 Netlify 的 `public/_redirects` 冲突，
上传 Workers 前请先删除 `dist/_redirects`（或临时移走 `public/_redirects` 再 build）。

```bash
npx wrangler login    # 或 npx wrangler login --device（验证码登录，不依赖本地回调）
npx wrangler deploy  # 输出 xxx.workers.dev 网址
```

> `workers.dev` 域名在中国大陆直连可能超时，交作业给老师访问建议优先用 Netlify。

---

## 七、说明

- 本项目为课程设计作品，用户密码以明文保存在 mockAPI 中，仅用于课堂模拟登录，不具备生产级安全性。
- 数据策略：**读**失败时回退本地缓存（页眉显示“本地数据”）；**写**失败时直接报错、不写本地，避免出现“提示发布成功但刷新后文章消失”“删掉的文章又回来”的数据错乱。
- 云端资源建好但还没有数据时，页面保留本地示例数据并给出提示，不会突然变成空白页。


