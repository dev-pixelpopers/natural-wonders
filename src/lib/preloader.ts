/** sessionStorage key: set once the preloader has played, so later full page loads in the same visit skip it. */
export const PRELOADER_SEEN_KEY = "nw-preloader-seen";

/**
 * Runs in <head> before first paint (root layout): marks <html data-preloader-seen> when the preloader
 * already played this visit, and globals.css hides [data-preloader] under it, so a repeat load never
 * flashes the cover. PreloaderGate then unmounts it.
 */
export const PRELOADER_SEEN_SCRIPT = `try{if(sessionStorage.getItem(${JSON.stringify(PRELOADER_SEEN_KEY)}))document.documentElement.setAttribute("data-preloader-seen","")}catch(e){}`;
