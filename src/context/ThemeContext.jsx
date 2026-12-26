/**
 * 暗色 / 亮色主题（加分项：暗色主题）
 * ------------------------------------------------------------
 * mode 传给 ConfigProvider 切换 Ant Design 的算法，
 * 同时写到 html 的 data-theme 属性上，供自定义 CSS 变量使用。
 */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { getThemeMode, saveThemeMode } from '../utils/storage';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(() => getThemeMode());

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', mode);
    saveThemeMode(mode);
  }, [mode]);

  const toggleMode = () => {
    setMode((current) => (current === 'dark' ? 'light' : 'dark'));
  };

  const value = useMemo(
    () => ({ mode, isDark: mode === 'dark', toggleMode, setMode }),
    [mode],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme 必须在 ThemeProvider 内部使用');
  }
  return context;
}
