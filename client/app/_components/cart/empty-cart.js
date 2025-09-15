'use client'

import { Container, Row, Col, Card, Button } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faShoppingCart,
  faRoute,
  faTicketAlt,
  faArrowLeft,
} from '@fortawesome/free-solid-svg-icons'
import Link from 'next/link'

export default function EmptyCart() {
  return (
    <Container>
      <Row className="justify-content-center">
        <Col lg={8}>
          <Card className="text-center py-5 shadow-sm">
            <Card.Body>
              {/* 空購物車圖示 */}
              <div className="mb-4">
                <FontAwesomeIcon
                  icon={faShoppingCart}
                  className="text-muted"
                  style={{ fontSize: '4rem' }}
                />
              </div>

              <h3 className="text-muted mb-3">您的購物車是空的</h3>

              <p className="text-muted mb-4">
                還沒有選擇任何商品嗎？
                <br />
                快來探索我們精選的越南旅遊體驗吧！
              </p>

              {/* 推薦商品類型 */}
              <Row className="justify-content-center mb-4">
                <Col md={5} className="mb-3">
                  <Card className="h-100 border-0 bg-light">
                    <Card.Body className="text-center py-4">
                      <FontAwesomeIcon
                        icon={faRoute}
                        className="text-primary mb-2"
                        style={{ fontSize: '2rem' }}
                      />
                      <h5 className="mb-2">旅遊行程</h5>
                      <p className="text-muted small mb-3">
                        精選河內、胡志明市等熱門景點行程
                      </p>
                      <Link href="/trip" passHref>
                        <Button variant="primary" size="sm">
                          立即探索
                        </Button>
                      </Link>
                    </Card.Body>
                  </Card>
                </Col>

                <Col md={5} className="mb-3">
                  <Card className="h-100 border-0 bg-light">
                    <Card.Body className="text-center py-4">
                      <FontAwesomeIcon
                        icon={faTicketAlt}
                        className="text-success mb-2"
                        style={{ fontSize: '2rem' }}
                      />
                      <h5 className="mb-2">門票票券</h5>
                      <p className="text-muted small mb-3">
                        熱門景點門票、交通票券優惠價
                      </p>
                      <Link href="/ticket" passHref>
                        <Button variant="success text-white" size="sm">
                          立即選購
                        </Button>
                      </Link>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              {/* 主要行動按鈕 */}
              <div className="d-flex flex-column flex-md-row gap-2 justify-content-center">
                <Link href="/trip" passHref>
                  <Button variant="primary" className="px-4">
                    <FontAwesomeIcon icon={faRoute} className="me-2" />
                    瀏覽旅遊行程
                  </Button>
                </Link>

                <Link href="/ticket" passHref>
                  <Button variant="outline-primary" className="px-4">
                    <FontAwesomeIcon icon={faTicketAlt} className="me-2" />
                    瀏覽門票票券
                  </Button>
                </Link>
              </div>

              {/* 返回首頁連結 */}
              <div className="mt-4">
                <Link href="/" className="text-decoration-none text-muted">
                  <FontAwesomeIcon icon={faArrowLeft} className="me-1" />
                  返回首頁
                </Link>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  )
}
