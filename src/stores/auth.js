import { computed, reactive } from 'vue'

const USER_KEY = 'campus_news_user_v2'

function readUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const state = reactive({
  user: readUser(),
})

export function useAuth() {
  const isLoggedIn = computed(() => Boolean(state.user))
  const userid = computed(() => state.user?.id ?? state.user?.userid ?? state.user?._id ?? state.user?.stuNum ?? '')
  const displayName = computed(() => state.user?.realName || state.user?.username || '匿名用户')

  function setUser(user) {
    state.user = user || null
    if (state.user) {
      localStorage.setItem(USER_KEY, JSON.stringify(state.user))
    } else {
      localStorage.removeItem(USER_KEY)
    }
  }

  function logout() {
    setUser(null)
  }

  return { state, isLoggedIn, userid, displayName, setUser, logout }
}
