import 'bootstrap/dist/css/bootstrap.min.css'
import '@/styles/globals.scss'
import { config } from '@fortawesome/fontawesome-svg-core'
import '@fortawesome/fontawesome-svg-core/styles.css'
import { Noto_Sans_JP, Noto_Serif_JP } from 'next/font/google'
import Footer from './_components/footer.js'
import ChatWidget from './_components/chat/chat-widget.js'
import { AuthProvider } from '@/hooks/use-auth'
import { TripProvider } from '@/hooks/use-trip'
import { TicketProvider } from '@/hooks/use-ticket'
import { CartProvider } from '@/hooks/use-cart'
import { ReviewProvider } from '@/hooks/use-review.js'
import { FavoriteProvider } from '@/hooks/use-favorites.js'
import { Toaster } from 'react-hot-toast'

// 設定字體
const notoSansJP = Noto_Sans_JP({
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
  display: 'swap',
  variable: '--font-noto-sans-jp',
})
const notoSerifJP = Noto_Serif_JP({
  weight: ['200', '300', '400', '500', '600', '700', '800', '900'],
  display: 'swap',
  variable: '--font-noto-serif-jp',
})

// 關閉 FontAwesome 自動添加 CSS，避免樣式衝突
config.autoAddCss = false

// ========== 網站元數據 ==========
export const metadata = {
  title: '心橋越南旅遊 - 發現越南之美', // 網站標題
  description: '專業的越南旅遊服務平台，提供精選旅遊行程與門票服務', // 網站描述
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="zh-Hant"
      data-scroll-behavior="smooth" // 防Next.js黃色警示
      className={`${notoSansJP.variable} ${notoSerifJP.variable}`}
    >
      {/* ========== 頁面主體 ========== */}

      <body className="d-flex flex-column min-vh-100">
        <AuthProvider>
          <CartProvider>
            <FavoriteProvider>
              <TripProvider>
                <TicketProvider>
                  <ReviewProvider>
                    {/* <Header /> 因有兩種樣式，故不放在layout裡*/}
                    <main className="flex-grow-1">
                      {children}
                      <Toaster position="top-right" reverseOrder={false} />
                    </main>
                    <Footer />
                    <ChatWidget />
                  </ReviewProvider>
                </TicketProvider>
              </TripProvider>
            </FavoriteProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
