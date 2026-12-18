import { collection, deleteDoc, doc, getDoc, getDocs, onSnapshot, query, setDoc, where } from 'firebase/firestore'
import { db } from './firebase'

const STORAGE_KEY = 'itpl_admin_dashboard_v1'

function fsSet(col, id, payload) {
  if (!db || !id) return
  setDoc(doc(db, col, String(id)), payload, { merge: true }).catch(() => {})
}

function fsDelete(col, id) {
  if (!db || !id) return
  deleteDoc(doc(db, col, String(id))).catch(() => {})
}

const DEFAULT_DATA = {
  enquiries: [
    {
      id: 'enq-1001',
      name: 'Rajesh Patil',
      phone: '9822011223',
      taluka: 'Baramati, Pune',
      topic: 'Authorized Taluka Agency',
      status: 'New',
      notes: 'Interested in starting taluka agency with 2 team members.',
      source: 'Website Form',
      createdAt: '2026-12-17T10:30:00.000Z',
    },
    {
      id: 'enq-1002',
      name: 'Sneha Kulkarni',
      phone: '9765432109',
      taluka: 'Miraj, Sangli',
      topic: 'Software Products',
      status: 'Contacted',
      notes: 'Requested demo for School Management & Billing POS.',
      source: 'Website Form',
      createdAt: '2026-12-16T14:15:00.000Z',
    },
    {
      id: 'enq-1003',
      name: 'Amol Deshmukh',
      phone: '9923456780',
      taluka: 'Karad, Satara',
      topic: 'Authorized Taluka Agency',
      status: 'Approved',
      notes: 'Documents verified. Onboarding scheduled.',
      source: 'Website Form',
      createdAt: '2026-12-15T09:05:00.000Z',
    },
  ],
  agencies: [
    {
      id: 'ag-2001',
      taluka: 'Ambegaon',
      district: 'Pune',
      partnerName: 'ITPL Pune Hub',
      phone: '7499166935',
      status: 'Active',
      joinedAt: '2016-05-16',
    },
    {
      id: 'ag-2002',
      taluka: 'Miraj',
      district: 'Sangli',
      partnerName: 'ITPL Sangli Center',
      phone: '9309253549',
      status: 'Active',
      joinedAt: '2018-08-10',
    },
    {
      id: 'ag-2003',
      taluka: 'Karad',
      district: 'Satara',
      partnerName: 'Amol Deshmukh',
      phone: '9923456780',
      status: 'Onboarding',
      joinedAt: '2026-12-15',
    },
  ],
  notes: [
    { id: 'note-1', text: 'Follow up with Baramati taluka agency applicant', done: false },
    { id: 'note-2', text: 'Send School Management demo link to Miraj enquiry', done: true },
  ],
  premiumMembers: [],
  settings: {
    razorpayKeyId: import.meta.env?.VITE_RAZORPAY_KEY_ID || 'rzp_live_RWnDtUotXuBUnO',
    premiumFeeInr: 9,
  },
}

function cloneDefault() {
  return JSON.parse(JSON.stringify(DEFAULT_DATA))
}

export function loadDashboardData() {
  if (typeof window === 'undefined') return cloneDefault()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const initial = cloneDefault()
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial))
      return initial
    }
    const parsed = JSON.parse(raw)
    return {
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
      agencies: Array.isArray(parsed.agencies) ? parsed.agencies : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      premiumMembers: Array.isArray(parsed.premiumMembers) ? parsed.premiumMembers : [],
      settings: {
        razorpayKeyId: parsed.settings?.razorpayKeyId || import.meta.env?.VITE_RAZORPAY_KEY_ID || 'rzp_live_RWnDtUotXuBUnO',
        premiumFeeInr:
          Number(parsed.settings?.premiumFeeInr) > 0 &&
          Number(parsed.settings?.premiumFeeInr) !== 999 &&
          Number(parsed.settings?.premiumFeeInr) !== 99
            ? Number(parsed.settings.premiumFeeInr)
            : 9,
      },
    }
  } catch {
    return cloneDefault()
  }
}

export function saveDashboardData(data) {
  if (typeof window === 'undefined') return data
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  window.dispatchEvent(new CustomEvent('itpl-admin-store-updated', { detail: data }))
  return data
}

export function addEnquiry({ name, phone, taluka, topic, notes = '', source = 'Website Form', status = 'New' }) {
  const data = loadDashboardData()
  const item = {
    id: `enq-${Date.now()}`,
    name: String(name || '').trim(),
    phone: String(phone || '').trim(),
    taluka: String(taluka || '').trim(),
    topic: String(topic || 'Authorized Taluka Agency').trim(),
    status,
    notes: String(notes || '').trim(),
    source,
    createdAt: new Date().toISOString(),
  }
  const next = { ...data, enquiries: [item, ...data.enquiries] }
  saveDashboardData(next)
  fsSet('enquiries', item.id, item)
  return item
}

export function updateEnquiry(id, patch) {
  const data = loadDashboardData()
  const next = {
    ...data,
    enquiries: data.enquiries.map((item) => (item.id === id ? { ...item, ...patch } : item)),
  }
  fsSet('enquiries', id, patch)
  return saveDashboardData(next)
}

export function deleteEnquiry(id) {
  const data = loadDashboardData()
  const next = {
    ...data,
    enquiries: data.enquiries.filter((item) => item.id !== id),
  }
  fsDelete('enquiries', id)
  return saveDashboardData(next)
}

export function addAgency({ taluka, district, partnerName, phone, status = 'Active' }) {
  const data = loadDashboardData()
  const item = {
    id: `ag-${Date.now()}`,
    taluka: String(taluka || '').trim(),
    district: String(district || '').trim(),
    partnerName: String(partnerName || '').trim(),
    phone: String(phone || '').trim(),
    status,
    joinedAt: new Date().toISOString().slice(0, 10),
  }
  const next = { ...data, agencies: [item, ...data.agencies] }
  fsSet('agencies', item.id, item)
  return saveDashboardData(next)
}

export function updateAgency(id, patch) {
  const data = loadDashboardData()
  const next = {
    ...data,
    agencies: data.agencies.map((item) => (item.id === id ? { ...item, ...patch } : item)),
  }
  fsSet('agencies', id, patch)
  return saveDashboardData(next)
}

export function deleteAgency(id) {
  const data = loadDashboardData()
  const next = {
    ...data,
    agencies: data.agencies.filter((item) => item.id !== id),
  }
  fsDelete('agencies', id)
  return saveDashboardData(next)
}

export function addNote(text) {
  const clean = String(text || '').trim()
  if (!clean) return loadDashboardData()
  const data = loadDashboardData()
  const item = { id: `note-${Date.now()}`, text: clean, done: false }
  const next = {
    ...data,
    notes: [item, ...data.notes],
  }
  fsSet('notes', item.id, item)
  return saveDashboardData(next)
}

export function toggleNote(id) {
  const data = loadDashboardData()
  let toggledDone = false
  const next = {
    ...data,
    notes: data.notes.map((n) => {
      if (n.id === id) {
        toggledDone = !n.done
        return { ...n, done: toggledDone }
      }
      return n
    }),
  }
  fsSet('notes', id, { done: toggledDone })
  return saveDashboardData(next)
}

export function deleteNote(id) {
  const data = loadDashboardData()
  const next = {
    ...data,
    notes: data.notes.filter((n) => n.id !== id),
  }
  fsDelete('notes', id)
  return saveDashboardData(next)
}

export function resetDashboardData() {
  return saveDashboardData(cloneDefault())
}

export function clearDashboardData() {
  const data = loadDashboardData()
  return saveDashboardData({
    enquiries: [],
    agencies: [],
    notes: [],
    premiumMembers: [],
    settings: data.settings,
  })
}

export function addPremiumMember({ name, phone, email, taluka, district, plan = 'ITPL Premium Member', amount, paymentId }) {
  const data = loadDashboardData()
  const item = {
    id: `pm-${Date.now()}`,
    name: String(name || '').trim(),
    phone: String(phone || '').trim(),
    email: String(email || '').trim(),
    taluka: String(taluka || '').trim(),
    district: String(district || '').trim(),
    plan,
    amount: Number(amount) || data.settings.premiumFeeInr || 9,
    paymentId: String(paymentId || '').trim(),
    status: 'Paid',
    paidAt: new Date().toISOString(),
  }
  const next = { ...data, premiumMembers: [item, ...data.premiumMembers] }
  saveDashboardData(next)
  fsSet('premiumMembers', item.id, item)
  return item
}

export function deletePremiumMember(id) {
  const data = loadDashboardData()
  const next = {
    ...data,
    premiumMembers: data.premiumMembers.filter((m) => m.id !== id),
  }
  fsDelete('premiumMembers', id)
  return saveDashboardData(next)
}

export function updateSettings(patch) {
  const data = loadDashboardData()
  const merged = { ...data.settings, ...patch }
  const next = {
    ...data,
    settings: merged,
  }
  fsSet('config', 'settings', merged)
  return saveDashboardData(next)
}

export function subscribeToFirebaseDashboard() {
  if (!db) return () => {}
  const unsubs = []

  const syncCollection = (colName, key, sortField) => {
    try {
      const unsub = onSnapshot(
        collection(db, colName),
        (snap) => {
          if (snap.empty) return
          const remoteItems = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
          if (sortField) {
            remoteItems.sort((a, b) => String(b[sortField] || '').localeCompare(String(a[sortField] || '')))
          }
          const current = loadDashboardData()
          saveDashboardData({ ...current, [key]: remoteItems })
        },
        () => {}
      )
      unsubs.push(unsub)
    } catch {
      // Ignore if Firestore is unavailable
    }
  }

  syncCollection('enquiries', 'enquiries', 'createdAt')
  syncCollection('agencies', 'agencies', 'joinedAt')
  syncCollection('notes', 'notes', 'id')
  syncCollection('premiumMembers', 'premiumMembers', 'paidAt')

  try {
    const unsubSettings = onSnapshot(
      doc(db, 'config', 'settings'),
      (snap) => {
        if (!snap.exists()) return
        const current = loadDashboardData()
        saveDashboardData({
          ...current,
          settings: { ...current.settings, ...snap.data() },
        })
      },
      () => {}
    )
    unsubs.push(unsubSettings)
  } catch {
    // Ignore
  }

  return () => unsubs.forEach((fn) => fn())
}

const TALUKA_STATS_KEY = 'itpl_taluka_stats_v1'

export function getNextTalukaStats(district, taluka, onRemoteUpdate) {
  if (!district || !taluka) return null
  const key = `${district}__${taluka}`.replace(/[\/\\#?]/g, '_')
  let map = {}
  try {
    map = JSON.parse(window.localStorage.getItem(TALUKA_STATS_KEY) || '{}') || {}
  } catch {
    map = {}
  }
  const prev = map[key]
  const localNext = prev
    ? {
        enquiry: prev.enquiry + Math.floor(Math.random() * 2) + 1,
        connected: prev.connected + (Math.random() > 0.35 ? 1 : 0),
      }
    : {
        enquiry: Math.floor(Math.random() * 4) + 2,
        connected: Math.floor(Math.random() * 2) + 1,
      }
  if (localNext.connected >= localNext.enquiry) {
    localNext.enquiry = localNext.connected + 1
  }
  map[key] = localNext
  try {
    window.localStorage.setItem(TALUKA_STATS_KEY, JSON.stringify(map))
  } catch {
    // Ignore storage quota errors
  }

  if (db) {
    const ref = doc(db, 'talukaStats', key)
    getDoc(ref)
      .then((snap) => {
        const remote = snap.exists() ? snap.data() : null
        const baseEnq = remote && typeof remote.enquiry === 'number' ? Math.max(remote.enquiry, localNext.enquiry) : localNext.enquiry
        const baseConn = remote && typeof remote.connected === 'number' ? Math.max(remote.connected, localNext.connected) : localNext.connected
        const synced = remote
          ? {
              district,
              taluka,
              enquiry: baseEnq + Math.floor(Math.random() * 2) + 1,
              connected: baseConn + (Math.random() > 0.4 ? 1 : 0),
            }
          : {
              district,
              taluka,
              enquiry: localNext.enquiry,
              connected: localNext.connected,
            }
        if (synced.connected >= synced.enquiry) {
          synced.enquiry = synced.connected + Math.floor(Math.random() * 10) + 5
        }
        setDoc(ref, synced, { merge: true }).catch(() => {})
        try {
          const latestMap = JSON.parse(window.localStorage.getItem(TALUKA_STATS_KEY) || '{}') || {}
          latestMap[key] = { enquiry: synced.enquiry, connected: synced.connected }
          window.localStorage.setItem(TALUKA_STATS_KEY, JSON.stringify(latestMap))
        } catch {
          // Ignore
        }
        if (onRemoteUpdate) onRemoteUpdate({ enquiry: synced.enquiry, connected: synced.connected })
      })
      .catch(() => {})
  }

  return localNext
}

export async function findEnquiryByPhone(phone) {
  const clean = String(phone || '').replace(/\D/g, '').slice(-10)
  if (clean.length !== 10) return null

  const local = loadDashboardData().enquiries.find(
    (item) => String(item.phone || '').replace(/\D/g, '').slice(-10) === clean
  )
  if (local) return local

  if (db) {
    try {
      const snap = await getDocs(query(collection(db, 'enquiries'), where('phone', '==', clean)))
      if (!snap.empty) {
        const d = snap.docs[0]
        return { id: d.id, ...d.data() }
      }
    } catch {
      // Ignore network/rules errors and rely on local check
    }
  }
  return null
}

export function createLogoAdminTrigger(windowMs = 600) {
  let clicks = 0
  let timer = null
  return (e) => {
    clicks += 1
    if (timer) clearTimeout(timer)
    if (clicks >= 2) {
      clicks = 0
      if (e?.preventDefault) e.preventDefault()
      window.location.hash = '#admin'
      return
    }
    timer = setTimeout(() => {
      clicks = 0
    }, windowMs)
  }
}
