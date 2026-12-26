/**
 * localStorage 持久化工具
 * ------------------------------------------------------------
 * 把“后端接口”的职责集中到这里，页面组件只关心数据本身。
 * 所有 key 统一加 blog_ 前缀，避免和同域下其他项目冲突。
 */
import {
  defaultAboutInfoTemplate,
  defaultPosts,
  defaultUsers,
} from '../api/mockData';

const KEYS = {
  users: 'blog_users',
  posts: 'blog_posts',
  currentUser: 'blog_current_user',
  theme: 'blog_theme',
  about: 'blog_about_',
};

/** 安全读取 JSON，解析失败时返回默认值 */
function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.warn(`读取 ${key} 失败，已使用默认数据`, error);
    return fallback;
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

/** 首次进入时写入 Mock 数据；已有数据则保留用户修改 */
export function initStorage() {
  if (!localStorage.getItem(KEYS.users)) {
    writeJSON(KEYS.users, defaultUsers);
  }
  if (!localStorage.getItem(KEYS.posts)) {
    writeJSON(KEYS.posts, defaultPosts);
  }
}

/* ------------------------------ 用户 ------------------------------ */
export function getUsers() {
  initStorage();
  return readJSON(KEYS.users, defaultUsers);
}

export function saveUsers(users) {
  writeJSON(KEYS.users, users);
}

/* ------------------------------ 文章 ------------------------------ */
export function getPosts() {
  initStorage();
  return readJSON(KEYS.posts, defaultPosts);
}

export function savePosts(posts) {
  writeJSON(KEYS.posts, posts);
}

/* ---------------------------- 当前登录用户 ---------------------------- */
export function getCurrentUser() {
  return readJSON(KEYS.currentUser, null);
}

export function saveCurrentUser(user) {
  if (user) {
    writeJSON(KEYS.currentUser, user);
  } else {
    localStorage.removeItem(KEYS.currentUser);
  }
}

/* ---------------------------- 个人资料 ---------------------------- */
/** 读取某个用户的个人资料，缺失字段用模板补齐 */
export function getAboutInfo(username) {
  const saved = readJSON(`${KEYS.about}${username}`, {});
  return { ...defaultAboutInfoTemplate, ...saved };
}

export function saveAboutInfo(username, info) {
  writeJSON(`${KEYS.about}${username}`, info);
}

/* ------------------------------ 主题 ------------------------------ */
export function getThemeMode() {
  return localStorage.getItem(KEYS.theme) || 'light';
}

export function saveThemeMode(mode) {
  localStorage.setItem(KEYS.theme, mode);
}

/* --------------------------- 重置演示数据 --------------------------- */
/** 供“恢复默认数据”按钮使用，方便答辩时重新演示 */
export function resetMockData() {
  localStorage.removeItem(KEYS.users);
  localStorage.removeItem(KEYS.posts);
  localStorage.removeItem(KEYS.currentUser);
  localStorage.removeItem(KEYS.theme);
  Object.keys(localStorage)
    .filter((key) => key.startsWith(KEYS.about))
    .forEach((key) => localStorage.removeItem(key));
  initStorage();
}
