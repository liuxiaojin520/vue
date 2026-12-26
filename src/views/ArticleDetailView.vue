<template>
  <section class="wrap detail">
    <RouterLink to="/" class="back-link">← 返回新闻首页</RouterLink>

    <div v-if="loading" class="empty-box">正在通过 getsingle 接口读取新闻详情…</div>
    <div v-else-if="!article" class="empty-box">未找到这篇新闻（id: {{ props.id }}）</div>

    <template v-else>
      <article class="article panel">
        <div class="art-meta">
          <span class="tag">{{ categoryName }}</span>
          <span class="meta-text">发布时间：{{ article.addedTime || '未知' }}</span>
          <span class="meta-text">发布者：{{ article.authorName || '校媒中心' }}</span>
          <span class="meta-text">用户ID：{{ article.userid ?? 0 }}</span>
          <span class="tag gold">getsingle 已调用</span>
        </div>

        <h1 class="art-title">{{ article.title }}</h1>

        <div class="art-body">
          <p v-for="(para, idx) in paragraphs" :key="idx">{{ para }}</p>
        </div>
      </article>

      <!-- Subitems Section (Requirement 8: typeIndex = 7) -->
      <section class="block">
        <div class="section-heading">
          <h2>延伸资料 · 子项（subitems）</h2>
          <small>对应表索引 typeIndex = 7 · 共 {{ subitems.length }} 条</small>
        </div>

        <div v-if="subitems.length" class="sub-grid">
          <div v-for="sub in subitems" :key="getId(sub)" class="sub-card panel">
            <div class="sub-top">
              <span class="tag gold">{{ sub.subType || '延伸资料' }}</span>
              <small>{{ sub.addedTime }}</small>
            </div>
            <h3>{{ sub.title }}</h3>
            <p>{{ sub.body || sub.content }}</p>
            <div class="sub-foot">
              补充者：{{ sub.authorName || '匿名' }}（UID: {{ sub.userid ?? 0 }}）
            </div>
          </div>
        </div>
        <div v-else class="empty-box compact">暂无延伸资料，欢迎登录后补充时间线、来源或实用提示。</div>

        <div class="panel form-box">
          <h3>补充子项资料</h3>
          <div v-if="!isLoggedIn" class="notice-bar">
            <span>登录后即可为本篇新闻添加子项资料（自动写入用户 ID）。</span>
            <RouterLink :to="`/login?redirect=${encodeURIComponent(route.fullPath)}`" class="btn primary sm">
              去登录
            </RouterLink>
          </div>
          <form v-else class="sub-form" @submit.prevent="submitSubitem">
            <div class="row-2">
              <label class="field">
                <span>子项类型</span>
                <select v-model="subForm.subType" class="select">
                  <option value="关键时间线">关键时间线</option>
                  <option value="资料来源">资料来源</option>
                  <option value="实用提示">实用提示</option>
                  <option value="延伸阅读">延伸阅读</option>
                  <option value="技术清单">技术清单</option>
                </select>
              </label>
              <label class="field">
                <span>子项标题 *</span>
                <input v-model="subForm.title" class="input" required placeholder="例如：报名与截止时间" />
              </label>
            </div>
            <label class="field">
              <span>详细内容 *</span>
              <input v-model="subForm.body" class="input" required placeholder="填写该子项的具体说明…" />
            </label>
            <div class="form-foot">
              <span class="hint">当前用户：{{ displayName }}（userid: {{ userid }}）</span>
              <button class="btn primary sm" type="submit" :disabled="subBusy">
                {{ subBusy ? '提交中…' : '添加子项' }}
              </button>
            </div>
          </form>
        </div>
      </section>

      <!-- Comments Section (Requirement 5: typeIndex = 4) -->
      <section class="block">
        <div class="section-heading">
          <h2>读者评论</h2>
          <small>对应表索引 typeIndex = 4 · 共 {{ comments.length }} 条</small>
        </div>

        <div class="panel form-box">
          <h3>发表评论</h3>
          <div v-if="!isLoggedIn" class="notice-bar">
            <span>评论必须登录后才能发表，数据里会自动携带用户 ID。</span>
            <RouterLink :to="`/login?redirect=${encodeURIComponent(route.fullPath)}`" class="btn primary sm">
              立即登录
            </RouterLink>
          </div>
          <form v-else class="sub-form" @submit.prevent="submitComment">
            <label class="field">
              <span>评论正文 *</span>
              <textarea
                v-model="commentBody"
                class="textarea"
                required
                placeholder="写下你的观点、补充或建议…"
              ></textarea>
            </label>
            <div class="form-foot">
              <span class="hint">当前评论身份：{{ displayName }}（userid: {{ userid }}）</span>
              <button class="btn primary" type="submit" :disabled="cmtBusy">
                {{ cmtBusy ? '发表中…' : '发表评论' }}
              </button>
            </div>
          </form>
        </div>

        <div v-if="comments.length" class="cmt-list">
          <div v-for="c in comments" :key="getId(c)" class="cmt-card panel">
            <div class="cmt-head">
              <b>{{ c.authorName || '匿名用户' }}</b>
              <span class="meta-text">UID: {{ c.userid ?? 0 }}</span>
              <span class="spacer"></span>
              <span class="meta-text">{{ c.addedTime }}</span>
            </div>
            <p class="cmt-body">{{ c.body || c.content }}</p>
          </div>
        </div>
        <div v-else class="empty-box compact">暂无评论，来写下第一条吧。</div>
      </section>
    </template>
  </section>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { TYPE_INDEX, addItem, getAllItems, getId, getSingleItem } from '../api/demo'
import { useAuth } from '../stores/auth'

const props = defineProps({
  id: { type: [String, Number], required: true },
})

const route = useRoute()
const { state: authState, isLoggedIn, userid, displayName } = useAuth()

const article = ref(null)
const categories = ref([])
const comments = ref([])
const subitems = ref([])
const loading = ref(true)

const commentBody = ref('')
const cmtBusy = ref(false)
const subBusy = ref(false)

const subForm = reactive({
  subType: '关键时间线',
  title: '',
  body: '',
})

const categoryName = computed(() => {
  const found = categories.value.find((c) => String(getId(c)) === String(article.value?.categoryid))
  return found ? found.title || found.name : '未分类'
})

const paragraphs = computed(() => {
  return String(article.value?.body || '')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
})

function matchArticle(item) {
  const vals = [item.articleid, item.parentid, item.parentId, item.targetId]
  return vals.some((v) => v !== undefined && String(v) === String(props.id))
}

async function loadDetail() {
  loading.value = true
  try {
    const [detail, cats, allCmts, allSubs] = await Promise.all([
      getSingleItem(TYPE_INDEX.articles, props.id),
      getAllItems(TYPE_INDEX.categories),
      getAllItems(TYPE_INDEX.comments),
      getAllItems(TYPE_INDEX.subitems),
    ])
    article.value = detail
    categories.value = cats
    comments.value = allCmts.filter(matchArticle)
    subitems.value = allSubs.filter(matchArticle)
  } finally {
    loading.value = false
  }
}

async function submitSubitem() {
  if (!isLoggedIn.value) return
  subBusy.value = true
  try {
    await addItem(TYPE_INDEX.subitems, {
      articleid: Number(props.id) || props.id,
      parentid: Number(props.id) || props.id,
      subType: subForm.subType,
      title: subForm.title.trim(),
      body: subForm.body.trim(),
      userid: userid.value,
      authorName: authState.user?.username || displayName.value,
    })
    subForm.title = ''
    subForm.body = ''
    const allSubs = await getAllItems(TYPE_INDEX.subitems)
    subitems.value = allSubs.filter(matchArticle)
  } finally {
    subBusy.value = false
  }
}

async function submitComment() {
  if (!isLoggedIn.value || !commentBody.value.trim()) return
  cmtBusy.value = true
  try {
    await addItem(TYPE_INDEX.comments, {
      articleid: Number(props.id) || props.id,
      userid: userid.value,
      replyType: '文章',
      body: commentBody.value.trim(),
      authorName: authState.user?.username || displayName.value,
    })
    commentBody.value = ''
    const allCmts = await getAllItems(TYPE_INDEX.comments)
    comments.value = allCmts.filter(matchArticle)
  } finally {
    cmtBusy.value = false
  }
}

onMounted(loadDetail)
watch(() => props.id, loadDetail)
</script>

<style scoped>
.detail {
  padding-top: 22px;
  padding-bottom: 30px;
}

.back-link {
  display: inline-block;
  margin-bottom: 14px;
  font-size: 13px;
  color: var(--ink-2);
}

.back-link:hover {
  color: var(--red);
}

.article {
  padding: 28px 32px;
  border-top: 3px solid var(--ink);
}

.art-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}

.meta-text {
  font-size: 12px;
  color: var(--muted);
}

.art-title {
  margin: 0 0 18px;
  font-family: var(--serif);
  font-size: clamp(24px, 3.2vw, 32px);
  line-height: 1.3;
}

.art-body {
  font-size: 15.5px;
  line-height: 1.9;
  color: var(--ink-2);
}

.art-body p {
  margin: 0 0 14px;
}

.block {
  margin-top: 32px;
}

.sub-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 16px;
}

.sub-card {
  padding: 16px 18px;
  border-left: 3px solid var(--gold);
}

.sub-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.sub-top small {
  font-size: 11px;
  color: var(--muted);
}

.sub-card h3 {
  margin: 10px 0 6px;
  font-family: var(--serif);
  font-size: 16px;
}

.sub-card p {
  margin: 0 0 8px;
  font-size: 13.5px;
  color: var(--ink-2);
}

.sub-foot {
  font-size: 11.5px;
  color: var(--muted);
}

.form-box {
  padding: 18px 20px;
  margin-top: 14px;
}

.form-box h3 {
  margin: 0 0 12px;
  font-family: var(--serif);
  font-size: 16px;
}

.sub-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.row-2 {
  display: grid;
  grid-template-columns: 180px 1fr;
  gap: 12px;
}

.form-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.hint {
  font-size: 12px;
  color: var(--muted);
}

.cmt-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 16px;
}

.cmt-card {
  padding: 16px 18px;
}

.cmt-head {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 13px;
}

.spacer {
  flex: 1;
}

.cmt-body {
  margin: 10px 0 0;
  font-size: 14px;
  color: var(--ink-2);
  line-height: 1.75;
}

.compact {
  padding: 24px 16px;
}

@media (max-width: 680px) {
  .article {
    padding: 20px;
  }

  .sub-grid,
  .row-2 {
    grid-template-columns: 1fr;
  }
}
</style>
