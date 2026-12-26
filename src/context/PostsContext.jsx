/**
 * 全局文章状态（Context API）
 * ------------------------------------------------------------
 * 数据来源分两层：
 *   1. mockAPI 云端接口（blogApi.js）—— 真正的数据源，所有增删改都写回云端；
 *   2. localStorage 缓存 —— 首屏先用缓存渲染，接口成功后再用云端数据覆盖，
 *      接口不可用时（断网 / 资源未创建）自动降级为本地模式，保证演示不中断。
 *
 * 页面通过 usePosts() 拿到：posts、loading、dataSource、refreshPosts，
 * 以及 addPost / updatePost / deletePost / getPostById。
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  createPost as apiCreatePost,
  deletePost as apiDeletePost,
  fetchPosts,
  updatePost as apiUpdatePost,
} from '../api/blogApi';
import { getPosts, savePosts } from '../utils/storage';

const PostsContext = createContext(null);

/** 按时间倒序：最新的文章排在最前面 */
function sortByDate(list) {
  return [...list].sort((a, b) =>
    String(b.date || '').localeCompare(String(a.date || '')),
  );
}

export function PostsProvider({ children }) {
  const [posts, setPosts] = useState(() => sortByDate(getPosts()));
  const [loading, setLoading] = useState(true);
  // 'cloud' = 正在使用 mockAPI；'local' = 接口不可用，使用本地缓存
  const [dataSource, setDataSource] = useState('local');
  const [errorMessage, setErrorMessage] = useState('');

  /** 统一更新内存状态与本地缓存 */
  const persist = useCallback((nextPosts) => {
    const sorted = sortByDate(nextPosts);
    setPosts(sorted);
    savePosts(sorted);
    return sorted;
  }, []);

  /** 从 mockAPI 拉取文章；失败时保留本地缓存 */
  const refreshPosts = useCallback(async () => {
    setLoading(true);
    try {
      const cloudPosts = await fetchPosts();

      // 云端资源建好但还没灌数据时，不要用空数组覆盖本地示例数据，
      // 否则首页会突然空白，看起来像页面崩了
      if (cloudPosts.length === 0 && posts.length > 0) {
        setDataSource('local');
        setErrorMessage('云端文章库为空，当前展示本地示例数据');
        return { ok: true, count: 0, empty: true };
      }

      setDataSource('cloud');
      setErrorMessage('');
      persist(cloudPosts);
      return { ok: true, count: cloudPosts.length };
    } catch (error) {
      setDataSource('local');
      setErrorMessage(error.message);
      console.warn('文章接口不可用，已切换到本地数据：', error.message);
      return { ok: false, message: error.message };
    } finally {
      setLoading(false);
    }
  }, [persist, posts.length]);

  /** 首次进入自动同步云端数据 */
  useEffect(() => {
    refreshPosts();
  }, [refreshPosts]);

  /** 新增文章：先写云端，成功后用服务端返回的记录替换本地临时对象 */
  const addPost = useCallback(
    async (post) => {
      try {
        const created = await apiCreatePost(post);
        persist([created, ...posts]);
        setDataSource('cloud');
        return { ok: true, post: created, message: '文章已发布到云端' };
      } catch (error) {
        // 写失败就如实报错，不做“本地伪成功”，避免刷新后文章消失
        setDataSource('local');
        const hint =
          error.message.includes('404')
            ? '云端 posts 资源还没创建，请先在 mockAPI 建好资源再发布'
            : error.message;
        return { ok: false, message: `发布失败：${hint}` };
      }
    },
    [posts, persist],
  );

  /** 修改文章（只更新传入的字段） */
  const updatePost = useCallback(
    async (id, patch) => {
      const current = posts.find((item) => item.id === id);
      if (!current) return { ok: false, message: '文章不存在' };

      const merged = { ...current, ...patch };
      try {
        const updated = await apiUpdatePost(id, merged);
        persist(posts.map((item) => (item.id === id ? updated : item)));
        setDataSource('cloud');
        return { ok: true, post: updated, message: '文章已更新到云端' };
      } catch (error) {
        setDataSource('local');
        return { ok: false, message: `保存失败：${error.message}` };
      }
    },
    [posts, persist],
  );

  /** 删除文章 */
  const deletePost = useCallback(
    async (id) => {
      try {
        await apiDeletePost(id);
        persist(posts.filter((item) => item.id !== id));
        setDataSource('cloud');
        return { ok: true, message: '文章已从云端删除' };
      } catch (error) {
        // 删除失败时不再本地删除，否则刷新后云端文章又“诈尸”回来
        setDataSource('local');
        return { ok: false, message: `删除失败：${error.message}` };
      }
    },
    [posts, persist],
  );

  /** 按 id 查询单篇文章 */
  const getPostById = useCallback(
    (id) => posts.find((item) => String(item.id) === String(id)),
    [posts],
  );

  const value = useMemo(
    () => ({
      posts,
      loading,
      dataSource,
      errorMessage,
      refreshPosts,
      addPost,
      updatePost,
      deletePost,
      getPostById,
    }),
    [
      posts,
      loading,
      dataSource,
      errorMessage,
      refreshPosts,
      addPost,
      updatePost,
      deletePost,
      getPostById,
    ],
  );

  return (
    <PostsContext.Provider value={value}>{children}</PostsContext.Provider>
  );
}

export function usePosts() {
  const context = useContext(PostsContext);
  if (!context) {
    throw new Error('usePosts 必须在 PostsProvider 内部使用');
  }
  return context;
}
