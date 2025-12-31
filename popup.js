document.addEventListener('DOMContentLoaded', function() {
    const DEFAULTS = {
        grain: 40,
        temperature: 4500 // Actual Kelvin
    };

    const elements = {
        enabled: document.getElementById('enabled'),
        grain: document.getElementById('grain'),
        temperature: document.getElementById('temperature'),
        grainValue: document.getElementById('grainValue'),
        tempValue: document.getElementById('tempValue'),
        resetGrain: document.getElementById('resetGrain'),
        resetTemp: document.getElementById('resetTemp')
    };

    // Helper to get actual Kelvin from slider value
    // Slider 0 -> 6500K, Slider 4500 -> 2000K
    function getKelvin() {
        return 6500 - parseInt(elements.temperature.value);
    }

    function setSliderFromKelvin(kelvin) {
        elements.temperature.value = 6500 - kelvin;
    }

    function updateDisplays() {
        elements.grainValue.textContent = `${elements.grain.value}%`;
        elements.tempValue.textContent = `${getKelvin()}K`;
    }

    function saveAndNotify() {
        const settings = {
            enabled: elements.enabled.checked,
            grain: parseInt(elements.grain.value),
            temperature: getKelvin()
        };

        chrome.storage.local.set(settings);

        chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
            if (tabs[0]) {
                chrome.tabs.sendMessage(tabs[0].id, {
                    action: "updateSettings",
                    settings: settings
                }).catch(() => {
                    chrome.scripting.executeScript({
                        target: { tabId: tabs[0].id },
                        files: ['content.js']
                    }).then(() => {
                        chrome.tabs.sendMessage(tabs[0].id, {
                            action: "updateSettings",
                            settings: settings
                        });
                    });
                });
            }
        });
    }

    // Load settings
    chrome.storage.local.get(['enabled', 'grain', 'temperature'], function(result) {
        elements.enabled.checked = result.enabled !== false;
        elements.grain.value = result.grain !== undefined ? result.grain : DEFAULTS.grain;
        const kelvin = result.temperature !== undefined ? result.temperature : DEFAULTS.temperature;
        setSliderFromKelvin(kelvin);
        updateDisplays();
        saveAndNotify();
    });

    elements.enabled.addEventListener('change', saveAndNotify);
    elements.grain.addEventListener('input', () => { updateDisplays(); saveAndNotify(); });
    elements.temperature.addEventListener('input', () => { updateDisplays(); saveAndNotify(); });
    elements.resetGrain.addEventListener('click', () => { elements.grain.value = DEFAULTS.grain; updateDisplays(); saveAndNotify(); });
    elements.resetTemp.addEventListener('click', () => { setSliderFromKelvin(DEFAULTS.temperature); updateDisplays(); saveAndNotify(); });
});
