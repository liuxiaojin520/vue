<template>
  <div class="backdrop" @click.self="$emit('close')">
    <div class="modal panel">
      <div class="head">
        <div>
          <h3>后端接口设置</h3>
          <p>支持在学校内网地址、同源相对路径与内置快照间切换</p>
        </div>
        <button class="btn sm" type="button" @click="$emit('close')">关闭</button>
      </div>

      <div class="body">
        <label class="field">
          <span>API 基础地址（不含结尾斜杠）</span>
          <input v-model="base" class="input" placeholder="http://10.1.6.130/api/demo 或留空走同源 /api/demo" />
        </label>

        <div class="presets">
          <button class="btn sm" type="button" @click="base = 'http://10.1.6.130/api/demo'">
            学校内网默认地址
          </button>
          <button class="btn sm" type="button" @click="base = ''">同源 /api/demo</button>
        </div>

        <label class="chk">
          <input v-model="forceLocal" type="checkbox" />
          <span>强制使用内置快照（离线演示更流畅）</span>
        </label>

        <div class="ref">
          <strong>当前已对接全部 5 个接口：</strong>
          <div><code>POST /reg</code> · <code>POST /login</code> · <code>GET /getallitems</code> · <code>GET /getsingle</code> · <code>POST /additem</code></div>
          <div><code>typeIndex：0=users, 1=articles, 4=comments, 5=categories, 7=subitems</code></div>
        </div>
      </div>

      <div class="foot">
        <button class="btn sm" type="button" @click="handleReset">重置快照数据</button>
        <div class="right">
          <button class="btn sm" type="button" @click="$emit('close')">取消</button>
          <button class="btn primary sm" type="button" @click="handleSave">保存并刷新</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { getApiBaseUrl, isForceLocal, setApiBaseUrl, setForceLocal } from '../api/client'
import { resetLocalDb } from '../api/mockFallback'

const emit = defineEmits(['close'])
const base = ref(getApiBaseUrl())
const forceLocal = ref(isForceLocal())

function handleSave() {
  setApiBaseUrl(base.value)
  setForceLocal(forceLocal.value)
  emit('close')
  window.location.reload()
}

function handleReset() {
  resetLocalDb()
  window.location.reload()
}
</script>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 60;
  background: rgba(23, 22, 26, 0.45);
  display: grid;
  place-items: center;
  padding: 18px;
}

.modal {
  width: 100%;
  max-width: 500px;
  padding: 22px;
}

.head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 16px;
}

.head h3 {
  margin: 0;
  font-family: var(--serif);
  font-size: 18px;
}

.head p {
  margin: 4px 0 0;
  font-size: 12px;
  color: var(--muted);
}

.body {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.presets {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.chk {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--ink-2);
  cursor: pointer;
}

.ref {
  padding: 10px 12px;
  background: var(--paper);
  border: 1px solid var(--line);
  font-size: 11.5px;
  color: var(--ink-2);
  line-height: 1.7;
}

.ref code {
  color: var(--red-2);
}

.foot {
  margin-top: 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.right {
  display: flex;
  gap: 8px;
}
</style>
