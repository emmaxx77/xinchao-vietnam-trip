'use client'
import { useAuth } from '@/hooks/use-auth'
import { useCoupons } from '@/hooks/use-coupons'
import { useCart } from '@/hooks/use-cart'
import { useEffect, useMemo, useState } from 'react'
import { Modal, Button, Table, Badge } from 'react-bootstrap'

export default function CouponModal({ show, onHide, userId }) {
  const [coupons, setCoupons] = useState([])
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('unused')
  const [selectedId, setSelectedId] = useState(0) // 受控初值

  const { user } = useAuth()
  const { cartData } = useCart()
  const { loading, authLoading } = useCoupons()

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

        const url = `${API_BASE}/api/coupons/my?status=${filter === 'unused' ? 'unused' : 'all'}&page=1`
        const response = await fetch(url, {
          credentials: 'include',
          headers: headers,
        })

        const result = await response.json()

        if (dead) return

        if (result.status === 'success') {
          setCoupons(result.data || [])
          setSelectedId('') // 每次重抓資料就清空選取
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

  const [filteredCoupons, setFilteredCoupons] = useState([])

  // 過濾優惠券的 useEffect
  useEffect(() => {
    const filterCoupons = () => {
      let baseCoupons = coupons

      if (filter === 'unused') {
        baseCoupons = coupons.filter((c) => !c.is_used && !c.is_expired)
        // 在「可使用」分類中，進一步過濾掉不適用的優惠券
        baseCoupons = baseCoupons.filter((c) => {
          const validation = validateCouponApplicability(
            c,
            cartData?.items || []
          )
          return validation.isValid
        })
      } else if (filter === 'invalid') {
        baseCoupons = coupons.filter((c) => c.is_used || c.is_expired)
        // 在「已失效」分類中，也包含不適用的優惠券
        const unusedButNotApplicable = coupons.filter((c) => {
          if (c.is_used || c.is_expired) return false
          const validation = validateCouponApplicability(
            c,
            cartData?.items || []
          )
          return !validation.isValid
        })
        baseCoupons = [...baseCoupons, ...unusedButNotApplicable]
      }

      setFilteredCoupons(baseCoupons)
    }

    filterCoupons()
  }, [coupons, filter, cartData?.items])

  const [selectedCoupon, setSelectedCoupon] = useState(null)

  // 更新選中的優惠券
  useEffect(() => {
    const coupon =
      filteredCoupons.find((c) => Number(c.user_coupon_id) === selectedId) ||
      null
    setSelectedCoupon(coupon)
  }, [filteredCoupons, selectedId])

  // 檢查優惠券是否適用於購物車商品
  const validateCouponApplicability = (coupon, cartItems) => {
    if (!coupon || !cartItems || cartItems.length === 0) {
      return { isValid: false, reason: '無效的優惠券或購物車' }
    }

    const couponType = coupon.applicable_to // 1=僅行程, 2=僅票券
    const hasTrip = cartItems.some((item) => item.type === 'trip')
    const hasTicket = cartItems.some((item) => item.type === 'ticket')

    if (couponType === 1 && !hasTrip) {
      return { isValid: false, reason: '此優惠券僅適用於行程商品' }
    }

    if (couponType === 2 && !hasTicket) {
      return { isValid: false, reason: '此優惠券僅適用於票券商品' }
    }

    return { isValid: true }
  }

  // 判斷優惠券是否可用（簡化版，因為已經在過濾階段處理適用性）
  const canUse =
    !!selectedCoupon && !selectedCoupon.is_used && !selectedCoupon.is_expired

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
            適用優惠券
          </Button>
          <Button
            variant={filter === 'invalid' ? 'secondary' : 'outline-secondary'}
            onClick={() => setFilter('invalid')}
          >
            不可用優惠券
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
                      {c.applicable_to && (
                        <small className="d-block text-muted">
                          {c.applicable_to === 1 ? '適用於行程' : '適用於票券'}
                        </small>
                      )}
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
                        <Badge bg="secondary">已使用</Badge>
                      ) : c.is_expired ? (
                        <Badge bg="danger">已過期</Badge>
                      ) : isExpiredTab ? (
                        // 在「已失效」分類中的未使用未過期優惠券 = 不適用
                        <Badge bg="warning">不適用</Badge>
                      ) : (
                        <Badge bg="success">可使用</Badge>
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
          <div className="me-auto">已選擇：{selectedCoupon?.name ?? '—'}</div>
        )}
        {!isExpiredTab && (
          <Button
            variant="primary"
            disabled={!canUse}
            onClick={handleApplySelected}
          >
            使用所選
          </Button>
        )}
        <Button variant="secondary" onClick={onHide}>
          關閉
        </Button>
      </Modal.Footer>
    </Modal>
  )
}
