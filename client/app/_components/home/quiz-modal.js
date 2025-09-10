'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link.js'
import styles from './quiz-modal.module.scss'


export default function QuizModal({ setQuizModal }) {
  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        {/* 關閉按鈕 */}
        <button className={styles.closeBtn} onClick={() => setQuizModal(false)}>
          ✕
        </button>

        {/* <Image
              src="/home_img/quiz-modal.png"
              alt="心理測驗"
              width={800}
              height={500}
            /> */}

        <h4>你是哪一種旅行貓咪?</h4>
        <p className={styles.text}>快來測驗，領取心橋專屬優惠券吧！</p>
        <Link href="/quiz" target="_blank" rel="noopener noreferrer">
          <div className={styles.quizBtn}>
            <p>開始測驗</p>
            <p>領取專屬優惠券</p>
          </div>
        </Link>
      </div>
    </div>
  )
}
