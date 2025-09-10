'use client'

import { Container, Row, Col, Card, Button } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faComments,
  faTicket,
  faRoute,
  faUsers,
  faTags,
} from '@fortawesome/free-solid-svg-icons'
import Link from 'next/link'
import { useAuth } from '@/hooks/use-auth'

export default function AdminPage() {
  const { user, isAdmin } = useAuth()

  // 權限檢查
  if (!user) {
    return <div className="text-center p-4">請先登入</div>
  }

  if (!isAdmin()) {
    return <div className="text-center p-4">此頁面僅限管理員使用</div>
  }

  const adminModules = [
    {
      title: '客服系統',
      description: '真人客服聊天管理',
      icon: faComments,
      href: '/admin/customer-service',
      color: 'success',
      status: '✅ 可用',
    },
    {
      title: '票券管理',
      description: '管理門票與票券商品',
      icon: faTicket,
      href: '/admin/tickets',
      color: 'primary',
      status: '🔄 開發中',
    },
    {
      title: '行程管理',
      description: '管理旅遊行程商品',
      icon: faRoute,
      href: '/admin/trips',
      color: 'info',
      status: '🔄 開發中',
    },
    {
      title: '會員管理',
      description: '管理註冊用戶資料',
      icon: faUsers,
      href: '/admin/users',
      color: 'warning',
      status: '📅 規劃中',
    },
    {
      title: '優惠券管理',
      description: '發放和管理優惠券',
      icon: faTags,
      href: '/admin/coupons',
      color: 'danger',
      status: '🔄 開發中',
    },
  ]

  return (
    <Container className="py-4">
      <div className="mb-4">
        <p className="text-muted">
          歡迎回來，{user.nickname || user.name}！管理您的越南旅遊電商平台。
        </p>
      </div>

      <Row>
        {adminModules.map((module, index) => (
          <Col lg={4} md={6} key={index} className="mb-4">
            <Card className="h-100 shadow-sm">
              <Card.Body className="text-center">
                <div className="mb-3">
                  <FontAwesomeIcon
                    icon={module.icon}
                    size="3x"
                    className={`text-${module.color}`}
                  />
                </div>
                <Card.Title>{module.title}</Card.Title>
                <Card.Text className="text-muted">
                  {module.description}
                </Card.Text>
                <div className="mb-3">
                  <small className="text-muted">{module.status}</small>
                </div>
                <Link href={module.href} passHref>
                  <Button
                    variant={module.color}
                    disabled={module.status.includes('規劃中')}
                    className="w-100"
                  >
                    進入管理
                  </Button>
                </Link>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <Row className="mt-4">
        <Col>
          <Card className="bg-light">
            <Card.Body>
              <h5>系統狀態</h5>
              <ul className="mb-0">
                <li>✅ 會員系統：完全運作中</li>
                <li>✅ 客服系統：即時聊天功能可用</li>
                <li>🔄 購物車系統：開發中</li>
                <li>🔄 商品管理：開發中</li>
                <li>🔄 訂單系統：開發中</li>
              </ul>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  )
}
