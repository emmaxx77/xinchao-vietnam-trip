'use client'

import { Card, Row, Col, Image } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faChevronDown,
  faChevronRight,
  faCalendarAlt,
  faUsers,
  faTicket,
  faRoute,
} from '@fortawesome/free-solid-svg-icons'
import styles from './product-section.module.scss'

export default function ProductSection({ items, isExpanded, onToggle }) {
  // 將商品按類型分組
  const ticketItems = items.filter(
    (item) => item.type === 'ticket' || item.category === 'ticket'
  )
  const tripItems = items.filter(
    (item) => item.type === 'trip' || item.category === 'trip'
  )

  // 格式化日期
  const formatDate = (dateString) => {
    if (!dateString) return ''
    return new Date(dateString).toLocaleDateString('zh-TW')
  }

  // 根據商品類型取得描述
  const getProductDescription = (item) => {
    if (item.description) return item.description

    if (item.type === 'trip') {
      return `${item.location || ''}旅遊行程體驗`
    } else if (item.type === 'ticket') {
      return `${item.location || ''}門票入場券`
    }
    return '旅遊商品'
  }

  // 根據商品類型取得日期或規格資訊
  const getDateOrSpecInfo = (item) => {
    if (item.type === 'trip') {
      return item.selectedDate ? formatDate(item.selectedDate) : '未指定日期'
    } else if (item.type === 'ticket') {
      return item.specText || '標準票'
    }
    return '未指定'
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

  const getImageUrl = (path) => {
    if (!path) return '/ticket_img/default.png' // 預設圖片

    // 目前設長度 50 大小需客製化調整
    const isNew = path.length > 50

    // 判斷類型：看 path 內容
    const type = path.includes('trip') ? 'trip' : 'ticket'

    return isNew ? imageConfig[type].new(path) : imageConfig[type].old(path)
  }

  // 單個商品區塊渲染函數
  const renderProductCard = (productItems, title, icon, sectionKey) => {
    if (productItems.length === 0) return null

    return (
      <Card className={styles.section} data-section={sectionKey}>
        <Card.Header
          className={styles.header}
          onClick={() => onToggle(`product.${sectionKey}`)}
        >
          <div className="d-flex align-items-center">
            <FontAwesomeIcon
              icon={isExpanded[sectionKey] ? faChevronDown : faChevronRight}
              className={`me-2 ${styles.icon}`}
            />
            <FontAwesomeIcon
              icon={icon}
              className={`me-2 ${styles.categoryIcon}`}
            />
            <h5 className="mb-0">
              {title} ({productItems.length}項)
            </h5>
          </div>
        </Card.Header>

        {/* SVG分隔線 */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="100%"
          height="4"
          viewBox="0 0 1280 4"
          fill="none"
          className={styles.separator}
          preserveAspectRatio="none"
        >
          <path
            d="M2 2H1278"
            stroke="#AE431E"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>

        {isExpanded[sectionKey] && (
          <Card.Body>
            {productItems.map((item, index) => (
              <div key={index} className={styles.productItem}>
                <Row className="align-items-center">
                  <Col md={3}>
                    <Image
                      src={getImageUrl(item.image)}
                      alt={item.name}
                      fluid
                      rounded
                      className={styles.productImage}
                    />
                  </Col>
                  <Col md={6}>
                    <h6 className={styles.productTitle}>{item.name}</h6>
                    <p className={styles.productDescription}>
                      {getProductDescription(item)}
                    </p>
                    <div
                      className={`d-flex align-items-center ${styles.productDetails}`}
                    >
                      {item.type === 'trip' && item.selectedDate && (
                        <div className={styles.date}>
                          <FontAwesomeIcon
                            icon={faCalendarAlt}
                            className="me-1"
                          />
                          {formatDate(item.selectedDate)}
                        </div>
                      )}
                      {item.type === 'ticket' && item.specText && (
                        <div className={styles.date}>
                          <FontAwesomeIcon icon={faTicket} className="me-1" />
                          {item.specText}
                        </div>
                      )}
                      <span>× {item.quantity}</span>
                    </div>
                  </Col>
                  <Col md={3} className="text-end">
                    <h5 className={styles.productPrice}>
                      NT${(item.price * item.quantity).toLocaleString()}
                    </h5>
                  </Col>
                </Row>

                {/* 商品分隔線 */}
                {index < productItems.length - 1 && (
                  <hr className={styles.itemSeparator} />
                )}
              </div>
            ))}
          </Card.Body>
        )}
      </Card>
    )
  }

  return (
    <div className={styles.productSections}>
      {/* 票券商品區塊 */}
      {renderProductCard(ticketItems, '票券商品', faTicket, 'ticket')}

      {/* 行程商品區塊 */}
      {renderProductCard(tripItems, '旅遊行程', faRoute, 'trip')}
    </div>
  )
}
