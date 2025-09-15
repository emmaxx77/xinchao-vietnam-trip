'use client'

import { useState, useEffect } from 'react'
import { Badge, Button, Alert, Spinner } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTag, faCalendarAlt } from '@fortawesome/free-solid-svg-icons'
import BsPagination from '@/app/_components/pagination'
import styles from './member-orders-form.module.scss'
import Image from 'next/image'

export default function MemberOrdersForm({ user, page }) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [expandedOrders, setExpandedOrders] = useState(new Set())

  // 分頁設定
  const itemsPerPage = 5
  const currentPage = parseInt(page) || 1

  // 計算分頁
  const totalCount = orders.length
  const totalPages = Math.ceil(totalCount / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedOrders = orders.slice(startIndex, endIndex)

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user?.id) {
        setLoading(false)
        return
      }

      try {
        const response = await fetch(
          `http://localhost:3005/api/orders/user/${user.id}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`,
            },
          }
        )

        const result = await response.json()

        if (result.status === 'success') {
          // 確保 orders 是陣列格式
          const ordersArray = Array.isArray(result.data)
            ? result.data
            : result.data?.orders || []
          setOrders(ordersArray)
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
  }, [user?.id])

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

  // 獲取商品圖片路徑
  const getItemImage = (item) => {
    // 使用後端提供的圖片 URL
    return item.image_url || '/trip_img/no-image.jpg'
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

      {paginatedOrders.length === 0 ? (
        <div className="text-center py-5">
          <p className="text-muted mb-4">您還沒有任何訂單</p>
          <Button variant="primary" href="/trip">
            開始購物
          </Button>
        </div>
      ) : (
        <div className={styles.ordersContainer}>
          {paginatedOrders.map((order) => (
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
                    <strong>{order.order_number}</strong>
                    {order.items?.length > 0 && (
                      <small className={styles.itemCount}>
                        {order.items.length} 個商品
                      </small>
                    )}
                  </div>
                  <div className={styles.orderMeta}>
                    <span className={styles.contactName}>
                      {order.contact_name}
                    </span>
                    <span className={styles.amount}>
                      {order.discount_amount > 0 ? (
                        <span>
                          <span className="text-decoration-line-through text-muted">
                            NT${' '}
                            {Math.round(order.total_amount)?.toLocaleString()}
                          </span>{' '}
                          <span className="text-success">
                            NT${' '}
                            {Math.round(order.final_amount)?.toLocaleString()}
                          </span>
                        </span>
                      ) : (
                        <span>
                          NT$ {Math.round(order.final_amount)?.toLocaleString()}
                        </span>
                      )}
                    </span>
                    {getStatusBadge(order.status)}
                    <span className={styles.orderDate}>
                      {formatDate(order.created_at)}
                    </span>
                  </div>
                </div>

                <Button
                  variant="outline-primary"
                  size="sm"
                  href={`/cart/checkout/success?orderId=${order.id}`}
                  className={styles.detailButton}
                  onClick={(e) => e.stopPropagation()} // 防止觸發展開
                >
                  查看詳情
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
                    <div className={styles.summaryRow}>
                      <span>訂單金額（折扣前）：</span>
                      <span>
                        NT$ {Math.round(order.total_amount)?.toLocaleString()}
                      </span>
                    </div>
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
      <div className="mt-3 d-flex justify-content-center">
        <BsPagination page={currentPage} totalPages={totalPages} />
      </div>
    </div>
  )
}
