/**
 * 路由守卫（阶段六）
 * ------------------------------------------------------------
 * 未登录时重定向到登录页，并通过 state.from 记住用户原本想访问的地址，
 * 登录成功后可以跳回原页面。
 */
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PrivateRoute({ children }) {
  const { isLoggedIn } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }

  return children;
}
