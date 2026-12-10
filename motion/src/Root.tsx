import { Composition, Folder } from "remotion";

import { HeroLattice } from "./HeroLattice";
import { ServiceCore } from "./ServiceCore";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Website">
        <Composition
          id="HeroLattice"
          component={HeroLattice}
          durationInFrames={240}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{ accent: "#0065ED", background: "#f3f4f6", glow: "#ffffff", scrub: false }}
        />
        {/* Rendered as an image sequence and scrubbed by scroll on the homepage. */}
        <Composition
          id="HeroScrub"
          component={HeroLattice}
          durationInFrames={120}
          fps={30}
          width={1600}
          height={900}
          defaultProps={{ accent: "#0065ED", background: "#f5f5f7", glow: "#ffffff", scrub: true }}
        />
      </Folder>
      <Folder name="Services">
        <Composition
          id="ServiceSimplify"
          component={ServiceCore}
          durationInFrames={150}
          fps={30}
          width={1080}
          height={1080}
          defaultProps={{ kind: "simplify" as const, accent: "#0065ED", background: "#ffffff", glow: "#ffffff", dark: false }}
        />
        <Composition
          id="ServiceEmbed"
          component={ServiceCore}
          durationInFrames={150}
          fps={30}
          width={1080}
          height={1080}
          defaultProps={{ kind: "embed" as const, accent: "#0065ED", background: "#ffffff", glow: "#ffffff", dark: false }}
        />
        <Composition
          id="ServiceData"
          component={ServiceCore}
          durationInFrames={150}
          fps={30}
          width={1080}
          height={1080}
          defaultProps={{ kind: "data" as const, accent: "#0065ED", background: "#ffffff", glow: "#ffffff", dark: false }}
        />
        <Composition
          id="ServiceScale"
          component={ServiceCore}
          durationInFrames={150}
          fps={30}
          width={1080}
          height={1080}
          defaultProps={{ kind: "scale" as const, accent: "#0065ED", background: "#ffffff", glow: "#ffffff", dark: false }}
        />
        <Composition
          id="ServiceAutomate"
          component={ServiceCore}
          durationInFrames={150}
          fps={30}
          width={1080}
          height={1080}
          defaultProps={{ kind: "automate" as const, accent: "#0065ED", background: "#ffffff", glow: "#ffffff", dark: false }}
        />
        <Composition
          id="AutomateDark"
          component={ServiceCore}
          durationInFrames={150}
          fps={30}
          width={1600}
          height={900}
          defaultProps={{ kind: "automate" as const, accent: "#2f7dff", background: "#000000", glow: "#161a20", dark: true }}
        />
      </Folder>
    </>
  );
};
