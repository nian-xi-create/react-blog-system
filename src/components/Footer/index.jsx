/** 页脚组件：版权信息与技术栈说明 */
import { GithubOutlined, HeartFilled } from '@ant-design/icons';
import { Layout, Space } from 'antd';
import { Link } from 'react-router-dom';
import './index.css';

const { Footer: AntFooter } = Layout;

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <AntFooter className="site-footer">
      <Space direction="vertical" size={6} align="center">
        <Space size={16} wrap>
          <Link to="/">首页</Link>
          <Link to="/archive">归档</Link>
          <Link to="/about">关于我</Link>
          <a
            href="https://github.com/"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
          >
            <GithubOutlined /> GitHub
          </a>
        </Space>
        <div className="footer-copy">
          © {year} My Blog · 用 <HeartFilled className="footer-heart" /> 和
          React + Ant Design 搭建
        </div>
        <div className="footer-tip">软件开发基础课程设计 · Mock 数据演示版</div>
      </Space>
    </AntFooter>
  );
}
