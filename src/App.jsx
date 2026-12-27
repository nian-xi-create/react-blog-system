/**
 * 根组件
 * ------------------------------------------------------------
 * 负责整体布局、主题配置和路由表。
 * 需要登录的页面统一用 PrivateRoute 包裹。
 */
import { useEffect } from 'react';
import {
  App as AntApp,
  ConfigProvider,
  Layout,
  theme as antdTheme,
} from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import PrivateRoute from './components/PrivateRoute';
import Home from './pages/Home';
import Auth from './pages/Auth';
import PostDetail from './pages/PostDetail';
import Archive from './pages/Archive';
import About from './pages/About';
import WritePost from './pages/WritePost';
import AdminUsers from './pages/AdminUsers';
import NotFound from './pages/NotFound';
import { useTheme } from './context/ThemeContext';
import './App.css';

/** 路由切换时回到页面顶部 */
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  return null;
}

export default function App() {
  const { isDark } = useTheme();

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 8,
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif",
        },
      }}
    >
      <AntApp>
        <ScrollToTop />
        <Layout className="app-layout">
          <Header />

          <Layout.Content className="app-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/post/:id" element={<PostDetail />} />

              {/* 需要登录才能访问的页面 */}
              <Route
                path="/archive"
                element={
                  <PrivateRoute>
                    <Archive />
                  </PrivateRoute>
                }
              />
              <Route
                path="/about"
                element={
                  <PrivateRoute>
                    <About />
                  </PrivateRoute>
                }
              />
              <Route
                path="/write"
                element={
                  <PrivateRoute>
                    <WritePost />
                  </PrivateRoute>
                }
              />
              <Route
                path="/edit/:id"
                element={
                  <PrivateRoute>
                    <WritePost />
                  </PrivateRoute>
                }
              />
              {/* 用户管理：仅管理员可访问，页面内再做角色校验 */}
              <Route
                path="/admin/users"
                element={
                  <PrivateRoute>
                    <AdminUsers />
                  </PrivateRoute>
                }
              />

              {/* 404 页面同样用 PrivateRoute 包裹（阶段六要求） */}
              <Route
                path="*"
                element={
                  <PrivateRoute>
                    <NotFound />
                  </PrivateRoute>
                }
              />
            </Routes>
          </Layout.Content>

          <Footer />
        </Layout>
      </AntApp>
    </ConfigProvider>
  );
}
