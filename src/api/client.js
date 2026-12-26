import { SITE_CONFIG } from '../config/site'

const STORAGE_KEYS = {
  baseUrl: 'campus_news_api_base_v2',
  forceLocal: 'campus_news_force_local_v2',
  db: 'campus_news_local_db_v2',
}

export function isFileProtocol() {
  return typeof window !== 'undefined' && window.location.protocol === 'file:'
}

export function getApiBaseUrl() {
  const saved = localStorage.getItem(STORAGE_KEYS.baseUrl)
  if (saved !== null) return saved.trim().replace(/\/+$/, '')
  return (import.meta.env.VITE_API_BASE || SITE_CONFIG.defaultApiBase).trim().replace(/\/+$/, '')
}

export function setApiBaseUrl(url) {
  localStorage.setItem(STORAGE_KEYS.baseUrl, (url || '').trim().replace(/\/+$/, ''))
}

export function isForceLocal() {
  return localStorage.getItem(STORAGE_KEYS.forceLocal) === 'true'
}

export function setForceLocal(enabled) {
  localStorage.setItem(STORAGE_KEYS.forceLocal, enabled ? 'true' : 'false')
}

export function buildEndpoint(endpoint) {
  const base = getApiBaseUrl()
  const cleanEp = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
  if (!base) return `/api/demo${cleanEp}`
  return `${base}${cleanEp}`
}

export function unwrapResponse(payload) {
  if (payload === null || payload === undefined) return payload
  if (Array.isArray(payload)) return payload
  if (typeof payload !== 'object') return payload

  const code = payload.code
  const badCode = code !== undefined && code !== 0 && code !== 200 && code !== '0' && code !== '200'
  if (badCode || payload.success === false) {
    const err = new Error(payload.msg || payload.message || payload.error || '接口返回异常')
    err.payload = payload
    throw err
  }
  if ('data' in payload && payload.data !== undefined) return payload.data
  if ('result' in payload && payload.result !== undefined) return payload.result
  if ('list' in payload && payload.list !== undefined) return payload.list
  if ('rows' in payload && payload.rows !== undefined) return payload.rows
  return payload
}

export async function requestJson(endpoint, { method = 'GET', params, body } = {}) {
  const full = buildEndpoint(endpoint)
  if (isFileProtocol() && !/^https?:\/\//i.test(full)) {
    throw new TypeError('Failed to fetch: file:// 本地直接打开，使用内置快照')
  }

  const origin =
    window.location.origin && window.location.origin !== 'null'
      ? window.location.origin
      : 'http://localhost'
  const urlObj = new URL(full, origin)
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        urlObj.searchParams.set(k, String(v))
      }
    })
  }

  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 4500)
  try {
    const res = await fetch(urlObj.toString(), {
      method,
      signal: controller.signal,
      headers: method === 'POST' ? { 'Content-Type': 'application/json' } : undefined,
      body: method === 'POST' ? JSON.stringify(body || {}) : undefined,
    })
    const text = await res.text()
    let json = null
    try {
      json = text ? JSON.parse(text) : null
    } catch {
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      throw new Error('接口返回非 JSON 格式')
    }
    if (!res.ok) {
      throw new Error(json?.msg || json?.message || `HTTP ${res.status}`)
    }
    return json
  } finally {
    window.clearTimeout(timer)
  }
}

export { STORAGE_KEYS }
