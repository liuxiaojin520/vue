<template>
  <section class="wrap auth-page">
    <div class="auth-grid">
      <div class="panel auth-card">
        <div class="tabs">
          <button :class="{ active: tab === 'login' }" type="button" @click="tab = 'login'">
            账号登录
          </button>
          <button :class="{ active: tab === 'reg' }" type="button" @click="tab = 'reg'">
            注册新账号
          </button>
        </div>

        <div v-if="msg" class="notice-bar" :class="{ err: isErr }">{{ msg }}</div>

        <!-- Login Form -->
        <form v-if="tab === 'login'" class="auth-form" @submit.prevent="handleLogin">
          <p class="tip">已预填本人学号与密码，访客可直接点击「登录」。</p>

          <label class="field">
            <span>用户名（学号）</span>
            <input v-model="loginForm.username" class="input" required placeholder="例如 2502011055" />
          </label>

          <label class="field">
            <span>密码</span>
            <input v-model="loginForm.pwd" class="input" type="password" required placeholder="123456" />
          </label>

          <button class="btn primary full" type="submit" :disabled="busy">
            {{ busy ? '登录中…' : '登录' }}
          </button>
        </form>

        <!-- Register Form -->
        <form v-else class="auth-form" @submit.prevent="handleReg">
          <p class="tip">请填写真实学号、姓名与班级信息（已默认填入便于测试）。</p>

          <div class="two">
            <label class="field">
              <span>用户名（建议学号）*</span>
              <input v-model="regForm.username" class="input" required />
            </label>
            <label class="field">
              <span>密码 *</span>
              <input v-model="regForm.pwd" class="input" type="password" required />
            </label>
            <label class="field">
              <span>真实姓名 *</span>
              <input v-model="regForm.realName" class="input" required />
            </label>
            <label class="field">
              <span>学号 *</span>
              <input v-model="regForm.stuNum" class="input" required />
            </label>
            <label class="field">
              <span>班级 *</span>
              <input v-model="regForm.className" class="input" required />
            </label>
            <label class="field">
              <span>年龄</span>
              <input v-model.number="regForm.age" class="input" type="number" min="10" max="100" />
            </label>
          </div>

          <label class="field">
            <span>邮箱</span>
            <input v-model="regForm.email" class="input" type="email" placeholder="2502011055@stu.sdpt.edu.cn" />
          </label>

          <button class="btn primary full" type="submit" :disabled="busy">
            {{ busy ? '注册中…' : '提交注册' }}
          </button>
        </form>
      </div>

      <!-- API Reference Sidebar -->
      <aside class="panel api-side">
        <h3>接口说明</h3>
        <ul>
          <li><code>POST /api/demo/reg</code> 注册，字段含学号、姓名、班级</li>
          <li><code>POST /api/demo/login</code> 登录，返回用户 ID</li>
          <li><code>POST /api/demo/additem</code> 发文 / 评论 / 分类 / 子项，带 typeIndex</li>
          <li><code>GET /api/demo/getallitems</code> 列表、评论与子项</li>
          <li><code>GET /api/demo/getsingle</code> 详情页拉取单条新闻</li>
        </ul>
        <p class="mode-line">
          当前模式：<b>{{ runtimeState.mode === 'online' ? '在线接口' : '内置快照' }}</b>
        </p>
        <p class="repo-line">
          表索引：<code>1=articles · 4=comments · 5=categories · 7=subitems</code>
        </p>
      </aside>
    </div>
  </section>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { SITE_CONFIG } from '../config/site'
import { loginUser, regUser } from '../api/demo'
import { runtimeState } from '../api/mockFallback'
import { useAuth } from '../stores/auth'

const router = useRouter()
const route = useRoute()
const { setUser } = useAuth()

const tab = ref('login')
const busy = ref(false)
const msg = ref('')
const isErr = ref(false)

const loginForm = reactive({
  username: SITE_CONFIG.author.stuNum,
  pwd: SITE_CONFIG.author.defaultPwd,
})

const regForm = reactive({
  username: SITE_CONFIG.author.stuNum,
  pwd: SITE_CONFIG.author.defaultPwd,
  realName: SITE_CONFIG.author.realName,
  stuNum: SITE_CONFIG.author.stuNum,
  className: SITE_CONFIG.author.className,
  age: SITE_CONFIG.author.age,
  email: SITE_CONFIG.author.email,
})

async function handleLogin() {
  msg.value = ''
  isErr.value = false
  busy.value = true
  try {
    const user = await loginUser(loginForm)
    setUser(user)
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    router.push(redirect)
  } catch (err) {
    isErr.value = true
    msg.value = err.message || '登录失败'
  } finally {
    busy.value = false
  }
}

async function handleReg() {
  msg.value = ''
  isErr.value = false
  busy.value = true
  try {
    await regUser(regForm)
    msg.value = '注册成功！已为你切换到登录页。'
    loginForm.username = regForm.username
    loginForm.pwd = regForm.pwd
    tab.value = 'login'
  } catch (err) {
    isErr.value = true
    msg.value = err.message || '注册失败'
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.auth-page {
  padding-top: 28px;
}

.auth-grid {
  display: grid;
  grid-template-columns: 1.3fr 0.7fr;
  gap: 22px;
  align-items: start;
}

.auth-card {
  padding: 24px 26px;
}

.tabs {
  display: flex;
  border-bottom: 1px solid var(--line);
  margin-bottom: 16px;
}

.tabs button {
  border: none;
  background: transparent;
  padding: 8px 16px 10px;
  font-family: var(--serif);
  font-size: 16px;
  color: var(--muted);
  border-bottom: 2px solid transparent;
  cursor: pointer;
}

.tabs button.active {
  color: var(--red);
  border-bottom-color: var(--red);
  font-weight: 700;
}

.tip {
  margin: 0 0 4px;
  font-size: 12.5px;
  color: var(--muted);
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 10px;
}

.two {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.full {
  width: 100%;
  padding: 10px;
  font-size: 14px;
}

.api-side {
  padding: 22px;
  background: rgba(255, 253, 248, 0.8);
}

.api-side h3 {
  margin: 0 0 12px;
  font-family: var(--serif);
  font-size: 17px;
  border-bottom: 2px solid var(--ink);
  padding-bottom: 6px;
}

.api-side ul {
  margin: 0;
  padding-left: 16px;
  font-size: 12.5px;
  color: var(--ink-2);
  line-height: 1.9;
}

.api-side code {
  color: var(--red-2);
  font-size: 11.5px;
}

.mode-line,
.repo-line {
  margin: 12px 0 0;
  padding-top: 10px;
  border-top: 1px dashed var(--line);
  font-size: 12px;
  color: var(--ink-2);
}

@media (max-width: 780px) {
  .auth-grid,
  .two {
    grid-template-columns: 1fr;
  }
}
</style>
