/** 404 页面 */
import { useNavigate } from 'react-router-dom';
import { Button, Result, Space } from 'antd';
import { HomeOutlined, RollbackOutlined } from '@ant-design/icons';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="notfound-page" style={{ padding: '60px 16px' }}>
      <Result
        status="404"
        title="404"
        subTitle="抱歉，你访问的页面不存在，可能已经被移动或删除了。"
        extra={
          <Space wrap>
            <Button
              type="primary"
              icon={<HomeOutlined />}
              onClick={() => navigate('/')}
            >
              返回首页
            </Button>
            <Button
              icon={<RollbackOutlined />}
              onClick={() => navigate(-1)}
            >
              返回上一页
            </Button>
          </Space>
        }
      />
    </div>
  );
}
