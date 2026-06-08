import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from "../lib/cn.js";
// `mark` here is the height of the SVG in px. The new mark has aspect
// ratio 71:68, so width tracks from viewBox preservation. `word` is the
// wordmark height — aspect 103:21.
const SIZES = {
    sm: { mark: 18, gap: "gap-1", word: 14 },
    md: { mark: 26, gap: "gap-1", word: 21 },
    lg: { mark: 30, gap: "gap-1.5", word: 24 },
};
const VIEW_W = 71;
const VIEW_H = 68;
const WORD_W = 103;
const WORD_H = 21;
/**
 * Atcon brand mark — white "A" slash with gradient wedge.
 */
export function LogoMark({ size = 32, className }) {
    const width = Math.round((size * VIEW_W) / VIEW_H);
    return (_jsxs("svg", { width: width, height: size, viewBox: `0 0 ${VIEW_W} ${VIEW_H}`, fill: "none", xmlns: "http://www.w3.org/2000/svg", className: cn("shrink-0", className), "aria-hidden": true, children: [_jsx("path", { d: "M0.11866 67.1403C0.0628746 67.1403 0.0255736 67.0828 0.048264 67.0319L29.873 0.0457134C29.8854 0.0179107 29.913 0 29.9434 0L42.1032 0C42.1588 0 42.1961 0.0570831 42.1738 0.108001L12.8031 67.0942C12.7909 67.1222 12.7632 67.1403 12.7326 67.1403H0.11866Z", fill: "currentColor" }), _jsx("path", { d: "M70.0876 66.9009C70.1432 66.9009 70.1805 66.8438 70.1581 66.7928L50.7697 22.6589C50.7428 22.5978 50.6562 22.5974 50.6288 22.6584L44.4503 36.4345C44.4235 36.4943 44.4233 36.5627 44.4499 36.6227L57.8255 66.855C57.8379 66.8829 57.8655 66.9009 57.896 66.9009H70.0876Z", fill: "url(#atcon-logo-wedge)" }), _jsx("defs", { children: _jsxs("linearGradient", { id: "atcon-logo-wedge", x1: "50.7046", y1: "22.5", x2: "70.2056", y2: "66.9009", gradientUnits: "userSpaceOnUse", children: [_jsx("stop", { offset: "0.00480769", stopColor: "#D3FFE4" }), _jsx("stop", { offset: "0.3", stopColor: "#EBFF39" }), _jsx("stop", { offset: "0.7", stopColor: "#0065ED" }), _jsx("stop", { offset: "1", stopColor: "#00112A" })] }) })] }));
}
export function LogoWordmark({ size = 17, className }) {
    const width = Math.round((size * WORD_W) / WORD_H);
    return (_jsx("svg", { width: width, height: size, viewBox: `0 0 ${WORD_W} ${WORD_H}`, fill: "none", xmlns: "http://www.w3.org/2000/svg", className: cn("shrink-0", className), "aria-hidden": true, children: _jsx("path", { d: "M6.97601 20.4291V3.54471H0V0.249489H18.0767V3.54471H11.0197V20.4291H6.97925H6.97601ZM34.7796 20.6785C32.4532 20.6785 30.4508 20.2541 28.7724 19.4052C27.094 18.5368 25.8012 17.3282 24.8972 15.7795C23.9932 14.2307 23.5396 12.413 23.5396 10.3263C23.5396 8.23966 23.9932 6.45111 24.8972 4.90232C25.8012 3.35354 27.094 2.15145 28.7724 1.30253C30.4508 0.434177 32.4532 0 34.7796 0C36.7367 0 38.4507 0.294852 39.9282 0.884557C41.4219 1.47426 42.624 2.30698 43.528 3.37622C44.432 4.44547 44.986 5.69292 45.1902 7.1121H41.0946C40.8192 5.94889 40.0967 5.01897 38.9367 4.31586C37.7929 3.61599 36.4094 3.26282 34.7861 3.26282C32.6087 3.26282 30.8753 3.88168 29.5824 5.11617C28.3091 6.33446 27.674 8.06794 27.674 10.3198C27.674 12.5717 28.3091 14.3441 29.5824 15.5786C30.8753 16.7969 32.6087 17.406 34.7861 17.406C36.4483 17.406 37.848 17.0561 38.995 16.353C40.1582 15.6337 40.8678 14.6843 41.127 13.5016H45.1967C45.012 14.9597 44.4482 16.2234 43.5085 17.2926C42.5689 18.3618 41.3506 19.1946 39.8537 19.7843C38.36 20.374 36.6719 20.6688 34.7893 20.6688L34.7796 20.6785ZM63.3123 20.6785C60.9696 20.6785 58.9575 20.2541 57.2791 19.4052C55.6007 18.5368 54.3079 17.3282 53.4039 15.7795C52.5194 14.2307 52.0755 12.413 52.0755 10.3263C52.0755 8.23966 52.5291 6.45111 53.4331 4.90232C54.3371 3.35354 55.6202 2.15145 57.2791 1.30253C58.9575 0.434177 60.9696 0 63.3123 0C65.6549 0 67.6314 0.434177 69.2903 1.30253C70.9687 2.15145 72.2518 3.3503 73.1363 4.90232C74.0403 6.45111 74.494 8.26234 74.494 10.3263C74.494 12.3903 74.0436 14.2307 73.1363 15.7795C72.2323 17.3282 70.9395 18.5368 69.2611 19.4052C67.599 20.2541 65.616 20.6785 63.309 20.6785H63.3123ZM63.3123 17.4125C65.4702 17.4125 67.1875 16.8033 68.4608 15.5851C69.7342 14.3473 70.3693 12.5944 70.3693 10.3263C70.3693 8.05822 69.7245 6.34095 68.4317 5.12265C67.1583 3.88492 65.4508 3.2693 63.3123 3.2693C61.1738 3.2693 59.4014 3.88816 58.1086 5.12265C56.8352 6.34095 56.2002 8.07442 56.2002 10.3263C56.2002 12.5782 56.8352 14.3506 58.1086 15.5851C59.4014 16.8033 61.1349 17.4125 63.3123 17.4125ZM82.2768 20.4291V0.249489H87.2601L98.4969 15.1962H98.6621L98.5228 8.85853V0.249489H102.563V20.4291H97.6642L86.4533 5.59247H86.233L86.3982 11.6807V20.4291H82.2735H82.2768Z", fill: "currentColor" }) }));
}
export function Logo({ className, size = "md", showWordmark = true }) {
    const s = SIZES[size];
    return (_jsxs("span", { className: cn("inline-flex items-center text-fg", s.gap, className), "aria-label": "Atcon", children: [_jsx(LogoMark, { size: s.mark }), showWordmark && _jsx(LogoWordmark, { size: s.word })] }));
}
//# sourceMappingURL=logo.js.map