'use client'
import { Nav } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faHome,
  faRoute,
  faTicket,
  faUsers,
  faTags,
  faComments,
} from '@fortawesome/free-solid-svg-icons'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import style from './sidebar.module.scss'
import { useState } from 'react'

export default function Sidebar() {

  const pathname = usePathname()
  const menuItems = [
    { icon: faUsers, label: '會員管理', href: '/admin/users' },
    { icon: faRoute, label: '行程管理', href: '/admin/trips' },
    { icon: faTicket, label: '票券管理', href: '/admin/tickets' },
    { icon: faTags, label: '優惠券管理', href: '/admin/coupons' },
    { icon: faComments, label: '客服系統', href: '/admin/customer-service' },
  ]

  return (
    <>
      <div className={style.sidebar}>
        <div>
          <h4 className="text-center">
            <Link href="/admin/trips">
              <Image
                src={'/logo-pc-light.png'}
                alt="xin-chao logo"
                width={100}
                height={45}
                style={{ objectFit: 'contain', marginRight: '10px' }}
              />
            </Link>
          </h4>
          <hr />
          <Nav className="flex-column">
            {menuItems.map((item, index) => (
              <Link
                key={index}
                href={item.href}
                className={`${style.title} ${
                  pathname.startsWith(item.href) ? style.active : ''
                }`}
              >
                <FontAwesomeIcon
                  icon={item.icon}
                  className="me-2"
                  style={{ width: '20px' }}
                />
                {item.label}
              </Link>
            ))}
          </Nav>
        </div>

        <p>©2025 心橋旅遊版權所有</p>
      </div>
    </>
  )
}
