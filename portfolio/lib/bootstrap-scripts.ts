import { INTRO_DURATION_MS, INTRO_MINIMUM_MS } from "./preload-manager";

export const themeBootstrapScript = `(function(){if(typeof window!=="undefined"){window.addEventListener("unhandledrejection",function(e){var r=e&&e.reason;var m=(r&&(r.message||r.name||String(r)))||"";if(m.indexOf("Transition was skipped")!==-1||m.indexOf("skipTransition")!==-1||(r&&r.name==="AbortError")){e.preventDefault();if(typeof e.stopImmediatePropagation==="function")e.stopImmediatePropagation();}},true);}var r=document.documentElement;var key="portfolio-color-palette";var roles=["primary","on-primary","primary-container","on-primary-container","secondary","on-secondary","secondary-container","on-secondary-container","tertiary","on-tertiary","tertiary-container","on-tertiary-container","error","on-error","error-container","on-error-container","background","on-background","surface","on-surface","surface-variant","on-surface-variant","surface-container-lowest","surface-container-low","surface-container","surface-container-high","surface-container-highest","surface-dim","surface-bright","outline","outline-variant","inverse-surface","inverse-on-surface","inverse-primary","surface-tint","shadow","scrim"];try{var p=localStorage.getItem("portfolio-theme");if(!["light","dark","system"].includes(p))p="system";r.dataset.preference=p;r.dataset.theme=p==="system"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):p}catch(e){r.dataset.theme=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}r.dataset.colorPalette="default";try{var c=JSON.parse(localStorage.getItem(key)||"null");var m=r.dataset.theme==="dark"?"dark":"light";var x=c&&c[m];var validRecord=c&&/^#[0-9a-f]{6}$/i.test(c.seed)&&(!c.mode||c.mode==="seed")&&x&&roles.every(function(k){return /^#[0-9a-f]{6}$/i.test(x[k]||"")});if(c&&c.mode==="default"){r.dataset.colorPalette="default";delete r.dataset.colorSeed;delete r.dataset.colorSource}else if(validRecord){roles.forEach(function(k){r.style.setProperty("--color-"+k,x[k])});r.style.setProperty("--color-seed",c.seed.toUpperCase());r.dataset.colorSeed=c.seed.toUpperCase();r.dataset.colorSource="user";r.dataset.colorPalette="seed"}else if(c){localStorage.removeItem(key);localStorage.removeItem("portfolio-color-seed")}}catch(e){try{localStorage.removeItem(key)}catch(_){}}})();`;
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
function syncIntroVisibility(){root.toggleAttribute("data-intro-paused",document.hidden)}
document.addEventListener("visibilitychange",syncIntroVisibility);
syncIntroVisibility();
boot.routeUrls={};boot.routesDone={};boot.routeWaiters={};boot.observeRoute=function(path){return new Promise(function(resolve){if(boot.routesDone[path])resolve();else(boot.routeWaiters[path]||(boot.routeWaiters[path]=[])).push(resolve)})};
var nativeFetch=window.fetch;window.fetch=function(input,init){try{var raw=String(input&&input.url||input);if(raw.indexOf("_rsc=")!==-1){var url=new URL(raw,location.href),headers=new Headers(init&&init.headers||input&&input.headers||{}),segment=headers.get("next-router-segment-prefetch");if(url.origin===location.origin&&url.searchParams.has("_rsc")&&headers.get("rsc")==="1"&&segment!=="/_tree"&&segment!=="/_index")boot.routeUrls[url.href]=url.pathname}}catch(_){}return nativeFetch.apply(this,arguments)};var wrappedFetch=window.fetch;
try{var resourceObserver=new PerformanceObserver(function(list){list.getEntries().forEach(function(entry){var path=boot.routeUrls[entry.name];if(path&&!boot.routesDone[path]){boot.routesDone[path]=true;(boot.routeWaiters[path]||[]).forEach(function(resolve){resolve()});delete boot.routeWaiters[path]}})});resourceObserver.observe({type:"resource",buffered:true})}catch(_){}setTimeout(function(){if(resourceObserver)resourceObserver.disconnect();if(window.fetch===wrappedFetch)window.fetch=nativeFetch},6000);
boot.finish=function(reason){if(boot.closed)return;boot.closed=true;boot.reason=reason;clearTimeout(watchdog);clearTimeout(prepareTimer);clearTimeout(exitTimer);try{sessionStorage.setItem("meet-portfolio-intro-seen-v4","true")}catch(_){}delete root.dataset.introPending;delete root.dataset.introExiting;delete root.dataset.introPaused;document.removeEventListener("visibilitychange",syncIntroVisibility);root.style.removeProperty("--intro-dx");root.style.removeProperty("--intro-dy");var app=document.getElementById("portfolio-app");if(app)app.inert=false;var main=document.getElementById("main-content");if(main)main.focus({preventScroll:true});window.dispatchEvent(new Event("portfolio-intro-finish"))};
// The presentation has a single writer. Settled work changes only the target.
var number, fill, meter, displayed = 0, rampStart = 0, rampFrom = 0;
var tweenStart = 0, tweenFrom = 0, target = 0;
var duration = ${INTRO_DURATION_MS};
var minimum = ${INTRO_MINIMUM_MS};
var exitDuration = 140;
var finishTweenDuration = 250;
var capRampStart = boot.started + duration - exitDuration - finishTweenDuration - 35;
var exitTimer, handoffPrepared = false;
function prepareHandoff() {
  if (!boot.closed && !handoffPrepared) {
    handoffPrepared = true;
    observeHandoff();
  }
}
function startExit() {
  if (boot.exiting) return;
  prepareHandoff();
  boot.exiting = true;
  root.dataset.introExiting = "true";
  exitTimer = setTimeout(function(){boot.finish(rampStart ? "cap" : "complete")}, exitDuration);
}
function render(now) {
  if (boot.closed) return;
  if (!number || !fill || !meter) {
    number = document.querySelector(".intro-loader-number");
    fill = document.querySelector(".intro-loader-bar-fill");
    meter = document.querySelector(".intro-loader-bar-track");
  }
  if (number && number.children.length === 3 && fill && meter) {
    if (!rampStart && now >= capRampStart && boot.progress < 100) {
      rampStart = capRampStart;
      rampFrom = displayed;
      boot.capping = true;
      var caption = document.querySelector(".intro-loader-caption");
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
    var value = from + (target - from) * t*(2-t);
    displayed = Math.max(displayed, Math.min(displayed + 8, value));
    var integer = Math.floor(displayed);
    if (boot.display !== integer) {
      var digits = String(integer).padStart(3,"0"), previous = String(boot.display).padStart(3,"0");
      for(var i=0;i<3;i++)if(digits[i]!==previous[i])number.children[i].style.setProperty("--intro-digit",digits[i]);
      var length = integer>=100 ? "3" : integer>=10 ? "2" : "1";
      if(number.dataset.digits!==length)number.dataset.digits=length;
      boot.display = integer;
      meter.setAttribute("aria-valuenow", String(integer));
      fill.style.transform = "scaleX(" + integer / 100 + ")";
    }
    if (integer === 100 && now - boot.started >= minimum) startExit();
  }
  if (!boot.exiting) requestAnimationFrame(render);
}
requestAnimationFrame(render);
// Defer the handoff geometry until the intro has had time to animate.
var prepareTimer = setTimeout(prepareHandoff, 1000);
var watchdog = setTimeout(function(){boot.finish(boot.exiting && !rampStart ? "complete" : "cap")}, duration);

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
boot.track=function(id,weight,label,work,timeout){if(boot.tasks[id])return;boot.tasks[id]=true;enqueue(id,function(){var started=performance.now(),settled=false;var timer=setTimeout(function(){done("timeout")},timeout||1500);function done(outcome){if(settled)return;settled=true;clearTimeout(timer);boot.completed+=weight;boot.progress=Math.min(100,boot.completed/104*100);var event={id:id,label:label,outcome:outcome,progress:boot.progress,elapsedMs:performance.now()-started,completedAt:performance.now()};boot.events.push(event);if(!boot.closed&&!boot.capping){var caption=document.querySelector(".intro-loader-caption"),status=boot.progress===100?"Almost ready":label;if(caption&&caption.textContent!==status)caption.textContent=status;}}Promise.resolve().then(work).then(function(){done("complete")},function(){done("failed")})})};
boot.track("stats",10,"Loading portfolio data",function(){return fetch("/api/coding-stats").then(function(r){if(!r.ok)throw Error("stats unavailable");return r.arrayBuffer()})});
boot.track("github",2,"Loading portfolio data",function(){return fetch("/api/github-calendar").then(function(r){if(!r.ok)throw Error("GitHub unavailable");return r.arrayBuffer()})});
// IntersectionObserver supplies geometry after layout without forcing a synchronous layout read.
function observeHandoff() {
  var artwork = document.querySelector(".intro-loader-lanyard-wrapper");
  var hero = document.querySelector(".hero-art-frame");
  if (!artwork || !hero || boot.closed || !window.IntersectionObserver) return;
  var centers = new Map();
  var geometry = new IntersectionObserver(function(entries) {
    if (boot.closed) { geometry.disconnect(); return; }
    entries.forEach(function(entry) {
      var rect = entry.boundingClientRect;
      centers.set(entry.target, [rect.x + rect.width/2, rect.y + rect.height/2]);
    });
    if (centers.size === 2) {
      var from = centers.get(artwork), to = centers.get(hero);
      // The document root owns early bootstrap styles and already opts into hydration differences.
      // Inherited variables keep the server-rendered artwork wrapper unchanged.
      root.style.setProperty("--intro-dx", (to[0]-from[0]) + "px");
      root.style.setProperty("--intro-dy", (to[1]-from[1]) + "px");
      geometry.disconnect();
    }
  });
  geometry.observe(artwork);
  geometry.observe(hero);
}
var observer=new MutationObserver(function(){if(boot.closed){observer.disconnect();return}var app=document.getElementById("portfolio-app"),n=document.querySelector(".intro-loader-number"),skip=document.querySelector(".intro-loader-skip");if(app)app.inert=true;if(n){boot.track("shell",5,"Preparing the portfolio",function(){})}if(app&&skip)observer.disconnect()});observer.observe(document,{childList:true,subtree:true});
document.addEventListener("DOMContentLoaded",function(){boot.track("fonts",15,"Loading fonts",function(){return document.fonts.ready.then(function(){var d=getComputedStyle(document.querySelector("h1")||document.body).fontFamily,b=getComputedStyle(document.body).fontFamily;return Promise.all([document.fonts.load("600 16px "+d),document.fonts.load("400 16px "+b)])})});boot.track("hero",10,"Preparing the home page",function(){return Promise.all(Array.from(document.querySelectorAll(".hero-art-frame img")).map(function(image){return image.decode()}))});boot.track("service-worker",4,"Preparing offline access",function(){return "serviceWorker" in navigator?navigator.serviceWorker.ready:Promise.resolve()})});
document.addEventListener("keydown",function(e){if(!boot.closed&&e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();boot.finish("skip")}},true);document.addEventListener("click",function(e){if(!boot.closed&&e.target.closest&&e.target.closest(".intro-loader-skip")){e.preventDefault();boot.finish("skip")}},true);
}catch(e){delete document.documentElement.dataset.introPending}})();`;
