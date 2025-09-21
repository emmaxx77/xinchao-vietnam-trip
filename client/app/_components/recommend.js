'use client'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faStar } from '@fortawesome/free-solid-svg-icons'
import Link from 'next/link'
import Image from 'next/image'
import { Row, Col, Card } from 'react-bootstrap' // Row, Col for desktop view
import styles from './recommend.module.scss'

export default function Recommed({
  products = [],
  type = 'ticket', // 預設值，'ticket' 或 'trip'
  imgPath = '/ticket_img', // 預設值，父元素沒傳imgPath才會用
}) {
  if (products.length === 0) return <div>商品開發中...</div>

  //只取views最多的前三個商品
  const topThree = [...products].sort((a, b) => b.views - a.views).slice(0, 3)

  // 將卡片內容抽成一個函式，方便共用
  const productCard = (product) => (
    <Link href={`/${type}/${product.id}`} style={{ textDecoration: 'none' }}>
      <Card
        className="bg-transparent border-0 rounded-0"
        style={{ height: 410 }}
      >
        <div
          style={{
            width: '100%',
            height: '255px',
            position: 'relative',
          }}
        >
          <Card.Img
            as={Image}
            variant="top"
            className="rounded-3"
            src={`${imgPath}/${product.img_path}`}
            alt={product.name}
            fill
            style={{ objectFit: 'cover' }}
          />
        </div>
        <Card.Body className="d-flex flex-column gap-2 ps-0 pe-0">
          <Card.Title>{product.name}</Card.Title>
          <Card.Text className="text-muted">
            {product.region_name || product.region} -{' '}
            {product.city_name || product.city}
          </Card.Text>
          <div className="mt-auto d-flex justify-content-between align-items-end">
            <div>
              <FontAwesomeIcon icon={faStar} className="text-warning" />

              <span className="ms-1">
                {product.review_count > 0
                  ? `${Number(product.avg_rating || 0).toFixed(1)} (${product.review_count})`
                  : '尚無評分'}
              </span>
            </div>
            <div className="text-end">
              <span>NTD </span>
              <span
                className="h5 fw-bold"
                style={{ color: 'var(--warning-500)' }}
              >
                {Number(product.price).toLocaleString()}
              </span>
            </div>
          </div>
        </Card.Body>
      </Card>
    </Link>
  )

  console.log('products:', products)
  console.log('topThree:', topThree)

  return (
    <>
      {/* pc版不用滾動 */}
      <Row className={styles.pcView}>
        {topThree.map((product, index) => {
          return (
            <Col key={product.id || index} md={4}>
              {productCard(product)}
            </Col>
          )
        })}
      </Row>

      {/* 手機版可滾動 */}
      <div className={styles.mobileView}>
        {topThree.map((product, index) => (
          <div key={product.id || index} className={styles.item}>
            {productCard(product)}
          </div>
        ))}
      </div>
    </>
  )
}
