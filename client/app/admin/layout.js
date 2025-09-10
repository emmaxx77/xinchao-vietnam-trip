'use client'

import Sidebar from './_componets/sidebar.js'

export default function AdminLayout({ children }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* 左邊的 Sidebar */}
      <Sidebar />

      {/* 右邊主要內容 */}
      <main style={{ flex: 1, padding: '2rem', background: 'var(--info-50)' }}>
        {children}
      </main>
    </div>
  )
}
