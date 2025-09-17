'use client'

import { Card, Row, Col, Form, Button } from 'react-bootstrap'
import { useState, useEffect } from 'react'
import CartItem from './cart-item'
import styles from './cart-container.module.scss'

export default function CartContainer({
  cartItems = [],
  selectedItems = new Set(),
  selectAll = false,
  onUpdateQuantity,
  onRemoveItem,
  onToggleItemSelect,
  onToggleSelectAll,
  onRemoveSelected,
  onCheckout,
  calculateSelectedTotal,
}) {
  const [isMobile, setIsMobile] = useState(false)

  // 檢測螢幕尺寸
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth <= 430)
    }

    checkIsMobile()
    window.addEventListener('resize', checkIsMobile)

    return () => {
      window.removeEventListener('resize', checkIsMobile)
    }
  }, [])
  return (
    <Card className={`${styles.cartContainer}`}>
      {/* Card Header 包含購物車標題 */}
      <Card.Header className={styles.cartHeader}>
        <h2 className={styles.title}>購物車</h2>
      </Card.Header>

      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height="4"
        viewBox="0 0 1280 4"
        fill="none"
        className={styles.separatorLine}
        preserveAspectRatio="none"
      >
        <path
          d="M2 2H1278"
          stroke="#AE431E"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>

      {/* Card Body 商品列表 */}
      <Card.Body className={styles.cartBody}>
        {cartItems.map((item, index) => {
          // 建立唯一的 key，考慮商品類型、ID、日期、規格
          const uniqueKey = `${item.type}-${item.id}-${item.selectedDate || 'no-date'}-${item.specId || 'no-spec'}`

          return (
            <div key={uniqueKey}>
              <CartItem
                item={item}
                itemKey={uniqueKey}
                isSelected={selectedItems.has(uniqueKey)}
                onUpdateQuantity={onUpdateQuantity}
                onRemove={onRemoveItem}
                onToggleSelect={onToggleItemSelect}
              />
              {/* 分隔線，最後一個商品不顯示 */}
              {index < cartItems.length - 1 && (
                <hr className={styles.itemSeparator} />
              )}
            </div>
          )
        })}
      </Card.Body>

      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height="4"
        viewBox="0 0 1280 4"
        fill="none"
        className={styles.separatorLine}
        preserveAspectRatio="none"
      >
        <path
          d="M2 2H1278"
          stroke="#AE431E"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>

      {/* Card Footer 底部操作區 */}
      <Card.Footer className={styles.cartFooter}>
        {isMobile ? (
          // 手機版佈局 - 垂直排列
          <div className={styles.mobileFooter}>
            {/* 上半部：全選和刪除 */}
            <div className={styles.mobileActions}>
              <Form.Check
                type="checkbox"
                id="select-all"
                label={`全選 (${selectedItems.size})`}
                checked={selectAll && cartItems.length > 0}
                onChange={(e) => onToggleSelectAll(e.target.checked)}
                className={styles.mobileCheckbox}
              />
              <Button
                variant="link"
                className={`text-danger ${styles.mobileDeleteButton}`}
                onClick={onRemoveSelected}
                disabled={selectedItems.size === 0}
              >
                刪除已選項目
              </Button>
            </div>

            {/* 下半部：總計 */}
            <div className={styles.mobileTotalSection}>
              <span className={styles.mobileTotalText}>
                {selectedItems.size} 件商品合計：
                <span className={styles.mobileTotalAmount}>
                  NT${calculateSelectedTotal().toLocaleString()}
                </span>
              </span>
            </div>

            {/* 結帳按鈕 */}
            <Button
              size="lg"
              className={styles.mobileCheckoutButton}
              onClick={onCheckout}
              disabled={selectedItems.size === 0}
            >
              前往結帳
            </Button>
          </div>
        ) : (
          // 桌面版佈局
          <Row className="align-items-center">
            {/* 左側：全選和刪除 */}
            <Col md={6}>
              <div className="d-flex align-items-center">
                <Form.Check
                  type="checkbox"
                  id="select-all"
                  label={`全選 (${selectedItems.size})`}
                  checked={selectAll && cartItems.length > 0}
                  onChange={(e) => onToggleSelectAll(e.target.checked)}
                  className={`me-2 mt-2 ${styles.checkboxLabel}`}
                />
                <span className={`${styles.spanLine}`}>|</span>
                <Button
                  variant="link"
                  className={`text-danger ms-2 mt-1 ${styles.deleteButton}`}
                  onClick={onRemoveSelected}
                  disabled={selectedItems.size === 0}
                >
                  刪除已選項目
                </Button>
              </div>
            </Col>

            {/* 右側：總計和結帳按鈕 */}
            <Col md={6}>
              <div className="d-flex align-items-center justify-content-end">
                <span className={`me-4 ${styles.totalText}`}>
                  {selectedItems.size} 件商品合計：
                  <span className={styles.totalAmount}>
                    NT${calculateSelectedTotal().toLocaleString()}
                  </span>
                </span>
                <Button
                  size="lg"
                  className={styles.checkoutButton}
                  onClick={onCheckout}
                  disabled={selectedItems.size === 0}
                >
                  前往結帳
                </Button>
              </div>
            </Col>
          </Row>
        )}
      </Card.Footer>
    </Card>
  )
}
