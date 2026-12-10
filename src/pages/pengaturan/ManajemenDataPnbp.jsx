import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import PnbpUploadModal from '@/components/pnbp/PnbpUploadModal';
import { useDialog } from '@/contexts/DialogContext';
import { useUser } from '@/contexts/UserContext';
import { getUploadHistory, deleteUploadBatch } from '@/lib/services/dataService';
import { PNBP_MASTER_HEADERS } from '@/lib/data/pnbpSchema';
import {
  Receipt,
  UploadCloud,
  Trash2,
  RefreshCw,
  FileSpreadsheet,
  Calendar,
  User,
  ArrowLeft,
  ExternalLink,
  Plus,
} from 'lucide-react';

const MONTH_NAMES = [
  '', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export default function ManajemenDataPnbp() {
  const { showLoading, hideLoading, showAlert, showConfirm } = useDialog();
  const { user } = useUser();

  const [historyList, setHistoryList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState('all');
  const [uploadModalState, setUploadModalState] = useState({
    isOpen: false,
    month: null,
    year: null,
  });

  useEffect(() => {
    loadPnbpHistory();
  }, []);

  const loadPnbpHistory = async () => {
    setIsLoading(true);
    try {
      const list = await getUploadHistory({ onlyPnbp: true });
      setHistoryList(list || []);
    } catch (err) {
      console.warn('Gagal memuat riwayat PNBP:', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const availableYears = useMemo(() => {
    const years = new Set();
    historyList.forEach((h) => {
      if (h.period_year) years.add(Number(h.period_year));
    });
    return Array.from(years).sort((a, b) => b - a);
  }, [historyList]);

  const filteredList = useMemo(() => {
    if (selectedYear === 'all') return historyList;
    return historyList.filter((h) => Number(h.period_year) === Number(selectedYear));
  }, [historyList, selectedYear]);

  const totalRowsCount = useMemo(
    () => filteredList.reduce((acc, cur) => acc + (cur.row_count || 0), 0),
    [filteredList]
  );

  const handleOpenUpload = (month = null, year = null) => {
    setUploadModalState({
      isOpen: true,
      month,
      year,
    });
  };

  const handleDeleteBatch = async (item) => {
    const monthLabel = MONTH_NAMES[item.period_month] || item.period_month;
    const confirmed = await showConfirm({
      title: 'Hapus Master Data PNBP?',
      message: `Apakah Anda yakin ingin menghapus batch "${item.original_filename}" periode ${monthLabel} ${item.period_year} (${(item.row_count || 0).toLocaleString('id-ID')} baris)? Data akan dihapus permanen dari database.`,
      type: 'confirm_delete',
      confirmText: 'Ya, Hapus Batch',
      cancelText: 'Batal',
    });

    if (!confirmed) return;

    showLoading('Menghapus batch data PNBP...');
    try {
      await deleteUploadBatch(item.id, {
        datasetId: item?.dataset_id || item?.datasets?.id || null,
        periodMonth: item?.period_month || null,
        periodYear: item?.period_year || null,
        userId: user?.id || null,
        filename: item?.original_filename || '',
        rowCount: item?.row_count || 0,
      });
      await loadPnbpHistory();
      hideLoading();
      showAlert({
        title: 'Batch PNBP Dihapus',
        message: 'Data batch PNBP berhasil dihapus dari database.',
        type: 'success',
      });
    } catch (err) {
      hideLoading();
      showAlert({
        title: 'Gagal Menghapus',
        message: `Terjadi kesalahan saat menghapus batch PNBP: ${err.message}`,
        type: 'error',
      });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header Banner */}
      <div
        className="card"
        style={{
          padding: '1.25rem 1.5rem',
          backgroundColor: 'var(--surface-0)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'rgba(16, 185, 129, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#10b981',
            }}
          >
            <Receipt size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
              Manajemen Master Data PNBP
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', margin: '0.2rem 0 0 0' }}>
              Tambah, perbarui, dan kelola file Excel Master Data PNBP (16 kolom) secara terpisah dari Master Data Utama.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flexWrap: 'wrap' }}>
          <Link
            to="/pengaturan"
            className="btn btn-secondary"
            style={{ fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <ArrowLeft size={15} />
            <span>Pengaturan</span>
          </Link>
          <Link
            to="/pnbp"
            className="btn btn-secondary"
            style={{ fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <ExternalLink size={15} />
            <span>Dashboard PNBP</span>
          </Link>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => handleOpenUpload(null, null)}
            style={{ fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <Plus size={16} />
            <span>Tambah Master Data PNBP</span>
          </button>
        </div>
      </div>

      {/* Schema Overview & Filter Toolbar */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Filter Tahun:
              </label>
              <select
                className="select"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                style={{ width: 'auto', minWidth: '130px' }}
              >
                <option value="all">Semua Tahun</option>
                {availableYears.map((yr) => (
                  <option key={yr} value={yr}>
                    Tahun {yr}
                  </option>
                ))}
              </select>
            </div>

            <span className="badge badge-subtle" style={{ fontSize: '0.75rem' }}>
              {filteredList.length} Batch • {totalRowsCount.toLocaleString('id-ID')} Baris Data
            </span>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={loadPnbpHistory}
            style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <RefreshCw size={13} />
            <span>Refresh</span>
          </button>
        </div>

        {/* 16 Header Schema Strip */}
        <div
          style={{
            padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--surface-1)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
            Struktur Header Master Data PNBP (16 Kolom):
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
            {PNBP_MASTER_HEADERS.map((h) => (
              <span
                key={h}
                style={{
                  fontSize: '0.7rem',
                  padding: '0.15rem 0.45rem',
                  borderRadius: '4px',
                  backgroundColor: 'var(--surface-2)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {h}
              </span>
            ))}
          </div>
        </div>

        {/* Table / Empty State */}
        {isLoading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Memuat riwayat upload Master Data PNBP...
          </div>
        ) : filteredList.length === 0 ? (
          <div
            style={{
              padding: '3.5rem 1.5rem',
              textAlign: 'center',
              borderRadius: 'var(--radius-md)',
              border: '1px dashed var(--border-color)',
              backgroundColor: 'var(--surface-0)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.75rem',
            }}
          >
            <Receipt size={42} style={{ color: '#10b981', opacity: 0.75 }} />
            <div style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--text-primary)' }}>
              Belum Ada Master Data PNBP Terunggah
            </div>
            <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--text-muted)', maxWidth: '460px', lineHeight: 1.5 }}>
              Klik tombol "Tambah Master Data PNBP" untuk mengunggah file Excel PNBP (16 kolom). Data ini akan otomatis mengisi KPI Hewan, Ikan, Tumbuhan dan grafik di halaman PNBP.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleOpenUpload(null, null)}
              style={{ marginTop: '0.35rem', fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <UploadCloud size={16} />
              <span>Upload Master Data PNBP</span>
            </button>
          </div>
        ) : (
          <div style={{ overflowX: 'auto', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
            <table className="previewTable" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--surface-2)', textAlign: 'left' }}>
                  <th style={{ padding: '0.65rem 0.875rem' }}>Periode Batch</th>
                  <th style={{ padding: '0.65rem 0.875rem' }}>Nama File Excel</th>
                  <th style={{ padding: '0.65rem 0.875rem', textAlign: 'right' }}>Jumlah Baris</th>
                  <th style={{ padding: '0.65rem 0.875rem' }}>Pengunggah</th>
                  <th style={{ padding: '0.65rem 0.875rem' }}>Terakhir Diperbarui</th>
                  <th style={{ padding: '0.65rem 0.875rem', textAlign: 'center' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredList.map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '0.6rem 0.875rem', fontWeight: 600 }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Calendar size={14} style={{ color: '#10b981' }} />
                        {MONTH_NAMES[item.period_month] || item.period_month} {item.period_year}
                      </span>
                    </td>
                    <td style={{ padding: '0.6rem 0.875rem' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        <FileSpreadsheet size={14} style={{ color: 'var(--primary)' }} />
                        {item.original_filename}
                      </span>
                    </td>
                    <td style={{ padding: '0.6rem 0.875rem', textAlign: 'right', fontWeight: 600 }}>
                      {(item.row_count || 0).toLocaleString('id-ID')}
                    </td>
                    <td style={{ padding: '0.6rem 0.875rem', color: 'var(--text-secondary)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <User size={13} />
                        {item.updater_name || item.uploader_name || 'Admin'}
                      </span>
                    </td>
                    <td style={{ padding: '0.6rem 0.875rem', color: 'var(--text-muted)' }}>
                      {item.latest_date ? new Date(item.latest_date).toLocaleString('id-ID') : '-'}
                    </td>
                    <td style={{ padding: '0.6rem 0.875rem', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => handleOpenUpload(item.period_month, item.period_year)}
                          style={{ padding: '0.3rem 0.55rem', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                          title="Ganti / perbarui file Excel periode ini"
                        >
                          <UploadCloud size={13} />
                          <span>Update</span>
                        </button>
                        <button
                          type="button"
                          className="btn-icon"
                          onClick={() => handleDeleteBatch(item)}
                          title="Hapus batch PNBP ini"
                          style={{ color: 'var(--status-danger)', padding: '0.35rem' }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {uploadModalState.isOpen && (
        <PnbpUploadModal
          isOpen={uploadModalState.isOpen}
          initialMonth={uploadModalState.month}
          initialYear={uploadModalState.year}
          onClose={() => setUploadModalState({ isOpen: false, month: null, year: null })}
          onSuccess={loadPnbpHistory}
        />
      )}
    </div>
  );
}
