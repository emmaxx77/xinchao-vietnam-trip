'use client'

import { useState, useEffect } from 'react' // 讀取 React 的狀態與生命週期
import { useSearchParams, useRouter } from 'next/navigation' // 讀網址上的 ?page= 參數
import Image from 'next/image'
import styles from './_components/couponsPage.module.scss'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import BsPagination from '@/app/_components/pagination' // 分頁元件
import Header from '../_components/header' // 頁首元件
import { useCoupons } from '@/hooks/use-coupons'
import { useAuth } from '@/hooks/use-auth'
import { faTicket } from '@fortawesome/free-solid-svg-icons'

export default function CouponsPage() {
  const [open, setOpen] = useState(false) // 控制「成功領取」的小視窗
  const [scope, setScope] = useState('all') // 篩選類別：all/trip/ticket
  const [items, setItems] = useState([]) // 從後端拿到的優惠券清單
  const [totalPages, setTotalPages] = useState(1) // 總頁數
  const [totalCount, setTotalCount] = useState(0) // ★ 新增：該分類總張數
  const [claimingAll, setClaimingAll] = useState(false)
  const [isLoading, setIsLoading] = useState(true) // 新增：載入狀態
  const searchParams = useSearchParams() // 取得網址上的查詢參數
  const router = useRouter()
  const page = Number(searchParams.get('page') ?? '1') // 讀 page，沒有就 1

  // 使用新的 hooks
  const { user, isLoading: authLoading } = useAuth()
  const {
    loading,
    getAvailableCoupons,
    claimCoupon,
    claimBulkCoupons,
    formatDiscount,
  } = useCoupons()

  // 載入優惠券資料
  useEffect(() => {
    if (authLoading) return

    async function loadCoupons() {
      setIsLoading(true) // 開始載入
      try {
        console.log('載入可領取優惠券:', { scope, page })

        // 直接呼叫 API，不透過 hook 函數
        const API_BASE = process.env.NEXT_PUBLIC_API ?? 'http://localhost:3005'
        const token = localStorage.getItem('reactLoginToken')

        const headers = {
          'Content-Type': 'application/json',
        }

        if (token) {
          headers['Authorization'] = `Bearer ${token}`
        }

        const url = `${API_BASE}/api/coupons?scope=${scope}&page=${page}`
        const response = await fetch(url, {
          credentials: 'include',
          headers: headers,
        })

        const result = await response.json()

        if (result.status === 'success') {
          const raw = result.data || []
          // 根據 scope 篩選
          const filtered =
            scope === 'all'
              ? raw.filter(
                (x) => x.applicable_to === 1 || x.applicable_to === 2
              )
              : scope === 'trip'
                ? raw.filter((x) => x.applicable_to === 1)
                : raw.filter((x) => x.applicable_to === 2)
          // 進入頁面，判斷已領取的樣式 就直接顯示 show=true
          const formatted = filtered.map(c => ({
            ...c,
            show: c.is_received,
          }))

          setItems(formatted)
          setTotalCount(result.pagination?.total ?? filtered.length)
          setTotalPages(result.pagination?.totalPages || 1)
        } else {
          console.error('載入優惠券失敗:', result.message)
          setItems([])
          setTotalPages(1)
          setTotalCount(0)
        }
      } catch (e) {
        console.error('載入優惠券錯誤:', e)
        setItems([])
        setTotalPages(1)
        setTotalCount(0)
      } finally {
        setIsLoading(false) // 結束載入
      }
    }

    loadCoupons()
  }, [scope, page, authLoading])

  // 一鍵領取功能
  const handleClaimAll = async () => {
    if (!user) return alert('請先登入')

    if (claimingAll) return // 防止重複點擊

    try {
      setClaimingAll(true)

      // 收集當前分類的所有可見優惠券 ID
      const couponIds = items.map((item) => item.id)

      if (couponIds.length === 0) {
        alert('這個分類沒有可領取的優惠券')
        return
      }

      const result = await claimBulkCoupons(couponIds)

      if (result.success) {
        // 統計結果
        const { success, failed, results } = result.data

        if (success > 0) {
          // 把成功領取的優惠券標記為已領取
          const successIds = new Set(
            results.filter((r) => r.ok).map((r) => r.coupon_id)
          )
          setItems((prevItems) =>
            prevItems.map((item) =>
              successIds.has(item.id) ? { ...item, is_received: true, show: false } : item
            )
          )
          // 已領取樣式動畫
          setTimeout(() => {
            setItems(prevItems =>
              prevItems.map(item =>
                successIds.has(item.id) ? { ...item, show: true } : item
              )
            );
          }, 50);
          // 同步更新 totalCount
          setTotalCount(prevCount => Math.max(prevCount - success, 0))
          setOpen(true) // 顯示成功彈窗
        }

        // 顯示結果訊息
        if (failed > 0) {
          const failedMessages = results
            .filter((r) => !r.ok)
            .map((r) => r.msg || r.code)
            .join('、')
          // alert(`部分領取失敗：${failedMessages}`)
        }

        if (success === 0) {
          alert('沒有可以領取的優惠券')
        }
      } else {
        alert(result.message || '一鍵領取失敗')
      }
    } catch (error) {
      console.error('一鍵領取錯誤:', error)
      alert('連線失敗')
    } finally {
      setClaimingAll(false)
    }
  }

  // 處理單一領券
  const handleClaim = async (couponId) => {
    if (!user) return alert('請先登入')

    try {
      const result = await claimCoupon(couponId)

      if (result.success) {
        // 把對應優惠券標記為已領取
        setItems((prevItems) =>
          prevItems.map((item) =>
            item.id === couponId ? { ...item, is_received: true, show: false } : item
          )
        )
        // 已領取樣式 浮現動畫
        setTimeout(() => {
          setItems((prevItems) =>
            prevItems.map((c) => (c.id === couponId ? { ...c, show: true } : c))
          )
        }, 50)

        // 同步更新 totalCount
        setTotalCount(prevCount => Math.max(prevCount - 1, 0))
        // alert(result.message || '優惠券領取成功！')
      } else {
        alert(result.message || '領取失敗')
      }
    } catch (e) {
      console.error('領取優惠券錯誤:', e)
      alert('連線失敗')
    }
  }

  // 票卷分類function
  const labelOf = (n) => {
    if (n === 1) return '行程活動'
    if (n === 2) return '各式票券'
    return '全部'
  }

  // 票卷區分顏色function
  const skinOf = (applicable_to) => {
    const t = Number(applicable_to) // 關鍵：轉成數字
    if (t === 1)
      return {
        // 行程樣式-綠橘
        stub: styles['stub--orange'],
        body: styles['body--green'],
        code: styles['code--green'], // 左邊字樣跟右邊一致
        icon: '/LineGreen.png',
        headDark: false,
      }
    if (t === 2)
      return {
        // 票券樣式-粉綠
        stub: styles['stub--darkolive'],
        body: styles['body--purple'],
        code: styles['code--purple'], // 左邊字樣跟右邊一致
        icon: '/LinePink.png',
        headDark: true,
      }
    return {
      stub: styles['stub--orange'],
      body: styles['body--green'],
      code: styles['code--green'], // 補上預設的 code 顏色
      icon: '/LineGreen.png', // 預設圖示
      headDark: false,
    }
  }

  // 使用 hook 的 formatDiscount 函數（保留舊版本作為備份）
  const showDiscount = (type, value) => {
    return formatDiscount(type === 1 ? 'percentage' : 'fixed', value)
  }

  // 顯示日期function
  const showDate = (s) => {
    const date = new Date(s)
    return date
      .toLocaleDateString('zh-TW', {
        timeZone: 'Asia/Taipei',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      })
      .replace(/\//g, '/')
  }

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
          <div className={styles['text-wrapper']}>
            <Image
              src="/couponbk.png"
              alt=""
              width={505}
              height={68}
              className={styles.couponPic}
            ></Image>
            <div className={styles.couponTitle}>優惠券領取專區</div>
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
                全部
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
                <FontAwesomeIcon icon={faTicket} className="pt-1" />
                <div className={styles['text-wrapper-3']}>
                  可領取張數: {items.filter((c) => !c.is_received).length}{' '}
                  {/* ★ 修改：顯示該分類總張數 */}
                </div>
              </div>
              <button
                className={styles['view-2']}
                type="button"
                onClick={handleClaimAll}
                disabled={claimingAll || isLoading}
              >
                {claimingAll ? '處理中...' : '一鍵領取'}
              </button>
            </div>
          </div>
          {/* 渲染卡片清單 */}
          <div className={styles.coupons}>
            {isLoading && <p>載入中...</p>}
            {!isLoading && items.length === 0 && <p>沒有資料</p>}
            {!isLoading &&
              chunk2(items).map((pair, idx) => (
                <div className={styles.row} key={idx}>
                  {pair.map((c) => {
                    const skin = skinOf(c.applicable_to)
                    const isDark = skin.headDark
                    const isReceived = c.is_received //// 加上已領取樣式判斷
                    return (
                      <article
                        //加上已領取樣式判斷
                        className={`${styles.coupon} 
                                    ${c.is_received ? `${styles['coupon-received']}` : ''}
                                    ${c.show ? styles.show : ''}
                                    ${c.applicable_to === 1 ? styles['skin-trip'] : styles['skin-ticket']}`}
                        key={c.id}
                      >
                        <aside className={`${styles.stub} ${skin.stub}`}>
                          {/* 條碼 */}
                          <div className={styles.iconWrapper}>
                            <Image
                              src={skin.icon}
                              alt={labelOf(c.applicable_to)}
                              width={80}
                              height={98}
                              style={{ objectFit: 'contain' }}
                            />
                          </div>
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
                              {c.title}
                            </h3>
                            <div
                              className={`${styles.type} ${isDark ? styles['type--dark'] : ''}`}
                            >
                              {labelOf(c.applicable_to)}
                            </div>
                          </header>
                          <div
                            className={`${styles.due} ${isDark ? styles['due--dark'] : ''}`}
                          >
                            <div>{c.name}</div>
                            <div>使用期限 : {showDate(c.valid_until)}</div>
                          </div>

                          <button
                            className={`${styles['btn-ghost']} ${isDark ? styles['btn-ghost--dark'] : ''}`}
                            onClick={() => !c.is_received && handleClaim(c.id)}
                          // disabled={c.is_received} // 已領取不可再點
                          >
                            {c.is_received ? '已領取' : '點擊領取'}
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
