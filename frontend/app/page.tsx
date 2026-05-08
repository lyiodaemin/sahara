import Link from 'next/link'

const DOCUMENT_TYPES = [
  {
    id: 'sktm',
    name: 'SKTM',
    full: 'Surat Keterangan Tidak Mampu',
    desc: 'Untuk bantuan sosial, beasiswa, atau kesehatan',
    icon: '📋',
    color: 'bg-red-50 border-red-200 hover:bg-red-100',
  },
  {
    id: 'domisili',
    name: 'Domisili',
    full: 'Surat Keterangan Domisili',
    desc: 'Bukti tinggal di suatu wilayah',
    icon: '🏠',
    color: 'bg-blue-50 border-blue-200 hover:bg-blue-100',
  },
  {
    id: 'ktp',
    name: 'KTP/KK',
    full: 'Surat Pengantar KTP/KK',
    desc: 'Pembuatan atau mutasi KTP dan KK',
    icon: '🪪',
    color: 'bg-green-50 border-green-200 hover:bg-green-100',
  },
  {
    id: 'sku',
    name: 'SKU',
    full: 'Surat Keterangan Usaha',
    desc: 'Keterangan untuk keperluan usaha',
    icon: '🏪',
    color: 'bg-yellow-50 border-yellow-200 hover:bg-yellow-100',
  },
]

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-gray-900">🏛️ SAHARA</h1>
            <p className="text-xs text-gray-500">Sistem Administrasi Harian Warga</p>
          </div>
          <div className="flex gap-3">
            <Link href="/track" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">
              🔍 Lacak
            </Link>
            <Link href="/login" className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-lg hover:bg-primary-dark">
              Staff Login
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-4 py-12 text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-3">
          Surat Tanpa Antre
        </h2>
        <p className="text-gray-600 mb-2">
          Ajukan surat keterangan kelurahan dari mana saja.
        </p>
        <p className="text-sm text-gray-400">
          Pilot: Kelurahan Sekip Lama, Kota Singkawang
        </p>
      </section>

      {/* Document types */}
      <section className="max-w-4xl mx-auto px-4 pb-16">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Pilih Jenis Dokumen</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {DOCUMENT_TYPES.map((doc) => (
            <Link
              key={doc.id}
              href={`/apply/${doc.id}`}
              className={`card border transition-colors cursor-pointer ${doc.color}`}
            >
              <div className="flex items-start gap-4">
                <span className="text-3xl">{doc.icon}</span>
                <div>
                  <h4 className="font-semibold text-gray-900">{doc.name}</h4>
                  <p className="text-sm text-gray-600">{doc.full}</p>
                  <p className="text-xs text-gray-400 mt-1">{doc.desc}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Track section */}
        <div className="mt-8 card bg-gray-50 border-gray-200 text-center">
          <p className="text-sm text-gray-600 mb-3">Sudah pernah mengajukan?</p>
          <Link href="/track" className="inline-block px-6 py-2 bg-gray-200 text-gray-800 rounded-lg font-medium hover:bg-gray-300 transition">
            🔍 Lacak Permohonan
          </Link>
        </div>
      </section>
    </main>
  )
}