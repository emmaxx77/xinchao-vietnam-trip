'use client'
import { useAuth } from '@/hooks/use-auth'
import { useCoupons } from '@/hooks/use-coupons'
import { useEffect, useMemo, useState } from 'react'
import { Modal, Button, Table, Badge } from 'react-bootstrap'

export default function CouponModal({ show, onHide, userId }) {
  const [coupons, setCoupons] = useState([])
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('unused')
  const [selectedId, setSelectedId] = useState(-1) // 受控初值

  const { user } = useAuth()
  const { loading, authLoading, getMyCoupons, formatDiscount, isExpired } =
    useCoupons()

  const uid = useMemo(() => Number(userId || user?.id || 0), [userId, user])
  const canQuery = useMemo(
    () => show && uid > 0 && !authLoading,
    [show, uid, authLoading]
  )

  const isExpiredTab = filter === 'invalid' // 「已失效」頁籤

  useEffect(() => {
    let dead = false
    async function loadCoupons() {
      // 等待認證狀態載入完成
      if (authLoading) return

      // 如果沒有登入，清空資料
      if (!user) {
        setCoupons([])
        setError('')
        return
      }

      setError('')

      try {
        console.log('載入優惠券:', { filter, show })

        // 直接呼叫 API，不透過 hook 函數
        const API_BASE = process.env.NEXT_PUBLIC_API ?? 'http://localhost:3005'
        const token = localStorage.getItem('reactLoginToken')

        const headers = {
          'Content-Type': 'application/json',
        }

        if (token) {
          headers['Authorization'] = `Bearer ${token}`
        }

        const url = `${API_BASE}/api/coupons/my?status=${filter === 'invalid' ? 'used' : filter}&page=1`
        const response = await fetch(url, {
          credentials: 'include',
          headers: headers,
        })

        const result = await response.json()

        if (dead) return

        if (result.status === 'success') {
          setCoupons(result.data || [])
          setSelectedId(-1) // 每次重抓資料就清空選取
        } else {
          setError(result.message || '載入優惠券失敗')
          setCoupons([])
        }
      } catch (e) {
        console.error('載入優惠券錯誤:', e)
        if (!dead) {
          setError('載入優惠券時發生錯誤')
          setCoupons([])
        }
      }
    }

    if (canQuery) {
      loadCoupons()
    }

    return () => {
      dead = true
    }
  }, [canQuery, filter, show, authLoading, user])

  const filteredCoupons = useMemo(() => {
    if (filter === 'unused') {
      return coupons.filter((c) => !c.is_used && !c.is_expired)
    }
    if (filter === 'invalid') {
      return coupons.filter((c) => c.is_used || c.is_expired)
    }
    return coupons // all
  }, [coupons, filter])

  const selectedCoupon = useMemo(
    () =>
      filteredCoupons.find((c) => Number(c.user_coupon_id) === selectedId) ||
      null,
    [filteredCoupons, selectedId]
  )

  // 判斷優惠券是否可用
  const isUsable = (coupon) => {
    return !coupon.is_used && !coupon.is_expired
  }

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
                const rowId = Number(c.user_coupon_id)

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
                      {c.valid_until
                        ? new Date(c.valid_until)
                            .toLocaleDateString('zh-TW', {
                              timeZone: 'Asia/Taipei',
                              year: 'numeric',
                              month: '2-digit',
                              day: '2-digit',
                            })
                            .replace(/\//g, '/')
                        : '-'}
                    </td>
                    <td>
                      {c.is_used ? (
                        <Badge bg={isExpiredTab ? 'secondary' : 'secondary'}>
                          已使用
                        </Badge>
                      ) : c.is_expired ? (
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
