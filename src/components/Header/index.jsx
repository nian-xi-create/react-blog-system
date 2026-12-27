/**
 * 页眉组件
 * ------------------------------------------------------------
 * 桌面端使用横向 Menu，移动端收起为抽屉菜单；
 * 右侧根据登录状态显示“登录/注册”或用户下拉菜单、主题切换开关。
 */
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  App as AntApp,
  Avatar,
  Button,
  Drawer,
  Dropdown,
  Grid,
  Layout,
  Menu,
  Space,
  Switch,
  Tag,
  Tooltip,
} from 'antd';
import {
  CloudSyncOutlined,
  EditOutlined,
  FolderOpenOutlined,
  HomeOutlined,
  LogoutOutlined,
  MenuOutlined,
  ReadOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../context/AuthContext';
import { usePosts } from '../../context/PostsContext';
import { useTheme } from '../../context/ThemeContext';
import { getAvatarText } from '../../utils/format';
import './index.css';

const { Header: AntHeader } = Layout;

// 主导航配置，桌面 Menu 和移动端 Menu 共用
const navItems = [
  { key: '/', icon: <HomeOutlined />, label: '首页' },
  { key: '/archive', icon: <FolderOpenOutlined />, label: '归档' },
  { key: '/write', icon: <EditOutlined />, label: '写文章' },
  { key: '/about', icon: <UserOutlined />, label: '关于我' },
];

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const screens = Grid.useBreakpoint();
  const { user, isLoggedIn, isAdmin, logout } = useAuth();
  const { dataSource, loading: postsLoading, errorMessage } = usePosts();
  const { isDark, toggleMode } = useTheme();
  const { message } = AntApp.useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // 小屏幕（lg 以下）显示抽屉菜单
  const isMobile = !screens.lg;

  /** 根据当前路径计算高亮的导航项 */
  const getSelectedKey = () => {
    const { pathname } = location;
    if (pathname === '/' || pathname.startsWith('/post')) return '/';
    if (pathname.startsWith('/write') || pathname.startsWith('/edit')) {
      return '/write';
    }
    return pathname;
  };

  const handleNavClick = ({ key }) => {
    navigate(key);
    setDrawerOpen(false);
  };

  /** 用户下拉菜单：个人中心、写文章、用户管理（仅管理员）、退出登录 */
  const userMenuItems = [
    {
      key: 'about',
      icon: <UserOutlined />,
      label: '个人中心',
    },
    {
      key: 'write',
      icon: <EditOutlined />,
      label: '写文章',
    },
    ...(isAdmin
      ? [
          {
            key: 'admin-users',
            icon: <TeamOutlined />,
            label: '用户管理',
          },
        ]
      : []),
    { type: 'divider' },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      danger: true,
    },
  ];

  const handleUserMenuClick = ({ key }) => {
    if (key === 'about') navigate('/about');
    if (key === 'write') navigate('/write');
    if (key === 'admin-users') navigate('/admin/users');
    if (key === 'logout') {
      logout();
      message.success('已退出登录');
      navigate('/');
    }
  };

  /** 头像：有图片用图片，没有则用昵称首字 */
  const userAvatar = (
    <Avatar
      src={user?.avatar || undefined}
      style={{ backgroundColor: '#1677ff', verticalAlign: 'middle' }}
    >
      {getAvatarText(user?.nickname || user?.username)}
    </Avatar>
  );

  return (
    <AntHeader className="site-header">
      <div className="header-inner">
        {/* 左侧：Logo */}
        <Link to="/" className="brand">
          <span className="brand-mark">
            <ReadOutlined />
          </span>
          <span className="brand-text">
            <strong>My Blog</strong>
            <small>记录代码与生活</small>
          </span>
        </Link>

        {/* 中间：桌面端导航 */}
        {!isMobile && (
          <Menu
            mode="horizontal"
            selectedKeys={[getSelectedKey()]}
            items={navItems}
            onClick={handleNavClick}
            className="header-menu"
          />
        )}

        {/* 右侧：数据来源 + 主题切换 + 登录状态 */}
        <div className="header-actions">
          {!isMobile && (
            <Tooltip
              title={
                dataSource === 'cloud'
                  ? '文章数据来自 mockAPI 云端接口'
                  : errorMessage
                    ? `本地数据：${errorMessage}`
                    : '云端接口暂不可用，当前使用本地缓存数据'
              }
            >
              <Tag
                className="sync-tag"
                color={dataSource === 'cloud' ? 'green' : 'orange'}
                icon={<CloudSyncOutlined spin={postsLoading} />}
              >
                {postsLoading
                  ? '同步中'
                  : dataSource === 'cloud'
                    ? '云端数据'
                    : '本地数据'}
              </Tag>
            </Tooltip>
          )}

          <Switch
            checked={isDark}
            onChange={toggleMode}
            checkedChildren="🌙"
            unCheckedChildren="☀️"
            aria-label="切换暗色主题"
          />

          {isLoggedIn ? (
            <Dropdown
              menu={{ items: userMenuItems, onClick: handleUserMenuClick }}
              placement="bottomRight"
              trigger={['click']}
            >
              <button type="button" className="user-trigger">
                {userAvatar}
                <span className="user-name">{user.nickname || user.username}</span>
                {user.role === 'admin' && (
                  <Tag color="gold" className="role-tag">
                    管理员
                  </Tag>
                )}
              </button>
            </Dropdown>
          ) : (
            <Space size={8} className="header-auth-actions">
              <Button type="text" onClick={() => navigate('/auth')}>
                登录
              </Button>
              <Button
                type="primary"
                onClick={() => navigate('/auth', { state: { tab: 'register' } })}
              >
                注册
              </Button>
            </Space>
          )}

          {/* 移动端汉堡按钮 */}
          {isMobile && (
            <Button
              type="text"
              icon={<MenuOutlined />}
              onClick={() => setDrawerOpen(true)}
              aria-label="打开菜单"
            />
          )}
        </div>
      </div>

      {/* 移动端抽屉菜单 */}
      <Drawer
        title="导航菜单"
        placement="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={260}
      >
        <Menu
          mode="inline"
          selectedKeys={[getSelectedKey()]}
          items={navItems}
          onClick={handleNavClick}
        />
        <div className="drawer-user">
          {isLoggedIn ? (
            <Space direction="vertical" style={{ width: '100%' }}>
              <Space>
                {userAvatar}
                <span>{user.nickname || user.username}</span>
              </Space>
              <Button
                block
                icon={<UserOutlined />}
                onClick={() => {
                  navigate('/about');
                  setDrawerOpen(false);
                }}
              >
                个人中心
              </Button>
              {isAdmin && (
                <Button
                  block
                  icon={<TeamOutlined />}
                  onClick={() => {
                    navigate('/admin/users');
                    setDrawerOpen(false);
                  }}
                >
                  用户管理
                </Button>
              )}
              <Button
                block
                danger
                icon={<LogoutOutlined />}
                onClick={() => {
                  logout();
                  setDrawerOpen(false);
                  message.success('已退出登录');
                  navigate('/');
                }}
              >
                退出登录
              </Button>
            </Space>
          ) : (
            <Button
              block
              type="primary"
              onClick={() => {
                navigate('/auth');
                setDrawerOpen(false);
              }}
            >
              登录 / 注册
            </Button>
          )}
        </div>
      </Drawer>
    </AntHeader>
  );
}
