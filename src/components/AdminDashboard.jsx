import { useEffect, useMemo, useState } from 'react'
import {
  addAgency,
  addEnquiry,
  addNote,
  clearDashboardData,
  deleteAgency,
  deleteEnquiry,
  deleteNote,
  deletePremiumMember,
  loadDashboardData,
  resetDashboardData,
  saveDashboardData,
  subscribeToFirebaseDashboard,
  toggleNote,
  updateAgency,
  updateEnquiry,
  updateSettings,
} from '../adminStore'
import '../admin.css'

const ADMIN_PASSCODE = 'itpl2026'

const ENQUIRY_STATUSES = ['New', 'Contacted', 'Approved', 'Archived']
const AGENCY_STATUSES = ['Active', 'Onboarding', 'Pending']
const TOPICS = [
  'Authorized Taluka Agency',
  'Software Products',
  'Website / Mobile App',
  'Internship / Training',
]

function formatDate(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function AdminDashboard({ onExit }) {
  const [authed, setAuthed] = useState(false)
  const [passcode, setPasscode] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [authError, setAuthError] = useState('')

  const [tab, setTab] = useState('overview')
  const [data, setData] = useState(() => loadDashboardData())

  // Filters
  const [enqSearch, setEnqSearch] = useState('')
  const [enqStatus, setEnqStatus] = useState('All')
  const [agSearch, setAgSearch] = useState('')

  // Add forms
  const [showAddEnq, setShowAddEnq] = useState(false)
  const [newEnq, setNewEnq] = useState({
    name: '',
    phone: '',
    taluka: '',
    topic: TOPICS[0],
    status: 'New',
    notes: '',
  })

  const [showAddAg, setShowAddAg] = useState(false)
  const [newAg, setNewAg] = useState({
    taluka: '',
    district: '',
    partnerName: '',
    phone: '',
    status: 'Active',
  })

  const [noteInput, setNoteInput] = useState('')
  const [editingNoteId, setEditingNoteId] = useState(null)
  const [editingNoteText, setEditingNoteText] = useState('')
  const [statusBanner, setStatusBanner] = useState('')
  const [rzpKey, setRzpKey] = useState(() => loadDashboardData().settings?.razorpayKeyId || '')
  const [rzpFee, setRzpFee] = useState(() => String(loadDashboardData().settings?.premiumFeeInr || 999))

  useEffect(() => {
    const sync = () => setData(loadDashboardData())
    window.addEventListener('storage', sync)
    window.addEventListener('itpl-admin-store-updated', sync)
    const unsubFirebase = subscribeToFirebaseDashboard()
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('itpl-admin-store-updated', sync)
      unsubFirebase()
    }
  }, [])

  const notify = (msg) => {
    setStatusBanner(msg)
    setTimeout(() => setStatusBanner(''), 3000)
  }

  const handleLogin = (e) => {
    e.preventDefault()
    if (passcode.trim() === ADMIN_PASSCODE) {
      setAuthed(true)
      setAuthError('')
    } else {
      setAuthError('Invalid passcode. Default passcode is itpl2026.')
    }
  }

  const handleLock = () => {
    setAuthed(false)
    setPasscode('')
  }

  const stats = useMemo(() => {
    const totalEnq = data.enquiries.length
    const newEnqCount = data.enquiries.filter((e) => e.status === 'New').length
    const approvedEnqCount = data.enquiries.filter((e) => e.status === 'Approved').length
    const activeAgencies = data.agencies.filter((a) => a.status === 'Active').length
    const conversion = totalEnq ? Math.round((approvedEnqCount / totalEnq) * 100) : 0
    return { totalEnq, newEnqCount, approvedEnqCount, activeAgencies, conversion }
  }, [data])

  const topicBreakdown = useMemo(() => {
    const counts = new Map()
    data.enquiries.forEach((e) => {
      const k = e.topic || 'Other'
      counts.set(k, (counts.get(k) || 0) + 1)
    })
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1])
  }, [data.enquiries])

  const filteredEnquiries = useMemo(() => {
    const q = enqSearch.trim().toLowerCase()
    return data.enquiries.filter((e) => {
      if (enqStatus !== 'All' && e.status !== enqStatus) return false
      if (!q) return true
      return [e.name, e.phone, e.taluka, e.topic, e.notes].some((v) =>
        String(v || '').toLowerCase().includes(q)
      )
    })
  }, [data.enquiries, enqSearch, enqStatus])

  const filteredAgencies = useMemo(() => {
    const q = agSearch.trim().toLowerCase()
    return data.agencies.filter((a) => {
      if (!q) return true
      return [a.taluka, a.district, a.partnerName, a.phone, a.status].some((v) =>
        String(v || '').toLowerCase().includes(q)
      )
    })
  }, [data.agencies, agSearch])

  const submitNewEnquiry = (e) => {
    e.preventDefault()
    addEnquiry({ ...newEnq, source: 'Admin Manual' })
    setNewEnq({ name: '', phone: '', taluka: '', topic: TOPICS[0], status: 'New', notes: '' })
    setShowAddEnq(false)
    notify('Enquiry saved to Admin Dashboard.')
  }

  const submitNewAgency = (e) => {
    e.preventDefault()
    addAgency(newAg)
    setNewAg({ taluka: '', district: '', partnerName: '', phone: '', status: 'Active' })
    setShowAddAg(false)
    notify('Taluka agency saved.')
  }

  const submitNote = (e) => {
    e.preventDefault()
    if (!noteInput.trim()) return
    addNote(noteInput)
    setNoteInput('')
  }

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `itpl-admin-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    notify('Exported JSON backup.')
  }

  const exportCsv = () => {
    const headers = ['ID', 'Name', 'Phone', 'Taluka/District', 'Topic', 'Status', 'Source', 'Notes', 'CreatedAt']
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const rows = data.enquiries.map((e) =>
      [e.id, e.name, e.phone, e.taluka, e.topic, e.status, e.source, e.notes, e.createdAt].map(esc).join(',')
    )
    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `itpl-enquiries-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    notify('Exported enquiries CSV.')
  }

  const importJson = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'))
        saveDashboardData({
          enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
          agencies: Array.isArray(parsed.agencies) ? parsed.agencies : [],
          notes: Array.isArray(parsed.notes) ? parsed.notes : [],
        })
        notify('Backup imported successfully.')
      } catch {
        notify('Invalid JSON file.')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  if (!authed) {
    return (
      <div className="adm-login-wrap">
        <form className="adm-login-card" onSubmit={handleLogin}>
          <img src="logo.png" alt="ITPL" />
          <h1>ITPL Admin Dashboard</h1>
          <p>Enter your admin passcode to view stored enquiries, taluka agencies, and dashboard records.</p>
          <div className="adm-pass-wrap">
            <input
              type={showPass ? 'text' : 'password'}
              placeholder="Admin Passcode"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              autoFocus
              required
            />
            <button
              type="button"
              className="adm-eye-btn"
              onClick={() => setShowPass((v) => !v)}
              aria-label={showPass ? 'Hide passcode' : 'Show passcode'}
              title={showPass ? 'Hide passcode' : 'Show passcode'}
            >
              {showPass ? (
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                  <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
          {authError && <div className="adm-err">{authError}</div>}
          <button className="adm-btn primary" type="submit" style={{ width: '100%', justifyContent: 'center', padding: '12px 16px' }}>
            Unlock Admin Panel →
          </button>
          <button
            type="button"
            className="adm-btn"
            onClick={onExit}
            style={{ width: '100%', justifyContent: 'center', marginTop: 10 }}
          >
            ← Back to Website
          </button>
          <div className="adm-hint">Default passcode: <b>itpl2026</b></div>
        </form>
      </div>
    )
  }

  return (
    <div className="adm-shell">
      <header className="adm-top">
        <div className="adm-top-in">
          <div className="adm-brand">
            <img src="logo.png" alt="ITPL" />
            <div>
              <h1>ITPL Admin Dashboard</h1>
              <span>Stored Enquiries, Taluka Agencies &amp; Network Operations</span>
            </div>
          </div>
          <div className="adm-actions">
            {statusBanner && <span className="adm-badge Active">{statusBanner}</span>}
            <button type="button" className="adm-btn" onClick={onExit}>← View Website</button>
            <button type="button" className="adm-btn danger" onClick={handleLock}>Lock Panel</button>
          </div>
        </div>
      </header>

      <main className="adm-main">
        <div className="adm-tabs" role="tablist">
          <button type="button" className={`adm-tab ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>
            Overview
          </button>
          <button type="button" className={`adm-tab ${tab === 'enquiries' ? 'active' : ''}`} onClick={() => setTab('enquiries')}>
            Enquiries ({data.enquiries.length})
          </button>
          <button type="button" className={`adm-tab ${tab === 'agencies' ? 'active' : ''}`} onClick={() => setTab('agencies')}>
            Taluka Agencies ({data.agencies.length})
          </button>
          <button type="button" className={`adm-tab ${tab === 'premium' ? 'active' : ''}`} onClick={() => setTab('premium')}>
            Premium Members ({data.premiumMembers?.length || 0})
          </button>
          <button type="button" className={`adm-tab ${tab === 'storage' ? 'active' : ''}`} onClick={() => setTab('storage')}>
            Settings &amp; Backup
          </button>
        </div>

        <section className="adm-kpis">
          <div className="adm-kpi">
            <small>Total Stored Enquiries</small>
            <strong>{stats.totalEnq}</strong>
            <div className="sub">{stats.newEnqCount} awaiting review</div>
          </div>
          <div className="adm-kpi">
            <small>New Leads</small>
            <strong>{stats.newEnqCount}</strong>
            <div className="sub">From website &amp; manual entries</div>
          </div>
          <div className="adm-kpi">
            <small>Approved Enquiries</small>
            <strong>{stats.approvedEnqCount}</strong>
            <div className="sub">{stats.conversion}% approval rate</div>
          </div>
          <div className="adm-kpi">
            <small>Active Taluka Agencies</small>
            <strong>{stats.activeAgencies}</strong>
            <div className="sub">{data.agencies.length} total registered</div>
          </div>
        </section>

        {tab === 'overview' && (
          <div className="adm-grid-2">
            <div>
              <div className="adm-card">
                <div className="adm-card-head">
                  <h3>Recent Enquiries</h3>
                  <button type="button" className="adm-btn" onClick={() => setTab('enquiries')}>Manage All →</button>
                </div>
                {data.enquiries.length === 0 ? (
                  <div className="adm-empty">No enquiries stored yet.</div>
                ) : (
                  <div className="adm-table-wrap">
                    <table className="adm-table">
                      <thead>
                        <tr>
                          <th>Applicant</th>
                          <th>Taluka</th>
                          <th>Topic</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.enquiries.slice(0, 6).map((item) => (
                          <tr key={item.id}>
                            <td>
                              <b>{item.name}</b>
                              <div style={{ fontSize: 12.5, color: 'var(--mut)' }}>{item.phone}</div>
                            </td>
                            <td>{item.taluka}</td>
                            <td>{item.topic}</td>
                            <td><span className={`adm-badge ${item.status}`}>{item.status}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="adm-card">
                <div className="adm-card-head">
                  <h3>Enquiries by Topic</h3>
                </div>
                {topicBreakdown.length === 0 ? (
                  <div className="adm-empty">No topic data yet.</div>
                ) : (
                  topicBreakdown.map(([topic, count]) => {
                    const pct = data.enquiries.length ? Math.round((count / data.enquiries.length) * 100) : 0
                    return (
                      <div className="adm-bar-row" key={topic}>
                        <div className="adm-bar-meta">
                          <span>{topic}</span>
                          <b>{count} ({pct}%)</b>
                        </div>
                        <div className="adm-bar-track">
                          <div className="adm-bar-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>

            <div>
              <div className="adm-card">
                <div className="adm-card-head">
                  <h3>Admin Action Notes</h3>
                </div>
                <form onSubmit={submitNote} style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                  <input
                    className="adm-input"
                    style={{ flex: 1 }}
                    placeholder="Add follow-up note..."
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                  />
                  <button type="submit" className="adm-btn primary">Add</button>
                </form>
                {data.notes.length === 0 ? (
                  <div className="adm-empty">No notes yet.</div>
                ) : (
                  data.notes.map((n) => (
                    <div className={`adm-note-item ${n.done ? 'done' : ''}`} key={n.id}>
                      <label>
                        <input type="checkbox" checked={n.done} onChange={() => toggleNote(n.id)} />
                        <span>{n.text}</span>
                      </label>
                      <button type="button" className="adm-btn danger" style={{ padding: '4px 9px', fontSize: 12 }} onClick={() => deleteNote(n.id)}>
                        ✕
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'enquiries' && (
          <div className="adm-card">
            <div className="adm-card-head">
              <h2>Stored Enquiries</h2>
              <div className="adm-toolbar">
                <input
                  className="adm-input"
                  placeholder="Search name, phone, taluka..."
                  value={enqSearch}
                  onChange={(e) => setEnqSearch(e.target.value)}
                />
                <select className="adm-select" value={enqStatus} onChange={(e) => setEnqStatus(e.target.value)}>
                  <option value="All">All Statuses</option>
                  {ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <button type="button" className="adm-btn yellow" onClick={() => setShowAddEnq((v) => !v)}>
                  {showAddEnq ? 'Cancel' : '+ Add Enquiry'}
                </button>
              </div>
            </div>

            {showAddEnq && (
              <form className="adm-form-grid" onSubmit={submitNewEnquiry}>
                <input className="adm-input" placeholder="Full Name" value={newEnq.name} onChange={(e) => setNewEnq({ ...newEnq, name: e.target.value })} required />
                <input className="adm-input" placeholder="Mobile Number" value={newEnq.phone} onChange={(e) => setNewEnq({ ...newEnq, phone: e.target.value })} required />
                <input className="adm-input" placeholder="Taluka / District" value={newEnq.taluka} onChange={(e) => setNewEnq({ ...newEnq, taluka: e.target.value })} required />
                <select className="adm-select" value={newEnq.topic} onChange={(e) => setNewEnq({ ...newEnq, topic: e.target.value })}>
                  {TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <input className="adm-input" placeholder="Notes (optional)" value={newEnq.notes} onChange={(e) => setNewEnq({ ...newEnq, notes: e.target.value })} />
                <button type="submit" className="adm-btn primary">Save Enquiry</button>
              </form>
            )}

            {filteredEnquiries.length === 0 ? (
              <div className="adm-empty">No matching enquiries found.</div>
            ) : (
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Applicant</th>
                      <th>Taluka / District</th>
                      <th>Topic &amp; Source</th>
                      <th>Status</th>
                      <th>Admin Notes</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEnquiries.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <b>{item.name}</b>
                          <div style={{ fontSize: 13, color: 'var(--mut)' }}>
                            <a href={`tel:+91${item.phone}`}>{item.phone}</a>
                          </div>
                          <div style={{ fontSize: 11.5, color: 'var(--mut)' }}>{formatDate(item.createdAt)}</div>
                        </td>
                        <td>{item.taluka}</td>
                        <td>
                          <div>{item.topic}</div>
                          <small style={{ color: 'var(--mut)' }}>{item.source || 'Website Form'}</small>
                        </td>
                        <td>
                          <select
                            className="adm-select"
                            value={item.status}
                            onChange={(e) => {
                              updateEnquiry(item.id, { status: e.target.value })
                              notify(`Updated ${item.name} to ${e.target.value}.`)
                            }}
                          >
                            {ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>
                        <td style={{ minWidth: 200 }}>
                          {editingNoteId === item.id ? (
                            <div style={{ display: 'flex', gap: 6 }}>
                              <input
                                className="adm-input"
                                style={{ flex: 1, padding: '6px 9px' }}
                                value={editingNoteText}
                                onChange={(e) => setEditingNoteText(e.target.value)}
                              />
                              <button
                                type="button"
                                className="adm-btn primary"
                                style={{ padding: '6px 10px' }}
                                onClick={() => {
                                  updateEnquiry(item.id, { notes: editingNoteText })
                                  setEditingNoteId(null)
                                  notify('Notes updated.')
                                }}
                              >
                                Save
                              </button>
                            </div>
                          ) : (
                            <div
                              onClick={() => {
                                setEditingNoteId(item.id)
                                setEditingNoteText(item.notes || '')
                              }}
                              title="Click to edit note"
                              style={{ cursor: 'pointer', color: item.notes ? 'var(--ink)' : 'var(--mut)', fontSize: 13.5 }}
                            >
                              {item.notes || 'Click to add note...'}
                            </div>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            <a
                              className="adm-btn"
                              style={{ padding: '6px 10px', fontSize: 12.5 }}
                              href={`https://wa.me/91${String(item.phone).replace(/\D/g, '').slice(-10)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              WhatsApp
                            </a>
                            <button
                              type="button"
                              className="adm-btn danger"
                              style={{ padding: '6px 10px', fontSize: 12.5 }}
                              onClick={() => {
                                deleteEnquiry(item.id)
                                notify('Enquiry deleted.')
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'agencies' && (
          <div className="adm-card">
            <div className="adm-card-head">
              <h2>Taluka Agencies Network</h2>
              <div className="adm-toolbar">
                <input
                  className="adm-input"
                  placeholder="Search taluka, district, partner..."
                  value={agSearch}
                  onChange={(e) => setAgSearch(e.target.value)}
                />
                <button type="button" className="adm-btn yellow" onClick={() => setShowAddAg((v) => !v)}>
                  {showAddAg ? 'Cancel' : '+ Add Taluka Agency'}
                </button>
              </div>
            </div>

            {showAddAg && (
              <form className="adm-form-grid" onSubmit={submitNewAgency}>
                <input className="adm-input" placeholder="Taluka" value={newAg.taluka} onChange={(e) => setNewAg({ ...newAg, taluka: e.target.value })} required />
                <input className="adm-input" placeholder="District" value={newAg.district} onChange={(e) => setNewAg({ ...newAg, district: e.target.value })} required />
                <input className="adm-input" placeholder="Partner / Agency Name" value={newAg.partnerName} onChange={(e) => setNewAg({ ...newAg, partnerName: e.target.value })} required />
                <input className="adm-input" placeholder="Phone Number" value={newAg.phone} onChange={(e) => setNewAg({ ...newAg, phone: e.target.value })} required />
                <select className="adm-select" value={newAg.status} onChange={(e) => setNewAg({ ...newAg, status: e.target.value })}>
                  {AGENCY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <button type="submit" className="adm-btn primary">Save Agency</button>
              </form>
            )}

            {filteredAgencies.length === 0 ? (
              <div className="adm-empty">No taluka agencies found.</div>
            ) : (
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Taluka</th>
                      <th>District</th>
                      <th>Partner Name</th>
                      <th>Phone</th>
                      <th>Joined</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAgencies.map((ag) => (
                      <tr key={ag.id}>
                        <td><b>{ag.taluka}</b></td>
                        <td>{ag.district}</td>
                        <td>{ag.partnerName}</td>
                        <td><a href={`tel:+91${ag.phone}`}>{ag.phone}</a></td>
                        <td>{ag.joinedAt}</td>
                        <td>
                          <select
                            className="adm-select"
                            value={ag.status}
                            onChange={(e) => {
                              updateAgency(ag.id, { status: e.target.value })
                              notify(`Updated ${ag.taluka} agency status.`)
                            }}
                          >
                            {AGENCY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="adm-btn danger"
                            style={{ padding: '6px 10px', fontSize: 12.5 }}
                            onClick={() => {
                              deleteAgency(ag.id)
                              notify('Agency removed.')
                            }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'premium' && (
          <div className="adm-card">
            <div className="adm-card-head">
              <h2>Paid Premium Members</h2>
              <span className="adm-badge Active">Verified Razorpay Payments Only</span>
            </div>
            {!data.premiumMembers?.length ? (
              <div className="adm-empty">
                No paid Premium members yet. Customers who complete Razorpay payment appear here automatically.
              </div>
            ) : (
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Member</th>
                      <th>Taluka / District</th>
                      <th>Amount</th>
                      <th>Razorpay Payment ID</th>
                      <th>Paid At</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.premiumMembers.map((m) => (
                      <tr key={m.id}>
                        <td>
                          <b>{m.name}</b>
                          <div style={{ fontSize: 13, color: 'var(--mut)' }}>{m.phone}</div>
                          <div style={{ fontSize: 12.5, color: 'var(--mut)' }}>{m.email}</div>
                        </td>
                        <td>{m.taluka}, {m.district}</td>
                        <td><b>₹{m.amount}</b></td>
                        <td><code>{m.paymentId}</code></td>
                        <td>{formatDate(m.paidAt)}</td>
                        <td>
                          <button
                            type="button"
                            className="adm-btn danger"
                            style={{ padding: '6px 10px', fontSize: 12.5 }}
                            onClick={() => {
                              deletePremiumMember(m.id)
                              notify('Premium member removed.')
                            }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'storage' && (
          <>
            <div className="adm-card">
              <div className="adm-card-head">
                <h2>Razorpay Payment Integration Settings</h2>
              </div>
              <p style={{ color: 'var(--mut)', marginBottom: 14 }}>
                Enter your Razorpay Key ID (<code>rzp_test_...</code> or <code>rzp_live_...</code>) and Premium Membership Fee. Only customers who complete a genuine Razorpay payment are recorded as Premium Members.
              </p>
              <form
                className="adm-form-grid"
                onSubmit={(e) => {
                  e.preventDefault()
                  updateSettings({
                    razorpayKeyId: rzpKey.trim(),
                    premiumFeeInr: Number(rzpFee) > 0 ? Number(rzpFee) : 999,
                  })
                  notify('Razorpay settings saved.')
                }}
              >
                <input
                  className="adm-input"
                  placeholder="Razorpay Key ID (e.g. rzp_live_xxxxxxxx)"
                  value={rzpKey}
                  onChange={(e) => setRzpKey(e.target.value)}
                />
                <input
                  className="adm-input"
                  type="number"
                  min="1"
                  placeholder="Premium Fee (INR)"
                  value={rzpFee}
                  onChange={(e) => setRzpFee(e.target.value)}
                />
                <button type="submit" className="adm-btn primary">Save Razorpay Settings</button>
              </form>
            </div>

            <div className="adm-card">
              <div className="adm-card-head">
                <h2>Dashboard Storage &amp; Backup</h2>
              </div>
            <p style={{ color: 'var(--mut)', marginBottom: 16 }}>
              All enquiries submitted from the website Contact form, manual admin entries, taluka agencies, and notes are
              automatically stored in browser <code>localStorage</code> so they persist across refreshes and are immediately visible here.
            </p>
            <div className="adm-actions" style={{ marginBottom: 18 }}>
              <button type="button" className="adm-btn primary" onClick={exportJson}>Export JSON Backup</button>
              <button type="button" className="adm-btn" onClick={exportCsv}>Export Enquiries CSV</button>
              <label className="adm-btn" style={{ cursor: 'pointer' }}>
                Import JSON Backup
                <input type="file" accept="application/json" onChange={importJson} style={{ display: 'none' }} />
              </label>
              <button
                type="button"
                className="adm-btn yellow"
                onClick={() => {
                  resetDashboardData()
                  notify('Demo data restored.')
                }}
              >
                Reset Demo Data
              </button>
              <button
                type="button"
                className="adm-btn danger"
                onClick={() => {
                  clearDashboardData()
                  notify('All stored dashboard data cleared.')
                }}
              >
                Clear All Data
              </button>
            </div>
          </div>
          </>
        )}
      </main>
    </div>
  )
}
