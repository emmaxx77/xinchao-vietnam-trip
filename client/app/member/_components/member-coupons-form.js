'use client'

import { useEffect, useMemo, useState } from 'react'
import { Table, Badge, Dropdown } from 'react-bootstrap'
import styles from './member-coupons-form.module.scss'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTicket } from '@fortawesome/free-solid-svg-icons'
import BsPagination from '@/app/_components/pagination'
import { useCoupons } from '@/hooks/use-coupons'

export default function MemberCouponsForm({ userId, page }) {
  const [coupons, setCoupons] = useState([])
  const [filter, setFilter] = useState('all')
  const [error, setError] = useState('')
  const [totalCount, setTotalCount] = useState(0)
  const [totalPages, setTotalPages] = useState(1)

  // 使用新的 useCoupons hook
  const {
    loading,
    authLoading,
    user,
    isExpired,
    formatDiscount,
    getMyCoupons,
  } = useCoupons()

  useEffect(() => {
    let dead = false

    async function loadCoupons() {
      // 等待認證狀態載入完成
      if (authLoading) return

      // 如果沒有登入，清空資料
      if (!user) {
        setCoupons([])
        setTotalPages(1)
        setTotalCount(0)
        setError('')
        return
      }

      setError('')

      try {
        console.log('載入會員優惠券:', { filter, page })

        // 直接呼叫 API，不透過 hook 函數
        const API_BASE = process.env.NEXT_PUBLIC_API ?? 'http://localhost:3005'
        const token = localStorage.getItem('reactLoginToken')

        const headers = {
          'Content-Type': 'application/json',
        }

        if (token) {
          headers['Authorization'] = `Bearer ${token}`
        }

        const url = `${API_BASE}/api/coupons/my?status=${filter === 'all' ? 'all' : filter}&page=${page}`
        const response = await fetch(url, {
          credentials: 'include',
          headers: headers,
        })

        const result = await response.json()

        if (dead) return

        if (result.status === 'success') {
          setCoupons(result.data || [])
          setTotalCount(result.data?.length || 0)
          setTotalPages(1) // 新 API 目前沒有分頁，先設為 1
        } else {
          setError(result.message || '載入優惠券失敗')
          setCoupons([])
          setTotalPages(1)
          setTotalCount(0)
        }
      } catch (e) {
        console.error('載入會員優惠券錯誤:', e)
        if (!dead) {
          setError('載入優惠券時發生錯誤')
          setCoupons([])
          setTotalPages(1)
          setTotalCount(0)
        }
      }
    }

    loadCoupons()
    return () => {
      dead = true
    }
  }, [authLoading, user, page, filter])
  // 下拉顯示文字
  const filterLabel = useMemo(() => {
    return filter === 'all'
      ? '請選擇'
      : filter === 'unused'
        ? '可使用'
        : '已失效'
  }, [filter])

  const filteredCoupons = useMemo(() => {
    if (filter === 'unused') {
      return coupons.filter((c) => !c.is_used && !c.is_expired)
    }
    if (filter === 'used') {
      return coupons.filter((c) => c.is_used || c.is_expired)
    }
    return coupons // all
  }, [coupons, filter])
  return (
    <>
      {/* 篩選工具列 */}
      <div
        className="d-flex align-items-center justify-content-between mb-3"
        style={{ marginTop: -8 }}
      >
        <div className="small text-muted">
          <FontAwesomeIcon icon={faTicket} className="me-2" />
          總數量：{totalCount}
        </div>

        <Dropdown align="end">
          <Dropdown.Toggle
            id="coupon-filter"
            variant="light"
            className="border rounded-pill px-3"
            style={{ backgroundColor: '#f8f1e1' }}
          >
            {filterLabel}
          </Dropdown.Toggle>
          <Dropdown.Menu>
            <Dropdown.Item
              active={filter === 'all'}
              onClick={() => setFilter('all')}
            >
              全部
            </Dropdown.Item>
            <Dropdown.Item
              active={filter === 'unused'}
              onClick={() => setFilter('unused')}
            >
              可使用
            </Dropdown.Item>
            <Dropdown.Item
              active={filter === 'used'}
              onClick={() => setFilter('used')}
            >
              已失效
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </div>

      {/* 表格 */}
      <Table
        hover
        responsive
        className={`align-middle ${styles['table-coupons']}`}
      >
        <thead>
          <tr>
            <th>名稱</th>
            <th>折扣</th>
            <th>使用期限</th>
            <th>狀態</th>
          </tr>
        </thead>
        <tbody>
          {(loading || authLoading) && (
            <tr>
              <td colSpan={4}>載入中…</td>
            </tr>
          )}
          {!loading && !authLoading && error && (
            <tr>
              <td colSpan={4}>錯誤：{error}</td>
            </tr>
          )}
          {!loading && !authLoading && !user && (
            <tr>
              <td colSpan={4}>請先登入查看優惠券</td>
            </tr>
          )}
          {!loading &&
            !authLoading &&
            !error &&
            filteredCoupons.length === 0 &&
            user && (
              <tr>
                <td colSpan={4}>目前沒有優惠券</td>
              </tr>
            )}
          {!loading &&
            !authLoading &&
            !error &&
            filteredCoupons.length > 0 &&
            filteredCoupons.map((c) => (
              <tr key={c.user_coupon_id} className={styles.rowBg}>
                <td>{c.name}</td>
                <td className={styles.off}>
                  {formatDiscount(c.discount_type, c.value)}
                </td>
                <td>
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
                  ) : (
                    <Badge bg="success">可使用</Badge>
                  )}
                </td>
              </tr>
            ))}
        </tbody>
      </Table>

      {/* 分頁 */}
      <div className="mt-3 d-flex justify-content-center">
        <BsPagination page={page} totalPages={totalPages} />
      </div>
    </>
  )
}
