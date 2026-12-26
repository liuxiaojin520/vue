<template>
  <section class="wrap cats-page">
    <div class="section-heading">
      <h2>栏目分类管理</h2>
      <small>对应表索引 categories（typeIndex = 5）</small>
    </div>

    <div class="layout">
      <form class="panel form-box" @submit.prevent="handleAdd">
        <h3>新增栏目分类</h3>
        <div v-if="errMsg" class="notice-bar err">{{ errMsg }}</div>

        <label class="field">
          <span>分类名称 *</span>
          <input v-model="form.title" class="input" required placeholder="例如：科教 / 就业 / 摄影" />
        </label>

        <label class="field">
          <span>分类简介</span>
          <textarea
            v-model="form.description"
            class="textarea"
            placeholder="说明该栏目主要收录什么类型的校园新闻"
          ></textarea>
        </label>

        <button class="btn primary" type="submit" :disabled="busy">
          {{ busy ? '提交中…' : '添加分类' }}
        </button>
      </form>

      <div class="cat-list">
        <div v-if="loading" class="empty-box">正在加载分类…</div>
        <div v-else class="grid">
          <div v-for="cat in categories" :key="getId(cat)" class="cat-card panel">
            <span class="tag gold">ID: {{ getId(cat) }}</span>
            <h3>{{ cat.title || cat.name }}</h3>
            <p>{{ cat.description || '校园新闻常设栏目' }}</p>
            <small>{{ cat.addedTime || '内置栏目' }}</small>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { TYPE_INDEX, addItem, getAllItems, getId } from '../api/demo'
import { useAuth } from '../stores/auth'

const { userid } = useAuth()
const categories = ref([])
const loading = ref(true)
const busy = ref(false)
const errMsg = ref('')

const form = reactive({
  title: '',
  description: '',
})

async function fetchList() {
  loading.value = true
  try {
    categories.value = await getAllItems(TYPE_INDEX.categories)
  } finally {
    loading.value = false
  }
}

async function handleAdd() {
  errMsg.value = ''
  busy.value = true
  try {
    await addItem(TYPE_INDEX.categories, {
      title: form.title.trim(),
      name: form.title.trim(),
      description: form.description.trim(),
      userid: userid.value || 0,
    })
    form.title = ''
    form.description = ''
    await fetchList()
  } catch (err) {
    errMsg.value = err.message || '添加分类失败'
  } finally {
    busy.value = false
  }
}

onMounted(fetchList)
</script>

<style scoped>
.cats-page {
  padding-top: 26px;
}

.layout {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 22px;
  align-items: start;
}

.form-box {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.form-box h3 {
  margin: 0;
  font-family: var(--serif);
  font-size: 18px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.cat-card {
  padding: 18px;
}

.cat-card h3 {
  margin: 10px 0 6px;
  font-family: var(--serif);
  font-size: 18px;
}

.cat-card p {
  margin: 0 0 8px;
  font-size: 13px;
  color: var(--ink-2);
}

.cat-card small {
  font-size: 11.5px;
  color: var(--muted);
}

@media (max-width: 780px) {
  .layout,
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
