import { TABLE_NAMES, TYPE_INDEX } from '../config/site'
import { isForceLocal, requestJson, unwrapResponse } from './client'
import {
  formatNow,
  mockAdd,
  mockGetAll,
  mockGetSingle,
  mockLogin,
  mockReg,
  runtimeState,
} from './mockFallback'

function isOfflineErr(err) {
  const msg = String(err?.message || '')
  return (
    err?.name === 'AbortError' ||
    err?.name === 'TypeError' ||
    msg.includes('Failed to fetch') ||
    msg.includes('HTTP 404') ||
    msg.includes('HTTP 502') ||
    msg.includes('非 JSON 格式')
  )
}

export function getId(item) {
  return item?.id ?? item?._id ?? item?.articleid ?? item?.categoryid ?? item?.userid
}

export async function regUser(form) {
  const payload = {
    username: form.username.trim(),
    pwd: form.pwd,
    age: Number(form.age) || 19,
    realName: form.realName.trim(),
    email: form.email.trim(),
    stuNum: form.stuNum.trim(),
    className: form.className.trim(),
  }
  if (isForceLocal()) {
    runtimeState.mode = 'local'
    return mockReg(payload)
  }
  try {
    const raw = await requestJson('/reg', { method: 'POST', body: payload })
    runtimeState.mode = 'online'
    runtimeState.notice = ''
    return unwrapResponse(raw)
  } catch (err) {
    if (isOfflineErr(err)) {
      runtimeState.mode = 'local'
      runtimeState.notice = '当前接口不可达，已切换至内置快照模式'
      return mockReg(payload)
    }
    throw err
  }
}

export async function loginUser({ username, pwd }) {
  const payload = { username: username.trim(), pwd }
  if (isForceLocal()) {
    runtimeState.mode = 'local'
    return mockLogin(payload)
  }
  try {
    const raw = await requestJson('/login', { method: 'POST', body: payload })
    runtimeState.mode = 'online'
    runtimeState.notice = ''
    const data = unwrapResponse(raw)
    return data?.user || data
  } catch (err) {
    if (isOfflineErr(err)) {
      runtimeState.mode = 'local'
      runtimeState.notice = '当前接口不可达，已切换至内置快照模式'
      return mockLogin(payload)
    }
    throw err
  }
}

export async function getAllItems(typeIndex, extra = {}) {
  const table = TABLE_NAMES[typeIndex]
  if (isForceLocal()) {
    runtimeState.mode = 'local'
    return mockGetAll(table)
  }
  try {
    const raw = await requestJson('/getallitems', {
      method: 'GET',
      params: { typeIndex, ...extra },
    })
    runtimeState.mode = 'online'
    runtimeState.notice = ''
    const data = unwrapResponse(raw)
    return Array.isArray(data) ? data : data?.items || data?.records || []
  } catch (err) {
    if (isOfflineErr(err)) {
      runtimeState.mode = 'local'
      runtimeState.notice = '当前接口不可达，已切换至内置快照模式'
      return mockGetAll(table)
    }
    throw err
  }
}

// 严格调用 GET /api/demo/getsingle?typeIndex=...&id=...
export async function getSingleItem(typeIndex, id) {
  const table = TABLE_NAMES[typeIndex]
  if (isForceLocal()) {
    runtimeState.mode = 'local'
    return mockGetSingle(table, id)
  }
  try {
    const raw = await requestJson('/getsingle', {
      method: 'GET',
      params: { typeIndex, id },
    })
    runtimeState.mode = 'online'
    runtimeState.notice = ''
    const data = unwrapResponse(raw)
    if (Array.isArray(data)) return data[0] || null
    return data
  } catch (err) {
    if (isOfflineErr(err)) {
      runtimeState.mode = 'local'
      runtimeState.notice = '当前接口不可达，已切换至内置快照模式'
      return mockGetSingle(table, id)
    }
    throw err
  }
}

export async function addItem(typeIndex, data) {
  const table = TABLE_NAMES[typeIndex]
  const body = { ...data, typeIndex, addedTime: data.addedTime || formatNow() }
  if (isForceLocal()) {
    runtimeState.mode = 'local'
    return mockAdd(table, body)
  }
  try {
    const raw = await requestJson('/additem', {
      method: 'POST',
      body,
    })
    runtimeState.mode = 'online'
    runtimeState.notice = ''
    return unwrapResponse(raw)
  } catch (err) {
    if (isOfflineErr(err)) {
      runtimeState.mode = 'local'
      runtimeState.notice = '当前接口不可达，已切换至内置快照模式'
      return mockAdd(table, body)
    }
    throw err
  }
}

export { TYPE_INDEX, TABLE_NAMES, formatNow }
