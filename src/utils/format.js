/** 通用格式化工具 */

/** 把 Date 格式化为 YYYY-MM-DD HH:mm:ss，与 Mock 数据保持一致 */
export function formatDateTime(date = new Date()) {
  const pad = (value) => String(value).padStart(2, '0');
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join('-') + ` ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

/** 只取日期部分：YYYY-MM-DD -> 2026年12月10日 */
export function formatDate(dateString) {
  if (!dateString) return '';
  const [year, month, day] = dateString.slice(0, 10).split('-');
  return `${year}年${Number(month)}月${Number(day)}日`;
}

/** 根据昵称生成头像备用文字（取首字） */
export function getAvatarText(name = '') {
  return name.trim().charAt(0).toUpperCase() || 'B';
}

/** 统计一篇文章的估算字数（中文按字符计） */
export function countWords(content = '') {
  return content.replace(/\s/g, '').length;
}
