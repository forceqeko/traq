-- Migration 009: Register PNBP dataset and pnbp dashboard page_key
-- Note: Allows storing PNBP master data isolated from the 12 main quarantine traffic datasets.

INSERT INTO public.datasets (id, code, name, traffic_type, commodity_type, description)
VALUES (
  '00000000-0000-0000-0000-000000000999',
  'PNBP_MASTER',
  'Master Data PNBP',
  'domestik_masuk',
  'hewan',
  'Master Data Penerimaan Negara Bukan Pajak (PNBP) - Terpisah dari data lalu lintas karantina utama'
)
ON CONFLICT (code) DO NOTHING;

-- Optional: Allow 'pnbp' in dashboard_configs if running migrations directly
ALTER TABLE public.dashboard_configs DROP CONSTRAINT IF EXISTS dashboard_configs_page_key_check;
ALTER TABLE public.dashboard_configs ADD CONSTRAINT dashboard_configs_page_key_check
  CHECK (page_key IN (
    'home',
    'domestik_masuk', 'domestik_keluar', 'ekspor', 'impor',
    'hewan', 'ikan', 'tumbuhan',
    'pnbp'
  ));

INSERT INTO public.dashboard_configs (page_key, title, description)
VALUES (
  'pnbp',
  'PNBP Dashboard',
  'Monitoring dan visualisasi realisasi Penerimaan Negara Bukan Pajak (PNBP)'
)
ON CONFLICT (page_key) DO NOTHING;
