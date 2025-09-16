'use client'

import React from 'react'
import styles from './footer.module.scss'
import Link from 'next/link'
import Image from 'next/image'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEnvelope, faPhone, faClock } from '@fortawesome/free-solid-svg-icons'
import {
  faFacebook,
  faLinkedin,
  faYoutube,
  faInstagram,
} from '@fortawesome/free-brands-svg-icons'
import { usePathname } from 'next/navigation'

export default function Footer() {
  const pathname = usePathname()
  const isAdmin = pathname.startsWith('/admin')
  const isQuiz = pathname === '/quiz'

  if (isAdmin || isQuiz) return null
  return (
    <>
      <footer className={styles.footer}>
        <div className={styles.container}>
          <div className={styles.brand}>
            <div className={styles.logo}>
              <Image
                src="/logo-pc-dark.png"
                alt="xin-chao logo"
                width={100}
                height={45}
              />
              <div className={styles.copyright}>©2025 心橋旅遊版權所有</div>
            </div>

            <div className={styles.socialIcons}>
              <Link
                href="https://www.facebook.com"
                target="_blank"
                aria-label="Facebook"
              >
                <FontAwesomeIcon icon={faFacebook} />
              </Link>
              <Link
                href="https://www.linkedin.com"
                target="_blank"
                aria-label="LinkedIn"
              >
                <FontAwesomeIcon icon={faLinkedin} />
              </Link>
              <Link
                href="https://www.youtube.com"
                target="_blank"
                aria-label="YouTube"
              >
                <FontAwesomeIcon icon={faYoutube} />
              </Link>
              <Link
                href="https://www.instagram.com"
                target="_blank"
                aria-label="Instagram"
              >
                <FontAwesomeIcon icon={faInstagram} />
              </Link>
            </div>
          </div>
          <div className={styles.itemArea}>
            <div className={styles.itemLeft}>
              <div className={styles.item}>
                <h6 className="fw-bold">快速探索</h6>
                <div className={styles.text}>
                  <Link href="/trip">&gt; 精選行程</Link>
                  <Link href="/ticket">&gt; 熱門票券</Link>
                  <Link href="/coupons">&gt; 最新優惠</Link>
                  <Link href="/member">&gt; 會員中心</Link>
                </div>
              </div>
              <div className={styles.item}>
                <h6 className="fw-bold">其他服務</h6>
                <div className={styles.text}>
                  <Link href="/">&gt; 常見問題</Link>
                  <Link href="/">&gt; 網站條款</Link>
                  <Link href="/">&gt; 訂購須知</Link>
                  <Link href="/">&gt; 網站導覽</Link>
                </div>
              </div>
              <div className={styles.item}>
                <h6 className="fw-bold">聯絡我們</h6>
                <div className={styles.text}>
                  <div>
                    <FontAwesomeIcon icon={faEnvelope} /> xin-chao@gmail.com
                  </div>
                  <div>
                    <FontAwesomeIcon icon={faPhone} /> 02-8888-1111
                  </div>
                  <div>
                    <FontAwesomeIcon icon={faClock} /> 週一至週五 9:00~18:00
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.itemRight}>
              <h6 className="fw-bold">關於我們</h6>
              <div className={styles.text}>
                心橋（xin chào）是連結你與越南的溫暖橋樑
                <br />
                我們專注於嚴選越南各地的優質行程與票券
                <br />
                讓每位旅人都能用最安心、簡單的方式，探索越南的文化、自然與生活風景
                <br />
                ©2025 心橋旅遊版權所有
              </div>
            </div>
          </div>
        </div>
      </footer>
    </>
  )
}
