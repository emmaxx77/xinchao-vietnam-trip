'use client'

import { Card, Form, Button, Row, Col } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faChevronDown,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons'
import styles from './customer-info-section.module.scss'

export default function CustomerInfoSection({
  customerInfo,
  onCustomerInfoChange,
  isExpanded,
  onToggle,
  onContinue,
  isComplete,
}) {
  return (
    <Card className={styles.section} data-section="customer">
      <Card.Header className={styles.header} onClick={onToggle}>
        <div className="d-flex align-items-center">
          <FontAwesomeIcon
            icon={isExpanded ? faChevronDown : faChevronRight}
            className={`me-2 ${styles.icon}`}
          />
          <h5 className="mb-0">訂購人資料</h5>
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
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className={styles.label}>姓名</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="請輸入姓名"
                  value={customerInfo.name}
                  onChange={(e) => onCustomerInfoChange('name', e.target.value)}
                  className={styles.input}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className={styles.label}>聯絡電話</Form.Label>
                <Form.Control
                  type="tel"
                  placeholder="09123456789"
                  value={customerInfo.phone}
                  onChange={(e) =>
                    onCustomerInfoChange('phone', e.target.value)
                  }
                  className={styles.input}
                />
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Label className={styles.label}>聯絡E-mail</Form.Label>
            <Form.Control
              type="email"
              placeholder="example@gmail.com"
              value={customerInfo.email}
              onChange={(e) => onCustomerInfoChange('email', e.target.value)}
              className={styles.input}
            />
          </Form.Group>

          <Button
            variant="warning"
            className={styles.continueBtn}
            onClick={onContinue}
            disabled={!isComplete}
          >
            繼續
          </Button>
        </Card.Body>
      )}
    </Card>
  )
}
