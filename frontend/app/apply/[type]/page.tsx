'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'

const FORM_FIELDS: Record<string, { name: string; label: string; type: string; placeholder: string }[]> = {
  sktm: [
    { name: 'keperluan', label: 'Keperluan', type: 'select', placeholder: 'Pilih keperluan' },
    { name: 'penghasilan_bulanan', label: 'Penghasilan Bulanan (Rp)', type: 'number', placeholder: 'Contoh: 1000000' },
    { name: 'jumlah_tanggungan', label: 'Jumlah Tanggungan', type: 'number', placeholder: 'Jumlah anggota keluarga' },
    { name: 'alasan', label: 'Alasan/Keterangan', type: 'textarea', placeholder: 'Jelaskan keadaan anda...' },
  ],
  domisili: [
    { name: 'tujuan', label: 'Tujuan', type: 'select', placeholder: 'Pilih tujuan' },
    { name: 'lama_tinggal', label: 'Lama Tinggal', type: 'text', placeholder: 'Contoh: 2 tahun' },
  ],
  ktp: [
    { name: 'jenis_permohonan', label: 'Jenis Permohonan', type: 'select', placeholder: 'Pilih jenis' },
    { name: 'alasan', label: 'Alasan', type: 'textarea', placeholder: 'Jelaskan alasan...' },
  ],
  sku: [
    { name: 'nama_usaha', label: 'Nama Usaha', type: 'text', placeholder: 'Nama bisnis anda' },
    { name: 'jenis_usaha', label: 'Jenis Usaha', type: 'text', placeholder: 'Contoh: Perdagangan' },
    { name: 'alamat_usaha', label: 'Alamat Usaha', type: 'textarea', placeholder: 'Alamat lengkap usaha' },
    { name: 'tahun_berdiri', label: 'Tahun Berdiri', type: 'number', placeholder: 'Contoh: 2020' },
  ],
}

const DOC_NAMES: Record<string, string> = {
  sktm: 'Surat Keterangan Tidak Mampu',
  domisili: 'Surat Keterangan Domisili',
  ktp: 'Surat Pengantar KTP/KK',
  sku: 'Surat Keterangan Usaha',
}

export default function ApplyPage() {
  const params = useParams()
  const router = useRouter()
  const docType = params.type as string

  const [form, setForm] = useState({
    applicant_nik: '',
    applicant_name: '',
    applicant_address: '',
    applicant_phone: '',
    keperluan: '',
    penghasilan_bulanan: '',
    jumlah_tanggungan: '',
    alasan: '',
    // domisili
    tujuan: '',
    lama_tinggal: '',
    // ktp
    jenis_permohonan: '',
    // sku
    nama_usaha: '',
    jenis_usaha: '',
    alamat_usaha: '',
    tahun_berdiri: '',
  })

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const fields = FORM_FIELDS[docType] || []

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    const formData: Record<string, string> = {}
    fields.forEach((f) => {
      formData[f.name] = String(form[f.name as keyof typeof form] || '')
    })

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/applications/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          document_type: docType,
          applicant_nik: form.applicant_nik,
          applicant_name: form.applicant_name,
          applicant_address: form.applicant_address,
          applicant_phone: form.applicant_phone,
          form_data: formData,
        }),
      })

      if (!res.ok) throw new Error('Gagal submit')
      const data = await res.json()
      router.push(`/track/${data.tracking_number}`)
    } catch (err) {
      setError('Terjadi kesalahan. Silakan coba lagi.')
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <Link href="/" className="text-sm text-gray-500 hover:text-gray-700 mb-2 inline-block">
            ← Kembali
          </Link>
          <h1 className="text-xl font-bold text-gray-900">📄 {DOC_NAMES[docType]}</h1>
        </div>
      </header>

      {/* Form */}
      <main className="max-w-2xl mx-auto px-4 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* NIK */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">NIK</label>
            <input
              type="text"
              maxLength={16}
              minLength={16}
              required
              value={form.applicant_nik}
              onChange={(e) => setForm({ ...form, applicant_nik: e.target.value })}
              placeholder="16 digit NIK"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            />
          </div>

          {/* Nama */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
            <input
              type="text"
              required
              value={form.applicant_name}
              onChange={(e) => setForm({ ...form, applicant_name: e.target.value })}
              placeholder="Nama sesuai KTP"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            />
          </div>

          {/* Alamat */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Alamat</label>
            <textarea
              required
              rows={3}
              value={form.applicant_address}
              onChange={(e) => setForm({ ...form, applicant_address: e.target.value })}
              placeholder="Alamat lengkap sesuai KTP"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">No. HP</label>
            <input
              type="tel"
              required
              value={form.applicant_phone}
              onChange={(e) => setForm({ ...form, applicant_phone: e.target.value })}
              placeholder="08xxxxxxxxxx"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            />
          </div>

          {/* Dynamic fields */}
          {fields.map((f) => (
            <div key={f.name}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
              {f.type === 'select' ? (
                <select
                  required
                  value={form[f.name as keyof typeof form]}
                  onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                >
                  <option value="">{f.placeholder}</option>
                  {f.name === 'keperluan' && ['Sekolah', 'Bantuan Sosial', 'Kesehatan', 'Lainnya'].map((o) => (
                    <option key={o} value={o.toLowerCase().replace(' ', '_')}>{o}</option>
                  ))}
                  {f.name === 'tujuan' && ['Kerja', 'Sekolah', 'Lainnya'].map((o) => (
                    <option key={o} value={o.toLowerCase()}>{o}</option>
                  ))}
                  {f.name === 'jenis_permohonan' && ['KTP Baru', 'KTP Hilang', 'KK Baru', 'KK Tambah', 'KK Mutasi'].map((o) => (
                    <option key={o} value={o.toLowerCase().replace(' ', '_')}>{o}</option>
                  ))}
                </select>
              ) : f.type === 'textarea' ? (
                <textarea
                  required
                  rows={3}
                  value={form[f.name as keyof typeof form]}
                  onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                  placeholder={f.placeholder}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                />
              ) : (
                <input
                  type={f.type}
                  required
                  value={form[f.name as keyof typeof form]}
                  onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                  placeholder={f.placeholder}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                />
              )}
            </div>
          ))}

          {/* Privacy notice */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm text-yellow-800">
            🔒 Data NIK hanya diproses untuk dokumen ini dan tidak disimpan di server.
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark disabled:opacity-50 transition"
          >
            {submitting ? 'Mengirim...' : 'Ajukan Permohonan'}
          </button>
        </form>
      </main>
    </div>
  )
}