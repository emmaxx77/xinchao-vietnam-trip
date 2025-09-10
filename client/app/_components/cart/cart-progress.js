'use client'

import { Container, Row, Col } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faShoppingCart,
  faCreditCard,
  faCheck,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons'

export default function CartProgress({ currentStep = 1 }) {
  const steps = [
    {
      id: 1,
      title: '購物車',
      icon: faShoppingCart,
      path: '/cart',
    },
    {
      id: 2,
      title: '填寫資料與付款',
      icon: faCreditCard,
      path: '/cart/checkout',
    },
    {
      id: 3,
      title: '付款完成',
      icon: faCheck,
      path: '/cart/checkout/success',
    },
  ]

  return (
    <Container className="py-4" style={{ marginTop: '80px' }}>
      <Row>
        <Col>
          {/* 桌面版 */}
          <div className="d-none d-md-flex justify-content-center align-items-center">
            {steps.map((step, index) => (
              <div key={step.id} className="d-flex align-items-center">
                {/* 步驟 */}
                <div
                  className="text-center position-relative"
                  style={{ minWidth: '120px' }}
                >
                  <div
                    className={`rounded-circle d-flex align-items-center justify-content-center mb-2 mx-auto ${
                      currentStep >= step.id
                        ? 'bg-success text-white'
                        : 'bg-light text-muted border'
                    }`}
                    style={{ width: '50px', height: '50px' }}
                  >
                    <FontAwesomeIcon
                      icon={step.icon}
                      className={
                        currentStep >= step.id ? 'text-white' : 'text-muted'
                      }
                    />
                  </div>
                  <small
                    className={`fw-medium d-block ${
                      currentStep >= step.id ? 'text-success' : 'text-muted'
                    }`}
                    style={{
                      fontSize: '13px',
                      lineHeight: '1.3',
                    }}
                  >
                    {step.title}
                  </small>
                </div>

                {/* 連接箭頭 */}
                {index < steps.length - 1 && (
                  <div className="mx-3">
                    <FontAwesomeIcon
                      icon={faChevronRight}
                      className={`fs-5 ${
                        currentStep > step.id ? 'text-success' : 'text-muted'
                      }`}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* 手機版 */}
          <div className="d-md-none">
            <Row className="text-center">
              {steps.map((step) => (
                <Col key={step.id} className="mb-3">
                  <div
                    className={`rounded-circle d-flex align-items-center justify-content-center mb-2 mx-auto ${
                      currentStep >= step.id
                        ? 'bg-success text-white'
                        : 'bg-light text-muted border'
                    }`}
                    style={{ width: '40px', height: '40px' }}
                  >
                    <FontAwesomeIcon
                      icon={step.icon}
                      size="sm"
                      className={
                        currentStep >= step.id ? 'text-white' : 'text-muted'
                      }
                    />
                  </div>
                  <small
                    className={`fw-medium d-block ${
                      currentStep >= step.id ? 'text-success' : 'text-muted'
                    }`}
                    style={{
                      fontSize: '11px',
                      lineHeight: '1.2',
                    }}
                  >
                    {step.title}
                  </small>
                </Col>
              ))}
            </Row>
          </div>
        </Col>
      </Row>
    </Container>
  )
}
