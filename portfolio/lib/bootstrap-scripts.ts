import { INTRO_COUNT_MS, INTRO_DURATION_MS, INTRO_LANDING_MS, INTRO_MINIMUM_MS } from "./preload-manager";

export const themeBootstrapScript = `(function(){if(typeof window!=="undefined"){window.addEventListener("unhandledrejection",function(e){var r=e&&e.reason;var m=(r&&(r.message||r.name||String(r)))||"";if(m.indexOf("Transition was skipped")!==-1||m.indexOf("skipTransition")!==-1||(r&&r.name==="AbortError")){e.preventDefault();if(typeof e.stopImmediatePropagation==="function")e.stopImmediatePropagation();}},true);}var r=document.documentElement;var key="portfolio-color-palette";var roles=["primary","on-primary","primary-container","on-primary-container","secondary","on-secondary","secondary-container","on-secondary-container","tertiary","on-tertiary","tertiary-container","on-tertiary-container","error","on-error","error-container","on-error-container","background","on-background","surface","on-surface","surface-variant","on-surface-variant","surface-container-lowest","surface-container-low","surface-container","surface-container-high","surface-container-highest","surface-dim","surface-bright","outline","outline-variant","inverse-surface","inverse-on-surface","inverse-primary","surface-tint","shadow","scrim"];try{var p=localStorage.getItem("portfolio-theme");if(!["light","dark","system"].includes(p))p="system";r.dataset.preference=p;r.dataset.theme=p==="system"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):p}catch(e){r.dataset.theme=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}try{if(localStorage.getItem("portfolio-rail")==="open")r.dataset.rail="open"}catch(e){}r.dataset.colorPalette="default";try{var c=JSON.parse(localStorage.getItem(key)||"null");var m=r.dataset.theme==="dark"?"dark":"light";var x=c&&c[m];var validRecord=c&&/^#[0-9a-f]{6}$/i.test(c.seed)&&(!c.mode||c.mode==="seed")&&x&&roles.every(function(k){return /^#[0-9a-f]{6}$/i.test(x[k]||"")});if(c&&c.mode==="default"){r.dataset.colorPalette="default";delete r.dataset.colorSeed;delete r.dataset.colorSource}else if(validRecord){roles.forEach(function(k){r.style.setProperty("--color-"+k,x[k])});r.style.setProperty("--color-seed",c.seed.toUpperCase());r.dataset.colorSeed=c.seed.toUpperCase();r.dataset.colorSource="user";r.dataset.colorPalette="seed"}else if(c){localStorage.removeItem(key);localStorage.removeItem("portfolio-color-seed")}}catch(e){try{localStorage.removeItem(key)}catch(_){}}})();`;
/**
 * On "back" and "forward" Next.js draws the new page inside its own `popstate`
 * listener, and listeners on the window run in the order they were added. This one
 * is first, so the motion runtime hears about it while the old page is still there. It
 * may stop the event and send it again a moment later (motion-runtime.tsx). It passes on
 * whether the browser has already moved the page itself, as after a swipe.
 *
 * A link within the page makes an entry that Next.js does not know. "Back" to it from
 * another page would change the address, but not the page. So it gets what the entry
 * before it had: that is the same page.
 */
export const historyScript = `(function(){var known,page;
addEventListener("popstate",function(e){if(!dispatchEvent(new CustomEvent("portfolio:history",{cancelable:true,detail:e.hasUAVisualTransition})))e.stopImmediatePropagation()});
addEventListener("click",function(){known=history.state;page=location.pathname},true);
addEventListener("hashchange",function(){if(known&&!history.state&&page===location.pathname)history.replaceState(known,"")});
})();`;
export const introGateScript = `(function(){try{
if(location.pathname!=="/"||/bot|crawler|spider|slurp|facebookexternalhit|twitterbot/i.test(navigator.userAgent||""))return;
var navigation=performance.getEntriesByType("navigation")[0];
try{if((!navigation||navigation.type!=="reload")&&sessionStorage.getItem("meet-portfolio-intro-seen-v4")==="true")return}catch(_){}
var root=document.documentElement;
var boot=window.__portfolioIntro={started:performance.now(),progress:0,display:0,events:[],closed:false,completed:0,tasks:{}};
root.dataset.introPending="true";
boot.routeUrls={};boot.routesDone={};boot.routeWaiters={};boot.observeRoute=function(path){return new Promise(function(resolve){if(boot.routesDone[path])resolve();else(boot.routeWaiters[path]||(boot.routeWaiters[path]=[])).push(resolve)})};
var nativeFetch=window.fetch;window.fetch=function(input,init){try{var raw=String(input&&input.url||input);if(raw.indexOf("_rsc=")!==-1){var url=new URL(raw,location.href),headers=new Headers(init&&init.headers||input&&input.headers||{}),segment=headers.get("next-router-segment-prefetch");if(url.origin===location.origin&&url.searchParams.has("_rsc")&&headers.get("rsc")==="1"&&segment!=="/_tree"&&segment!=="/_index")boot.routeUrls[url.href]=url.pathname}}catch(_){}return nativeFetch.apply(this,arguments)};var wrappedFetch=window.fetch;
try{var resourceObserver=new PerformanceObserver(function(list){list.getEntries().forEach(function(entry){var path=boot.routeUrls[entry.name];if(path&&!boot.routesDone[path]){boot.routesDone[path]=true;(boot.routeWaiters[path]||[]).forEach(function(resolve){resolve()});delete boot.routeWaiters[path]}})});resourceObserver.observe({type:"resource",buffered:true})}catch(_){}setTimeout(function(){if(resourceObserver)resourceObserver.disconnect();if(window.fetch===wrappedFetch)window.fetch=nativeFetch},6000);
boot.finish=function(reason){if(boot.closed)return;boot.closed=true;boot.reason=reason;clearTimeout(watchdog);clearTimeout(exitTimer);try{sessionStorage.setItem("meet-portfolio-intro-seen-v4","true")}catch(_){}delete root.dataset.introPending;delete root.dataset.introExiting;var app=document.getElementById("portfolio-app");if(app)app.inert=false;var main=document.getElementById("main-content");if(main)main.focus({preventScroll:true});window.dispatchEvent(new Event("portfolio-intro-finish"))};
// The presentation has a single writer. Settled work changes only the target.
var panel, form, meter, outlines, displayed = 0, rampStart = 0, rampFrom = 0;
var tweenStart = 0, tweenFrom = 0, target = 0;
var duration = ${INTRO_DURATION_MS};
var minimum = ${INTRO_MINIMUM_MS};
var landing = ${INTRO_LANDING_MS};
var fading = 150;
var finishTweenDuration = 250;
var capRampStart = boot.started + duration - landing - finishTweenDuration - 35;
var exitTimer;
var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
// Which form it has (2.5 is halfway from the third to the last) and how large it is, each with its speed.
var shape = [0, 0], size = [.34, 0], drawn, lastFrame = 0;
// The official slow spatial spring: ratio .8, stiffness 200. It goes on from where it is.
function spring(part, goal, ms) {
  for (; ms > 0; ms -= 8) {
    var step = Math.min(8, ms) / 1000;
    part[1] += (200 * (goal - part[0]) - 22.6 * part[1]) * step;
    part[0] += part[1] * step;
  }
  if (Math.abs(goal - part[0]) < .001 && Math.abs(part[1]) < .01) { part[0] = goal; part[1] = 0; }
}
// It comes to rest where the last form, a cookie, looks like the one on the poster: after any ninth of a turn.
function settle() {
  if (still || "settling" in panel.dataset) return;
  var turn = form.getAnimations()[0], turned = turn ? (turn.currentTime || 0) * .06 % 360 : 0;
  panel.style.setProperty("--intro-from", turned + "deg");
  panel.style.setProperty("--intro-to", Math.ceil(turned / 40 + .3) * 40 + "deg");
  panel.dataset.settling = "";
}
function drawForm(now) {
  if (still) { shape[0] = 3; size[0] = 1; }
  else {
    var ms = Math.min(64, now - (lastFrame || now));
    spring(shape, displayed < 33 ? 1 : displayed < 66 ? 2 : 3, ms);
    spring(size, .34 + .66 * displayed / 100, ms);
  }
  if (displayed >= 66) settle();
  lastFrame = now;
  var state = shape.concat(size).join();
  if (drawn === state) return;
  drawn = state;
  var first = Math.min(2, Math.floor(shape[0])), share = shape[0] - first, a = outlines[first], b = outlines[first + 1], points = [];
  for (var ray = 0; ray < 144; ray++) {
    var reach = (a[ray % a.length] * (1 - share) + b[ray % b.length] * share) * size[0], angle = ray * Math.PI / 72;
    points.push((50 + Math.sin(angle) * reach).toFixed(2) + "% " + (50.99 - Math.cos(angle) * reach).toFixed(2) + "%");
  }
  form.style.clipPath = "polygon(" + points.join() + ")";
}
function leave(way) {
  if (boot.closed || root.dataset.introExiting) return;
  root.dataset.introExiting = way;
  exitTimer = setTimeout(function(){boot.finish(rampStart ? "cap" : "complete")}, way === "poster" ? landing : fading);
}
// The panel shrinks to the poster and the form goes where the poster's form is, if they are on the screen.
function land() {
  var hero = document.querySelector(".hero"), art = document.querySelector(".hero-art-frame");
  var place = hero && hero.getBoundingClientRect(), goal = art && art.getBoundingClientRect();
  var width = panel.offsetWidth, height = panel.offsetHeight, own = form.offsetWidth;
  if (!place || !goal || !place.width || place.top < 0 || place.top > height / 2) return leave("fade");
  var set = function(name, value) { panel.style.setProperty("--intro-" + name, value); };
  set("inset", [place.top, width - place.right, height - place.bottom, place.left].map(function(side){return side + "px"}).join(" "));
  var corner = getComputedStyle(hero).borderTopLeftRadius, radius = parseFloat(corner) || 0;
  set("corner", corner);
  // So much larger than the poster, the panel fills the window and its corners are outside.
  set("cover", [[place.left + place.width / 2, width, place.width], [place.top + place.height / 2, height, place.height]].map(function(side){return (Math.max(side[0], side[1] - side[0]) + radius) * 2 / side[2]}).join(" "));
  set("way", (goal.left + goal.width / 2 - width / 2) + "px " + (goal.top + goal.height * .5099 - height / 2 - own * .0099) + "px");
  set("scale", goal.width / own);
  leave("poster");
}
function startExit() {
  if (boot.exiting) return;
  boot.exiting = true;
  clearTimeout(watchdog);
  var hero = document.querySelector(".hero");
  if (still || !hero || !window.IntersectionObserver) return leave("fade");
  // It answers when the page is laid out anyway, so measuring there costs nothing.
  var seen = new IntersectionObserver(function(){seen.disconnect();land()});
  seen.observe(hero);
  exitTimer = setTimeout(function(){leave("fade")}, 200);
}
function render(now) {
  if (boot.closed) return;
  if (!panel || !form || !meter) {
    panel = document.querySelector(".intro-panel");
    form = document.querySelector(".intro-form");
    meter = document.querySelector(".intro-meter");
    if (form) outlines = JSON.parse(form.dataset.outlines);
  }
  if (panel && form && meter) {
    if (!rampStart && now >= capRampStart && boot.progress < 100) {
      rampStart = capRampStart;
      rampFrom = displayed;
      boot.capping = true;
      var caption = document.querySelector(".intro-caption");
      if (caption) caption.textContent = "Opening the portfolio";
      meter.setAttribute("aria-label", "Opening the portfolio");
    }
    var nextTarget = rampStart ? 100 : boot.progress;
    if (nextTarget !== target) {
      target = nextTarget;
      tweenStart = now;
      tweenFrom = displayed;
    }
    var t = Math.max(0, Math.min(1, (now - (rampStart || tweenStart)) / (rampStart ? finishTweenDuration : 210)));
    var from = rampStart ? rampFrom : tweenFrom;
    // When all is there at once, it still counts.
    var value = Math.min(from + (target - from) * t*(2-t), 100 * (now - boot.started) / ${INTRO_COUNT_MS});
    displayed = Math.max(displayed, Math.min(displayed + 8, value));
    var integer = Math.floor(displayed);
    if (boot.display !== integer) {
      var digits = String(integer).padStart(3,"0"), previous = String(boot.display).padStart(3,"0");
      ["hundreds","tens","ones"].forEach(function(place, i){if(digits[i]!==previous[i]||!boot.display)panel.style.setProperty("--intro-"+place,digits[i])});
      var length = integer>=100 ? "3" : integer>=10 ? "2" : "1";
      if(panel.dataset.digits!==length)panel.dataset.digits=length;
      boot.display = integer;
      meter.setAttribute("aria-valuenow", String(integer));
    }
    drawForm(now);
    if (integer === 100 && now - boot.started >= minimum) startExit();
  }
  requestAnimationFrame(render);
}
requestAnimationFrame(render);
var watchdog = setTimeout(function(){boot.finish("cap")}, duration);

var pending = [], scheduled = false;
function yieldUntilPaint(callback) {
  // The timer also releases work if the tab becomes hidden between frames.
  var timer = setTimeout(function(){cancelAnimationFrame(frame);callback()},250);
  var frame = requestAnimationFrame(function(){clearTimeout(timer);setTimeout(callback,0)});
}
function enqueue(id, run) {
  // Leave optional module evaluation until the page is interactive.
  if (!boot.closed && /^(search|featured)$/.test(id)) {
    window.addEventListener("portfolio-intro-finish",function(){enqueue(id,run)},{once:true});
    return;
  }
  pending.push({id:id, run:run});
  if (!scheduled) {
    scheduled = true;
    if (boot.closed || document.hidden) setTimeout(drain,0);
    else yieldUntilPaint(function(){yieldUntilPaint(drain)});
  }
}
function drain() {
  var task = pending.shift();
  if (!task) { scheduled = false; return; }
  function start() {
    task.run();
    if (document.hidden) setTimeout(drain,0);
    else yieldUntilPaint(drain);
  }
  if (/^(featured|motion|search|route:.)/.test(task.id) && window.requestIdleCallback && !document.hidden)
    requestIdleCallback(function(deadline){
      if (boot.closed || document.hidden || deadline.timeRemaining() >= 8) start();
      else {pending.push(task);yieldUntilPaint(drain);}
    },{timeout:120});
  else start();
}
boot.track=function(id,weight,label,work,timeout){if(boot.tasks[id])return;boot.tasks[id]=true;enqueue(id,function(){var started=performance.now(),settled=false;var timer=setTimeout(function(){done("timeout")},timeout||1500);function done(outcome){if(settled)return;settled=true;clearTimeout(timer);boot.completed+=weight;boot.progress=Math.min(100,boot.completed/104*100);var event={id:id,label:label,outcome:outcome,progress:boot.progress,elapsedMs:performance.now()-started,completedAt:performance.now()};boot.events.push(event);if(!boot.closed&&!boot.capping){var caption=document.querySelector(".intro-caption"),status=boot.progress===100?"Almost ready":label;if(caption&&caption.textContent!==status)caption.textContent=status;}}Promise.resolve().then(work).then(function(){done("complete")},function(){done("failed")})})};
boot.track("stats",10,"Loading portfolio data",function(){return fetch("/api/coding-stats").then(function(r){if(!r.ok)throw Error("stats unavailable");return r.arrayBuffer()})});
boot.track("github",2,"Loading portfolio data",function(){return fetch("/api/github-calendar").then(function(r){if(!r.ok)throw Error("GitHub unavailable");return r.arrayBuffer()})});
var observer=new MutationObserver(function(){if(boot.closed){observer.disconnect();return}var app=document.getElementById("portfolio-app"),n=document.querySelector(".intro-form"),skip=document.querySelector(".intro-loader-skip");if(app)app.inert=true;if(n){boot.track("shell",5,"Preparing the portfolio",function(){})}if(app&&skip)observer.disconnect()});observer.observe(document,{childList:true,subtree:true});
document.addEventListener("DOMContentLoaded",function(){boot.track("fonts",15,"Loading fonts",function(){return document.fonts.ready.then(function(){var d=getComputedStyle(document.querySelector("h1")||document.body).fontFamily,b=getComputedStyle(document.body).fontFamily;return Promise.all([document.fonts.load("600 16px "+d),document.fonts.load("400 16px "+b)])})});boot.track("hero",10,"Preparing the home page",function(){return Promise.all(Array.from(document.querySelectorAll(".hero-art-frame img")).map(function(image){return image.decode()}))});boot.track("service-worker",4,"Preparing offline access",function(){return "serviceWorker" in navigator?navigator.serviceWorker.ready:Promise.resolve()})});
document.addEventListener("keydown",function(e){if(!boot.closed&&e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();boot.finish("skip")}},true);document.addEventListener("click",function(e){if(!boot.closed&&e.target.closest&&e.target.closest(".intro-loader-skip")){e.preventDefault();boot.finish("skip")}},true);
}catch(e){delete document.documentElement.dataset.introPending}})();`;
