/**
 * The web fonts use `font-display: optional`: text that is already visible
 * never changes font, so nothing moves. The cost is that a font which arrives
 * late stays unused until the next full page load. This script keeps it ready
 * and switches to it when no visible text can jump: while the intro still
 * covers the page, or as the next page is drawn (`adoptLateFonts`). The header
 * stays then, so each word in its navigation keeps the room it had.
 */
export const lateFontsScript = `(function(){try{
if(!document.fonts||!window.FontFace)return;
var root=document.documentElement,waiting=[],words=[],state=window.__portfolioFonts={adopted:false,adopt:function(){
  if(!waiting.length)return;
  waiting.forEach(function(face){document.fonts.add(face)});waiting=[];
  words.forEach(function(word){word.label.style.inlineSize=word.room+"em"});
  state.adopted=true;
}};
// All widths are read in one go, so the page is laid out once.
function missed(families){
  var box=document.createElement("div");
  box.setAttribute("aria-hidden","true");
  box.style.cssText="position:fixed;top:0;left:0;visibility:hidden;contain:content";
  [""].concat(families).forEach(function(family){
    var probe=document.createElement("span");
    probe.textContent="iiiiiiii";
    probe.style.cssText="display:block;width:max-content;font:400 100px monospace";
    if(family)probe.style.fontFamily=family+",monospace";
    box.appendChild(probe);
  });
  document.body.appendChild(box);
  var widths=Array.from(box.children).map(function(probe){return probe.offsetWidth});
  box.remove();
  return families.filter(function(_,index){return widths[index+1]===widths[0]});
}
function faces(families){
  var found=[];
  Array.from(document.styleSheets).forEach(function(sheet){
    var rules;try{rules=sheet.cssRules}catch(_){return}
    for(var i=0;i<rules.length;i++){
      var rule=rules[i];if(!(rule instanceof CSSFontFaceRule))continue;
      var family=rule.style.getPropertyValue("font-family").replace(/["']/g,""),url=/url\\(["']?([^"')]+)/.exec(rule.style.getPropertyValue("src"));
      if(families.indexOf(family)!==-1&&url)found.push(new FontFace(family,"url("+JSON.stringify(new URL(url[1],sheet.href||location.href).href)+")",{weight:rule.style.getPropertyValue("font-weight")||"400"}));
    }
  });
  return found;
}
document.addEventListener("DOMContentLoaded",function(){
  // Their names come from the list of fonts. Asking for a style would lay out the page before they are here.
  var families=[];
  document.fonts.forEach(function(face){var family=face.family.replace(/["']/g,"");if(face.display==="optional"&&families.indexOf(family)===-1)families.push(family)});
  Promise.all(families.map(function(family){return document.fonts.load("400 16px "+family)})).then(function(){
    // The first paint does not wait for this.
    return new Promise(function(painted){requestAnimationFrame(function(){setTimeout(painted)})});
  }).then(function(){
    var late=missed(families);
    if(!late.length)return;
    return Promise.all(faces(late).map(function(face){return face.load()})).then(function(loaded){
      waiting=loaded;
      if(!root.dataset.introPending||root.dataset.introExiting){
        document.querySelectorAll(".site-header [data-label]").forEach(function(label){
          var room=label.getBoundingClientRect().width/parseFloat(getComputedStyle(label).fontSize);
          if(room)words.push({label:label,room:room});
        });
        return;
      }
      root.dataset.fontSwap="";state.adopt();
      requestAnimationFrame(function(){requestAnimationFrame(function(){delete root.dataset.fontSwap})});
    });
  }).catch(function(){});
});
}catch(_){}})();`;

/** Call before the next page is painted. Does nothing when the fonts arrived in time. */
export function adoptLateFonts() {
  (window as Window & { __portfolioFonts?: { adopt: () => void } }).__portfolioFonts?.adopt();
}
