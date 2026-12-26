<template>
  <section class="wrap narrow">
    <div class="section-heading">
      <h2>发布新闻稿件</h2>
      <small>对应表索引 articles（typeIndex = 1）· 必须登录且携带 userid</small>
    </div>

    <div v-if="!isLoggedIn" class="panel gate">
      <h3>需要登录后才能发文</h3>
      <p>登录页已预填学号 2502011055 与密码 123456，登录后即可返回发布。</p>
      <RouterLink to="/login?redirect=/publish" class="btn primary">前往登录</RouterLink>
    </div>

    <form v-else class="panel form-card" @submit.prevent="handlePublish">
      <div v-if="msg" class="notice-bar err">{{ msg }}</div>

      <div class="who-bar">
        <span>当前发文作者：<b>{{ displayName }}</b></span>
        <span>学号：{{ authState.user?.stuNum || authState.user?.username }}</span>
        <span>userid：{{ userid }}</span>
      </div>

      <div class="grid-2">
        <label class="field">
          <span>新闻标题 *</span>
          <input v-model="form.title" class="input" required placeholder="输入醒目的新闻标题…" />
        </label>

        <label class="field">
          <span>所属分类 *</span>
          <select v-model="form.categoryid" class="select" required>
            <option v-for="cat in categories" :key="getId(cat)" :value="getId(cat)">
              {{ cat.title || cat.name }}
            </option>
          </select>
        </label>
      </div>

      <label class="field">
        <span>正文内容 *</span>
        <textarea
          v-model="form.body"
          class="textarea body-area"
          required
          placeholder="分段输入新闻正文内容…"
        ></textarea>
      </label>

      <div class="actions">
        <RouterLink to="/" class="btn">取消</RouterLink>
        <button class="btn primary" type="submit" :disabled="busy">
          {{ busy ? '发布中…' : '发布新闻' }}
        </button>
      </div>
    </form>
  </section>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { TYPE_INDEX, addItem, getAllItems, getId } from '../api/demo'
import { useAuth } from '../stores/auth'

const router = useRouter()
const { state: authState, isLoggedIn, userid, displayName } = useAuth()

const categories = ref([])
const busy = ref(false)
const msg = ref('')

const form = reactive({
  title: '',
  categoryid: 4,
  body: '',
})

async function handlePublish() {
  msg.value = ''
  busy.value = true
  try {
    const res = await addItem(TYPE_INDEX.articles, {
      title: form.title.trim(),
      categoryid: form.categoryid,
      body: form.body.trim(),
      userid: userid.value,
      authorName: authState.user?.username || displayName.value,
    })
    const createdId = getId(res)
    if (createdId) {
      router.push(`/article/${createdId}`)
    } else {
      router.push('/')
    }
  } catch (err) {
    msg.value = err.message || '发布失败'
  } finally {
    busy.value = false
  }
}

onMounted(async () => {
  categories.value = await getAllItems(TYPE_INDEX.categories)
  if (categories.value.length) {
    form.categoryid = getId(categories.value[0])
  }
})
</script>

<style scoped>
.narrow {
  max-width: 780px;
  padding-top: 26px;
}

.gate {
  padding: 40px 24px;
  text-align: center;
}

.gate h3 {
  margin: 0 0 8px;
  font-family: var(--serif);
  font-size: 20px;
}

.gate p {
  margin: 0 0 18px;
  color: var(--ink-2);
  font-size: 13.5px;
}

.form-card {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.who-bar {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  padding: 9px 12px;
  background: var(--paper);
  border: 1px solid var(--line);
  font-size: 12.5px;
  color: var(--ink-2);
}

.grid-2 {
  display: grid;
  grid-template-columns: 1.5fr 0.7fr;
  gap: 14px;
}

.body-area {
  min-height: 200px;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

@media (max-width: 640px) {
  .grid-2 {
    grid-template-columns: 1fr;
  }
}
</style>
