'use client'
import Image from 'next/image'
import Header from '@/app/_components/header'
import Sidebar from './_components/sidebar'
import Navbar from './_components/navbar'
import TicketList from './_components/list'
import { Row, Col } from 'react-bootstrap'
import styles from './tkindex.module.scss'

export default function TicketPage() {
  return (
    <>
      <Header theme="navLight" scrollToDark={true} />
      <div>
        <Image
          src="/ticket_img/ticket-idx.png"
          alt="精選票券頁面橫幅"
          width={1920}
          height={620}
          style={{ width: '100%', height: 'auto' }}
        />
      </div>
      <div className={styles.container}>
        <Navbar />
        <Row>
          <Col md={3}>
            <Sidebar />
          </Col>
          <Col md={9}>
            <TicketList />
          </Col>
        </Row>
      </div>
    </>
  )
}
