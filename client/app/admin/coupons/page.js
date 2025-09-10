'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  Table,
  Button,
  Modal,
  Form,
  Alert,
  Spinner,
  Badge,
} from 'react-bootstrap'

const API = process.env.NEXT_PUBLIC_API ?? 'http://localhost:3005'
// ⬇️ 請改成你後端的管理用 CRUD 路徑
const ENDPOINT = `${API}/api/coupons`

const emptyCoupon = {
  id: null,
  code: '',
  name: '',
  type: 1, // 1=百分比, 2=固定金額
  value: '',
  applicable_to: 0, // 0=全站, 1=行程, 2=票券
  valid_from: '',
  valid_until: '',
  is_active: 1, // 1=啟用, 0=停用
}

export default function AdminCouponsPage() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [show, setShow] = useState(false)
  const [form, setForm] = useState(emptyCoupon)
  const [mode, setMode] = useState('create') // 'create' | 'edit'
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [sortOrder, setSortOrder] = useState('asc') // 'asc' | 'desc'
  const [typeOrder, setTypeOrder] = useState('fixedFirst') // 'fixedFirst' | 'percentFirst'
  const [valueOrder, setValueOrder] = useState('asc') // 'asc' | 'desc'
  const [original, setOriginal] = useState(emptyCoupon)

  const load = async () => {
    try {
      setLoading(true)
      setError('')
      const res = await fetch(ENDPOINT, { cache: 'no-store' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = await res.json()
      setRows(json.data ?? [])
    } catch {
      setError('讀取失敗，請檢查 API 路徑或後端。')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const openEdit = (r) => {
    setMode('edit')
    const data = {
      id: r.id,
      code: r.code ?? '',
      name: r.name ?? '',
      type: r.type ?? 1,
      value: r.value ?? 0,
      applicable_to: r.applicable_to ?? 0,
      valid_from: (r.valid_from || '').slice(0, 10),
      valid_until: (r.valid_until || '').slice(0, 10),
      is_active: r.is_active ?? 1,
    }
    setForm(data)
    setOriginal(data)
    setShow(true)
  }

  // 表單更新
  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
  }
  const handleToggle = (name) => (e) => {
    const v = Number(e.target.value)
    setForm((f) => {
      if (name === 'type') {
        // 切到「百分比=1」→ 壓到 1~100
        if (v === 1 && f.value !== '') {
          const nv = Math.max(1, Math.min(100, Number(f.value) || 0))
          return { ...f, type: v, value: String(nv) }
        }
        // 切到「固定金額=2」→ 壓到 ≥10
        if (v === 2 && f.value !== '') {
          const nv = Math.max(10, Number(f.value) || 0)
          return { ...f, type: v, value: String(nv) }
        }
      }
      return { ...f, [name]: v }
    })
  }

  const submit = async () => {
    try {
      setSaving(true)
      setError('')
      const v = Number(form.value)
      const t = Number(form.type)

      if (!Number.isFinite(v)) return setError('面額需為數字')
      if (t === 1 && (v < 1 || v > 100)) return setError('百分比需介於 1–100')
      if (t === 2 && v < 10) return setError('固定金額至少 10 元')

      const method = mode === 'create' ? 'POST' : 'PUT'
      const url = mode === 'create' ? ENDPOINT : `${ENDPOINT}/${form.id}`

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: form.code.trim(),
          name: form.name.trim(),
          type: t,
          value: v,
          applicable_to: Number(form.applicable_to),
          valid_from: form.valid_from,
          valid_until: form.valid_until,
          is_active: Number(form.is_active),
        }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setShow(false)
      await load()
    } catch {
      setError('儲存失敗，請檢查欄位與 API。')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id) => {
    if (!confirm('確定要刪除嗎？')) return
    try {
      setDeletingId(id)
      setError('')
      const res = await fetch(`${ENDPOINT}/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      await load()
    } catch {
      setError('刪除失敗，請檢查 API。')
    } finally {
      setDeletingId(null)
    }
  }

  // 排序
  const toggleSort = () => {
    setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))
  }

  const sortedRows = [...rows].sort((a, b) => {
    // 若要「啟用優先」，取消下行註解
    // if (a.is_active !== b.is_active) return b.is_active - a.is_active

    // 型態排序：fixedFirst=金額優先、percentFirst=百分比優先
    const rank = (t) =>
      typeOrder === 'fixedFirst'
        ? t === 2
          ? 0
          : 1 // 固定金額(2) 靠前
        : t === 1
          ? 0
          : 1 // 百分比(1) 靠前

    if (rank(a.type) !== rank(b.type)) return rank(a.type) - rank(b.type)

    // 面額排序
    if (a.value !== b.value) {
      return valueOrder === 'asc' ? a.value - b.value : b.value - a.value
    }

    // ID 排序
    return sortOrder === 'asc' ? a.id - b.id : b.id - a.id
  })

  const toggleTypeOrder = () => {
    setTypeOrder((prev) =>
      prev === 'fixedFirst' ? 'percentFirst' : 'fixedFirst'
    )
  }

  const toggleValueOrder = () => {
    setValueOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))
  }

  // 顯示面額：1=百分比, 2=固定金額
  const fmtValue = (type, v) =>
    type === 1 ? `${Number(v)}%` : `NT$ ${Number(v).toLocaleString()}`

  // 放在 component 裡任一函式區
  const resetForm = () => setForm(original)

  const resetAll = () => {
    setSortOrder('asc')
    setTypeOrder('fixedFirst')
    setValueOrder('asc')
    setForm(emptyCoupon)
  }
  const router = useRouter()

  const goCreate = () => {
    router.push('/admin/coupons/create') // 換到新增優惠券頁面
  }

  return (
    <div className="container py-4">
      <h2 className="mb-3">
        優惠券管理{' '}
        <Badge bg="secondary" pill>
          {rows.length}
        </Badge>
      </h2>

      <div className="d-flex gap-2 mb-3">
        <Button onClick={goCreate}>新增優惠券</Button>
        <Button variant="outline-secondary" onClick={load}>
          重新整理
        </Button>
        <Button variant="outline-warning" onClick={resetAll}>
          重置
        </Button>
      </div>

      {error && (
        <Alert variant="danger" className="mb-3">
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="d-flex align-items-center gap-2">
          <Spinner animation="border" size="sm" />
          <span>讀取中</span>
        </div>
      ) : (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>
                ID{' '}
                <Button size="sm" variant="light" onClick={toggleSort}>
                  {sortOrder === 'asc' ? '▲' : '▼'}
                </Button>
              </th>
              <th>代碼</th>
              <th>名稱</th>
              <th>
                型態{' '}
                <Button size="sm" variant="light" onClick={toggleTypeOrder}>
                  {typeOrder === 'fixedFirst' ? '$→%' : '%→$'}
                </Button>
              </th>
              <th>
                面額{' '}
                <Button size="sm" variant="light" onClick={toggleValueOrder}>
                  {valueOrder === 'asc' ? '▲' : '▼'}
                </Button>
              </th>
              <th>適用</th>
              <th>起</th>
              <th>迄</th>
              <th>狀態</th>
              <th style={{ width: 160 }}>動作</th>
            </tr>
          </thead>
          <tbody>
            {sortedRows.map((r) => {
              // 用純日期避免時區誤判
              const end = new Date(String(r.valid_until).slice(0, 10))
              const today = new Date(new Date().toDateString())
              const isExpired = end < today
              const isInactive = Number(r.is_active) === 0

              return (
                <tr
                  key={r.id}
                  className={
                    isExpired || isInactive ? 'text-muted opacity-50' : ''
                  }
                >
                  <td>{r.id}</td>
                  <td>{r.code}</td>
                  <td>{r.name}</td>
                  <td>{r.type === 1 ? '百分比' : '固定金額'}</td>
                  <td className="text-end">{fmtValue(r.type, r.value)}</td>
                  <td>
                    {r.applicable_to === 1
                      ? '行程'
                      : r.applicable_to === 2
                        ? '票券'
                        : '全站'}
                  </td>
                  <td>{String(r.valid_from).slice(0, 10)}</td>
                  <td>{String(r.valid_until).slice(0, 10)}</td>
                  <td>{Number(r.is_active) === 1 ? '啟用' : '停用'}</td>
                  <td className="d-flex gap-2">
                    <Button
                      size="sm"
                      variant="outline-primary"
                      onClick={() => openEdit(r)}
                    >
                      編輯
                    </Button>
                    <Button
                      size="sm"
                      variant="outline-danger"
                      disabled={deletingId === r.id}
                      onClick={() => remove(r.id)}
                    >
                      {deletingId === r.id ? '刪除中' : '刪除'}
                    </Button>
                  </td>
                </tr>
              )
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan="10" className="text-center text-muted">
                  沒有資料
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      )}

      <Modal show={show} onHide={() => setShow(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            {mode === 'create' ? '新增優惠券' : `編輯 #${form.id}`}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form className="vstack gap-3">
            <Form.Group>
              <Form.Label>代碼</Form.Label>
              <Form.Control
                name="code"
                value={form.code}
                onChange={handleChange}
                placeholder="如 SUMMER100"
              />
            </Form.Group>
            <Form.Group>
              <Form.Label>名稱</Form.Label>
              <Form.Control
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="如 夏日折扣"
              />
            </Form.Group>
            <div className="d-flex gap-3">
              <Form.Group className="flex-fill">
                <Form.Label>型態</Form.Label>
                <Form.Select
                  name="type"
                  value={form.type}
                  onChange={handleToggle('type')}
                >
                  <option value={1}>百分比</option>
                  <option value={2}>固定金額</option>
                </Form.Select>
              </Form.Group>
              <Form.Group className="flex-fill">
                <Form.Label>面額</Form.Label>
                <Form.Control
                  type="number"
                  name="value"
                  value={form.value}
                  onChange={handleChange}
                  placeholder={
                    form.type === 1 ? '請輸入 1–100（%）' : '請輸入金額（$）'
                  }
                  min={form.type === 1 ? 1 : 1}
                  max={form.type === 1 ? 100 : undefined}
                  step={1}
                  inputMode="numeric"
                />
              </Form.Group>
            </div>
            <Form.Group>
              <Form.Label>適用</Form.Label>
              <Form.Select
                name="applicable_to"
                value={form.applicable_to}
                onChange={handleToggle('applicable_to')}
              >
                <option value={0}>全站</option>
                <option value={1}>行程</option>
                <option value={2}>票券</option>
              </Form.Select>
            </Form.Group>
            <div className="d-flex gap-3">
              <Form.Group className="flex-fill">
                <Form.Label>開始日</Form.Label>
                <Form.Control
                  type="date"
                  name="valid_from"
                  value={form.valid_from}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group className="flex-fill">
                <Form.Label>結束日</Form.Label>
                <Form.Control
                  type="date"
                  name="valid_until"
                  value={form.valid_until}
                  onChange={handleChange}
                />
              </Form.Group>
            </div>
            <Form.Group>
              <Form.Label>狀態</Form.Label>
              <Form.Select
                name="is_active"
                value={form.is_active}
                onChange={handleToggle('is_active')}
              >
                <option value={1}>啟用</option>
                <option value={0}>停用</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShow(false)}>
            取消
          </Button>
          <Button variant="outline-secondary" onClick={resetForm}>
            重製
          </Button>
          <Button onClick={submit} disabled={saving}>
            {saving ? '儲存中' : '儲存'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}
