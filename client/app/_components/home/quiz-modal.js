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
