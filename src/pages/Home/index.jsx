/**
 * 首页：文章列表 + 搜索 + 分类/标签筛选 + 分页
 * ------------------------------------------------------------
 * 对应阶段三“文章列表”和加分项“搜索优化”。
 */
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Col,
  Empty,
  Input,
  Pagination,
  Row,
  Select,
  Space,
  Typography,
} from 'antd';
import {
  AppstoreOutlined,
  EditOutlined,
  FileTextOutlined,
  FireOutlined,
  FolderOpenOutlined,
  ReloadOutlined,
  TagsOutlined,
} from '@ant-design/icons';
import PostCard from '../../components/PostCard';
import { useAuth } from '../../context/AuthContext';
import { usePosts } from '../../context/PostsContext';
import './index.css';

const { Title, Paragraph } = Typography;
const PAGE_SIZE = 6;
// 默认演示账号：与未登录游客一样查看全站公共文章；其他新注册账号默认进入个人专属空间
const DEFAULT_ACCOUNTS = ['admin', 'pigstar', 'xiaotian'];

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { posts } = usePosts();

  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('all');
  const [tag, setTag] = useState('all');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  // 新注册账号的空间视图：personal = 只看我的文章，all = 浏览全站公共文章
  const [spaceView, setSpaceView] = useState('personal');

  const isDefaultAccount = !user || DEFAULT_ACCOUNTS.includes((user.username || '').toLowerCase());
  // 新注册账号默认处于个人专属空间
  const isFreshSpace = Boolean(user) && !isDefaultAccount && spaceView === 'personal';

  const scopePosts = useMemo(
    () => (isFreshSpace ? posts.filter((post) => post.author === user.username) : posts),
    [isFreshSpace, posts, user],
  );

  // 切换登录账号时重置筛选条件，避免旧筛选把新账号的文章隐藏掉
  useEffect(() => {
    setKeyword('');
    setCategory('all');
    setTag('all');
    setSort('newest');
    setPage(1);
    setSpaceView('personal');
  }, [user?.username]);

  // 分类选项（含每个分类的文章数量，用于快捷胶囊）
  const categoryOptions = useMemo(
    () => [
      { value: 'all', label: '全部', count: scopePosts.length },
      ...[...new Set(scopePosts.map((post) => post.category))].map((item) => ({
        value: item,
        label: item,
        count: scopePosts.filter((post) => post.category === item).length,
      })),
    ],
    [scopePosts],
  );

  const tagOptions = useMemo(
    () => [
      { value: 'all', label: '全部标签' },
      ...[...new Set(scopePosts.flatMap((post) => post.tags || []))]
        .sort()
        .map((item) => ({ value: item, label: `# ${item}` })),
    ],
    [scopePosts],
  );

  // 筛选 + 排序，使用 useMemo 避免每次渲染重复计算
  const filteredPosts = useMemo(() => {
    const keywordLower = keyword.trim().toLowerCase();

    const result = scopePosts.filter((post) => {
      if (category !== 'all' && post.category !== category) return false;
      if (tag !== 'all' && !(post.tags || []).includes(tag)) return false;
      if (!keywordLower) return true;

      const searchText = [
        post.title,
        post.summary,
        post.content,
        post.category,
        ...(post.tags || []),
      ]
        .join(' ')
        .toLowerCase();

      return searchText.includes(keywordLower);
    });

    return result.sort((a, b) =>
      sort === 'newest'
        ? b.date.localeCompare(a.date)
        : a.date.localeCompare(b.date),
    );
  }, [scopePosts, keyword, category, tag, sort]);

  // 筛选条件变化时回到第一页
  useEffect(() => {
    setPage(1);
  }, [keyword, category, tag, sort, spaceView]);

  // 数据变少时防止页码越界
  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE));
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const visiblePosts = filteredPosts.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  const tagCount = new Set(scopePosts.flatMap((post) => post.tags || [])).size;
  const hasFilter = Boolean(keyword.trim()) || category !== 'all' || tag !== 'all';

  const clearFilters = () => {
    setKeyword('');
    setCategory('all');
    setTag('all');
    setSort('newest');
  };

  return (
    <div className="home-page">
      {/* 顶部欢迎区 */}
      <section className="home-hero">
        <div className="hero-orb hero-orb-one" />
        <div className="hero-orb hero-orb-two" />
        <div className="home-hero-inner">
          <div className="hero-badge">
            <span className="hero-badge-dot" />
            {isFreshSpace ? 'MY PERSONAL SPACE · 全新专属空间' : 'WELCOME TO MY BLOG · 记录与分享'}
          </div>
          <Title level={1} className="hero-title">
            {isFreshSpace ? `${user.nickname || user.username} 的博客空间` : '记录代码，也记录生活'}
          </Title>
          <Paragraph className="hero-desc">
            {isFreshSpace
              ? '这是一个全新的账号空间，这里默认只展示你本人发布的文章。点击「写一篇文章」发布你的第一篇作品吧！'
              : user
                ? `${user.nickname || user.username}，欢迎回来。今天也写点什么吧。在这里整理学习笔记，分享踩坑经验。`
                : '一个用 React + Ant Design 搭建的个人博客。在这里读文章、写文章，也记录学习和生活的碎片。'}
          </Paragraph>

          <Space size={12} wrap className="hero-actions">
            <Button
              type="primary"
              size="large"
              icon={<EditOutlined />}
              className="hero-primary-btn"
              onClick={() => navigate('/write')}
            >
              写一篇文章
            </Button>
            <Button
              size="large"
              icon={<FolderOpenOutlined />}
              className="hero-secondary-btn"
              onClick={() => navigate('/archive')}
            >
              浏览归档
            </Button>
          </Space>

          <div className="hero-stats">
            <div className="hero-stat">
              <span className="hero-stat-icon"><FileTextOutlined /></span>
              <div className="hero-stat-text">
                <strong>{scopePosts.length}</strong>
                <span>{isFreshSpace ? '篇我的文章' : '篇文章'}</span>
              </div>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-icon icon-purple"><AppstoreOutlined /></span>
              <div className="hero-stat-text">
                <strong>{categoryOptions.length - 1}</strong>
                <span>个分类</span>
              </div>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-icon icon-teal"><TagsOutlined /></span>
              <div className="hero-stat-text">
                <strong>{tagCount}</strong>
                <span>个标签</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 筛选与文章列表 */}
      <section className="home-list">
        <div className="section-head">
          <div className="section-title-left">
            <span className="section-accent-bar" />
            <div>
              <h2 className="section-title">
                <FireOutlined className="section-icon" /> {isFreshSpace ? '我的文章' : '最新文章'}
              </h2>
              <p className="section-subtitle">
                {isFreshSpace
                  ? '全新账号从这里开始，只展示你本人发布的文章'
                  : '精选前端技术与日常思考，欢迎交流'}
              </p>
            </div>
          </div>
          <Space size={10} wrap>
            {user && !isDefaultAccount && (
              <Space.Compact>
                <Button
                  type={spaceView === 'personal' ? 'primary' : 'default'}
                  onClick={() => setSpaceView('personal')}
                >
                  我的空间
                </Button>
                <Button
                  type={spaceView === 'all' ? 'primary' : 'default'}
                  onClick={() => setSpaceView('all')}
                >
                  全站公共文章
                </Button>
              </Space.Compact>
            )}
            <span className="result-count-pill">共 {filteredPosts.length} 篇</span>
          </Space>
        </div>

        <div className="toolbar-panel">
          <div className="home-toolbar">
            <Input.Search
              placeholder="搜索标题、摘要、正文或标签"
              allowClear
              enterButton="搜索"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              onSearch={(value) => setKeyword(value)}
              className="toolbar-search"
            />
            <Select
              value={tag}
              onChange={setTag}
              options={tagOptions}
              className="toolbar-select"
              aria-label="按标签筛选"
              suffixIcon={<TagsOutlined />}
            />
            <Select
              value={sort}
              onChange={setSort}
              className="toolbar-select toolbar-sort"
              aria-label="排序方式"
              options={[
                { value: 'newest', label: '最新发布' },
                { value: 'oldest', label: '最早发布' },
              ]}
            />
          </div>

          <div className="category-bar">
            <span className="category-bar-label">分类浏览</span>
            <div className="category-chips">
              {categoryOptions.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={`category-chip${category === item.value ? ' chip-active' : ''}`}
                  aria-pressed={category === item.value}
                  onClick={() => setCategory(item.value)}
                >
                  <span>{item.label}</span>
                  <em>{item.count}</em>
                </button>
              ))}
            </div>
            {hasFilter && (
              <Button
                type="link"
                size="small"
                icon={<ReloadOutlined />}
                className="reset-filter-btn"
                onClick={clearFilters}
              >
                重置筛选
              </Button>
            )}
          </div>
        </div>

        {visiblePosts.length > 0 ? (
          <>
            <Row gutter={[24, 24]} className="home-grid">
              {visiblePosts.map((post) => (
                <Col key={post.id} xs={24} sm={12} lg={8}>
                  <PostCard post={post} />
                </Col>
              ))}
            </Row>

            <div className="home-pagination">
              <Pagination
                current={page}
                pageSize={PAGE_SIZE}
                total={filteredPosts.length}
                onChange={setPage}
                showSizeChanger={false}
                showTotal={(total) => `共 ${total} 篇文章`}
              />
            </div>
          </>
        ) : (
          isFreshSpace && !hasFilter ? (
            <Empty
              className="home-empty"
              description={
                <span>
                  欢迎加入博客！这是一个全新的账号，还没有发布过文章。
                  <br />
                  写下你的第一篇博客，或者去浏览全站的公共文章。
                </span>
              }
            >
              <Space size={12} wrap>
                <Button type="primary" icon={<EditOutlined />} onClick={() => navigate('/write')}>
                  写第一篇文章
                </Button>
                <Button onClick={() => setSpaceView('all')}>浏览全站公共文章</Button>
              </Space>
            </Empty>
          ) : (
            <Empty
              className="home-empty"
              description={
                <span>
                  没有找到符合条件的文章，
                  <br />
                  换个关键词试试，或者清除筛选条件。
                </span>
              }
            >
              <Button type="primary" onClick={clearFilters}>
                清除筛选
              </Button>
            </Empty>
          )
        )}
      </section>
    </div>
  );
}
