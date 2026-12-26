<template>
  <section class="wrap home">
    <div v-if="runtimeState.notice" class="notice-bar top-notice">
      <span>{{ runtimeState.notice }}</span>
    </div>

    <!-- Repository & Author Strip directly on Homepage (Requirement) -->
    <div class="repo-strip">
      <div class="repo-left">
        <span class="tag gold">源码仓库</span>
        <a :href="SITE_CONFIG.repoUrl" target="_blank" rel="noopener noreferrer" class="repo-url">
          {{ SITE_CONFIG.repoUrl }} ↗
        </a>
      </div>
      <div class="repo-right">
        {{ SITE_CONFIG.author.className }} · {{ SITE_CONFIG.author.realName }}（{{ SITE_CONFIG.author.stuNum }}）
      </div>
    </div>

    <!-- Lead Featured Story -->
    <article v-if="leadArticle" class="lead panel">
      <div class="lead-meta">
        <span class="tag">头条聚焦</span>
        <span class="tag gold">{{ categoryName(leadArticle.categoryid) }}</span>
        <span class="meta-time">{{ leadArticle.addedTime }}</span>
      </div>
      <RouterLink :to="`/article/${getId(leadArticle)}`" class="lead-title">
        {{ leadArticle.title }}
      </RouterLink>
      <p class="lead-excerpt">{{ excerpt(leadArticle.body, 140) }}</p>
      <div class="lead-foot">
        <span>记者 / 发布者：{{ leadArticle.authorName || '校媒中心' }}</span>
        <span v-if="leadArticle.userid" class="uid">UID: {{ leadArticle.userid }}</span>
        <RouterLink :to="`/article/${getId(leadArticle)}`" class="read-more">阅读全文与评论 →</RouterLink>
      </div>
    </article>

    <!-- Category Filter & Search -->
    <div class="filter-bar">
      <div class="cats">
        <button
          class="cat-btn"
          :class="{ active: activeCat === 'all' }"
          type="button"
          @click="activeCat = 'all'"
        >
          全部（{{ articles.length }}）
        </button>
        <button
          v-for="cat in categories"
          :key="getId(cat)"
          class="cat-btn"
          :class="{ active: String(activeCat) === String(getId(cat)) }"
          type="button"
          @click="activeCat = String(getId(cat))"
        >
          {{ cat.title || cat.name }}
        </button>
      </div>
      <input v-model="keyword" class="input search" placeholder="搜索新闻标题或正文…" />
    </div>

    <!-- Articles Grid -->
    <div class="section-heading">
      <h2>最新报道</h2>
      <small>共 {{ filteredArticles.length }} 篇 · 点击进入详情可查看子项资料与评论</small>
    </div>

    <div v-if="loading" class="empty-box">正在拉取最新新闻…</div>
    <div v-else-if="filteredArticles.length === 0" class="empty-box">
      未找到符合条件的新闻，试试切换分类或去「发文」页面发布新稿件。
    </div>
    <div v-else class="news-grid">
      <article v-for="art in filteredArticles" :key="getId(art)" class="news-card panel">
        <div class="card-top">
          <span class="tag">{{ categoryName(art.categoryid) }}</span>
          <span class="card-date">{{ shortDate(art.addedTime) }}</span>
        </div>
        <RouterLink :to="`/article/${getId(art)}`" class="card-title">
          {{ art.title }}
        </RouterLink>
        <p class="card-body">{{ excerpt(art.body, 78) }}</p>
        <div class="card-foot">
          <span>{{ art.authorName || '校媒中心' }}</span>
          <RouterLink :to="`/article/${getId(art)}`" class="more">详情 →</RouterLink>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { SITE_CONFIG } from '../config/site'
import { TYPE_INDEX, getAllItems, getId } from '../api/demo'
import { runtimeState } from '../api/mockFallback'

const articles = ref([])
const categories = ref([])
const loading = ref(true)
const activeCat = ref('all')
const keyword = ref('')

const leadArticle = computed(() => {
  return articles.value.find((a) => a.featured || String(a.userid) === String(SITE_CONFIG.author.id)) || articles.value[0] || null
})

function categoryName(catId) {
  const found = categories.value.find((c) => String(getId(c)) === String(catId))
  return found ? found.title || found.name : '未分类'
}

function excerpt(text, max) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim()
  return clean.length > max ? `${clean.slice(0, max)}…` : clean
}

function shortDate(str) {
  return String(str || '').slice(0, 10)
}

const filteredArticles = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  return articles.value.filter((a) => {
    const matchCat = activeCat.value === 'all' || String(a.categoryid) === activeCat.value
    if (!matchCat) return false
    if (!kw) return true
    return `${a.title || ''} ${a.body || ''} ${a.authorName || ''}`.toLowerCase().includes(kw)
  })
})

onMounted(async () => {
  loading.value = true
  try {
    const [arts, cats] = await Promise.all([
      getAllItems(TYPE_INDEX.articles),
      getAllItems(TYPE_INDEX.categories),
    ])
    articles.value = arts
    categories.value = cats
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.home {
  padding-top: 22px;
  padding-bottom: 24px;
}

.top-notice {
  margin-bottom: 14px;
}

.repo-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 9px 14px;
  margin-bottom: 18px;
  background: var(--paper-2);
  border: 1px solid var(--line);
  border-left: 3px solid var(--red);
  font-size: 12px;
}

.repo-left {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.repo-url {
  color: var(--red-2);
  font-weight: 500;
  word-break: break-all;
}

.repo-url:hover {
  text-decoration: underline;
}

.repo-right {
  color: var(--muted);
}

.lead {
  padding: 26px 28px;
  margin-bottom: 22px;
  border-top: 3px solid var(--ink);
}

.lead-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.meta-time {
  font-size: 12px;
  color: var(--muted);
}

.lead-title {
  display: block;
  font-family: var(--serif);
  font-size: clamp(22px, 3vw, 31px);
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: 0.02em;
  color: var(--ink);
}

.lead-title:hover {
  color: var(--red);
}

.lead-excerpt {
  margin: 12px 0 0;
  color: var(--ink-2);
  font-size: 14.5px;
  max-width: 72ch;
}

.lead-foot {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  font-size: 12.5px;
  color: var(--muted);
}

.uid {
  color: var(--gold);
  font-weight: 600;
}

.read-more {
  margin-left: auto;
  color: var(--red);
  font-weight: 600;
}

.filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.cats {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.cat-btn {
  padding: 6px 13px;
  border: 1px solid var(--line);
  background: var(--paper-2);
  color: var(--ink-2);
  font-size: 12.5px;
  border-radius: 2px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.cat-btn:hover {
  border-color: var(--red);
  color: var(--red);
}

.cat-btn.active {
  background: var(--ink);
  border-color: var(--ink);
  color: #fff8f0;
}

.search {
  width: 240px;
}

.news-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.news-card {
  padding: 18px 18px 14px;
  display: flex;
  flex-direction: column;
  transition: transform 0.16s ease, border-color 0.16s ease;
}

.news-card:hover {
  transform: translateY(-2px);
  border-color: var(--gold);
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.card-date {
  font-size: 11.5px;
  color: var(--muted);
}

.card-title {
  font-family: var(--serif);
  font-size: 17px;
  font-weight: 700;
  line-height: 1.4;
  color: var(--ink);
}

.card-title:hover {
  color: var(--red);
}

.card-body {
  margin: 10px 0 14px;
  font-size: 13px;
  color: var(--ink-2);
  line-height: 1.65;
  flex: 1;
}

.card-foot {
  padding-top: 10px;
  border-top: 1px dashed var(--line);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: var(--muted);
}

.more {
  color: var(--red);
  font-weight: 600;
}

@media (max-width: 860px) {
  .news-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .news-grid {
    grid-template-columns: 1fr;
  }

  .search {
    width: 100%;
  }

  .lead {
    padding: 20px;
  }
}
</style>
