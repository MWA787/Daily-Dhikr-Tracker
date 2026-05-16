import Head from 'next/head'
import App from '../src/App'

export default function Home() {
  return (
    <>
      <Head>
        <title>Daily Worship Tracker | متابعة العبادات</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Track your daily Islamic worship — Fajr, Azkar Al Sabah, Azkar Al Masa'a" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Crimson+Text:ital,wght@0,400;0,600;1,400&family=Amiri:wght@400;700&display=swap" rel="stylesheet" />
      </Head>
      <App />
    </>
  )
}
