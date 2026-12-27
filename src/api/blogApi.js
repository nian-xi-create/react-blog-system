/**
 * 接口层：mockAPI 云端数据（阶段三、五的数据来源）
 * ------------------------------------------------------------
 * 页面组件不直接写 fetch，所有网络请求都集中在这里：
 *   request    —— 统一拼接地址、检查 HTTP 状态、解析 JSON
 *   fetchPosts / createPost / updatePost / deletePost  —— 文章增删改查
 *   fetchUsers / createUser / updateUser / deleteUser  —— 用户注册、资料更新与管理员删除账号
 *
 * 另外提供 normalizePost / normalizeUser 两个转换函数：
 * mockAPI 自动生成的记录可能缺少字段、tags 可能是字符串、日期可能是 ISO 格式，
 * 统一转换后再交给页面，组件里就不用到处写兼容逻辑。
 */
import { formatDateTime } from '../utils/format.js';

/** 项目根地址：来自自己 mockAPI 控制台，末尾不要加 / */
export const API_BASE_URL =
  'https://6b1f8fdd1cafc5cf6f03d205.mockapi.io';

/** 单次请求最长等待时间，避免网络异常时页面一直转圈 */
const REQUEST_TIMEOUT = 8000;

/**
 * 通用请求函数
 * @param {string} path 资源路径，例如 '/posts'
 * @param {object} options fetch 配置，例如 { method: 'POST', body: ... }
 */
export async function request(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
      signal: controller.signal,
    });

    if (!res.ok) {
      // 404 通常是资源还没在 mockAPI 里创建，提示得更具体一点
      if (res.status === 404) {
        throw new Error(`接口 404：请检查 mockAPI 是否已创建该资源（${path}）`);
      }
      throw new Error(`接口请求失败: ${res.status} ${res.statusText}`);
    }

    if (res.status === 204) return null;
    return await res.json();
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('接口请求超时，请检查网络后重试');
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

/* --------------------------- 数据格式转换 --------------------------- */

/** ISO 时间（mockAPI 的 createdAt）转成 YYYY-MM-DD HH:mm:ss */
function toBlogDate(value) {
  if (!value) return formatDateTime();
  const text = String(value);
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(text)) return text;

  const date = new Date(text);
  if (Number.isNaN(date.getTime())) return text.slice(0, 19).replace('T', ' ');
  return formatDateTime(date);
}

/** 把云端文章记录补齐成页面需要的结构 */
export function normalizePost(raw = {}) {
  let tags = raw.tags;
  if (!Array.isArray(tags)) {
    // 手工在 mockAPI 里填成 "React,接口练习" 也要能用
    tags = tags ? String(tags).split(/[,，]/).map((t) => t.trim()).filter(Boolean) : [];
  }

  return {
    id: String(raw.id ?? raw.postId ?? Date.now()),
    title: raw.title || '未命名文章',
    author: raw.author || '匿名',
    authorName: raw.authorName || raw.author || '匿名',
    date: toBlogDate(raw.date || raw.createdAt),
    category: raw.category || '未分类',
    tags,
    summary: raw.summary || '',
    content: raw.content || '',
    updatedAt: raw.updatedAt || '',
  };
}

/** 页面文章对象转成写入 mockAPI 的请求体（去掉本地 id，由服务端生成） */
export function toApiPost(post = {}) {
  const { id, ...rest } = post;
  return {
    title: rest.title,
    author: rest.author,
    authorName: rest.authorName,
    date: rest.date,
    category: rest.category,
    tags: Array.isArray(rest.tags) ? rest.tags : [],
    summary: rest.summary,
    content: rest.content,
    updatedAt: rest.updatedAt || '',
  };
}

/** 把云端用户记录拍平成页面使用的结构（个人资料从 aboutInfo 里取） */
export function normalizeUser(raw = {}) {
  const about =
    raw.aboutInfo && typeof raw.aboutInfo === 'object' ? raw.aboutInfo : {};

  return {
    id: String(raw.id ?? raw.username ?? ''),
    username: raw.username || '',
    password: raw.password || '',
    nickname: raw.nickname || about.name || raw.username || '未命名用户',
    role: raw.role || 'user',
    // 管理员可以禁用账号：disabled 为 true 时禁止登录
    disabled: raw.disabled === true,
    avatar: about.avatar || '',
    intro: about.intro || '',
    details: about.details || '',
    email: about.email || '',
    techStack: about.techStack || '',
    interests: about.interests || '',
    github: about.github || '#',
    linkedin: about.linkedin || '#',
    personalHomepage: about.personalHomepage || '#',
  };
}

/** 页面用户对象转成写入 mockAPI 的请求体（昵称和资料收进 aboutInfo） */
export function toApiUser(user = {}) {
  return {
    username: user.username,
    password: user.password,
    nickname: user.nickname,
    role: user.role || 'user',
    disabled: user.disabled === true,
    aboutInfo: {
      name: user.nickname || user.username,
      avatar: user.avatar || '',
      intro: user.intro || '',
      details: user.details || '',
      email: user.email || '',
      techStack: user.techStack || '',
      interests: user.interests || '',
      github: user.github || '#',
      linkedin: user.linkedin || '#',
      personalHomepage: user.personalHomepage || '#',
    },
  };
}

/* ------------------------------ 文章接口 ------------------------------ */

/** 读取全部文章：GET /posts */
export async function fetchPosts() {
  const list = await request('/posts');
  return (Array.isArray(list) ? list : []).map(normalizePost);
}

/** 新增文章：POST /posts，返回带云端 id 的新记录 */
export async function createPost(post) {
  const created = await request('/posts', {
    method: 'POST',
    body: JSON.stringify(toApiPost(post)),
  });
  return normalizePost(created);
}

/** 更新文章：PUT /posts/:id */
export async function updatePost(id, patch) {
  const updated = await request(`/posts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(toApiPost(patch)),
  });
  return normalizePost(updated);
}

/** 删除文章：DELETE /posts/:id */
export function deletePost(id) {
  return request(`/posts/${id}`, { method: 'DELETE' });
}

/* ------------------------------ 用户接口 ------------------------------ */

/** 读取全部用户：GET /users */
export async function fetchUsers() {
  const list = await request('/users');
  return (Array.isArray(list) ? list : []).map(normalizeUser);
}

/** 注册用户：POST /users */
export async function createUser(user) {
  const created = await request('/users', {
    method: 'POST',
    body: JSON.stringify(toApiUser(user)),
  });
  return normalizeUser(created);
}

/** 更新用户资料：PUT /users/:id */
export async function updateUser(id, user) {
  const updated = await request(`/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(toApiUser(user)),
  });
  return normalizeUser(updated);
}

/** 删除用户：DELETE /users/:id（仅管理员在用户管理页调用） */
export function deleteUser(id) {
  return request(`/users/${id}`, { method: 'DELETE' });
}
