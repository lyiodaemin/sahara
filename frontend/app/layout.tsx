import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SAHARA — Sistem Administrasi Harian Warga',
  description: 'Pengajuan surat keterangan kelurahan secara digital — tanpa antre, mudah, cepat.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  )
}