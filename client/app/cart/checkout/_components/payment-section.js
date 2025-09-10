'use client'

import { Card, Form, Button, Row, Col, Image } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faChevronDown,
  faCreditCard,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons'
import styles from './payment-section.module.scss'

export default function PaymentSection({
  paymentInfo,
  onPaymentInfoChange,
  isExpanded,
  onToggle,
  onPayment,
  useEcpay,
  onUseEcpayChange,
}) {
  return (
    <Card className={styles.section} data-section="payment">
      <Card.Header className={styles.header} onClick={onToggle}>
        <div className="d-flex align-items-center">
          <FontAwesomeIcon
            icon={isExpanded ? faChevronDown : faChevronRight}
            className={`me-2 ${styles.icon}`}
          />
          <h5 className="mb-0">請選擇付款方式</h5>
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

      {isExpanded && (
        <Card.Body>
          {/* 綠界支付選項 */}
          <Form.Check
            type="radio"
            id="ecpay-payment"
            name="paymentMethod"
            label={
              <div className={`d-flex align-items-center ${styles.radioLabel}`}>
                <Image
                  src="/ecpay_logo.svg"
                  alt="ECPay"
                  width="24"
                  height="24"
                  className="me-2 ms-2"
                  style={{ objectFit: 'contain' }}
                />
                綠界支付 (推薦)
              </div>
            }
            checked={useEcpay}
            onChange={(e) => onUseEcpayChange(e.target.checked)}
            className="mb-3"
          />

          {/* 傳統信用卡支付選項 */}
          <Form.Check
            type="radio"
            id="credit-card"
            name="paymentMethod"
            label={
              <div className={`d-flex align-items-center ${styles.radioLabel}`}>
                <FontAwesomeIcon icon={faCreditCard} className="me-2 ms-2" />
                信用卡/模擬付款
              </div>
            }
            checked={!useEcpay}
            onChange={(e) => onUseEcpayChange(!e.target.checked)}
            className="mb-3"
          />

          {/* 綠界支付說明 */}
          {useEcpay && (
            <Card
              className={`${styles.paymentCard} mb-3`}
              style={{ backgroundColor: '#f8f9fa' }}
            >
              <Card.Body>
                <div className="text-center">
                  <h6 className="mb-2 text-success">
                    <i className="fas fa-shield-alt me-2"></i>
                    安全便利的綠界支付
                  </h6>
                  <p className="mb-2 text-muted small">
                    支援信用卡、WebATM、超商付款等多種付款方式
                  </p>
                  <p className="mb-0 text-muted small">
                    點擊「確認付款」後將導向綠界安全付款頁面
                  </p>
                </div>
              </Card.Body>
            </Card>
          )}

          {/* 傳統信用卡表單 */}
          {!useEcpay && (
            <Card className={styles.paymentCard}>
              <Card.Body>
                <Form.Group className="mb-3">
                  <Form.Label className={styles.label}>信用卡號碼</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="1234 5678 9012 3456"
                    value={paymentInfo.cardNumber}
                    onChange={(e) =>
                      onPaymentInfoChange('cardNumber', e.target.value)
                    }
                    className={styles.input}
                    maxLength="19"
                    inputMode="numeric"
                  />
                  <div className={`mt-2 d-flex ${styles.cardLogos}`}>
                    <Image
                      src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/200px-Visa_Inc._logo.svg.png"
                      alt="Visa"
                      width="40"
                      height="25"
                      className="me-2"
                    />
                    <Image
                      src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/200px-Mastercard-logo.svg.png"
                      alt="Mastercard"
                      width="40"
                      height="25"
                      className="me-2"
                    />
                    <Image
                      src="https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/JCB_logo.svg/200px-JCB_logo.svg.png"
                      alt="JCB"
                      width="40"
                      height="25"
                    />
                  </div>
                </Form.Group>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label className={styles.label}>
                        有效期限(月/年)
                      </Form.Label>
                      <Row>
                        <Col>
                          <Form.Select
                            value={paymentInfo.expiryMonth}
                            onChange={(e) =>
                              onPaymentInfoChange('expiryMonth', e.target.value)
                            }
                            className={styles.select}
                          >
                            <option value="">月</option>
                            {Array.from({ length: 12 }, (_, i) => i + 1).map(
                              (month) => (
                                <option
                                  key={month}
                                  value={month.toString().padStart(2, '0')}
                                >
                                  {month.toString().padStart(2, '0')}
                                </option>
                              )
                            )}
                          </Form.Select>
                        </Col>
                        <Col>
                          <Form.Select
                            value={paymentInfo.expiryYear}
                            onChange={(e) =>
                              onPaymentInfoChange('expiryYear', e.target.value)
                            }
                            className={styles.select}
                          >
                            <option value="">年</option>
                            {Array.from(
                              { length: 10 },
                              (_, i) => new Date().getFullYear() + i
                            ).map((year) => (
                              <option
                                key={year}
                                value={year.toString().slice(-2)}
                              >
                                {year.toString().slice(-2)}
                              </option>
                            ))}
                          </Form.Select>
                        </Col>
                      </Row>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label className={styles.label}>
                        背面末3碼
                      </Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="123"
                        maxLength="3"
                        value={paymentInfo.cvv}
                        onChange={(e) => {
                          // 只允許數字輸入
                          const numericValue = e.target.value.replace(/\D/g, '')
                          onPaymentInfoChange('cvv', numericValue)
                        }}
                        className={styles.input}
                        inputMode="numeric"
                      />
                    </Form.Group>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          )}
        </Card.Body>
      )}
    </Card>
  )
}
