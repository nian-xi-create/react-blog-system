/**
 * 全局用户状态（Context API）
 * ------------------------------------------------------------
 * 用户数据同样以 mockAPI 为准：
 *   登录   —— 在用户列表里按用户名 + 密码校验（课堂模拟登录，不做加密）
 *   注册   —— POST /users 写入云端，成功后自动登录
 *   改资料 —— PUT /users/:id 更新 aboutInfo
 *
 * 接口不可用时降级为本地模式（localStorage），保证断网也能演示。
 * 演示账号（admin / pigStar）始终保留，避免云端用户表为空时无法登录。
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { defaultAboutInfoTemplate, defaultUsers } from '../api/mockData';
import {
  createUser as apiCreateUser,
  fetchUsers,
  updateUser as apiUpdateUser,
} from '../api/blogApi';
import {
  getCurrentUser,
  getUsers,
  saveCurrentUser,
  saveUsers,
} from '../utils/storage';

const AuthContext = createContext(null);

/** 去掉密码，避免把敏感字段放进全局状态和 localStorage */
function toSafeUser(user) {
  const safe = { ...user };
  delete safe.password;
  return safe;
}

/** 云端用户 + 本地演示账号合并（同名时以云端为准） */
function mergeUsers(localUsers, cloudUsers) {
  const map = new Map();
  [...defaultUsers, ...localUsers, ...cloudUsers].forEach((item) => {
    if (!item?.username) return;
    const key = item.username.toLowerCase();
    // 后面的会覆盖前面的：cloud 在最后，所以云端数据优先
    map.set(key, { ...map.get(key), ...item });
  });
  return [...map.values()];
}

export function AuthProvider({ children }) {
  // 初始值直接从 localStorage 读取，实现“记住登录状态”
  const [user, setUser] = useState(() => getCurrentUser());
  const [users, setUsers] = useState(() => mergeUsers(getUsers(), []));
  const [loading, setLoading] = useState(true);
  const [dataSource, setDataSource] = useState('local');

  // 用 ref 保存最新用户列表，避免旧闭包读到过期数据
  const usersRef = useRef(users);
  usersRef.current = users;

  /** 拉取云端用户列表 */
  const refreshUsers = useCallback(async () => {
    setLoading(true);
    try {
      const cloudUsers = await fetchUsers();
      const merged = mergeUsers(getUsers(), cloudUsers);
      setUsers(merged);
      saveUsers(merged);
      setDataSource('cloud');
      return { ok: true, count: cloudUsers.length };
    } catch (error) {
      console.warn('用户接口不可用，已切换到本地数据：', error.message);
      setDataSource('local');
      return { ok: false, message: error.message };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUsers();
  }, [refreshUsers]);

  /** 登录：校验用户名和密码（不区分用户名大小写） */
  const login = useCallback((username, password) => {
    const target = usersRef.current.find(
      (item) =>
        item.username.toLowerCase() === username.trim().toLowerCase(),
    );

    if (!target) {
      return { ok: false, message: '用户名不存在，请先注册' };
    }
    if (target.password !== password) {
      return { ok: false, message: '密码错误，请重新输入' };
    }

    const safeUser = toSafeUser(target);
    setUser(safeUser);
    saveCurrentUser(safeUser);
    return { ok: true, user: safeUser };
  }, []);

  /** 注册：先写云端，失败则写本地；两种情况都自动登录 */
  const register = useCallback(
    async (values) => {
      const username = values.username.trim();
      const exists = usersRef.current.some(
        (item) => item.username.toLowerCase() === username.toLowerCase(),
      );
      if (exists) {
        return { ok: false, message: '该用户名已被注册，请换一个' };
      }

      const newUser = {
        ...defaultAboutInfoTemplate,
        username,
        password: values.password,
        nickname: values.nickname.trim(),
        role: 'user',
        // 模板默认值在前，注册信息在后覆盖
        name: values.nickname.trim(),
        email: values.email || defaultAboutInfoTemplate.email,
      };

      let savedUser = newUser;
      let offline = false;
      try {
        savedUser = await apiCreateUser(newUser);
        setDataSource('cloud');
      } catch (error) {
        offline = true;
        savedUser = { ...newUser, id: `u_${Date.now()}` };
        setDataSource('local');
        console.warn('注册写入云端失败，已保存到本地：', error.message);
      }

      const nextUsers = mergeUsers(usersRef.current, [savedUser]);
      setUsers(nextUsers);
      saveUsers(nextUsers);

      const safeUser = toSafeUser(savedUser);
      setUser(safeUser);
      saveCurrentUser(safeUser);
      return {
        ok: true,
        user: safeUser,
        offline,
        message: offline ? '云端不可用，账号已保存在本地' : '账号已保存到云端',
      };
    },
    [],
  );

  /** 退出登录：清空内存状态和本地缓存 */
  const logout = useCallback(() => {
    setUser(null);
    saveCurrentUser(null);
  }, []);

  /** 修改个人资料：同步更新云端用户表、本地缓存和当前登录用户 */
  const updateProfile = useCallback(
    async (patch) => {
      if (!user) return { ok: false, message: '请先登录' };

      const merged = { ...user, ...patch };
      const nextUsers = users.filter((item) =>
        item.username === user.username ? { ...item, ...patch } : item,
      );

      let offline = false;
      try {
        if (user.id) {
          await apiUpdateUser(user.id, merged);
          setDataSource('cloud');
        }
      } catch (error) {
        offline = true;
        setDataSource('local');
        console.warn('资料更新写入云端失败，已保存到本地：', error.message);
      }

      setUsers(nextUsers);
      saveUsers(nextUsers);

      const nextUser = toSafeUser(merged);
      setUser(nextUser);
      saveCurrentUser(nextUser);
      return {
        ok: true,
        offline,
        message: offline ? '云端不可用，资料已保存到本地' : '个人资料已保存到云端',
      };
    },
    [user, users],
  );

  const value = useMemo(
    () => ({
      user,
      users,
      loading,
      dataSource,
      isLoggedIn: Boolean(user),
      isAdmin: user?.role === 'admin',
      refreshUsers,
      login,
      register,
      logout,
      updateProfile,
    }),
    [
      user,
      users,
      loading,
      dataSource,
      refreshUsers,
      login,
      register,
      logout,
      updateProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** 自定义 Hook：在组件中读取用户状态 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth 必须在 AuthProvider 内部使用');
  }
  return context;
}
