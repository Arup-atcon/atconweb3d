import * as migration_20260804_085417_initial from "./20260804_085417_initial";
import * as migration_20260804_170000_home_page_fidelity_fields from "./20260804_170000_home_page_fidelity_fields";
import * as migration_20260804_200000_seo_fields from "./20260804_200000_seo_fields";
import * as migration_20260806_120000_cms_content_gap_fields from "./20260806_120000_cms_content_gap_fields";
import * as migration_20260806_170000_schema_drift_reconcile from "./20260806_170000_schema_drift_reconcile";
import * as migration_20260810_090000_site_settings_favicon from "./20260810_090000_site_settings_favicon";
import * as migration_20260810_113000_seo_identity_fields from "./20260810_113000_seo_identity_fields";

export const migrations = [
  {
    up: migration_20260804_085417_initial.up,
    down: migration_20260804_085417_initial.down,
    name: "20260804_085417_initial",
  },
  {
    up: migration_20260804_170000_home_page_fidelity_fields.up,
    down: migration_20260804_170000_home_page_fidelity_fields.down,
    name: "20260804_170000_home_page_fidelity_fields",
  },
  {
    up: migration_20260804_200000_seo_fields.up,
    down: migration_20260804_200000_seo_fields.down,
    name: "20260804_200000_seo_fields",
  },
  {
    up: migration_20260806_120000_cms_content_gap_fields.up,
    down: migration_20260806_120000_cms_content_gap_fields.down,
    name: "20260806_120000_cms_content_gap_fields",
  },
  {
    up: migration_20260806_170000_schema_drift_reconcile.up,
    down: migration_20260806_170000_schema_drift_reconcile.down,
    name: "20260806_170000_schema_drift_reconcile",
  },
  {
    up: migration_20260810_090000_site_settings_favicon.up,
    down: migration_20260810_090000_site_settings_favicon.down,
    name: "20260810_090000_site_settings_favicon",
  },
  {
    up: migration_20260810_113000_seo_identity_fields.up,
    down: migration_20260810_113000_seo_identity_fields.down,
    name: "20260810_113000_seo_identity_fields",
  },
];
