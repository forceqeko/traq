import { Scale, Construction, CheckCircle2 } from 'lucide-react';

export default function Gakkum() {
  const upcomingFeatures = [
    {
      title: 'Rekapitulasi Tindakan & Pelanggaran',
      desc: 'Pemantauan kasus penahanan, penolakan, pemusnahan, dan pelanggaran lalu lintas media pembawa karantina.',
    },
    {
      title: 'Pelacakan Proses Penyidikan & Berkas',
      desc: 'Monitoring tindak lanjut berita acara penindakan, penyidikan PPNS, dan status penyelesaian perkara.',
    },
    {
      title: 'Pemetaan Risiko & Pengawasan Satpel',
      desc: 'Analisis titik rawan pelanggaran lalu lintas komoditas hewan, ikan, dan tumbuhan per Satpel dan Pospel.',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header Banner */}
      <div
        className="card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.25rem' }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                color: 'var(--status-danger, #ef4444)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Scale size={18} />
            </div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Penegakan Hukum (Gakkum)</h2>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Monitoring dan rekapitulasi kegiatan Penahanan, Penolakan, dan Pemusnahan media pembawa karantina.
          </p>
        </div>
      </div>

      {/* Under Construction Notice Card */}
      <div
        className="card"
        style={{
          textAlign: 'center',
          padding: '3.5rem 1.5rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            backgroundColor: 'var(--surface-2, #1e293b)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--accent-amber, #f59e0b)',
            marginBottom: '1.25rem',
          }}
        >
          <Construction size={32} />
        </div>
        <h3
          style={{
            fontSize: '1.125rem',
            color: 'var(--text-primary)',
            fontWeight: 600,
            marginBottom: '0.5rem',
          }}
        >
          Halaman Sedang Dalam Tahap Pengembangan
        </h3>
        <p
          style={{
            fontSize: '0.875rem',
            color: 'var(--text-secondary)',
            maxWidth: '560px',
            lineHeight: 1.6,
            marginBottom: '2rem',
          }}
        >
          Modul pelaporan dan pemantauan Penegakan Hukum (Gakkum) sedang dalam proses perancangan sistem serta integrasi data pengawasan dan penindakan karantina. Fitur ini akan tersedia pada rilis pembaruan berikutnya.
        </p>

        {/* Preview of Planned Capabilities */}
        <div
          style={{
            width: '100%',
            maxWidth: '720px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem',
            textAlign: 'left',
          }}
        >
          {upcomingFeatures.map((feat, idx) => (
            <div
              key={idx}
              style={{
                padding: '1rem',
                borderRadius: 'var(--radius-md, 8px)',
                backgroundColor: 'var(--surface-2, rgba(255, 255, 255, 0.03))',
                border: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: 'var(--primary, #3b82f6)',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  marginBottom: '0.375rem',
                }}
              >
                <CheckCircle2 size={16} />
                <span>{feat.title}</span>
              </div>
              <p
                style={{
                  fontSize: '0.8125rem',
                  color: 'var(--text-muted, #94a3b8)',
                  lineHeight: 1.45,
                  margin: 0,
                }}
              >
                {feat.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
