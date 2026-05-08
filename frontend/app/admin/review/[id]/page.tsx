'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'

const STATUS_OPTS = ['pending', 'processing', 'approved', 'rejected']
const DOC_LABELS: Record<string, string> = {
  sktm: 'SKTM', domisili: 'Domisili', ktp: 'KTP/KK', sku: 'SKU',
}

export default function ReviewPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id

  const [app, setApp] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [notes, setNotes] = useState('')
  const [newStatus, setNewStatus] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('sahara_token')
    if (!token) { router.push('/login'); return }
    fetchApp()
  }, [id])

  const fetchApp = async () => {
    try {
      const token = localStorage.getItem('sahara_token')
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/applications/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        const data = await res.json()
        setApp(data)
        setNewStatus(data.status)
      }
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const handleUpdate = async (status: string, reason?: string) => {
    setUpdating(true)
    try {
      const token = localStorage.getItem('sahara_token')
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/applications/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status,
          staff_notes: notes,
          rejection_reason: status === 'rejected' ? (reason || notes) : null,
        }),
      })
      alert(`Status diubah ke "${status}"`)
      fetchApp()
    } catch (e) { alert('Gagal update') }
    setUpdating(false)
  }

  if (loading) return <div className="p-12 text-center text-gray-500">Memuat...</div>
  if (!app) return <div className="p-12 text-center text-gray-500">Permohonan tidak ditemukan</div>

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <Link href="/admin/dashboard" className="text-sm text-gray-500 hover:text-gray-700">← Kembali ke Dashboard</Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="card mb-4">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-xl font-bold">{DOC_LABELS[app.document_type] || app.document_type}</h1>
              <p className="text-sm text-gray-500 font-mono">{app.tracking_number}</p>
              <p className="text-xs text-gray-400 mt-1">Diajukan {new Date(app.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            </div>
            <span className={`badge ${app.status === 'approved' ? 'badge-approved' : app.status === 'rejected' ? 'badge-rejected' : app.status === 'processing' ? 'badge-processing' : 'badge-pending'}`}>
              {app.status}
            </span>
          </div>
        </div>

        {/* Applicant data */}
        <div className="card mb-4">
          <h2 className="font-semibold mb-4">Data Pemohon</h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-gray-500">NIK</span><p className="font-mono font-medium">{app.applicant_nik}</p></div>
            <div><span className="text-gray-500">Nama</span><p className="font-medium">{app.applicant_name}</p></div>
            <div><span className="text-gray-500">Alamat</span><p className="font-medium">{app.applicant_address}</p></div>
            <div><span className="text-gray-500">No. HP</span><p className="font-medium">{app.applicant_phone}</p></div>
          </div>
        </div>

        {/* Form data */}
        <div className="card mb-4">
          <h2 className="font-semibold mb-4">Isian Formulir</h2>
          <div className="space-y-3 text-sm">
            {Object.entries(JSON.parse(app.form_data || '{}')).map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-gray-50 pb-2">
                <span className="text-gray-500 capitalize">{k.replace(/_/g, ' ')}</span>
                <span className="font-medium text-right">{String(v)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Staff action */}
        <div className="card">
          <h2 className="font-semibold mb-4">Tindakan Staff</h2>

          {/* Notes */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Catatan Staff</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Tambahkan catatan jika diperlukan..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Status change */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Ubah Status</label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
            >
              {STATUS_OPTS.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
            </select>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => handleUpdate(newStatus)}
              disabled={updating}
              className="flex-1 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark disabled:opacity-50"
            >
              {updating ? 'Menyimpan...' : '💾 Simpan Perubahan'}
            </button>
            {newStatus !== 'rejected' && (
              <button
                onClick={() => handleUpdate('rejected')}
                disabled={updating}
                className="px-6 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                Tolak
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}