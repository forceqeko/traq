import { useState, useEffect } from 'react';
import UploadHistoryGrid from '@/components/upload/UploadHistoryGrid';
import PnbpUploadModal from '@/components/pnbp/PnbpUploadModal';
import { useDialog } from '@/contexts/DialogContext';
import { useUser } from '@/contexts/UserContext';
import { getAllDatasets } from '@/lib/services/datasetService';
import { getColumnRegistry } from '@/lib/services/columnService';
import {
  getUploadHistory,
  deleteUploadBatch,
} from '@/lib/services/dataService';
import { Layers, Receipt, UploadCloud, Trash2, FileSpreadsheet, Calendar, User } from 'lucide-react';

const MONTH_NAMES = [
  '', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export default function ManajemenData() {
  const { showLoading, hideLoading, showAlert, showConfirm } = useDialog();
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState('master'); // 'master' | 'pnbp'
  const [datasets, setDatasets] = useState([]);
  const [columnRegistry, setColumnRegistry] = useState([]);
  const [historyList, setHistoryList] = useState([]);
  const [pnbpHistoryList, setPnbpHistoryList] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [showPnbpUploadModal, setShowPnbpUploadModal] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setIsLoadingHistory(true);
    try {
      const [ds, cols, hist, pnbpHist] = await Promise.all([
        getAllDatasets(),
        getColumnRegistry(),
        getUploadHistory(),
        getUploadHistory({ onlyPnbp: true }),
      ]);
      setDatasets(ds);
      setColumnRegistry(cols);
      setHistoryList(hist);
      setPnbpHistoryList(pnbpHist);
    } catch (err) {
      console.warn('Load initial data error:', err.message);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleDeleteBatch = async (uploadId, item = null) => {
    showLoading('Menghapus data batch...');
    try {
      await deleteUploadBatch(uploadId, {
        datasetId: item?.dataset_id || item?.datasets?.id || null,
        periodMonth: item?.period_month || null,
        periodYear: item?.period_year || null,
        userId: user?.id || null,
        filename: item?.original_filename || '',
        rowCount: item?.row_count || 0,
      });
      const [updatedHist, updatedPnbpHist] = await Promise.all([
        getUploadHistory(),
        getUploadHistory({ onlyPnbp: true }),
      ]);
      setHistoryList(updatedHist);
      setPnbpHistoryList(updatedPnbpHist);
      hideLoading();
      showAlert({
        title: 'Batch Berhasil Dihapus',
        message: 'Data batch dan seluruh rekaman transaksi berhasil dihapus dari database.',
        type: 'success',
      });
    } catch (err) {
      hideLoading();
      showAlert({
        title: 'Gagal Menghapus',
        message: `Gagal menghapus batch data: ${err.message}`,
        type: 'error',
      });
    }
  };

  const handleDeletePnbpBatch = async (item) => {
    const monthLabel = MONTH_NAMES[item.period_month] || item.period_month;
    const confirmed = await showConfirm({
      title: 'Hapus Batch Data PNBP?',
      message: `Hapus file "${item.original_filename}" periode ${monthLabel} ${item.period_year} (${(item.row_count || 0).toLocaleString('id-ID')} baris)?`,
      type: 'confirm_delete',
      confirmText: 'Ya, Hapus Batch',
      cancelText: 'Batal',
    });
    if (confirmed) {
      await handleDeleteBatch(item.id, item);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Top Title Banner */}
      <div className="card" style={{ padding: '1.25rem 1.5rem', backgroundColor: 'var(--surface-0)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--primary-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--primary)',
            }}
          >
            <Layers size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
              Riwayat &amp; Manajemen Data Excel
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', margin: '0.2rem 0 0 0' }}>
              Pusat pengelolaan 12 kategori data master karantina dan Master Data PNBP per periode.
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div
          style={{
            display: 'inline-flex',
            backgroundColor: 'var(--surface-1)',
            padding: '0.25rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-subtle)',
            gap: '0.25rem',
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab('master')}
            style={{
              padding: '0.45rem 0.9rem',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.8125rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              backgroundColor: activeTab === 'master' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'master' ? '#ffffff' : 'var(--text-secondary)',
            }}
          >
            <Layers size={15} />
            <span>Master Data Utama ({historyList.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pnbp')}
            style={{
              padding: '0.45rem 0.9rem',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.8125rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              backgroundColor: activeTab === 'pnbp' ? '#10b981' : 'transparent',
              color: activeTab === 'pnbp' ? '#ffffff' : 'var(--text-secondary)',
            }}
          >
            <Receipt size={15} />
            <span>Master Data PNBP ({pnbpHistoryList.length})</span>
          </button>
        </div>
      </div>

      {activeTab === 'master' ? (
        <UploadHistoryGrid
          historyList={historyList}
          datasets={datasets}
          columnRegistry={columnRegistry}
          onDeleteBatch={handleDeleteBatch}
          onRefresh={loadInitialData}
          isLoading={isLoadingHistory}
        />
      ) : (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 700 }}>
                Riwayat Upload Master Data PNBP
              </h3>
              <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                Data PNBP disimpan terpisah dari 12 dataset lalu lintas utama dengan 16 kolom standar penerimaan.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowPnbpUploadModal(true)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.8125rem' }}
            >
              <UploadCloud size={16} />
              <span>Upload Data PNBP</span>
            </button>
          </div>

          {pnbpHistoryList.length === 0 ? (
            <div
              style={{
                padding: '3rem 1.5rem',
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
              <Receipt size={36} style={{ color: '#10b981', opacity: 0.75 }} />
              <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>Belum Ada Data PNBP Terunggah</div>
              <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--text-muted)', maxWidth: '420px' }}>
                Klik tombol "Upload Data PNBP" untuk mengunggah file Excel Master Data PNBP (16 kolom).
              </p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
              <table className="previewTable" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--surface-2)', textAlign: 'left' }}>
                    <th style={{ padding: '0.65rem 0.875rem' }}>Periode</th>
                    <th style={{ padding: '0.65rem 0.875rem' }}>Nama File Excel</th>
                    <th style={{ padding: '0.65rem 0.875rem', textAlign: 'right' }}>Jumlah Baris</th>
                    <th style={{ padding: '0.65rem 0.875rem' }}>Pengunggah</th>
                    <th style={{ padding: '0.65rem 0.875rem' }}>Waktu Update</th>
                    <th style={{ padding: '0.65rem 0.875rem', textAlign: 'center' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {pnbpHistoryList.map((item) => (
                    <tr key={item.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '0.6rem 0.875rem', fontWeight: 600 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                          <Calendar size={14} style={{ color: '#10b981' }} />
                          {MONTH_NAMES[item.period_month] || item.period_month} {item.period_year}
                        </span>
                      </td>
                      <td style={{ padding: '0.6rem 0.875rem' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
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
                        <button
                          type="button"
                          className="btn-icon"
                          onClick={() => handleDeletePnbpBatch(item)}
                          title="Hapus batch PNBP ini"
                          style={{ color: 'var(--status-danger)' }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {showPnbpUploadModal && (
        <PnbpUploadModal
          isOpen={showPnbpUploadModal}
          onClose={() => setShowPnbpUploadModal(false)}
          onSuccess={loadInitialData}
        />
      )}
    </div>
  );
}
