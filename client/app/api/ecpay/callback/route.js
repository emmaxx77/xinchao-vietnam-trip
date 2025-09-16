// Next.js API 路由處理綠界支付完成後的用戶回導
import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    // 綠界支付完成後會 POST 到這個路由
    // 解析可能的參數
    const formData = await request.formData()
    const searchParams = new URL(request.url).searchParams

    // 取得 merchantTradeNo
    const merchantTradeNo =
      searchParams.get('merchantTradeNo') ||
      formData.get('MerchantTradeNo') ||
      formData.get('merchantTradeNo')

    console.log('綠界支付回調參數:', {
      searchParams: Object.fromEntries(searchParams),
      formData: Object.fromEntries(formData),
      merchantTradeNo,
    })

    let orderId = null

    // 因為這是 server-side route，無法直接存取 sessionStorage
    // 將 merchantTradeNo 傳遞到客戶端頁面處理訂單建立
    if (merchantTradeNo) {
      orderId = `processing_${merchantTradeNo}` // 標記為處理中
    }

    // 建立成功頁面 URL
    const baseUrl = new URL(request.url).origin
    const successPageUrl = orderId
      ? `${baseUrl}/cart/checkout/success?orderId=${orderId}`
      : `${baseUrl}/cart/checkout/success`

    console.log('重導向到:', successPageUrl)

    // 返回 HTML 重導向頁面（綠界支付通常需要這種方式）
    const redirectHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Payment Success</title>
        <meta charset="utf-8">
      </head>
      <body>
        <script>
          window.location.href = '${successPageUrl}';
        </script>
        <noscript>
          <meta http-equiv="refresh" content="0; url=${successPageUrl}">
        </noscript>
        <p>Payment completed successfully. Redirecting...</p>
      </body>
      </html>
    `

    return new Response(redirectHtml, {
      headers: { 'Content-Type': 'text/html' },
    })
  } catch (error) {
    console.error('處理綠界支付回調失敗:', error)

    // 錯誤時導向成功頁面，讓用戶看到適當的錯誤訊息
    const baseUrl = new URL(request.url).origin
    const errorPageUrl = `${baseUrl}/cart/checkout/success`

    const errorHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Payment Processing</title>
        <meta charset="utf-8">
      </head>
      <body>
        <script>
          window.location.href = '${errorPageUrl}';
        </script>
        <noscript>
          <meta http-equiv="refresh" content="0; url=${errorPageUrl}">
        </noscript>
        <p>Processing payment result...</p>
      </body>
      </html>
    `

    return new Response(errorHtml, {
      headers: { 'Content-Type': 'text/html' },
    })
  }
}

// 也處理 GET 請求，以防萬一
export async function GET(request) {
  const searchParams = new URL(request.url).searchParams
  const orderId = searchParams.get('orderId')

  const baseUrl = new URL(request.url).origin
  const successPageUrl = orderId
    ? `${baseUrl}/cart/checkout/success?orderId=${orderId}`
    : `${baseUrl}/cart/checkout/success`

  return NextResponse.redirect(successPageUrl)
}
