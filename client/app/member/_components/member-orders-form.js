'use client'

import { useState, useEffect } from 'react'
import { Badge, Button, Alert, Spinner } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faTag,
  faCalendarAlt,
  faReceipt,
  faUser,
  faDollarSign,
  faCalendar,
} from '@fortawesome/free-solid-svg-icons'
import BsPagination from '@/app/_components/pagination'
import styles from './member-orders-form.module.scss'
import Image from 'next/image'

export default function MemberOrdersForm({ user, page }) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [expandedOrders, setExpandedOrders] = useState(new Set())
  const [isMobile, setIsMobile] = useState(false)
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    hasNextPage: false,
    hasPrevPage: false,
  })

  // 分頁設定
  const itemsPerPage = 10
  const currentPage = parseInt(page) || 1

  // 檢測螢幕尺寸
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }

    checkIsMobile()
    window.addEventListener('resize', checkIsMobile)

    return () => {
      window.removeEventListener('resize', checkIsMobile)
    }
  }, [])

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user?.id) {
        setLoading(false)
        return
      }

      try {
        const response = await fetch(
          `http://localhost:3005/api/orders/user/${user.id}?page=${currentPage}&limit=${itemsPerPage}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('reactLoginToken')}`,
            },
          }
        )

        const result = await response.json()

        if (result.status === 'success') {
          // 後端返回的格式：{ orders: [...], pagination: {...} }
          setOrders(result.data.orders || [])
          setPagination(
            result.data.pagination || {
              currentPage: 1,
              totalPages: 1,
              totalCount: 0,
              hasNextPage: false,
              hasPrevPage: false,
            }
          )
        } else {
          setError(result.message || '獲取訂單資料失敗')
        }
      } catch (err) {
        console.error('獲取訂單資料失敗:', err)
        setError('無法載入訂單資料，請稍後再試')
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [user?.id, currentPage, itemsPerPage])

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('zh-TW', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: { variant: 'warning', text: '待處理' },
      confirmed: { variant: 'success', text: '已確認' },
      paid: { variant: 'success', text: '已付款' },
      cancelled: { variant: 'danger', text: '已取消' },
    }

    const statusInfo = statusMap[status] || {
      variant: 'secondary',
      text: status,
    }

    return <Badge bg={statusInfo.variant}>{statusInfo.text}</Badge>
  }

  // 切換訂單展開狀態
  const toggleOrderExpansion = (orderId) => {
    setExpandedOrders((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(orderId)) {
        newSet.delete(orderId)
      } else {
        newSet.add(orderId)
      }
      return newSet
    })
  }

  // 區分前後台照片位置
  const imageConfig = {
    trip: {
      new: (path) => `http://localhost:3005/uploads/${path}`,
      old: (path) => `${path}`,
    },
    ticket: {
      new: (path) => `http://localhost:3005/uploads/${path}`,
      old: (path) => `${path}`,
    },
  }

  // 獲取商品圖片路徑
  const getItemImage = (item) => {
    const path = item.image_url

    if (!path) return '/trip_img/no-image.jpg' // 預設圖片

    // 目前設長度 50 大小需客製化調整
    const isNew = path.length > 50

    // 判斷類型：看 path 內容或 item_type
    const type = item.item_type || (path.includes('trip') ? 'trip' : 'ticket')

    return isNew ? imageConfig[type].new(path) : imageConfig[type].old(path)
  }

  if (loading) {
    return (
      <div className={styles.container}>
        <div className="text-center py-5">
          <Spinner animation="border" role="status" className="mb-3">
            <span className="visually-hidden">載入中...</span>
          </Spinner>
          <p className="text-muted">正在載入訂單資料...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={styles.container}>
        <Alert variant="danger" className="text-center">
          <h5>載入失敗</h5>
          <p>{error}</p>
          <Button
            variant="outline-danger"
            onClick={() => window.location.reload()}
          >
            重新載入
          </Button>
        </Alert>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <h4 className={styles.title}>我的訂單</h4>

      {orders.length === 0 ? (
        <div className="text-center py-5">
          <p className="text-muted mb-4">您還沒有任何訂單</p>
          <Button variant="primary" href="/trip">
            開始購物
          </Button>
        </div>
      ) : (
        <div className={styles.ordersContainer}>
          {orders.map((order) => (
            <div key={order.id} className={styles.orderCard}>
              {/* 主要訂單資訊 */}
              <div
                className={styles.orderHeader}
                onClick={() => toggleOrderExpansion(order.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    toggleOrderExpansion(order.id)
                  }
                }}
                role="button"
                tabIndex={0}
                aria-expanded={expandedOrders.has(order.id)}
                aria-label={`展開訂單 ${order.order_number} 詳情`}
              >
                <div className={styles.orderInfo}>
                  <div className={styles.orderNumber}>
                    <div className="d-flex align-items-center mb-1">
                      <FontAwesomeIcon
                        icon={faReceipt}
                        className="me-2 text-primary"
                      />
                      <span className="fw-semibold text-muted">訂單編號：</span>
                      <strong className="ms-1">{order.order_number}</strong>
                    </div>
                    {order.items?.length > 0 && (
                      <small className={styles.itemCount}>
                        包含 {order.items.length} 個商品項目
                      </small>
                    )}
                  </div>
                  <div className={styles.orderMeta}>
                    <div className="d-flex align-items-center mb-2">
                      <FontAwesomeIcon
                        icon={faUser}
                        className="me-2 text-secondary"
                      />
                      <span className="text-muted">聯絡人：</span>
                      <span className={`${styles.contactName} ms-1`}>
                        {order.contact_name}
                      </span>
                    </div>
                    <div className="d-flex align-items-center mb-2">
                      <FontAwesomeIcon
                        icon={faDollarSign}
                        className="me-2 text-success"
                      />
                      <span className="text-muted">訂單金額：</span>
                      <span className={`${styles.amount} ms-1`}>
                        {order.discount_amount > 0 ? (
                          <span>
                            <span className="text-decoration-line-through text-muted me-2">
                              NT${' '}
                              {Math.round(order.total_amount)?.toLocaleString()}
                            </span>
                            <span className="text-success fw-semibold">
                              NT${' '}
                              {Math.round(order.final_amount)?.toLocaleString()}
                            </span>
                          </span>
                        ) : (
                          <span className="fw-semibold">
                            NT${' '}
                            {Math.round(order.final_amount)?.toLocaleString()}
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="d-flex align-items-center mb-2">
                      <FontAwesomeIcon
                        icon={faCalendar}
                        className="me-2 text-info"
                      />
                      <span className="text-muted">下單時間：</span>
                      <span className={`${styles.orderDate} ms-1`}>
                        {formatDate(order.created_at)}
                      </span>
                      <div className={'ms-2 mb-1'}>
                        {getStatusBadge(order.status)}
                      </div>
                    </div>
                  </div>
                </div>

                <Button
                  variant="outline-primary"
                  size={isMobile ? 'sm' : 'sm'}
                  // href={`/cart/checkout/success?orderId=${order.id}`}
                  // 點擊展開訂單詳情時，按鈕會保持高亮狀態 (styles.expanded)
                  className={`${styles.detailButton} ${expandedOrders.has(order.id) ? styles.expanded : ''}`}
                  // onClick={(e) => e.stopPropagation()} // 防止觸發展開
                >
                  {isMobile ? '詳情' : '查看詳情'}
                </Button>
              </div>

              {/* 展開的商品詳情 */}
              {expandedOrders.has(order.id) && (
                <div className={styles.orderDetails}>
                  <div className={styles.detailsHeader}>
                    <h6 className={styles.detailsTitle}>商品明細</h6>
                  </div>
                  <div className={styles.itemsList}>
                    {order.items?.map((item, idx) => (
                      <div key={idx} className={styles.itemCard}>
                        <div className={styles.itemImage}>
                          <Image
                            src={getItemImage(item)}
                            alt={item.item_name}
                            width={0}
                            height={0}
                            className={styles.productImg}
                            onError={(e) => {
                              e.target.src = '/trip_img/no-image.jpg'
                            }}
                          />
                        </div>
                        <div className={styles.itemInfo}>
                          <h6 className={styles.itemName}>{item.item_name}</h6>
                          <div className={styles.itemMeta}>
                            <Badge bg="info" className={styles.itemType}>
                              {item.item_type === 'trip'
                                ? '旅遊行程'
                                : '票券門票'}
                            </Badge>
                            {item.spec_text && (
                              <span className={styles.itemSpec}>
                                <FontAwesomeIcon
                                  icon={faTag}
                                  className="me-1"
                                />
                                {item.spec_text}
                              </span>
                            )}
                            {item.selected_date && (
                              <span className={styles.itemDate}>
                                <FontAwesomeIcon
                                  icon={faCalendarAlt}
                                  className="me-1"
                                />
                                {new Date(
                                  item.selected_date
                                ).toLocaleDateString('zh-TW')}
                              </span>
                            )}
                          </div>
                          <div className={styles.itemPricing}>
                            <span className={styles.unitPrice}>
                              NT${' '}
                              {Math.round(
                                parseFloat(item.unit_price)
                              ).toLocaleString()}
                            </span>
                            <span className={styles.quantity}>
                              × {item.quantity}
                            </span>
                            <span className={styles.subtotal}>
                              = NT${' '}
                              {Math.round(
                                parseFloat(item.unit_price) * item.quantity
                              ).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 訂單金額總結 */}
                  <div className={styles.orderSummary}>
                    {/* 支付方式 */}
                    <div className={styles.summaryRow}>
                      <span>支付方式：</span>
                      <span>
                        {order.payment_method === 'ecpay'
                          ? '綠界支付'
                          : order.payment_method === 'credit_card'
                            ? '信用卡'
                            : order.payment_method || '未指定'}
                      </span>
                    </div>

                    {/* 使用的優惠券 */}
                    {order.coupon_code && (
                      <div className={styles.summaryRow}>
                        <span>使用優惠券：</span>
                        <span className="text-primary">
                          {order.coupon_code}
                        </span>
                      </div>
                    )}

                    <div className={styles.summaryRow}>
                      <span>訂單金額（折扣前）：</span>
                      <span>
                        NT$ {Math.round(order.total_amount)?.toLocaleString()}
                      </span>
                    </div>

                    {/* 優惠券折扣 */}
                    {order.discount_amount > 0 && (
                      <div className={`${styles.summaryRow} text-success`}>
                        <span>優惠券折扣：</span>
                        <span>
                          -NT${' '}
                          {Math.round(order.discount_amount)?.toLocaleString()}
                        </span>
                      </div>
                    )}

                    <div
                      className={`${styles.summaryRow} ${styles.finalAmount}`}
                    >
                      <span>
                        <strong>實付金額：</strong>
                      </span>
                      <span>
                        <strong>
                          NT$ {Math.round(order.final_amount)?.toLocaleString()}
                        </strong>
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {/* 分頁 */}
      {pagination.totalPages > 1 && (
        <div className="mt-3 d-flex justify-content-center">
          <BsPagination
            page={pagination.currentPage}
            totalPages={pagination.totalPages}
          />
        </div>
      )}
    </div>
  )
}
