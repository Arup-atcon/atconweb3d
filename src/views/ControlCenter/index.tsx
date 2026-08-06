/**
 * Legacy `/admin` control-panel entry.
 *
 * The default admin home is AnalyticsDashboard again. This re-export exists so
 * any process still resolving the old ControlCenter path (hot config cache /
 * old import map entry) still renders the real traffic dashboard — not an
 * empty shell or a missing-component state.
 */
export { default } from "../AnalyticsDashboard/index";
