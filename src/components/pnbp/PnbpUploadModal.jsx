import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import FileUploader from '@/components/upload/FileUploader';
import { useDialog } from '@/contexts/DialogContext';
import { useUser } from '@/contexts/UserContext';
import { parseExcelFile } from '@/lib/excel/parser';
import {
  PNBP_MASTER_HEADERS,
  validatePnbpExcelData,
} from '@/lib/data/pnbpSchema';
import { getPnbpDataset } from '@/lib/services/datasetService';
import { checkExistingData, uploadDataBatch } from '@/lib/services/dataService';
import {
  X,
  Receipt,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Calendar,
  FileSpreadsheet,
  RefreshCw,
} from 'lucide-react';

const MONTH_OPTIONS = [
  { value: 1, label: 'Januari' },
  { value: 2, label: 'Februari' },
  { value: 3, label: 'Maret' },
  { value: 4, label: 'April' },
  { value: 5, label: 'Mei' },
  { value: 6, label: 'Juni' },
  { value: 7, label: 'Juli' },
  { value: 8, label: 'Agustus' },
  { value: 9, label: 'September' },
  { value: 10, label: 'Oktober' },
  { value: 11, label: 'November' },
  { value: 12, label: 'Desember' },
];

export default function PnbpUploadModal({
  isOpen,
  onClose,
  initialMonth = null,
  initialYear = null,
  onSuccess,
}) {
  const { showLoading, hideLoading, showAlert } = useDialog();
  const { user } = useUser();

  const currentYear = new Date().getFullYear();
  const [selectedMonth, setSelectedMonth] = useState(initialMonth || new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(initialYear || currentYear);
  const [pnbpDataset, setPnbpDataset] = useState(null);
  const [existingBatch, setExistingBatch] = useState(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [parsedRaw, setParsedRaw] = useState(null);
  const [validation, setValidation] = useState(null);
  const [isParsing, setIsParsing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const yearOptions = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1, currentYear + 2];

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    (async () => {
      const ds = await getPnbpDataset();
      if (!active) return;
      setPnbpDataset(ds);
      if (ds?.id) {
        const existing = await checkExistingData(ds.id, selectedMonth, selectedYear);
        if (active) setExistingBatch(existing);
      }
    })();
    return () => {
      active = false;
    };
  }, [isOpen, selectedMonth, selectedYear]);

  if (!isOpen) return null;

  const handleFileSelected = async (file) => {
    setSelectedFile(file);
    setIsParsing(true);
    setErrorMessage('');
    setValidation(null);

    try {
      const parsed = await parseExcelFile(file);
      setParsedRaw(parsed);
      const valRes = validatePnbpExcelData(parsed.headers, parsed.rows);
      setValidation(valRes);
    } catch (err) {
      setErrorMessage(err.message || 'Gagal membaca file Excel PNBP.');
      setParsedRaw(null);
    } finally {
      setIsParsing(false);
    }
  };

  const handleSave = async () => {
    if (!validation?.isValid || !validation.normalizedRows?.length) return;
    setIsSaving(true);
    setErrorMessage('');
    showLoading(existingBatch ? 'Memperbarui Master Data PNBP...' : 'Menyimpan Master Data PNBP...');

    try {
      const ds = pnbpDataset || (await getPnbpDataset());
      const result = await uploadDataBatch({
        datasetId: ds.id,
        periodMonth: selectedMonth,
        periodYear: selectedYear,
        filename: selectedFile.name,
        rows: validation.normalizedRows,
        headers: PNBP_MASTER_HEADERS,
        userId: user?.id || null,
        skipColumnSync: true,
      });

      hideLoading();
      const monthLabel = MONTH_OPTIONS.find((m) => m.value === Number(selectedMonth))?.label || selectedMonth;
      showAlert({
        title: existingBatch ? 'Data PNBP Diperbarui' : 'Data PNBP Disimpan',
        message: `Berhasil menyimpan ${validation.normalizedRows.length.toLocaleString('id-ID')} baris Master Data PNBP untuk periode ${monthLabel} ${selectedYear}.`,
        type: 'success',
      });

      if (onSuccess) onSuccess(result);
      onClose();
    } catch (err) {
      hideLoading();
      setErrorMessage(err.message || 'Gagal menyimpan data PNBP.');
      showAlert({
        title: 'Gagal Menyimpan PNBP',
        message: err.message || 'Terjadi kesalahan saat menyimpan data PNBP.',
        type: 'error',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(4px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSaving) onClose();
      }}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: '760px',
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: 'var(--surface-0)',
          border: '1px solid var(--border-color)',
          padding: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                color: '#10b981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Receipt size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700 }}>
                Upload Master Data PNBP
              </h3>
              <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                Unggah file Excel PNBP (16 kolom standar), terisolasi dari 12 dataset karantina utama.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Tutup modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Period Selection */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '0.875rem',
            padding: '1rem',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--surface-1)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 600 }}>
              <Calendar size={14} />
              <span>Bulan Batch</span>
            </label>
            <select
              className="select"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              disabled={isSaving}
            >
              {MONTH_OPTIONS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label" style={{ fontWeight: 600 }}>Tahun Batch</label>
            <select
              className="select"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              disabled={isSaving}
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        {existingBatch && (
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.625rem',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(245, 158, 11, 0.12)',
              border: '1px solid rgba(245, 158, 11, 0.3)',
              fontSize: '0.8125rem',
              color: 'var(--text-primary)',
            }}
          >
            <RefreshCw size={16} style={{ color: '#f59e0b', marginTop: '2px', flexShrink: 0 }} />
            <div>
              <strong>Periode Sudah Terisi:</strong> File sebelumnya ({existingBatch.original_filename},{' '}
              {(existingBatch.row_count || 0).toLocaleString('id-ID')} baris) akan diganti jika Anda menyimpan file baru pada periode ini.
            </div>
          </div>
        )}

        {/* Expected 16 Headers Guide */}
        <div
          style={{
            padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--surface-1)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.45rem' }}>
            Skema 16 Kolom Master Data PNBP:
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
            {PNBP_MASTER_HEADERS.map((h) => {
              const isMatched = validation?.matchedHeaders?.includes(h);
              const isMissing = validation && !isMatched;
              return (
                <span
                  key={h}
                  style={{
                    fontSize: '0.7rem',
                    padding: '0.15rem 0.45rem',
                    borderRadius: '4px',
                    backgroundColor: isMatched
                      ? 'rgba(16, 185, 129, 0.15)'
                      : isMissing
                      ? 'rgba(245, 158, 11, 0.15)'
                      : 'var(--surface-2)',
                    color: isMatched ? '#10b981' : isMissing ? '#f59e0b' : 'var(--text-secondary)',
                    border: '1px solid var(--border-subtle)',
                    fontWeight: isMatched ? 600 : 400,
                  }}
                >
                  {h}
                </span>
              );
            })}
          </div>
        </div>

        {/* File Dropzone */}
        <FileUploader
          onFileSelected={handleFileSelected}
          isLoading={isParsing || isSaving}
        />

        {selectedFile && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.5rem',
              padding: '0.6rem 0.875rem',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--surface-1)',
              border: '1px solid var(--border-subtle)',
              fontSize: '0.8125rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileSpreadsheet size={16} style={{ color: '#10b981' }} />
              <span style={{ fontWeight: 600 }}>{selectedFile.name}</span>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                ({(selectedFile.size / 1024).toFixed(1)} KB)
              </span>
            </div>
            {parsedRaw && (
              <span className="badge badge-subtle" style={{ fontSize: '0.75rem' }}>
                {parsedRaw.rowCount.toLocaleString('id-ID')} Baris • {parsedRaw.columnCount} Kolom
              </span>
            )}
          </div>
        )}

        {errorMessage && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              color: '#ef4444',
              fontSize: '0.8125rem',
            }}
          >
            <AlertCircle size={16} />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Validation Errors & Warnings */}
        {validation?.errors?.length > 0 && (
          <div
            style={{
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              fontSize: '0.8125rem',
              color: '#ef4444',
            }}
          >
            {validation.errors.map((err, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <AlertCircle size={15} />
                <span>{err}</span>
              </div>
            ))}
          </div>
        )}

        {validation?.warnings?.length > 0 && (
          <div
            style={{
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(245, 158, 11, 0.12)',
              border: '1px solid rgba(245, 158, 11, 0.25)',
              fontSize: '0.8125rem',
              color: 'var(--text-primary)',
            }}
          >
            {validation.warnings.map((w, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <AlertTriangle size={15} style={{ color: '#f59e0b', flexShrink: 0 }} />
                <span>{w}</span>
              </div>
            ))}
          </div>
        )}

        {/* Preview Summary */}
        {validation?.isValid && validation.previewStats && (
          <div
            style={{
              padding: '1rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'rgba(16, 185, 129, 0.08)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981', fontWeight: 600, fontSize: '0.875rem' }}>
              <CheckCircle2 size={17} />
              <span>File Siap Disimpan ({validation.previewStats.rowCount.toLocaleString('id-ID')} Baris Data)</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.625rem' }}>
              <div style={{ padding: '0.625rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--surface-0)' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>TOTAL PNBP</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700 }}>
                  Rp {Math.round(validation.previewStats.totalAll).toLocaleString('id-ID')}
                </div>
              </div>
              <div style={{ padding: '0.625rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--surface-0)' }}>
                <div style={{ fontSize: '0.7rem', color: '#F97316', fontWeight: 600 }}>PNBP HEWAN</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700 }}>
                  Rp {Math.round(validation.previewStats.totalHewan).toLocaleString('id-ID')}
                </div>
              </div>
              <div style={{ padding: '0.625rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--surface-0)' }}>
                <div style={{ fontSize: '0.7rem', color: '#3B82F6', fontWeight: 600 }}>PNBP IKAN</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700 }}>
                  Rp {Math.round(validation.previewStats.totalIkan).toLocaleString('id-ID')}
                </div>
              </div>
              <div style={{ padding: '0.625rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--surface-0)' }}>
                <div style={{ fontSize: '0.7rem', color: '#10B981', fontWeight: 600 }}>PNBP TUMBUHAN</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700 }}>
                  Rp {Math.round(validation.previewStats.totalTumbuhan).toLocaleString('id-ID')}
                </div>
              </div>
            </div>

            {/* Data Preview Table (8 Baris Pertama) */}
            {validation.normalizedRows?.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginTop: '0.25rem' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  Pratinjau Data (8 Baris Pertama):
                </div>
                <div
                  style={{
                    overflowX: 'auto',
                    maxHeight: '240px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--surface-0)',
                  }}
                >
                  <table className="previewTable" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem' }}>
                    <thead style={{ position: 'sticky', top: 0, zIndex: 2 }}>
                      <tr style={{ backgroundColor: 'var(--surface-2)', textAlign: 'left' }}>
                        {PNBP_MASTER_HEADERS.map((hdr) => (
                          <th key={hdr} style={{ padding: '0.45rem 0.65rem', whiteSpace: 'nowrap', fontWeight: 600 }}>
                            {hdr}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {validation.normalizedRows.slice(0, 8).map((row, rIdx) => (
                        <tr key={rIdx} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                          {PNBP_MASTER_HEADERS.map((hdr) => {
                            const val = row[hdr];
                            const formatted =
                              hdr === 'Total PNBP'
                                ? `Rp ${Math.round(Number(val || 0)).toLocaleString('id-ID')}`
                                : (val !== undefined && val !== null && val !== '' ? String(val) : '-');
                            return (
                              <td
                                key={hdr}
                                style={{
                                  padding: '0.4rem 0.65rem',
                                  whiteSpace: 'nowrap',
                                  textAlign: hdr === 'Total PNBP' ? 'right' : 'left',
                                  fontWeight: hdr === 'Total PNBP' ? 600 : 400,
                                  color: 'var(--text-secondary)',
                                }}
                              >
                                {formatted}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.5rem' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={isSaving}
          >
            Batal
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSave}
            disabled={!validation?.isValid || isSaving || isParsing}
            style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}
          >
            <FileSpreadsheet size={16} />
            <span>{existingBatch ? 'Perbarui Data PNBP' : 'Simpan Data PNBP'}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
