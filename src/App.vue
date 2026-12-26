<template>
  <div class="shell">
    <!-- Top Info Line -->
    <div class="topline">
      <div class="topline-inner">
        <span class="date">{{ todayLabel }}</span>
        <button class="mode" :class="runtimeState.mode" type="button" @click="modalOpen = true" title="点击配置后端 API 地址">
          <i></i>
          <span>{{ runtimeState.mode === 'online' ? '在线接口' : '内置快照' }}</span>
        </button>
        <span class="spacer"></span>
        <span class="tagline">{{ SITE_CONFIG.tagline }}</span>
      </div>
    </div>

    <!-- Double-rule Broadsheet Masthead -->
    <header class="masthead">
      <div class="masthead-inner">
        <RouterLink to="/" class="brand">
          <span class="seal">{{ SITE_CONFIG.sealChar }}</span>
          <span class="brand-text">
            <b>{{ SITE_CONFIG.brandName }}</b>
            <i>{{ SITE_CONFIG.brandEn }}</i>
          </span>
        </RouterLink>

        <nav class="nav">
          <RouterLink to="/" class="nlink" exact-active-class="router-link-active">首页</RouterLink>
          <RouterLink to="/categories" class="nlink">分类</RouterLink>
          <RouterLink to="/publish" class="nlink">发文</RouterLink>
          <span class="divider"></span>

          <template v-if="isLoggedIn">
            <span class="who" :title="`${authState.user?.stuNum || ''} ${displayName}`">{{ displayName }}</span>
            <button class="mini" type="button" @click="handleLogout">退出</button>
          </template>
          <RouterLink v-else to="/login" class="nlink login">登录 / 注册</RouterLink>
        </nav>
      </div>
    </header>

    <main class="main">
      <RouterView />
    </main>

    <!-- Footer -->
    <footer class="foot">
      <div class="foot-inner">
        <div class="foot-left">
          <b>{{ SITE_CONFIG.brandName }} · Campus Now</b>
          <span>Vue 3.5 + Vite 单页应用 · 数据接口 /api/demo</span>
        </div>
        <div class="foot-right">
          <a :href="SITE_CONFIG.repoUrl" target="_blank" rel="noopener noreferrer">源码仓库 ↗</a>
          <span class="dot">·</span>
          <button class="link-btn" type="button" @click="modalOpen = true">接口设置</button>
          <span class="dot">·</span>
          <span>{{ SITE_CONFIG.author.stuNum }} {{ SITE_CONFIG.author.realName }}</span>
        </div>
      </div>
    </footer>

    <ApiModal v-if="modalOpen" @close="modalOpen = false" />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { SITE_CONFIG } from './config/site'
import { useAuth } from './stores/auth'
import { runtimeState } from './api/mockFallback'
import ApiModal from './components/ApiModal.vue'

const router = useRouter()
const modalOpen = ref(false)
const { state: authState, isLoggedIn, displayName, logout } = useAuth()

const todayLabel = computed(() => {
  const now = new Date()
  const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  return `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 · ${weekdays[now.getDay()]}`
})

function handleLogout() {
  logout()
  router.push('/')
}
</script>

<style scoped>
.shell {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.topline {
  border-bottom: 1px solid var(--line);
  background: rgba(255, 253, 248, 0.72);
}

.topline-inner {
  max-width: 1080px;
  margin: 0 auto;
  padding: 7px 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 11px;
  color: var(--muted);
  letter-spacing: 0.04em;
}

.date {
  color: var(--ink-2);
  font-weight: 500;
}

.mode {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: none;
  background: transparent;
  padding: 0;
  font-size: 11px;
  color: var(--muted);
  cursor: pointer;
}

.mode i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--gold);
}

.mode.online i {
  background: #2f9e6f;
}

.spacer {
  flex: 1;
}

.tagline {
  font-size: 10.5px;
}

.masthead {
  position: sticky;
  top: 0;
  z-index: 20;
  background: rgba(248, 245, 239, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 3px double var(--ink);
}

.masthead-inner {
  max-width: 1080px;
  margin: 0 auto;
  padding: 14px 20px 12px;
  display: flex;
  align-items: center;
  gap: 22px;
  flex-wrap: wrap;
}

.brand {
  display: flex;
  align-items: center;
  gap: 11px;
}

.seal {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  background: var(--red);
  color: #fff8f0;
  font-family: var(--serif);
  font-size: 17px;
  border-radius: 2px;
  box-shadow: 0 3px 0 rgba(142, 50, 35, 0.35);
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.1;
}

.brand-text b {
  font-family: var(--serif);
  font-size: 21px;
  letter-spacing: 0.16em;
}

.brand-text i {
  font-style: normal;
  font-size: 9px;
  letter-spacing: 0.3em;
  color: var(--gold);
  margin-top: 4px;
}

.nav {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

.nlink {
  font-size: 13px;
  color: var(--ink-2);
  padding: 6px 11px;
  border-bottom: 2px solid transparent;
  transition: all 0.16s ease;
}

.nlink:hover {
  color: var(--red);
}

.nlink.router-link-active {
  color: var(--red);
  border-bottom-color: var(--red);
  font-weight: 500;
}

.nlink.login {
  border: 1px solid var(--line);
  border-radius: 2px;
  margin-left: 6px;
}

.nlink.login.router-link-active {
  border-color: var(--red);
}

.divider {
  width: 1px;
  height: 16px;
  background: var(--line);
  margin: 0 4px;
}

.who {
  font-size: 12.5px;
  color: var(--ink-2);
  font-weight: 500;
  max-width: 110px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mini {
  font-size: 11.5px;
  color: var(--muted);
  border: 1px solid var(--line);
  background: transparent;
  padding: 3px 8px;
  border-radius: 2px;
  cursor: pointer;
}

.mini:hover {
  color: var(--red);
  border-color: var(--red);
}

.main {
  flex: 1;
}

.foot {
  border-top: 1px solid var(--line);
  background: rgba(255, 253, 248, 0.72);
  margin-top: 40px;
}

.foot-inner {
  max-width: 1080px;
  margin: 0 auto;
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  font-size: 12px;
  color: var(--muted);
}

.foot-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.foot-left b {
  font-family: var(--serif);
  color: var(--ink);
  letter-spacing: 0.08em;
}

.foot-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.foot-right a {
  color: var(--red);
  font-weight: 500;
}

.link-btn {
  border: none;
  background: transparent;
  color: var(--ink-2);
  font-size: 12px;
  cursor: pointer;
  padding: 0;
  text-decoration: underline;
}

@media (max-width: 680px) {
  .tagline {
    display: none;
  }

  .masthead-inner {
    padding: 12px 16px;
    gap: 12px;
  }

  .nav {
    margin-left: 0;
    width: 100%;
  }
}
</style>
