// Next.js API 路由處理綠界支付完成後的用戶回導
import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    // 綠界支付完成後會 POST 到這個路由
    // 解析可能的參數
    const formData = await request.formData()
    const searchParams = new URL(request.url).searchParams

    // 嘗試從不同來源取得 orderId
    let orderId =
      searchParams.get('orderId') ||
      formData.get('orderId') ||
      formData.get('CustomField1') // 綠界自定義欄位

    console.log('綠界支付回調參數:', {
      searchParams: Object.fromEntries(searchParams),
      formData: Object.fromEntries(formData),
      orderId,
    })

    // 如果有真實的 orderId（付款成功後建立的訂單），呼叫後端更新訂單狀態為 paid
    if (orderId && !orderId.startsWith('temp_')) {
      try {
        console.log('付款成功，更新訂單狀態為 paid:', orderId)
        await fetch(`http://localhost:3005/api/orders/${orderId}/status`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            status: 'paid',
            payment_info: {
              payment_method: 'ecpay',
              payment_date: new Date().toISOString(),
            },
          }),
        })
      } catch (error) {
        console.error('更新訂單狀態失敗:', error)
      }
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
