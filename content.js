(function() {
    const OVERLAY_ID = 'paper-mode-overlay';
    const FILTER_ID = 'paper-noise-filter';
    const TEMP_OVERLAY_ID = 'paper-mode-temp-overlay';

    function injectFilter() {
        if (document.getElementById(FILTER_ID)) return;
        const svgNS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(svgNS, "svg");
        svg.setAttribute("style", "display:none; position:absolute; width:0; height:0;");
        const filter = document.createElementNS(svgNS, "filter");
        filter.setAttribute("id", FILTER_ID);
        const feTurbulence = document.createElementNS(svgNS, "feTurbulence");
        feTurbulence.setAttribute("type", "fractalNoise");
        feTurbulence.setAttribute("baseFrequency", "0.95");
        feTurbulence.setAttribute("numOctaves", "4");
        feTurbulence.setAttribute("stitchTiles", "stitch");
        
        // Ensure monotonous (grayscale) texture
        const feColorMatrix = document.createElementNS(svgNS, "feColorMatrix");
        feColorMatrix.setAttribute("type", "saturate");
        feColorMatrix.setAttribute("values", "0");
        
        filter.appendChild(feTurbulence);
        filter.appendChild(feColorMatrix);
        svg.appendChild(filter);
        (document.body || document.documentElement).appendChild(svg);
    }

    function injectOverlays() {
        if (!document.getElementById(OVERLAY_ID)) {
            const overlay = document.createElement('div');
            overlay.id = OVERLAY_ID;
            overlay.style.cssText = "position:fixed!important;top:0!important;left:0!important;width:100vw!important;height:100vh!important;pointer-events:none!important;z-index:2147483647!important;mix-blend-mode:multiply!important;display:none;transition:opacity 0.2s ease;";
            const texture = document.createElement('div');
            texture.style.cssText = `width:100%!important;height:100%!important;filter:url(#${FILTER_ID})!important;`;
            overlay.appendChild(texture);
            (document.body || document.documentElement).appendChild(overlay);
        }
        if (!document.getElementById(TEMP_OVERLAY_ID)) {
            const tempOverlay = document.createElement('div');
            tempOverlay.id = TEMP_OVERLAY_ID;
            tempOverlay.style.cssText = "position:fixed!important;top:0!important;left:0!important;width:100vw!important;height:100vh!important;pointer-events:none!important;z-index:2147483646!important;display:none;transition:background-color 0.2s ease;";
            (document.body || document.documentElement).appendChild(tempOverlay);
        }
    }

    function kelvinToRGB(kelvin) {
        let temp = kelvin / 100;
        let r, g, b;
        if (temp <= 66) {
            r = 255;
            g = 99.4708025861 * Math.log(temp) - 161.1195681661;
            if (temp <= 19) b = 0;
            else b = 138.5177312231 * Math.log(temp - 10) - 305.0447927307;
        } else {
            r = 329.698727446 * Math.pow(temp - 60, -0.1332047592);
            g = 288.1221695283 * Math.pow(temp - 60, -0.0755148492);
            b = 255;
        }
        return { r: Math.min(255, Math.max(0, r)), g: Math.min(255, Math.max(0, g)), b: Math.min(255, Math.max(0, b)) };
    }

    function updateSettings(settings) {
        injectFilter();
        injectOverlays();
        const overlay = document.getElementById(OVERLAY_ID);
        const tempOverlay = document.getElementById(TEMP_OVERLAY_ID);
        if (!overlay || !tempOverlay) return;

        const { enabled, grain, temperature } = settings;
        if (enabled) {
            overlay.style.display = 'block';
            overlay.style.opacity = grain / 100;
            
            tempOverlay.style.display = 'block';
            const rgb = kelvinToRGB(temperature);
            // Apply temperature to the page via a separate overlay
            // Lower Kelvin = warmer = more orange/red
            const alpha = 0.15; 
            tempOverlay.style.backgroundColor = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
            document.documentElement.style.filter = "contrast(0.98) brightness(1.02)";
        } else {
            overlay.style.display = 'none';
            tempOverlay.style.display = 'none';
            document.documentElement.style.filter = '';
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            chrome.storage.local.get(['enabled', 'grain', 'temperature'], updateSettings);
        });
    } else {
        chrome.storage.local.get(['enabled', 'grain', 'temperature'], updateSettings);
    }

    chrome.runtime.onMessage.addListener((request) => {
        if (request.action === "updateSettings") updateSettings(request.settings);
    });
})();
