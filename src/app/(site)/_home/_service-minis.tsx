/**
 * Composed-DOM mock-UI graphics inside the five "WHAT WE OFFER" bento cards
 * (home §3). Geometry, gradients, rotations and crops are lifted 1:1 from the
 * live Framer export (atconglobal.com — .framer-mISNO/-0kAGL/-pgRXW/-tvGtv/
 * -NdPlf base variants). Each mock is anchored to the card's bottom/right and
 * partially cropped by the card (cards are overflow:hidden).
 *
 * Static SVG artwork extracted from the export lives in /public/home-mocks/;
 * the gradient line strip + the automate node-graph come straight from
 * /public/framerusercontent.com/images/ like on the live site.
 *
 * Server component — the only motion (mock scale-up on card hover, matching
 * the Framer hover variant) is pure CSS in service-minis.module.css.
 */
import styles from "./service-minis.module.css";

const LINES_IMG =
  "/framerusercontent.com/images/fv1MYfMm9CXQ6BnI1APD6aZtwvU.png";
const AUTOMATE_IMG =
  "/framerusercontent.com/images/xo3xLVkLPhF3mzdlrv98rsA8rh8.svg";

/* Floating rotated app-tile (SAAS / API / Cloud / App / Website / PWA). */
function FloatTile({
  label,
  className,
  tileClass,
  labelClass,
}: {
  label: string;
  className: string;
  tileClass: string;
  labelClass: string;
}) {
  return (
    <div className={className} aria-hidden="true">
      <div className={tileClass} />
      <span className={`${labelClass} ${styles.gradText}`}>{label}</span>
    </div>
  );
}

/* 1 — Simplify Technology: gray browser-window mock (chrome dots + user icon,
   gradient line list) with SAAS/API/Cloud tiles floating above it. */
function Simplify() {
  return (
    <div className={styles.simMock} aria-hidden="true">
      <div className={styles.simFrame}>
        <div className={styles.simBg} />
        <div className={styles.simWindow}>
          <div className={styles.simPane}>
            <div className={styles.simSheet} />
            <div className={styles.simBars}>
              <div className={styles.simBarBig} />
              <div className={styles.simBarWhite} />
              <div className={`${styles.simLine} ${styles.simLine1}`}>
                <img src={LINES_IMG} alt="" />
              </div>
              <div className={`${styles.simLine} ${styles.simLine2}`}>
                <img src={LINES_IMG} alt="" />
              </div>
              <div className={`${styles.simLine} ${styles.simLine3}`}>
                <img src={LINES_IMG} alt="" />
              </div>
              <div className={styles.simSide} />
            </div>
            <span className={`${styles.simDot} ${styles.simDot1}`} />
            <span className={`${styles.simDot} ${styles.simDot2}`} />
            <span className={`${styles.simDot} ${styles.simDot3}`} />
          </div>
          <div className={`${styles.simGray} ${styles.simGray1}`} />
          <div className={`${styles.simGray} ${styles.simGray2}`} />
        </div>
        <img
          className={styles.simUser}
          src="/home-mocks/browser-user.svg"
          alt=""
        />
        <FloatTile
          label="SAAS"
          className={styles.simSaas}
          tileClass={`${styles.simTile} ${styles.rotM10}`}
          labelClass={styles.simSaasLabel}
        />
        <FloatTile
          label="API"
          className={styles.simApi}
          tileClass={`${styles.simTile} ${styles.rotM15}`}
          labelClass={styles.simApiLabel}
        />
        <FloatTile
          label="Cloud"
          className={styles.simCloud}
          tileClass={`${styles.simTile} ${styles.simTileCloud} ${styles.rotP15}`}
          labelClass={styles.simCloudLabel}
        />
      </div>
    </div>
  );
}

/* 2 — Embed Technology Partnership: "Your team"/"Atcon" labels above the
   venn diagram (blurred blue/green ellipses, user tiles, code brackets,
   central gradient gear — all in one extracted SVG). Labels are drawn twice
   on the live site (doubles the faint gradient), mirrored here. */
function Embed() {
  return (
    <div className={styles.embMock} aria-hidden="true">
      <div className={styles.embContent}>
        <div className={styles.embBg} />
        <span
          className={`${styles.embLabel} ${styles.embTeam} ${styles.gradText}`}
        >
          Your team
        </span>
        <span
          className={`${styles.embLabel} ${styles.embTeam} ${styles.gradText}`}
        >
          Your team
        </span>
        <span
          className={`${styles.embLabel} ${styles.embAtcon} ${styles.gradText}`}
        >
          Atcon
        </span>
        <span
          className={`${styles.embLabel} ${styles.embAtcon} ${styles.gradText}`}
        >
          Atcon
        </span>
        <img
          className={styles.embVenn}
          src="/home-mocks/embed-venn.svg"
          alt=""
        />
      </div>
    </div>
  );
}

/* 3 — Structure Data Intelligence: dashboard mock (browser dots + bar chart)
   with the big magnifying lens and the gradient "Data analysis" pill. */
function Data() {
  return (
    <div className={styles.datWrap} aria-hidden="true">
      <div className={styles.datPanel}>
        <div className={styles.datFrame}>
          <div className={styles.datBg} />
          <img
            className={styles.datDash}
            src="/home-mocks/data-dashboard.svg"
            alt=""
          />
          <div className={styles.datPill}>
            <div className={styles.datPillBg} />
            <img
              className={styles.datStar}
              src="/home-mocks/star4.svg"
              alt=""
            />
            <span className={styles.datPillLabel}>Data analysis</span>
          </div>
          <img
            className={styles.datLens}
            src="/home-mocks/data-lens.svg"
            alt=""
          />
        </div>
      </div>
    </div>
  );
}

/* Falling white streaks behind the tiles in the Scale mock. */
const SCALE_STREAKS = [
  styles.sclStreak1,
  styles.sclStreak2,
  styles.sclStreak3,
  styles.sclStreak4,
  styles.sclStreak5,
  styles.sclStreak6,
  styles.sclStreak7,
  styles.sclStreak8,
  styles.sclStreak9,
];

/* 4 — Scale Digital Systems: falling App/Website/PWA tiles above the white
   builder card ("Idea.pdf" file row, "Build an app" prompt, spark button). */
function Scale({ buildLabel }: { buildLabel: string }) {
  return (
    <div className={styles.sclWrap} aria-hidden="true">
      <div className={styles.sclPanel}>
        <div className={styles.sclFrame}>
          <div className={styles.sclBg} />
          {SCALE_STREAKS.map((cls, i) => (
            <img
              key={cls}
              className={`${styles.sclStreak} ${cls}`}
              src={`/home-mocks/streak-${i + 1}.svg`}
              alt=""
            />
          ))}
          <FloatTile
            label="PWA"
            className={styles.sclPwa}
            tileClass={`${styles.sclTile} ${styles.sclTilePwa} ${styles.rotM10}`}
            labelClass={styles.sclPwaLabel}
          />
          <div className={styles.sclIdeaCard}>
            <div className={styles.sclIdeaBg} />
            <div className={styles.sclFileRow}>
              <img
                className={styles.sclFileIcon}
                src="/home-mocks/file-icon.svg"
                alt=""
              />
              <span className={styles.sclFileName}>Idea.pdf</span>
            </div>
            <div className={styles.sclBuildRow}>
              <span className={styles.sclBuildLabel}>{buildLabel}</span>
              <img
                className={styles.sclCaret}
                src="/home-mocks/caret.svg"
                alt=""
              />
            </div>
            <img
              className={styles.sclSpark}
              src="/home-mocks/spark-button.svg"
              alt=""
            />
          </div>
          <img
            className={styles.sclCursor}
            src="/home-mocks/cursor.svg"
            alt=""
          />
          <FloatTile
            label="App"
            className={styles.sclApp}
            tileClass={`${styles.sclTile} ${styles.rotM15}`}
            labelClass={styles.sclAppLabel}
          />
          <FloatTile
            label="Website"
            className={styles.sclWebsite}
            tileClass={`${styles.sclTile} ${styles.sclTileWebsite} ${styles.rotP15}`}
            labelClass={styles.sclWebsiteLabel}
          />
        </div>
      </div>
    </div>
  );
}

/* 5 — Automate Operations: binary panel + node graph with the central
   gradient spark badge (single SVG asset, same as live). */
function Automate() {
  return (
    <div className={styles.autWrap} aria-hidden="true">
      <div className={styles.autArt}>
        <img src={AUTOMATE_IMG} alt="" width={367} height={299} />
      </div>
    </div>
  );
}

export type ServiceMiniKind =
  | "simplify"
  | "embed"
  | "data"
  | "scale"
  | "automate";

export function ServiceMini({
  kind,
  buildLabel = "Build an app",
}: {
  kind: ServiceMiniKind;
  buildLabel?: string;
}) {
  switch (kind) {
    case "simplify":
      return <Simplify />;
    case "embed":
      return <Embed />;
    case "data":
      return <Data />;
    case "scale":
      return <Scale buildLabel={buildLabel} />;
    case "automate":
      return <Automate />;
  }
}
