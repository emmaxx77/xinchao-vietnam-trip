'use client'
import Image from 'next/image'
import React from 'react'
import styles from './tripindex.module.scss'
import Header from '../_components/header'
import Sidebar from './_components/sidebar'
import Navbar from './_components/navbar'
import TripList from './_components/list'
import { Row, Col } from 'react-bootstrap'

export default function TripPage() {
  // const page = Number(searchParams.page) || 1

  return (
    <>
      <Header theme="navLight" scrollToDark={true} />
      <div>
        <Image
          src="/trip_img/trip-idx1.png"
          alt="精選行程頁面橫幅"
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
            <TripList />
          </Col>
        </Row>
      </div>
    </>
  )
}
//ticket商品目錄頁面
