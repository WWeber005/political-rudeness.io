async function initializePlotSelector(container) {
    const configUrl = new URL(
        container.dataset.configUrl,
        window.location.href
    );

    const dropdownContainer = container.querySelector('.plot-dropdowns');
    const iframe = container.querySelector('.plot-frame');

    try {
        const response = await fetch(configUrl);

        if (!response.ok) {
            throw new Error(`Could not load configuration: ${response.status}`);
        }

        const config = await response.json();

        const selects = [];

        config.dropdowns.forEach(dropdown => {
            const wrapper = document.createElement('div');

            const label = document.createElement('label');
            label.textContent = dropdown.label + ': ';

            const select = document.createElement('select');

            dropdown.options.forEach((option, index) => {
                const element = document.createElement('option');
                element.value = index;
                element.textContent = option.label;
                select.appendChild(element);
            });

            label.htmlFor = dropdown.id;
            select.id = dropdown.id;

            wrapper.appendChild(label);
            wrapper.appendChild(select);
            dropdownContainer.appendChild(wrapper);

            selects.push(select);
            select.addEventListener('change', updatePlot);
        });

        function updatePlot() {
            const indices = selects.map(select => select.selectedIndex);
            const key = indices.join('_');

            const filename = config.plots[key];

            if (!filename) {
                console.error(`No plot found for combination: ${key}`);
                return;
            }

            iframe.src = new URL(filename, configUrl).href;
        }

        updatePlot();

    } catch (error) {
        console.error('Plot selector initialization failed:', error);
        container.textContent = 'Unable to load the interactive plot.';
    }
}

document.querySelectorAll('.plot-container').forEach(
    initializePlotSelector
);
