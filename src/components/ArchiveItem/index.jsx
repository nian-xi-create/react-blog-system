/**
 * 归档项组件
 * ------------------------------------------------------------
 * 展示某个月份下的文章列表，被归档页面的 Timeline 复用。
 */
import { Link } from 'react-router-dom';
import { Tag } from 'antd';
import { FileTextOutlined } from '@ant-design/icons';
import './index.css';

export default function ArchiveItem({ month, posts }) {
  return (
    <div className="archive-item">
      <div className="archive-item-head">
        <span className="archive-month">{month}</span>
        <Tag color="blue">{posts.length} 篇</Tag>
      </div>

      <ul className="archive-list">
        {posts.map((post) => (
          <li key={post.id}>
            <Link to={`/post/${post.id}`} className="archive-link">
              <FileTextOutlined />
              <span className="archive-title">{post.title}</span>
              <span className="archive-day">
                {Number(post.date.slice(8, 10))} 日
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
