import {
    getBoxShadowString,
    LOCATION,
    SliderKey,
    sliderKeys,
    SpinnerAnimation,
    spinnerAnimationKeys,
    SpinnerSliders
} from '../common';

// Global variables to hold map and spinner references
window.map = null;

// Main function to initialize the application
main();

async function main() {
    // Import necessary Yandex components and wait for Yandex API readiness
    const [ymaps3Vue] = await Promise.all([ymaps3.import('@yandex/ymaps3-vuefy'), ymaps3.ready]);

    // Bind Yandex components to Vue
    const vuefy = ymaps3Vue.vuefy.bindTo(Vue);
    const {YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapControls, YMapControl} = vuefy.module(ymaps3);
    const {YMapSpinner} = vuefy.module(await ymaps3.import('@yandex/ymaps3-spinner'));

    // Create a Vue application
    const app = Vue.createApp({
        components: {
            YMap,
            YMapDefaultSchemeLayer,
            YMapDefaultFeaturesLayer,
            YMapControls,
            YMapControl,
            YMapSpinner
        },
        setup() {
            // References for map and spinner components
            interface Ref {
                entity?: any; // Replace 'any' with the actual type of the map entity if known
            }

            const refMap = (ref: Ref) => {
                window.map = ref?.entity; // Store the map entity in the global variable
            };

            // Reactive state variables
            const isContainerOpen = Vue.ref(false); // To track if the settings container is open
            const isMobile = Vue.ref(false); // To track if the view is mobile
            const spinnerAnimation = Vue.ref('spinner-line-fade-default'); // Default spinner animation
            const spinDirection = Vue.ref(1); // Default spin direction (1 for clockwise)

            // Options for the spinner configuration
            const spinnerOptions = Vue.ref({
                lines: 12,
                length: 7,
                width: 5,
                radius: 10,
                corners: 1,
                speed: 1,
                color: '#969696',
                fadeColor: 'transparent',
                zIndex: 'unset'
            });
            const boxShadowOptions = Vue.ref({
                blur: '',
                x: '',
                y: '',
                color: '',
                opacity: ''
            });

            // Computed property for slider backgrounds based on spinner options
            const backgrounds = Vue.computed(() => {
                let response = {
                    lines: '',
                    length: '',
                    width: '',
                    radius: '',
                    corners: '',
                    speed: ''
                };

                // Calculate background gradients for each slider based on current values
                sliderKeys.forEach((key) => {
                    const currentValue = spinnerOptions.value[key];
                    const sliderObject = SpinnerSliders[key];
                    const progress =
                        ((currentValue - +sliderObject.min) / (+sliderObject.max - +sliderObject.min)) * 100;
                    response[key] = `linear-gradient(to right, #122DB2 ${progress}%, #F5F6F7 ${progress}%)`;
                });

                return response;
            });

            // Event handler for slider value changes
            const onSliderChange = (event: Event) => {
                const target = event.target as HTMLInputElement; // Cast event.target to HTMLInputElement
                const key = target.name; // Get the name of the slider
                spinnerOptions.value[key as SliderKey] = +target.value; // Update spinner option based on slider value
            };

            // Event handler for animation selection change
            const handleAnimationUpdate = (event: Event) => {
                const target = event.target as HTMLInputElement;
                spinnerAnimation.value = target.value;
            };

            // Event handler to toggle spin direction
            const handleSpinDirectionUpdate = () => {
                spinDirection.value = spinDirection.value > 0 ? -1 : 1;
            };

            const boxShadowString = Vue.computed(() => {
                return getBoxShadowString(boxShadowOptions.value);
            });

            // Toggle the visibility of the settings container
            const toggleContainer = () => {
                if (window.innerWidth < 400) {
                    isContainerOpen.value = !isContainerOpen.value; // Toggle only on mobile
                }
            };

            // Handle window resize events
            const handleResize = () => {
                if (window.innerWidth > 400) {
                    isContainerOpen.value = true; // Always show on wider screens
                    isMobile.value = false; // Not mobile
                } else {
                    isContainerOpen.value = false; // Hide on narrow screens
                    isMobile.value = true; // Mobile view
                }
            };

            const openPopup = (event: MouseEvent) => {
                event.stopPropagation();
                const popup: HTMLElement = document.querySelector('.shadow-popup');
                const popupDisplay = popup.style.display;
                if (!popupDisplay || popupDisplay === 'none') {
                    popup.style.display = 'block';
                } else {
                    popup.style.display = 'none';
                }
            };

            const handleColorChange = (event: InputEvent) => {
                const element = event.target as HTMLInputElement;
                spinnerOptions.value[element.name as 'color' | 'fadeColor'] = element.value;
            };

            const handleShadowColorInput = (event: InputEvent) => {
                const element = event.target as HTMLInputElement;
                boxShadowOptions.value.color = element.value;
            };

            const handleShadowSetting = (event: InputEvent) => {
                const element = event.target as HTMLInputElement;
                boxShadowOptions.value[element.name as 'opacity' | 'blur' | 'x' | 'y'] = element.value;
            };

            const closePopup = () => {
                const popup: HTMLElement = document.querySelector('.shadow-popup');
                if (popup) {
                    popup.style.display = 'none';
                }
            };

            // Lifecycle hooks for mounting and unmounting the component
            Vue.onMounted(() => {
                window.addEventListener('resize', handleResize); // Add resize event listener
                isMobile.value = window.innerWidth < 400; // Initialize mobile state
                document.addEventListener('click', () => {
                    closePopup();
                });
            });

            Vue.onUnmounted(() => {
                window.removeEventListener('resize', handleResize); // Clean up event listener
            });

            // Return reactive properties and methods to the template
            return {
                LOCATION,
                refMap,
                isContainerOpen,
                isMobile,
                spinnerAnimation,
                spinDirection,
                spinnerOptions,
                boxShadowOptions,
                backgrounds,
                onSliderChange,
                handleAnimationUpdate,
                handleSpinDirectionUpdate,
                toggleContainer,
                handleColorChange,
                handleShadowColorInput,
                handleShadowSetting,
                openPopup,
                sliderKeys,
                spinnerAnimationKeys,
                SpinnerSliders,
                SpinnerAnimation,
                boxShadowString
            };
        },
        template: `
            <YMap :location="LOCATION" :ref="refMap">
                <YMapDefaultSchemeLayer />
                <YMapDefaultFeaturesLayer />
                <YMapControls position="left">
                    <YMapSpinner
                        :color="spinnerOptions.color"
                        :zIndex="spinnerOptions.zIndex"
                        :lines="spinnerOptions.lines"
                        :length="spinnerOptions.length"
                        :width="spinnerOptions.width"
                        :radius="spinnerOptions.radius"
                        :corners="spinnerOptions.corners"
                        :fadeColor="spinnerOptions.fadeColor"
                        :animation="spinnerAnimation"
                        :speed="spinnerOptions.speed"
                        :shadow="boxShadowString"
                        :direction="spinDirection"
                    />
                </YMapControls>
                <YMapControls position="top right">
                    <YMapControl>
                        <button class="filter-button custom-button" @click="toggleContainer"></button>
                        <div class="color-settings">
                            <div class="setting-block">
                                <input
                                    @input="handleColorChange"
                                    type="color"
                                    name="color"
                                    id="color"
                                    :value="spinnerOptions.color"
                                />
                                <label for="color">primary color</label>
                            </div>
                            <div class="setting-block">
                                <input
                                    @input="handleColorChange"
                                    type="color"
                                    name="fadeColor"
                                    id="fadeColor"
                                    :value="spinnerOptions.fadeColor"
                                />
                                <label for="fadeColor">fade color</label>
                            </div>
                            <div @click="(e) => openPopup(e)" class="setting-block">
                                <div class="shadow-preview"></div>
                                <label for="shadow">shadow</label>
                                <div @click="(e) => e.stopPropagation()" class="shadow-popup">
                                    <div class="shadow-wrapper">
                                        <input
                                            @input="handleShadowColorInput"
                                            type="text"
                                            id="hexColor"
                                            class="color-input"
                                            placeholder="#RRGGBB"
                                            :value="boxShadowOptions.color"
                                        />
                                        <div class="percent-wrapper">
                                            <input
                                                @input="handleShadowSetting"
                                                name="opacity"
                                                type="number"
                                                min="0"
                                                max="100"
                                                placeholder="0"
                                                id="percent-input"
                                                :value="boxShadowOptions.opacity"
                                            />
                                            <span class="suffix">%</span>
                                        </div>
                                    </div>
                                    <div class="input-container mb-12">
                                        <input
                                            @input="handleShadowSetting"
                                            name="blur"
                                            type="number"
                                            placeholder="blur"
                                            class="shadow-setting-input"
                                            :value="boxShadowOptions.blur"
                                        />
                                        <span class="suffix">px</span>
                                    </div>
                                    <div class="input-container mb-4">
                                        <input
                                            @input="handleShadowSetting"
                                            name="x"
                                            type="number"
                                            placeholder="X"
                                            class="shadow-setting-input"
                                            :value="boxShadowOptions.x"
                                        />
                                        <span class="suffix">px</span>
                                    </div>
                                    <div class="input-container">
                                        <input
                                            @input="handleShadowSetting"
                                            name="y"
                                            type="number"
                                            placeholder="Y"
                                            class="shadow-setting-input"
                                            :value="boxShadowOptions.y"
                                        />
                                        <span class="suffix">px</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="container" v-show="!isMobile || isContainerOpen">
                            <div class="settings-header">
                                <div class="settings-header-title">Settings</div>
                                <button class="close-button custom-button" @click="toggleContainer"></button>
                            </div>
                            <div class="sliders">
                                <div v-for="key in sliderKeys" :key="key" class="slider-container">
                                    <label class="slider-name">{{ SpinnerSliders[key].name }}</label>
                                    <input
                                        type="range"
                                        :min="SpinnerSliders[key].min"
                                        :name="key"
                                        @input="onSliderChange"
                                        :max="SpinnerSliders[key].max"
                                        :step="SpinnerSliders[key].step"
                                        :value="spinnerOptions[key.toLowerCase()]"
                                        :style="{ background: backgrounds[key] }"
                                        class="slider"
                                    />
                                </div>
                            </div>
                            <hr />
                            <div class="animations">
                                <div v-for="key in spinnerAnimationKeys" :key="key" class="animations-option">
                                    <input
                                        type="radio"
                                        name="spinner-animation"
                                        @change="handleAnimationUpdate"
                                        :checked="spinnerAnimation === SpinnerAnimation[key]"
                                        :value="SpinnerAnimation[key]"
                                        :id="key"
                                    />
                                    <label :for="key">{{ key }}</label>
                                </div>
                            </div>
                            <hr />
                            <div class="direction-picker">
                                <input
                                    type="checkbox"
                                    name="spin-direction"
                                    id="spin-direction"
                                    @change="handleSpinDirectionUpdate"
                                    :checked="spinDirection === 1"
                                />
                                <label for="spin-direction">clockwise direction</label>
                            </div>
                        </div>
                    </YMapControl>
                </YMapControls>
            </YMap>
        `
    });

    // Mount the Vue application to the DOM
    app.mount('#app');
}
