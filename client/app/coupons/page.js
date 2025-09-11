'use client'

import { useState, useEffect, useCallback } from 'react' // 讀取 React 的狀態與生命週期
import { useSearchParams, useRouter } from 'next/navigation' // 讀網址上的 ?page= 參數
import styles from './_components/couponsPage.module.scss'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTicketSimple } from '@fortawesome/free-solid-svg-icons'
import BsPagination from '@/app/_components/pagination' // 分頁元件
import Header from '../_components/header' // 頁首元件

const API = process.env.NEXT_PUBLIC_API ?? 'http://localhost:3005'

// 存入方式 待審議 by DODO
// 讀 user_id（登入後請把 user_id 存進 localStorage）
const getUserId = () => {
  if (typeof window === 'undefined') return 0
  return Number(localStorage.getItem('user_id') || 0)
}

export default function CouponsPage() {
  const [open, setOpen] = useState(false) // 控制「成功領取」的小視窗
  const [scope, setScope] = useState('all') // 篩選類別：all/trip/ticket
  const [items, setItems] = useState([]) // 從後端拿到的優惠券清單
  const [totalPages, setTotalPages] = useState(1) // 總頁數
  const [loading, setLoading] = useState(false) // 載入中的狀態
  const [totalCount, setTotalCount] = useState(0) // ★ 新增：該分類總張數
  const [claimingAll, setClaimingAll] = useState(false)
  const searchParams = useSearchParams() // 取得網址上的查詢參數
  const router = useRouter()
  const page = Number(searchParams.get('page') ?? '1') // 讀 page，沒有就 1

  // 用什麼useCallback 完全沒看過 也沒用過 又再亂做
  const reload = useCallback(async () => {
    setLoading(true)
    try {
      const uid = getUserId()
      const url = `${API}/api/coupons?scope=${scope}&page=${page}${uid ? `&user_id=${uid}` : ''}`
      const res = await fetch(url, { headers: { Accept: 'application/json' } })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const ct = res.headers.get('content-type') || ''
      if (!ct.includes('application/json')) throw new Error('Not JSON')
      const json = await res.json()

      const raw = json.data || []
      const filtered =
        scope === 'all'
          ? raw.filter((x) => x.applicable_to === 1 || x.applicable_to === 2)
          : scope === 'trip'
            ? raw.filter((x) => x.applicable_to === 1)
            : raw.filter((x) => x.applicable_to === 2)

      setItems(filtered)
      setTotalCount(json.pagination?.total ?? filtered.length)
      setTotalPages(json.pagination?.totalPages || 1)
    } catch (e) {
      console.error(e)
      setItems([])
      setTotalPages(1)
    } finally {
      setLoading(false)
    }
  }, [scope, page])

  // 重新渲染條件就這樣???
  useEffect(() => {
    reload()
  }, [reload])

  // 怎麼又是useCallbacck ...
  // ★ 新增：抓該分類所有頁的 coupon_id
  const collectAllCouponIdsForScope = useCallback(async () => {
    const uid = getUserId()
    const base = `${API}/api/coupons?scope=${scope}&user_id=${uid || ''}`

    const firstRes = await fetch(`${base}&page=1`, {
      headers: { Accept: 'application/json' },
    })
    if (!firstRes.ok) throw new Error(`HTTP ${firstRes.status}`)
    const firstJson = await firstRes.json()

    const pickByScope = (raw) =>
      scope === 'all'
        ? raw.filter((x) => x.applicable_to === 1 || x.applicable_to === 2)
        : scope === 'trip'
          ? raw.filter((x) => x.applicable_to === 1)
          : raw.filter((x) => x.applicable_to === 2)

    let ids = pickByScope(firstJson.data || []).map((x) => x.id)
    const totalPagesAll = Math.max(firstJson?.pagination?.totalPages || 1, 1)

    for (let p = 2; p <= totalPagesAll; p++) {
      const res = await fetch(`${base}&page=${p}`, {
        headers: { Accept: 'application/json' },
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = await res.json()
      ids = ids.concat(pickByScope(json.data || []).map((x) => x.id))
    }
    return ids
  }, [scope])

  // 處理單一領卷的function
  const handleClaim = async (couponId) => {
    const uid = getUserId()
    if (!uid) return alert('請先登入')
    try {
      const res = await fetch(`${API}/api/coupons/claim`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user_id: uid, coupon_id: couponId }),
      })
      const json = await res.json()
      if (res.ok) {
        setItems((ls) => ls.filter((c) => c.id !== couponId))
        setTotalCount((n) => Math.max(0, n - 1))
        setOpen(true)
        reload()
      } else {
        alert(json.message || '領取失敗')
      }
    } catch (e) {
      console.error(e)
      alert('連線失敗')
    }
  }

  // 處理全部領卷的function
  const handleClaimAll = async () => {
    const uid = getUserId()
    if (!uid) return alert('請先登入')
    try {
      if (claimingAll) return
      setClaimingAll(true)

      const allIds = await collectAllCouponIdsForScope()
      if (!allIds.length) return alert('這個分類沒有可領取的優惠券')

      const res = await fetch(`${API}/api/coupons/claim-bulk`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user_id: uid, coupon_ids: allIds }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) return alert(json.message || '一鍵領取失敗')

      const okIds = new Set(
        (json.results || []).filter((r) => r.ok).map((r) => r.coupon_id)
      )
      const okSize = okIds.size

      setItems((ls) => ls.filter((c) => !okIds.has(c.id)))
      setTotalCount((n) => Math.max(0, n - okSize))
      setOpen(okSize > 0)
      reload()

      const fails = (json.results || []).filter((r) => !r.ok)
      if (fails.length)
        alert(
          `失敗 ${fails.length} 張：${fails.map((f) => f.msg || f.code).join('、')}`
        )
    } catch (e) {
      console.error(e)
      alert('連線失敗')
    } finally {
      setClaimingAll(false)
    }
  }

  // 票卷分類function
  const labelOf = (n) => {
    if (n === 1) return '行程活動'
    if (n === 2) return '各式票券'
    return '全站使用'
  }

  // 票卷區分顏色function
  const skinOf = (applicable_to) => {
    const t = Number(applicable_to) // 關鍵：轉成數字
    if (t === 1)
      return {
        stub: styles['stub--orange'],
        body: styles['body--green'],
        code: styles['code--green'], // 左邊字樣跟右邊一致
        headDark: false,
      }
    if (t === 2)
      return {
        stub: styles['stub--darkolive'],
        body: styles['body--purple'],
        code: styles['code--purple'], // 左邊字樣跟右邊一致
        headDark: true,
      }
    return {
      stub: styles['stub--orange'],
      body: styles['body--green'],
      headDark: false,
    }
  }

  // 折扣顯示function
  const showDiscount = (type, value) => {
    const t = Number(type)
    const v = Number(value)
    if (t === 1) {
      // 算出折數，例如 8.5 折 → 85
      const rate = ((100 - v) / 10) * 10
      const num = Math.round(rate)
      // 如果尾數是 0，就除以 10 顯示
      return num % 10 === 0 ? `${num / 10} 折` : `${num} 折`
    }
    if (t === 2) return `${v} 元`
    return ''
  }

  // 顯示日期function
  const showDate = (s) => new Date(s).toLocaleDateString('zh-TW')

  // 應該是跟票卷資料相關的function(一對一對票卷吧) 但我目前看得不是很懂
  // ㄏㄏ 問AI 過真是這樣我真棒
  // AI：它的用途就是 把一個陣列切成一組一組「2個」的小陣列。
  const chunk2 = (arr) => {
    const out = []
    for (let i = 0; i < arr.length; i += 2) out.push(arr.slice(i, i + 2))
    return out
  }

  // 下面偏Rendering(渲染)的樣式，就麻煩Emma看他的屎山代碼了QQ
  return (
    <>
      <Header variant="dark" />
      <main>
        <div className={styles.sec}>
          <div className={styles.title}>
            <div className={styles['text-wrapper']}>優惠券領取專區</div>
          </div>
          <div className={styles.navbar}>
            <div className={styles.frame}>
              <button
                type="button"
                className={`${styles.tab} ${scope === 'all' ? styles['is-active'] : ''}`}
                onClick={() => {
                  setScope('all')
                  router.push('/coupons?page=1')
                }}
              >
                全站使用
              </button>
              <button
                type="button"
                className={`${styles.tab} ${scope === 'trip' ? styles['is-active'] : ''}`}
                onClick={() => {
                  setScope('trip')
                  router.push('/coupons?page=1')
                }}
              >
                行程活動
              </button>
              <button
                type="button"
                className={`${styles.tab} ${scope === 'ticket' ? styles['is-active'] : ''}`}
                onClick={() => {
                  setScope('ticket')
                  router.push('/coupons?page=1')
                }}
              >
                各式票券
              </button>
            </div>
          </div>
          <div className={styles['button-section']}>
            <div className={styles['frame-2']}>
              <div className={styles.view}>
                <FontAwesomeIcon
                  icon={faTicketSimple}
                  className={styles.ticketIcon}
                />
                <div className={styles['text-wrapper-3']}>
                  可領取張數: {totalCount} {/* ★ 修改：顯示該分類總張數 */}
                </div>
              </div>
              <button
                className={styles['view-2']}
                type="button"
                onClick={handleClaimAll}
              >
                <div className={styles.text}>一鍵領取</div>
              </button>
            </div>
          </div>
          {/* 渲染卡片清單 */}
          <div className={styles.coupons}>
            {loading && <p>載入中...</p>}
            {!loading && items.length === 0 && <p>沒有資料</p>}
            {!loading &&
              chunk2(items).map((pair, idx) => (
                <div className={styles.row} key={idx}>
                  {pair.map((c) => {
                    const skin = skinOf(c.applicable_to)
                    const isDark = skin.headDark
                    return (
                      <article className={styles.coupon} key={c.id}>
                        <aside className={`${styles.stub} ${skin.stub}`}>
                          <span className={`${styles.code} ${skin.code}`}>
                            {c.code}
                          </span>
                        </aside>

                        <section className={`${styles.body} ${skin.body}`}>
                          <header
                            className={`${styles.head} ${isDark ? styles['head--dark'] : ''}`}
                          >
                            <h3
                              className={`${styles.off} ${isDark ? styles['off--dark'] : ''}`}
                            >
                              {showDiscount(c.type, c.value)}
                            </h3>
                            <div
                              className={`${styles.type} ${isDark ? styles['type--dark'] : ''}`}
                            >
                              {labelOf(c.applicable_to)}
                            </div>
                          </header>

                          <p
                            className={`${styles.due} ${isDark ? styles['due--dark'] : ''}`}
                          >
                            使用期限 : {showDate(c.valid_until)}
                          </p>

                          <button
                            className={`${styles['btn-ghost']} ${isDark ? styles['btn-ghost--dark'] : ''}`}
                            onClick={() => handleClaim(c.id)}
                          >
                            點擊領取
                          </button>
                        </section>
                      </article>
                    )
                  })}
                </div>
              ))}
          </div>

          <div className={styles.paginationWrap}>
            <BsPagination
              page={page}
              totalPages={totalPages}
              onChange={(p) => router.push(`/coupons?page=${p}`)}
            />
          </div>
        </div>
        {open && (
          <div className={styles.modal} role="dialog" aria-modal="true">
            <button
              type="button"
              className={styles.backdrop}
              aria-label="關閉彈窗"
              onClick={() => setOpen(false)}
            />
            <div className={styles.dialog}>
              <svg
                width="80"
                height="80"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  d="M20 6L9 17l-5-5"
                  fill="none"
                  stroke="#d06224"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <p className={styles.msg}>已成功領取優惠券</p>
            </div>
          </div>
        )}
      </main>
    </>
  )
}
