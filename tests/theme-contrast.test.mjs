import assert from "node:assert";
// WCAG AA contrast for the semantic pairs used in both themes.
function lum(hex) {
  const c = hex.replace('#','').match(/../g).map((v) => { v = parseInt(v,16)/255;
    return v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); });
  return 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2];
}
function ratio(a,b) { const x=lum(a), y=lum(b); return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05); }
const pairs = [["#5f6b82", "#ffffff"], ["#ffffff", "#047857"], ["#ffffff", "#1d66f0"], ["#aeb9cb", "#1a2030"], ["#f2f5fa", "#0f1320"], ["#8ec6ff", "#1a2030"]];
for (const [fg,bg] of pairs) assert.ok(ratio(fg,bg) >= 4.5, `${fg} on ${bg} = ${ratio(fg,bg).toFixed(2)}`);
console.log("private-ai-study-studio theme contrast tests passed");
