import {
    getBoxShadowString,
    LOCATION,
    SliderKey,
    sliderKeys,
    SpinnerAnimation,
    spinnerAnimationKeys,
    SpinnerAnimationName,
    SpinnerSliders
} from '../common';

window.map = null;

let spinnerOptions = {
    lines: 12,
    length: 7,
    width: 5,
    radius: 10,
    corners: 1,
    speed: 1,
    color: '#969696',
    fadeColor: 'transparent',
    zIndex: 'unset',
    animation: 'spinner-line-fade-default',
    direction: 1
};

let boxShadowOptions = {
    blur: '',
    x: '',
    y: '',
    color: '',
    opacity: ''
};

async function main() {
    await ymaps3.ready;

    class SettingsContainerClass extends ymaps3.YMapComplexEntity<{spinner: any}> {
        private _element!: HTMLDivElement;
        private _spinner
        private _detachDom!: () => void;
    
        constructor(props: any) {
            super(props);
            this._element = this._createElement();
            this._spinner = props.spinner
        }
    
        _createElement(): HTMLDivElement {
            const wrapper = document.createElement('div');
            const filterButton = this.createFilterButton();
            const container = this.createSettingsContainer();
            wrapper.appendChild(filterButton);
            wrapper.appendChild(container);
            return wrapper;
        }
    
        private createFilterButton(): HTMLButtonElement {
            const button = document.createElement('button');
            button.className = 'filter-button custom-button';
            button.addEventListener('click', this.toggleContainer);
            return button;
        }
    
        private createSettingsContainer(): HTMLDivElement {
            const container = document.createElement('div');
            container.className = 'container';
    
            const header = this.createHeader();
            const colorSettings = this.createColorSettings();
            const slidersDiv = this.createSliders();
            const animationsDiv = this.createAnimations();
            const directionPicker = this.createDirectionPicker();
    
            container.append(
                header,
                colorSettings,
                slidersDiv,
                document.createElement('hr'),
                animationsDiv,
                document.createElement('hr'),
                directionPicker
            );
    
            return container;
        }
    
        private createHeader(): HTMLDivElement {
            const header = document.createElement('div');
            header.className = 'settings-header';
            header.innerHTML = `<div class="settings-header-title">Settings</div>`;
    
            const closeButton = document.createElement('button');
            closeButton.className = 'close-button custom-button';
            closeButton.addEventListener('click', this.toggleContainer);
            header.appendChild(closeButton);
    
            return header;
        }
    
        private createColorSettings(): HTMLDivElement {
            const colorContainer = document.createElement('div');
            colorContainer.className = 'color-settings';
    
            // Primary Color
            colorContainer.appendChild(this.createColorInput('color', spinnerOptions.color, 'primary color'));
            // Fade Color
            colorContainer.appendChild(this.createColorInput('fadeColor', spinnerOptions.fadeColor, 'fade color'));
            // Shadow Settings
            colorContainer.appendChild(this.createShadowSettings());
    
            return colorContainer;
        }
    
        private createShadowSettings(): HTMLDivElement {
            const shadowContainer = document.createElement('div');
            shadowContainer.className = 'setting-block';
            shadowContainer.addEventListener('click', this.toggleShadowPopup);
    
            const shadowPreview = document.createElement('div');
            shadowPreview.className = 'shadow-preview';
    
            const shadowLabel = document.createElement('label');
            shadowLabel.innerText = 'shadow';
    
            const shadowPopup = this.createShadowPopup();
            shadowContainer.append(shadowPreview, shadowLabel, shadowPopup);
    
            return shadowContainer;
        }
    
        private toggleShadowPopup(event: Event) {
            event.stopPropagation();
            const popup: HTMLElement = document.querySelector('.shadow-popup');
            popup.style.display = popup.style.display === 'block' ? 'none' : 'block';
        }
    
        private createShadowPopup(): HTMLDivElement {
            const shadowPopup = document.createElement('div');
            shadowPopup.className = 'shadow-popup';
            shadowPopup.addEventListener('click', (event) => event.stopPropagation());
    
            const hexWrapper = this.createHexInput();
            const blurWrapper = this.createShadowSettingWrapper('blur', 'blur', 'px', 'input-container mb-12');
            const xWrapper = this.createShadowSettingWrapper('x', 'X', 'px', 'input-container mb-4');
            const yWrapper = this.createShadowSettingWrapper('y', 'Y', 'px', 'input-container');
    
            shadowPopup.append(hexWrapper, blurWrapper, xWrapper, yWrapper);
    
            return shadowPopup;
        }
    
        private createHexInput(): HTMLDivElement {
            const hexWrapper = document.createElement('div');
            hexWrapper.className = 'shadow-wrapper';
    
            const hexInput = document.createElement('input');
            hexInput.type = 'text';
            hexInput.className = 'color-input';
            hexInput.placeholder = '#RRGGBB';
            hexInput.value = boxShadowOptions.color;
            hexInput.addEventListener('input', (event) => {
                boxShadowOptions.color = (event.target as HTMLInputElement).value;
                this.updateSpinnerShadow();
            });
    
            hexWrapper.appendChild(hexInput);
    
            const percentWrapper = this.createPercentInput();
            hexWrapper.appendChild(percentWrapper);
    
            return hexWrapper;
        }
    
        private createPercentInput(): HTMLDivElement {
            const percentWrapper = document.createElement('div');
            percentWrapper.className = 'percent-wrapper';
    
            const percentInput = document.createElement('input');
            percentInput.name = 'opacity';
            percentInput.type = 'number';
            percentInput.min = '0';
            percentInput.max = '100';
            percentInput.placeholder = '0';
            percentInput.id = 'percent-input';
            percentInput.value = boxShadowOptions.opacity;
            percentInput.addEventListener('input', (event) => {
                boxShadowOptions.opacity = (event.target as HTMLInputElement).value;
                this.updateSpinnerShadow();
            });
    
            const percentSuffix = document.createElement('span');
            percentSuffix.className = 'suffix';
            percentSuffix.innerText = '%';
    
            percentWrapper.append(percentInput, percentSuffix);
            return percentWrapper;
        }
    
        private createShadowSettingWrapper(
            key: keyof typeof boxShadowOptions,
            placeholder: string,
            suffixText: string,
            className: string
        ): HTMLDivElement {
            const wrapper = document.createElement('div');
            wrapper.className = className;
    
            const inputElement = document.createElement('input');
            inputElement.type = 'number';
            inputElement.placeholder = placeholder;
            inputElement.className = 'shadow-setting-input';
            inputElement.value = boxShadowOptions[key];
            inputElement.addEventListener('input', (event) => {
                boxShadowOptions[key] = (event.target as HTMLInputElement).value;
                this.updateSpinnerShadow();
            });
    
            const suffixElement = document.createElement('span');
            suffixElement.className = 'suffix';
            suffixElement.innerText = suffixText;
    
            wrapper.append(inputElement, suffixElement);
            return wrapper;
        }
    
        private createColorInput(name: string, value: string, labelText: string): HTMLDivElement {
            const colorBlock = document.createElement('div');
            colorBlock.className = 'setting-block';
    
            const input = document.createElement('input');
            input.type = 'color';
            input.id = name;
            input.name = name;
            input.value = value;
            input.addEventListener('input', this.handleColorChange);
    
            const label = document.createElement('label');
            label.htmlFor = name;
            label.textContent = labelText;
    
            colorBlock.append(input, label);
            return colorBlock;
        }
    
        private createSliders(): HTMLDivElement {
            const slidersDiv = document.createElement('div');
            slidersDiv.className = 'sliders';
    
            sliderKeys.forEach((key) => {
                const sliderContainer = this.createSlider(key);
                slidersDiv.appendChild(sliderContainer);
            });
    
            return slidersDiv;
        }
    
        private createSlider(key: SliderKey): HTMLDivElement {
            const currentValue = spinnerOptions[key];
            const sliderObject = SpinnerSliders[key];
            const progress = this.calculateProgress(currentValue, sliderObject);
            const background = `linear-gradient(to right, #122DB2 ${progress}%, #F5F6F7 ${progress}%)`;
    
            const sliderContainer = document.createElement('div');
            sliderContainer.className = 'slider-container';
    
            const label = document.createElement('label');
            label.className = 'slider-name';
            label.textContent = SpinnerSliders[key].name;
    
            const input = document.createElement('input');
            input.id = `slider-${key}`
            input.type = 'range';
            input.min = sliderObject.min.toString();
            input.max = sliderObject.max.toString();
            input.step = sliderObject.step.toString();
            input.className = 'slider';
            input.name = key;
            input.value = currentValue.toString();
            input.style.background = background;
            input.addEventListener('input', this.onSliderChange);
    
            sliderContainer.append(label, input);
            return sliderContainer;
        }
    
        private calculateProgress(currentValue: number, sliderObject: any): number {
            return ((currentValue - sliderObject.min) / (sliderObject.max - sliderObject.min)) * 100;
        }
    
        private createAnimations(): HTMLDivElement {
            const animationsDiv = document.createElement('div');
            animationsDiv.className = 'animations';
    
            spinnerAnimationKeys.forEach((key) => {
                const animationOption = this.createAnimationOption(key);
                animationsDiv.appendChild(animationOption);
            });
    
            return animationsDiv;
        }
    
        private createAnimationOption(key: SpinnerAnimationName): HTMLDivElement {
            const animationOption = document.createElement('div');
            animationOption.className = 'animations-option';
    
            const input = document.createElement('input');
            input.type = 'radio';
            input.name = 'spinner-animation';
            input.value = SpinnerAnimation[key];
            input.id = key;
            input.checked = key === 'default';
    
            const label = document.createElement('label');
            label.htmlFor = key;
            label.textContent = key;
    
            animationOption.append(input, label);
            input.addEventListener('change', this.handleAnimationUpdate);
            return animationOption;
        }
    
        private createDirectionPicker(): HTMLDivElement {
            const directionPicker = document.createElement('div');
            directionPicker.className = 'direction-picker';
    
            const directionInput = document.createElement('input');
            directionInput.type = 'checkbox';
            directionInput.id = 'spin-direction';
            directionInput.checked = true;
            directionInput.addEventListener('change', this.handleSpinDirectionUpdate);
    
            const directionLabel = document.createElement('label');
            directionLabel.htmlFor = 'spin-direction';
            directionLabel.textContent = 'Clockwise direction';
    
            directionPicker.append(directionInput, directionLabel);
            return directionPicker;
        }
    
        private toggleContainer() {
            const container: HTMLElement = document.querySelector('.container');
            container.style.display = container.style.display === 'none' ? 'block' : 'none';
        }
    
        private updateSpinnerShadow() {
            const shadow = getBoxShadowString(boxShadowOptions);
            this._spinner.update({shadow});
        }
    
        // Method for attaching the control to the map
        _onAttach() {
            this._detachDom = ymaps3.useDomContext(this, this._element, this._element);
        }
    
        // Method for detaching control from the map
        _onDetach() {
            this._detachDom();
            this._detachDom = undefined;
            this._element = undefined;
        }
    
        // Event handlers
        private onSliderChange = (event: Event) => {
            const target = event.target as HTMLInputElement;
            this._spinner.update({[target.name as SliderKey]: +target.value});
    
            const slider = document.getElementById(`slider-${target.name}`);
            const currentValue = +target.value;
            const sliderObject = SpinnerSliders[target.name as SliderKey];
            const progress = this.calculateProgress(currentValue, sliderObject);
            slider.style.background = `linear-gradient(to right, #122DB2 ${progress}%, #F5F6F7 ${progress}%)`;
        };
    
        private handleAnimationUpdate = (event: Event) => {
            const target = event.target as HTMLInputElement;
            this._spinner.update({animation: target.value});
        };
    
        private handleSpinDirectionUpdate = (event: Event) => {
            const target = event.target as HTMLInputElement;
            this._spinner.update({direction: target.checked ? 1 : -1});
        };
    
        private handleColorChange = (event: Event) => {
            const target = event.target as HTMLInputElement;
            const targetName = target.name as 'shadowColor' | 'color' | 'fadeColor'
            if (targetName === 'shadowColor') {
                boxShadowOptions.color = target.value;
            } else {
                this._spinner.update({[targetName]: target.value});
            }
        };
    }

    async function initializeMap() {
        const {YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapControls, YMapControl} = ymaps3;
        const {YMapSpinner} = await ymaps3.import('ymaps3-spinner');
    
        const appElement = document.getElementById('app');
        window.map = new YMap(appElement, {location: LOCATION});
        window.map.addChild(new YMapDefaultSchemeLayer({}));
        window.map.addChild(new YMapDefaultFeaturesLayer({}));
    
        
        // Create spinner control
        const spinnerControl = new YMapControls({position: "left"});
        let spinner = new YMapSpinner(spinnerOptions)
        spinnerControl.addChild(spinner);
        window.map.addChild(spinnerControl);
    
        // Create settings container
        const settingsControls = new YMapControls({position: 'top right'});
        const control = new YMapControl({});
        const settingsContainer = new SettingsContainerClass({spinner});
        control.addChild(settingsContainer);
        settingsControls.addChild(control);
        window.map.addChild(settingsControls);
    }
    
    function initializeEventListeners() {
        window.addEventListener('resize', handleResize);
        document.addEventListener('click', closeShadowPopup);
    }
    
    function closeShadowPopup() {
        const popup: HTMLElement = document.querySelector('.shadow-popup');
        if (popup) {
            popup.style.display = 'none';
        }
    }
    
    function handleResize() {
        const container: HTMLElement = document.querySelector('.container');
        if (container) {
            container.style.display = window.innerWidth > 400 ? 'block' : 'none'; // Always show on wider screens
        }
    }
    
    initializeMap();
    initializeEventListeners();
    handleResize(); // Initial check for mobile view
}

// Initialize the application
main();
