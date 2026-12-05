// Shared by the server layout (head script) and the client preloader.
// Deliberately not a "use client" module, so the layout gets real values.

export const PRELOADER_KEY = "rf-portfolio-preloader-seen";

/** If the app never takes over (e.g. a script error), unlock the page anyway. */
const FAILSAFE_MS = 12_000;

/**
 * Inline <head> script, runs before first paint:
 * - adds the `js` class (scroll-reveal starting states depend on it)
 * - sets <html data-preloader> to "show" on a tab's first visit, else "seen"
 * - arms a failsafe that unlocks the page if the preloader never finishes
 */
export const preloaderHeadScript = `(function(){var d=document.documentElement,s='seen';d.classList.add('js');try{if(!sessionStorage.getItem('${PRELOADER_KEY}'))s='show'}catch(e){}d.setAttribute('data-preloader',s);if(s==='show')setTimeout(function(){if(d.getAttribute('data-preloader')==='show')d.setAttribute('data-preloader','seen')},${FAILSAFE_MS})})();`;
