export const SITE_CONFIG = {
  brandName: '校园新闻',
  brandEn: 'CAMPUS NOW',
  sealChar: '新',
  tagline: '记录校园日常 · 理性发声 · 真实呈现',
  repoUrl: 'https://github.com/liuxiaojin520/vue.git',
  defaultApiBase: 'http://10.1.6.130/api/demo',
  author: {
    id: 148,
    stuNum: '2502011055',
    realName: '刘晓金',
    className: '25软件技术1班',
    defaultPwd: '123456',
    email: '2502011055@stu.sdpt.edu.cn',
    age: 19,
  },
}

// 表数组索引严格对应考核 API 文档
export const TABLE_NAMES = [
  'users',      // 0
  'articles',   // 1
  'products',   // 2
  'movies',     // 3
  'comments',   // 4
  'categories', // 5
  'courses',    // 6
  'subitems',   // 7
]

export const TYPE_INDEX = {
  users: 0,
  articles: 1,
  products: 2,
  movies: 3,
  comments: 4,
  categories: 5,
  courses: 6,
  subitems: 7,
}
