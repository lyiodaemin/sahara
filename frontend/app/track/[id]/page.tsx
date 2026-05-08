'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'

const STATUS_LABELS: Record<string, { label: string; badge: string }> = {
  pending: { label: 'Menunggu', badge: 'badge-pending' },
  processing: { label: 'Diproses', badge: 'badge-processing' },
  approved: { label: 'Disetujui', badge: 'badge-approved' },
  rejected: { label: 'Ditolak', badge: 'badge-rejected' },
}

const DOC_NAMES: Record<string, string> = {
  sktm: 'SKTM',
  domisili: 'Domisili',
  ktp: 'KTP/KK',
  sku: 'SKU',
}

export default function TrackPage() {
  const params = useParams()
  const trackingNumber = params.id as string
  const [tracking, setTracking] = useState('')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (trackingNumber) fetchApp(trackingNumber)
  }, [trackingNumber])

  const fetchApp = async (id: string) => {
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/applications/${id}`)
      if (!res.ok) throw new Error('Tidak ditemukan')
      setResult(await res.json())
    } catch {
      setError('Permohonan tidak ditemukan. Cek nomor tracking.')
    }
    setLoading(false)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (tracking.trim()) fetchApp(tracking.trim())
  }

  if (trackingNumber && result) {
    const status = STATUS_LABELS[result.status] || { label: result.status, badge: 'badge-pending' }
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white border-b border-gray-200">
          <div className="max-w-xl mx-auto px-4 py-4">
            <Link href="/" className="text-sm text-gray-500 hover:text-gray-700">← Kembali</Link>
          </div>
        </header>
        <main className="max-w-xl mx-auto px-4 py-8">
          <div className="card">
            <div className="text-center mb-6">
              <span className="text-4xl">🔍</span>
              <h1 className="text-2xl font-bold mt-2">Status Permohonan</h1>
              <p className="text-sm text-gray-500 mt-1">{result.tracking_number}</p>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between border-b pb-3">
                <span className="text-gray-600">Jenis Dokumen</span>
                <span className="font-medium">{DOC_NAMES[result.document_type] || result.document_type}</span>
              </div>
              <div className="flex justify-between border-b pb-3">
                <span className="text-gray-600">Nama Pemohon</span>
                <span className="font-medium">{result.applicant_name}</span>
              </div>
              <div className="flex justify-between border-b pb-3">
                <span className="text-gray-600">Status</span>
                <span className={`badge ${status.badge}`}>{status.label}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tanggal Pengajuan</span>
                <span className="font-medium">{new Date(result.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
              </div>
            </div>
            {result.status === 'approved' && (
              <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg text-center">
                <p className="font-semibold text-green-800">Dokumen siap diunduh!</p>
                <button className="mt-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                  📄 Download PDF
                </button>
              </div>
            )}
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-xl mx-auto px-4 py-4">
          <Link href="/" className="text-sm text-gray-500 hover:text-gray-700">← Kembali</Link>
        </div>
      </header>
      <main className="max-w-xl mx-auto px-4 py-12 text-center">
        <span className="text-5xl">🔍</span>
        <h1 className="text-2xl font-bold mt-4 mb-2">Lacak Permohonan</h1>
        <p className="text-gray-600 mb-8">Masukkan nomor tracking yang diterima saat mengajukan</p>

        <form onSubmit={handleSearch} className="flex gap-3 max-w-md mx-auto">
          <input
            type="text"
            value={tracking}
            onChange={(e) => setTracking(e.target.value)}
            placeholder="SAH-20260508-XXXXXX"
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
          />
          <button type="submit" disabled={loading} className="px-6 py-3 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark disabled:opacity-50">
            {loading ? '...' : 'Cari'}
          </button>
        </form>

        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}
      </main>
    </div>
  )
}