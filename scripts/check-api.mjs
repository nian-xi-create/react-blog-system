/**
 * mockAPI 连通性自检脚本
 * ------------------------------------------------------------
 * 用法：npm run check-api
 *
 * 作用：直接请求 mockAPI 的 /posts 和 /users，告诉你
 *   1. 资源是否已经创建（404 就是没建）
 *   2. 有没有数据（[] 就是建了但没灌数据）
 *   3. 字段是否齐全、tags 是不是数组、date 格式对不对
 * 不修改任何数据，只做检查。
 */
import { API_BASE_URL } from '../src/api/blogApi.js';

const POST_FIELDS = [
  'title',
  'author',
  'authorName',
  'date',
  'category',
  'tags',
  'summary',
  'content',
];
const USER_FIELDS = ['username', 'password', 'nickname', 'role', 'aboutInfo'];

const ok = (text) => console.log(`  ✅ ${text}`);
const bad = (text) => console.log(`  ❌ ${text}`);
const warn = (text) => console.log(`  ⚠️  ${text}`);

async function getResource(path) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
    });
    return { status: res.status, data: res.ok ? await res.json() : null };
  } catch (error) {
    return { status: 0, error: error.message };
  } finally {
    clearTimeout(timer);
  }
}

function checkPosts(result) {
  console.log('\n[1/2] 文章资源 GET /posts');
  if (result.status === 0) return bad(`请求失败：${result.error}（检查网络）`);
  if (result.status === 404)
    return bad('404 —— posts 资源还没创建，见下方“怎么修”');
  if (result.status !== 200) return bad(`返回状态码 ${result.status}`);

  const posts = Array.isArray(result.data) ? result.data : [];
  if (posts.length === 0) {
    return warn('资源已建好，但一条数据都没有。去 Data 页粘贴 posts.seed.json');
  }

  ok(`返回 ${posts.length} 篇文章`);

  const first = posts[0];
  const missing = POST_FIELDS.filter((field) => first[field] === undefined);
  missing.length ? bad(`首条记录缺字段：${missing.join('、')}`) : ok('字段齐全');

  if (Array.isArray(first.tags)) ok(`tags 是数组：${JSON.stringify(first.tags)}`);
  else bad(`tags 不是数组（当前类型 ${typeof first.tags}），文章卡片会报错`);

  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(String(first.date))) {
    ok(`date 格式正确：${first.date}`);
  } else {
    warn(`date 不是 YYYY-MM-DD HH:mm:ss（当前：${first.date}），排序可能不准`);
  }

  if (first.id !== undefined) ok(`id 由服务端生成：${first.id}`);
  else bad('缺少 id 字段');
}

function checkUsers(result) {
  console.log('\n[2/2] 用户资源 GET /users');
  if (result.status === 0) return bad(`请求失败：${result.error}（检查网络）`);
  if (result.status === 404)
    return bad('404 —— users 资源还没创建，见下方“怎么修”');
  if (result.status !== 200) return bad(`返回状态码 ${result.status}`);

  const users = Array.isArray(result.data) ? result.data : [];
  if (users.length === 0) {
    return warn('资源已建好但为空。可以留空，直接在网页里注册账号');
  }

  ok(`返回 ${users.length} 个用户`);
  const first = users[0];
  const missing = USER_FIELDS.filter((field) => first[field] === undefined);
  missing.length ? bad(`缺字段：${missing.join('、')}`) : ok('字段齐全');

  if (first.aboutInfo && typeof first.aboutInfo === 'object') ok('aboutInfo 是对象');
  else bad('aboutInfo 不是对象，个人资料会读不出来');
}

function printHowToFix() {
  console.log('\n—— 怎么修 ——');
  console.log('1. 打开 https://mockapi.io 登录，进入项目 6b1f8fdd1cafc5cf6f03d205');
  console.log('2. New resource → 名称 posts → 加字段：');
  console.log('   title / author / authorName / date / category / summary / content / updatedAt（String）');
  console.log('   tags（Array）');
  console.log('3. posts 的 Data 页粘贴 mockapi/posts.seed.json 的整个数组并保存');
  console.log('4. 再建 users：username / password / nickname / role（String）+ aboutInfo（Object）');
  console.log('5. 重新运行 npm run check-api，全部 ✅ 后刷新博客');
}

console.log(`检查目标：${API_BASE_URL}`);

const [posts, users] = await Promise.all([
  getResource('/posts'),
  getResource('/users'),
]);

checkPosts(posts);
checkUsers(users);

const allGreen =
  posts.status === 200 &&
  Array.isArray(posts.data) &&
  posts.data.length > 0 &&
  users.status === 200 &&
  Array.isArray(users.data);

console.log('\n==============================');
if (allGreen) {
  console.log('结论：mockAPI 已可用，刷新博客页眉应显示“云端数据”');
} else {
  console.log('结论：mockAPI 还没有完全可用，按下面步骤处理后重新运行本脚本');
  printHowToFix();
}
