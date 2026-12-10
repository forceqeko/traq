import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '@/contexts/UserContext';
import { usePeriodFilter } from '@/contexts/PeriodFilterContext';
import { useDialog } from '@/contexts/DialogContext';
import { loadPnbpDashboardData, clearDashboardCache } from '@/lib/data/dashboardDataLoader';
import { saveChartConfig } from '@/lib/services/dashboardService';
import DashboardGrid from '@/components/dashboard/DashboardGrid';
import ChartBuilderModal from '@/components/dashboard/ChartBuilderModal';
import PnbpUploadModal from '@/components/pnbp/PnbpUploadModal';
import ExportButton from '@/components/export/ExportButton';
import {
  Receipt,
  Banknote,
  Dog,
  Fish,
  Sprout,
  UploadCloud,
  Plus,
  Sliders,
  Loader2,
  Layers,
} from 'lucide-react';

export default function Pnbp() {
  const periodFilter = usePeriodFilter();
  const { isAdmin } = useUser();
  const { showLoading, hideLoading, showAlert } = useDialog();
  const { selectedYear } = periodFilter;

  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [syncProgress, setSyncProgress] = useState(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showBuilderModal, setShowBuilderModal] = useState(false);

  useEffect(() => {
    const handleProgress = (e) => {
      if (e?.detail) {
        setSyncProgress(e.detail);
      }
    };
    window.addEventListener('traq:sync-progress', handleProgress);
    return () => window.removeEventListener('traq:sync-progress', handleProgress);
  }, []);

  useEffect(() => {
    fetchLiveData();
  }, [
    periodFilter.periodType,
    periodFilter.selectedYear,
    periodFilter.selectedMonth,
    periodFilter.selectedQuarter,
    periodFilter.selectedSemester,
    periodFilter.customRange?.startDate,
    periodFilter.customRange?.endDate,
    periodFilter.selectedSatpel,
  ]);

  const fetchLiveData = async () => {
    setIsLoading(true);
    setSyncProgress(null);
    const data = await loadPnbpDashboardData(periodFilter);
    setDashboardData(data);
    setIsLoading(false);
    setSyncProgress(null);
  };

  const handleUploadSuccess = async () => {
    clearDashboardCache();
    await fetchLiveData();
  };

  const handleSaveChart = async (chartData) => {
    setShowBuilderModal(false);
    showLoading('Menambahkan visualisasi PNBP...');
    try {
      const existingCount = (dashboardData?.chartConfigs || []).length;
      await saveChartConfig('pnbp', {
        ...chartData,
        sort_order: existingCount + 1,
      });
      clearDashboardCache();
      await fetchLiveData();
      hideLoading();
      showAlert({
        title: 'Visualisasi Disimpan',
        message: `Visualisasi "${chartData.title}" berhasil ditambahkan ke halaman PNBP.`,
        type: 'success',
      });
    } catch (err) {
      hideLoading();
      showAlert({
        title: 'Gagal Menyimpan',
        message: `Terjadi kesalahan saat menyimpan visualisasi: ${err.message}`,
        type: 'error',
      });
    }
  };

  const formatPeriodLabel = () =>
    typeof periodFilter?.formatPeriodLabel === 'function'
      ? periodFilter.formatPeriodLabel()
      : `Tahun ${selectedYear}`;

  const kpis = dashboardData?.kpis || {};
  const hasRealData = dashboardData?.hasRealData || false;
  const hasUploadedData = dashboardData?.hasUploadedData || false;
  const rawRecords = dashboardData?.rawRecords || [];
  const chartConfigs = dashboardData?.chartConfigs || [];

  const chartDataMap = {};
  chartConfigs.forEach((cfg) => {
    chartDataMap[cfg.id] = rawRecords;
  });

  const formatRupiah = (num) => `Rp ${Math.round(Number(num || 0)).toLocaleString('id-ID')}`;

  return (
    <div id="dashboard-export-area" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header Banner */}
      <div
        className="card"
        style={{
          backgroundColor: 'var(--surface-1)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                color: '#10b981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Receipt size={18} />
            </div>
            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Dashboard PNBP</h2>
            {isLoading && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', color: 'var(--primary)', fontWeight: 500 }}>
                <Loader2 size={15} className="spin" />
                <span>
                  {syncProgress?.percent ? `Sinkronisasi (${syncProgress.percent}%)` : 'Sinkronisasi data...'}
                </span>
              </div>
            )}
            {hasRealData && (
              <span
                className="badge"
                style={{
                  backgroundColor: 'rgba(16, 185, 129, 0.12)',
                  color: '#10b981',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                }}
              >
                Total: {formatRupiah(kpis.totalPnbp)} ({(kpis.totalKwitansi || 0).toLocaleString('id-ID')} Kwitansi)
              </span>
            )}
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', margin: 0 }}>
            Realisasi Penerimaan Negara Bukan Pajak ({formatPeriodLabel()}): Balai Karantina Hewan, Ikan dan Tumbuhan Sulawesi Utara
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap' }}>
          {isAdmin && (
            <>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setShowUploadModal(true)}
                style={{ fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <UploadCloud size={16} />
                <span>Upload Data PNBP</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowBuilderModal(true)}
                style={{ fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <Plus size={16} />
                <span>Tambah Visual</span>
              </button>
              <Link
                to="/pengaturan/kustomisasi-dashboard?page=pnbp"
                className="btn btn-secondary"
                style={{ fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                title="Atur urutan, edit, atau hapus visualisasi halaman PNBP"
              >
                <Sliders size={15} />
                <span>Kelola Visual</span>
              </Link>
            </>
          )}
          <ExportButton
            pageTitle="Dashboard Realisasi PNBP"
            periodLabel={formatPeriodLabel()}
            kpis={{
              isPnbp: true,
              totalPnbp: kpis.totalPnbp || 0,
              totalKwitansi: kpis.totalKwitansi || 0,
              hewanPnbp: kpis.hewanPnbp || 0,
              hewanPercent: kpis.hewanPercent || '0.0',
              ikanPnbp: kpis.ikanPnbp || 0,
              ikanPercent: kpis.ikanPercent || '0.0',
              tumbuhanPnbp: kpis.tumbuhanPnbp || 0,
              tumbuhanPercent: kpis.tumbuhanPercent || '0.0',
            }}
            chartConfigs={chartConfigs}
            chartDataMap={chartDataMap}
            title={`PNBP_Dashboard_${selectedYear}`}
          />
        </div>
      </div>

      {/* 4 Main KPI Cards: Total PNBP, Nilai PNBP Hewan, Ikan, Tumbuhan */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1.25rem',
        }}
      >
        {/* KPI 1: Total PNBP Keseluruhan */}
        <div className="card">
          <div className="card-header" style={{ marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              TOTAL PNBP
            </span>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'rgba(99, 102, 241, 0.15)',
                color: '#6366F1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Banknote size={18} />
            </div>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'Outfit, sans-serif' }}>
            {formatRupiah(kpis.totalPnbp)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            Total keseluruhan ({(kpis.totalKwitansi || 0).toLocaleString('id-ID')} kwitansi)
          </div>
        </div>

        {/* KPI 2: Nilai PNBP Hewan */}
        <div className="card">
          <div className="card-header" style={{ marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              NILAI PNBP HEWAN
            </span>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'rgba(249, 115, 22, 0.15)',
                color: '#F97316',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Dog size={18} />
            </div>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'Outfit, sans-serif' }}>
            {formatRupiah(kpis.hewanPnbp)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            {kpis.hewanPercent || '0.0'}% dari total PNBP ({(kpis.hewanKwitansi || 0).toLocaleString('id-ID')} kwitansi)
          </div>
        </div>

        {/* KPI 2: Nilai PNBP Ikan */}
        <div className="card">
          <div className="card-header" style={{ marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              NILAI PNBP IKAN
            </span>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'rgba(59, 130, 246, 0.15)',
                color: '#3B82F6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Fish size={18} />
            </div>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'Outfit, sans-serif' }}>
            {formatRupiah(kpis.ikanPnbp)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            {kpis.ikanPercent || '0.0'}% dari total PNBP ({(kpis.ikanKwitansi || 0).toLocaleString('id-ID')} kwitansi)
          </div>
        </div>

        {/* KPI 3: Nilai PNBP Tumbuhan */}
        <div className="card">
          <div className="card-header" style={{ marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              NILAI PNBP TUMBUHAN
            </span>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                color: '#10B981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sprout size={18} />
            </div>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'Outfit, sans-serif' }}>
            {formatRupiah(kpis.tumbuhanPnbp)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            {kpis.tumbuhanPercent || '0.0'}% dari total PNBP ({(kpis.tumbuhanKwitansi || 0).toLocaleString('id-ID')} kwitansi)
          </div>
        </div>
      </div>

      {/* Dynamic Dashboard Charts Grid */}
      {hasRealData ? (
        <DashboardGrid chartConfigs={chartConfigs} chartDataMap={chartDataMap} />
      ) : !isLoading ? (
        <div
          className="card"
          style={{
            minHeight: '260px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: '0.75rem',
            textAlign: 'center',
            backgroundColor: 'var(--surface-0)',
            border: '1px dashed var(--border-color)',
            padding: '2.5rem 1.5rem',
          }}
        >
          <Layers size={40} style={{ color: '#10b981', opacity: 0.8 }} />
          <h3 style={{ fontSize: '1.0625rem', color: 'var(--text-primary)', margin: 0 }}>
            {hasUploadedData
              ? `Tidak Ada Data PNBP untuk ${formatPeriodLabel()}`
              : 'Belum Ada Master Data PNBP Terunggah'}
          </h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: '480px', fontSize: '0.8125rem', margin: 0, lineHeight: 1.5 }}>
            {hasUploadedData
              ? 'Tidak ditemukan catatan transaksi PNBP untuk filter periode atau Satpel yang dipilih. Silakan ubah filter atau reset ke Tahunan.'
              : 'Unggah file Excel Master Data PNBP (16 kolom) untuk mulai menampilkan ringkasan nilai PNBP Hewan, Ikan, Tumbuhan, serta visualisasi dinamis.'}
          </p>
          <div style={{ display: 'flex', gap: '0.625rem', marginTop: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            {hasUploadedData && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  if (periodFilter.setPeriodType) periodFilter.setPeriodType('year');
                  if (periodFilter.setSelectedSatpel) periodFilter.setSelectedSatpel('all');
                }}
                style={{ fontSize: '0.8125rem' }}
              >
                Reset ke Tahunan
              </button>
            )}
            {isAdmin && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setShowUploadModal(true)}
                style={{ fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <UploadCloud size={16} />
                <span>Upload Data PNBP</span>
              </button>
            )}
          </div>
        </div>
      ) : null}

      {/* Upload PNBP Modal */}
      {showUploadModal && (
        <PnbpUploadModal
          isOpen={showUploadModal}
          onClose={() => setShowUploadModal(false)}
          onSuccess={handleUploadSuccess}
        />
      )}

      {/* Create Visualization Modal for PNBP */}
      {showBuilderModal && (
        <ChartBuilderModal
          selectedPageKey="pnbp"
          onSave={handleSaveChart}
          onClose={() => setShowBuilderModal(false)}
        />
      )}
    </div>
  );
}
