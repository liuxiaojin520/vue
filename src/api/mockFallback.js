import { reactive } from 'vue'
import { SITE_CONFIG } from '../config/site'
import { STORAGE_KEYS } from './client'

export function formatNow() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

function createSeedDb() {
  return {
    users: [
      {
        id: SITE_CONFIG.author.id,
        username: SITE_CONFIG.author.stuNum,
        pwd: SITE_CONFIG.author.defaultPwd,
        age: SITE_CONFIG.author.age,
        realName: SITE_CONFIG.author.realName,
        email: SITE_CONFIG.author.email,
        stuNum: SITE_CONFIG.author.stuNum,
        className: SITE_CONFIG.author.className,
      },
    ],
    categories: [
      { id: 1, title: '体育', description: '校运会、篮球赛与社团竞技动态', userid: 148, addedTime: '2026/12/01 09:00:00' },
      { id: 2, title: '娱乐', description: '音乐节、社团晚会与校园文化生活', userid: 148, addedTime: '2026/12/01 09:05:00' },
      { id: 3, title: '金融', description: '校园卡升级、奖学金评审与生活理财', userid: 148, addedTime: '2026/12/01 09:10:00' },
      { id: 4, title: '时事', description: '学校公告、教学设施升级与校园观察', userid: 148, addedTime: '2026/12/01 09:15:00' },
    ],
    articles: [
      {
        id: 167,
        title: '期末考核 · 用 Vue3 重建一个校园新闻站',
        body: `这是一条由本人在「个人期末考核」中发布的内容。站点基于 Vue3.5 + Vite 重新搭建：首页按分类展示新闻流，点进任意一条可查看正文、延伸子项资料（subitems）与评论；发表文章、补充子项和发表评论都必须登录，数据里均写入用户 ID。\n\n数据通过 /api/demo 接口读写（getallitems 拉列表、getsingle 拉详情、additem 提交），接口不可达或离线打开时自动回退到内置快照。`,
        addedTime: '2026/12/04 14:14:54',
        userid: 148,
        categoryid: 4,
        authorName: '2502011055',
        featured: true,
      },
      {
        id: 101,
        title: '校运会闭幕：三个纪录在最后一天被刷新',
        body: `为期三天的校运动会在今天下午闭幕。最后一天最抢眼的是男子 4×100 米接力和女子跳高，两项校纪录先后被打破，看台上的欢呼声几乎盖过广播。\n\n组委会公布的数据显示，本届共有 612 名学生运动员参与角逐，志愿者服务时长累计超过 1800 小时。`,
        addedTime: '2026/12/03 18:20:00',
        userid: 0,
        categoryid: 1,
        authorName: '校媒中心',
      },
      {
        id: 102,
        title: '校园音乐节定档：草坪、灯光和十二支乐队',
        body: `一年一度的草坪音乐节将于下周五傍晚在北区操场举行。今年共有十二支学生乐队登台，曲风涵盖流行、摇滚与民谣，现场还将设置校园文创市集与暖饮补给站。\n\n同学们可通过校园门户免费预约入场手环，先到先得。`,
        addedTime: '2026/12/03 11:45:10',
        userid: 0,
        categoryid: 2,
        authorName: '文艺编辑部',
      },
      {
        id: 103,
        title: '校园卡支付升级，食堂排队时间缩短了',
        body: `本周起，一食堂与二食堂全部窗口完成了新版扫码与刷卡一体机升级。早高峰结账速度提升约 35%，并支持离线容错扣款与实时消费提醒。\n\n信息中心提醒，旧版实体卡仍可正常使用，无需额外换卡。`,
        addedTime: '2026/12/02 15:30:22',
        userid: 0,
        categoryid: 3,
        authorName: '校园生活组',
      },
      {
        id: 105,
        title: '图书馆延长开放时间，自习座位预约上线',
        body: `临近期末，图书馆即日起延长开放至每晚 22:30，并正式启用线上自习座位预约系统。预约后 30 分钟内未扫码签到将自动释放座位，避免“占座不用”。\n\n三楼研讨间也开放了小团体预约时段，方便课程小组集中答疑与汇报排练。`,
        addedTime: '2026/12/01 19:10:00',
        userid: 0,
        categoryid: 4,
        authorName: '校媒中心',
      },
      {
        id: 106,
        title: '实训室开放日：机械臂和她的第十次抓取',
        body: `周六上午，智能制造实训室迎来了两百多名参观同学。最受欢迎的演示项目是视觉引导机械臂分拣，经过十轮参数微调后，抓取准确率稳定在 98% 以上。\n\n指导老师表示，下学期将面向各专业开放更多跨学科实践工位。`,
        addedTime: '2026/12/01 10:05:18',
        userid: 0,
        categoryid: 4,
        authorName: '科技报道组',
      },
      {
        id: 107,
        title: '新生篮球赛四强出炉，决赛周五开打',
        body: `经过两周小组赛和淘汰赛的激烈比拼，新生篮球赛四强名单于昨晚全部产生。软件工程与智能制造两支队伍将在半决赛提前相遇，悬念拉满。\n\n决赛安排在本周五晚 18:30 体育馆主馆，届时有现场解说与中场三分球互动。`,
        addedTime: '2026/11/30 21:40:00',
        userid: 0,
        categoryid: 1,
        authorName: '体育记者站',
      },
      {
        id: 108,
        title: '奖学金评审启动：材料提交截止到下周三点',
        body: `本学年综合素质奖学金与单项奖学金评审工作已正式启动。符合条件的学生需登录教务系统填写申请表，并按班级通知提交成绩单、获奖证明与志愿服务记录。\n\n评审结果公示期为五个工作日，如有疑问可向所在学院学工办反馈。`,
        addedTime: '2026/11/29 14:20:00',
        userid: 0,
        categoryid: 3,
        authorName: '校务速递',
      },
    ],
    comments: [
      {
        id: 200,
        articleid: 167,
        userid: 148,
        replyType: '文章',
        body: '自己给自己留一条评论：这次把分类、发文、子项资料（subitems）、详情（getsingle）和评论都串起来了，发布后接口读到的数据也对得上。',
        authorName: '2502011055',
        addedTime: '2026/12/04 14:15:02',
      },
      {
        id: 201,
        articleid: 101,
        userid: 0,
        replyType: '文章',
        body: '男子接力最后一棒冲线太燃了，现场嗓子都喊哑了！',
        authorName: '匿名用户',
        addedTime: '2026/12/03 20:11:05',
      },
      {
        id: 204,
        articleid: 105,
        userid: 0,
        replyType: '文章',
        body: '座位预约太需要了，以前放本书占一天的情况终于能治。',
        authorName: '匿名用户',
        addedTime: '2026/12/01 21:03:11',
      },
    ],
    subitems: [
      {
        id: 301,
        articleid: 167,
        parentid: 167,
        subType: '技术清单',
        title: '核心架构',
        body: 'Vue 3.5 + Vue Router 4（Hash 模式）+ Vite 6，无外部字体依赖，兼容 file:// 本地双击与服务器部署。',
        userid: 148,
        authorName: '2502011055',
        addedTime: '2026/12/04 14:18:00',
      },
      {
        id: 302,
        articleid: 167,
        parentid: 167,
        subType: '接口对照',
        title: '完整调用的 5 个接口',
        body: 'reg（注册）、login（登录）、getallitems（列表）、getsingle（详情）、additem（新增，含 typeIndex: 1/4/5/7）。',
        userid: 148,
        authorName: '2502011055',
        addedTime: '2026/12/04 14:19:00',
      },
      {
        id: 303,
        articleid: 101,
        parentid: 101,
        subType: '关键时间线',
        title: '三项破纪录瞬间',
        body: '15:10 女子跳高 1.72m ｜ 16:05 男子 4×100m 42.18s ｜ 16:40 闭幕式颁奖。',
        userid: 0,
        authorName: '校媒中心',
        addedTime: '2026/12/03 18:30:00',
      },
      {
        id: 304,
        articleid: 105,
        parentid: 105,
        subType: '实用提示',
        title: '开放与签到规则',
        body: '每日 07:30–22:30 开放；预约后 30 分钟内须扫码签到，累计爽约 3 次暂停预约 7 天。',
        userid: 0,
        authorName: '图书馆通知',
        addedTime: '2026/12/01 19:20:00',
      },
    ],
  }
}

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.db)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore corrupt storage
  }
  const seed = createSeedDb()
  localStorage.setItem(STORAGE_KEYS.db, JSON.stringify(seed))
  return seed
}

function saveDb(db) {
  localStorage.setItem(STORAGE_KEYS.db, JSON.stringify(db))
}

export const runtimeState = reactive({
  mode: 'online', // 'online' | 'local'
  notice: '',
})

export function mockReg(payload) {
  const db = loadDb()
  if (db.users.some((u) => u.username === payload.username)) {
    throw new Error('该用户名（学号）已存在，请直接登录')
  }
  const user = {
    id: Date.now() % 100000,
    ...payload,
  }
  db.users.push(user)
  saveDb(db)
  return user
}

export function mockLogin({ username, pwd }) {
  const db = loadDb()
  const user = db.users.find(
    (u) => (u.username === username || u.stuNum === username) && String(u.pwd) === String(pwd)
  )
  if (!user) throw new Error('用户名或密码错误（默认：2502011055 / 123456）')
  const { pwd: _p, ...safe } = user
  return safe
}

export function mockGetAll(table) {
  const db = loadDb()
  return [...(db[table] || [])]
}

export function mockGetSingle(table, id) {
  const db = loadDb()
  const list = db[table] || []
  return list.find((item) => String(item.id) === String(id)) || null
}

export function mockAdd(table, data) {
  const db = loadDb()
  if (!db[table]) db[table] = []
  const item = {
    id: Math.floor(Date.now() % 1000000),
    ...data,
    addedTime: data.addedTime || formatNow(),
  }
  db[table].unshift(item)
  saveDb(db)
  return item
}

export function resetLocalDb() {
  saveDb(createSeedDb())
}
