'use client'

import { Row, Col, Button, Form, Badge } from 'react-bootstrap'
import { useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faMinus,
  faPlus,
  faTrash,
  faHeart,
  faMapMarkerAlt,
  faCalendarAlt,
} from '@fortawesome/free-solid-svg-icons'
import Image from 'next/image'
import styles from './cart-item.module.scss'

export default function CartItem({
  item,
  itemKey,
  onUpdateQuantity,
  onRemove,
  onToggleSelect,
  isSelected = true,
}) {
  const [quantity, setQuantity] = useState(item.quantity || 1)

  const handleQuantityChange = (newQuantity) => {
    if (newQuantity < 1) return
    if (newQuantity > 99) return
    setQuantity(newQuantity)
    onUpdateQuantity(itemKey, newQuantity)
  }

  const formatDate = (dateString) => {
    if (!dateString) return ''
    return new Date(dateString).toLocaleDateString('zh-TW')
  }

  // 根據商品類型獲取圖片路徑
  const getItemImage = (item) => {
    // 優先使用商品自帶的圖片路徑
    if (item.image) {
      return item.image
    }
    // 預設圖片
    return '/cart_img/cart_01.jpg'
  }

  // 根據商品類型獲取數量標籤
  const getQuantityLabel = (item, quantity) => {
    // 統一只顯示數量，不重複顯示商品類型資訊
    return `× ${quantity}`
  }

  return (
    <div className={styles.cartItem}>
      <Row className="align-items-center">
        {/* 選取框 */}
        <Col xs={1}>
          <Form.Check
            type="checkbox"
            checked={isSelected}
            onChange={(e) =>
              onToggleSelect && onToggleSelect(itemKey, e.target.checked)
            }
          />
        </Col>

        {/* 商品圖片 */}
        <Col xs={3} lg={2}>
          <Image
            src={getItemImage(item)}
            alt={item.name}
            width={180}
            height={120}
            className={`img-fluid ${styles.productImage}`}
          />
        </Col>

        {/* 商品資訊 */}
        <Col xs={8} lg={4}>
          <div className={styles.productInfo}>
            <h6 className={styles.title}>{item.name}</h6>
            {item.location && (
              <div className={styles.location}>
                <FontAwesomeIcon icon={faMapMarkerAlt} className="me-1" />
                {item.location}
              </div>
            )}
            {item.type === 'trip' && item.selectedDate && (
              <div className={styles.date}>
                <FontAwesomeIcon icon={faCalendarAlt} className="me-1" />
                {formatDate(item.selectedDate)}
              </div>
            )}
            {item.type === 'ticket' && item.specText && (
              <div className={styles.date}>
                <FontAwesomeIcon icon={faCalendarAlt} className="me-1" />
                {item.specText}
              </div>
            )}
            {item.type && (
              <Badge bg="warning" className="mt-1">
                {item.type === 'trip' ? '旅遊行程' : '門票票券'}
              </Badge>
            )}
          </div>
        </Col>

        {/* 數量調整 */}
        <Col xs={6} lg={2}>
          <div className={styles.quantityControls}>
            <div className={`${styles.quantityLabel} px-3`}>
              {getQuantityLabel(item, quantity)}
            </div>
            <Button
              variant="outline-secondary"
              size="sm"
              onClick={() => handleQuantityChange(quantity - 1)}
              disabled={quantity <= 1}
              className={styles.quantityButton}
            >
              <FontAwesomeIcon icon={faMinus} size="xs" />
            </Button>
            <span className={styles.quantity}>{quantity}</span>
            <Button
              variant="outline-secondary"
              size="sm"
              onClick={() => handleQuantityChange(quantity + 1)}
              disabled={quantity >= 99}
              className={styles.quantityButton}
            >
              <FontAwesomeIcon icon={faPlus} size="xs" />
            </Button>
          </div>
        </Col>

        {/* 價格 */}
        <Col xs={4} lg={2}>
          <div className={styles.priceSection}>
            <div className={styles.mainPrice}>
              NT${(item.price * quantity).toLocaleString()}
            </div>
            {quantity > 1 && (
              <div className={styles.unitPrice}>
                單價 NT${item.price.toLocaleString()}
              </div>
            )}
          </div>
        </Col>

        {/* 操作按鈕 */}
        <Col xs={2} lg={1}>
          <div className={styles.actionButtons}>
            <Button
              variant="link"
              className={`${styles.actionButton} ${styles.favoriteButton}`}
              title="加入收藏"
            >
              <FontAwesomeIcon icon={faHeart} />
            </Button>
            <Button
              variant="link"
              className={`${styles.actionButton} ${styles.deleteButton}`}
              onClick={() => onRemove(itemKey)}
              title="移除商品"
            >
              <FontAwesomeIcon icon={faTrash} />
            </Button>
          </div>
        </Col>
      </Row>
    </div>
  )
}
