'use client'

import { useEffect, useMemo, useState } from 'react'
import { Table, Badge, Dropdown } from 'react-bootstrap'
import styles from './member-coupons-form.module.scss'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTicket } from '@fortawesome/free-solid-svg-icons'
import BsPagination from '@/app/_components/pagination'

const API = process.env.NEXT_PUBLIC_API ?? 'http://localhost:3005'

// 🧰 小工具：判斷是否過期
const isExpired = (d) => {
  if (!d) return false

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return new Date(d) < today
}

export default function MemberCouponsForm({ userId, page }) {
  const [coupons, setCoupons] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [totalCount, setTotalCount] = useState(0)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    let dead = false
    async function load() {
      setLoading(true)
      setError('')
      try {
        const url = `${API}/api/users/${userId}/coupons?filter=${filter}&page=${page}`
        const res = await fetch(url, { credentials: 'include' })
        const ct = res.headers.get('content-type') || ''
        if (!res.ok || !ct.includes('application/json')) {
          throw new Error('API 回應錯誤')
        }
        const json = await res.json()
        if (dead) return
        setCoupons(Array.isArray(json.data) ? json.data : [])
        setTotalPages(Math.max(1, json.pagination?.totalPages ?? 1))
        setTotalCount(
          Math.max(
            0,
            Number(
              json.pagination?.total ??
                (Array.isArray(json.data) ? json.data.length : 0)
            )
          )
        )
      } catch (e) {
        if (!dead) setError(e.message || '讀取失敗')
        setCoupons([])
        setTotalPages(1)
      } finally {
        if (!dead) setLoading(false)
      }
    }
    load()
    return () => {
      dead = true
    }
  }, [userId, page, filter])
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
      return coupons.filter((c) => !c.used_at && !isExpired(c.valid_until))
    }
    if (filter === 'used') {
      return coupons.filter(
        (c) => c.used_at || (!c.used_at && isExpired(c.valid_until))
      )
    }
    return coupons // all
  }, [coupons, filter])

  // 顯示折扣：百分比→85 折；尾數 0 省略（80→8 折）
  const showDiscount = (type, value) => {
    const t = Number(type)
    const v = Number(value)
    if (t === 1) {
      const num = Math.round(((100 - v) / 10) * 10) // 8.5→85, 8→80
      return num % 10 === 0 ? `${num / 10} 折` : `${num} 折`
    }
    if (t === 2) return `${v} 元`
    return ''
  }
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
          {loading && (
            <tr>
              <td colSpan={4}>載入中…</td>
            </tr>
          )}
          {!loading && error && (
            <tr>
              <td colSpan={4}>錯誤：{error}</td>
            </tr>
          )}
          {!loading && !error && filteredCoupons.length === 0 && (
            <tr>
              <td colSpan={4}>目前沒有優惠券</td>
            </tr>
          )}
          {!loading &&
            !error &&
            filteredCoupons.length > 0 &&
            filteredCoupons.map((c) => (
              <tr key={c.id} className={styles.rowBg}>
                <td>{c.name}</td>
                <td className={styles.off}>{showDiscount(c.type, c.value)}</td>

                <td>{c.valid_until ?? '-'}</td>
                <td>
                  {c.used_at ? (
                    <Badge bg="secondary">已使用</Badge>
                  ) : isExpired(c.valid_until) ? (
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
