// Local, in-repo replacement for the @atconglobal/platform-ui barrel. Only the
// primitives this app actually uses are inlined (Badge, Button, LogoWordmark)
// so the GitLab CI build no longer depends on a local-only file: package.
export { Badge, type BadgeTone } from "./badge";
export { Button } from "./button";
export { LogoWordmark } from "./logo";
