'use client'
import { useAuth } from '@/hooks/use-auth'
import { useEffect, useMemo, useState } from 'react'
import { Modal, Button, Table, Badge } from 'react-bootstrap'

const API_BASE = process.env.NEXT_PUBLIC_API ?? 'http://localhost:3005'

const isExpired = (d) => {
  if (!d) return false
  const t = new Date()
  t.setHours(0, 0, 0, 0)
  return new Date(d) < t
}
const isUsable = (c) => !c?.used_at && !isExpired(c?.valid_until)

export default function CouponModal({ show, onHide, userId }) {
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('unused')
  const [selectedId, setSelectedId] = useState(-1) // 受控初值

  const { user } = useAuth()
  const uid = useMemo(() => Number(userId || user?.id || 0), [userId, user])
  const canQuery = useMemo(() => show && uid > 0, [show, uid])

  const isExpiredTab = filter === 'invalid' // 「已失效」頁籤

  useEffect(() => {
    if (!canQuery) return
    const ctrl = new AbortController()
    ;(async () => {
      try {
        setLoading(true)
        setError('')
        const url = new URL(`/api/users/${uid}/coupons`, API_BASE)
        url.searchParams.set('filter', filter === 'invalid' ? 'used' : filter)
        url.searchParams.set('page', '1')
        const res = await fetch(url, {
          headers: { Accept: 'application/json' },
          credentials: 'include',
          signal: ctrl.signal,
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const ct = res.headers.get('content-type') || ''
        if (!ct.includes('application/json')) throw new Error('Not JSON')
        const json = await res.json()
        setCoupons(Array.isArray(json.data) ? json.data : [])
        setSelectedId(-1) // 每次重抓資料就清空選取
      } catch (e) {
        setCoupons([])
        setError(e?.message ?? 'unknown error')
      } finally {
        setLoading(false)
      }
    })()
    return () => ctrl.abort()
  }, [canQuery, uid, filter, userId])

  const filteredCoupons = useMemo(() => {
    if (filter === 'unused') return coupons
    return coupons.filter((c) => c.used_at || isExpired(c.valid_until))
  }, [coupons, filter])

  const selectedCoupon = useMemo(
    () => filteredCoupons.find((c) => Number(c.id) === selectedId) || null,
    [filteredCoupons, selectedId]
  )
  const canUse = !!selectedCoupon && isUsable(selectedCoupon)

  const handleApplySelected = () => {
    try {
      if (!selectedCoupon) return
      localStorage.setItem('selectedCoupon', JSON.stringify(selectedCoupon))
    } catch (e) {
      console.warn('localStorage error:', e)
    } finally {
      onHide?.()
    }
  }

  if (!show) return null

  return (
    <Modal show={show} onHide={onHide} centered scrollable fullscreen="sm-down">
      <Modal.Header closeButton>
        <Modal.Title>使用優惠券</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <div className="d-flex justify-content-start gap-2 mb-3">
          <Button
            variant={filter === 'unused' ? 'success' : 'outline-success'}
            onClick={() => setFilter('unused')}
          >
            可使用
          </Button>
          <Button
            variant={filter === 'invalid' ? 'secondary' : 'outline-secondary'}
            onClick={() => setFilter('invalid')}
          >
            已失效
          </Button>
        </div>

        <Table hover responsive className="align-middle">
          <thead>
            <tr>
              <th style={{ width: 56 }}></th>
              <th>名稱</th>
              <th>使用期限</th>
              <th>狀態</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5}>載入中…</td>
              </tr>
            )}
            {!loading && error && (
              <tr>
                <td colSpan={5}>錯誤：{error}</td>
              </tr>
            )}
            {!loading && !error && filteredCoupons.length === 0 && (
              <tr>
                <td colSpan={5}>目前沒有優惠券</td>
              </tr>
            )}

            {!loading &&
              !error &&
              filteredCoupons.map((c) => {
                const rowId = Number(c.id)
                const expired =
                  !!c.valid_until &&
                  new Date(c.valid_until) <
                    new Date(new Date().setHours(0, 0, 0, 0))
                const used = !!c.used_at

                return (
                  <tr key={rowId}>
                    <td>
                      {!isExpiredTab && (
                        <input
                          type="radio"
                          name="coupon"
                          checked={selectedId === rowId}
                          onChange={() => {
                            setSelectedId(rowId)
                            try {
                              localStorage.setItem(
                                'selectedCoupon',
                                JSON.stringify(c)
                              )
                            } catch (e) {
                              console.warn('localStorage error:', e)
                            }
                          }}
                          style={{
                            transform: 'scale(1.6)',
                            transformOrigin: 'center',
                            cursor: 'pointer',
                          }}
                        />
                      )}
                    </td>
                    <td className={isExpiredTab ? 'text-muted' : ''}>
                      {c.name}
                    </td>
                    <td className={isExpiredTab ? 'text-muted' : ''}>
                      {c.valid_until ?? '-'}
                    </td>
                    <td>
                      {used ? (
                        <Badge bg={isExpiredTab ? 'secondary' : 'secondary'}>
                          已使用
                        </Badge>
                      ) : expired ? (
                        <Badge bg={isExpiredTab ? 'secondary' : 'danger'}>
                          已過期
                        </Badge>
                      ) : (
                        <Badge bg={isExpiredTab ? 'secondary' : 'success'}>
                          可使用
                        </Badge>
                      )}
                    </td>
                  </tr>
                )
              })}
          </tbody>
        </Table>
      </Modal.Body>

      <Modal.Footer>
        {/* Modal Footer 左側區塊 */}
        {!isExpiredTab && (
          <div className="me-auto">已選擇：{selectedId ?? '—'}</div>
        )}
        <Button variant="secondary" onClick={onHide}>
          關閉
        </Button>
        {!isExpiredTab && (
          <Button
            variant="primary"
            disabled={!canUse}
            onClick={handleApplySelected}
          >
            使用所選
          </Button>
        )}
      </Modal.Footer>
    </Modal>
  )
}
