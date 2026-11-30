import {
    getBoxShadowString,
    LOCATION,
    sliderKeys,
    SpinnerAnimation,
    spinnerAnimationKeys,
    SpinnerSliders
} from '../common';
import {type ChangeEvent} from 'react';

// Initialize the map variable
window.map = null;

// Main function to set up the application
main();

async function main() {
    // Import necessary modules from ymaps3 and wait for ymaps3 to be ready
    const [ymaps3React] = await Promise.all([ymaps3.import('@yandex/ymaps3-reactify'), ymaps3.ready]);

    // Reactify the ymaps3 library to use with React
    const reactify = ymaps3React.reactify.bindTo(React, ReactDOM);
    const {YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapControls, YMapControl} = reactify.module(ymaps3);
    const {YMapSpinner} = reactify.module(await ymaps3.import('@yandex/ymaps3-spinner'));

    // Render the main App component
    ReactDOM.render(
        <React.StrictMode>
            <App />
        </React.StrictMode>,
        document.getElementById('app')
    );

    // Main application component
    function App() {
        const {useState, useCallback, useMemo, useEffect} = React;

        // State variables for managing spinner options and UI
        const [isContainerOpen, setIsContainerOpen] = useState(false);
        const [spinnerAnimation, setSpinnerAnimation] = useState('spinner-line-fade-default');
        const [spinDirection, setSpinDirection] = useState(1);
        const [spinnerOptions, setSpinnerOptions] = useState({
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

        const [boxShadowOptions, setBoxShadowOptions] = useState({
            blur: '',
            x: '',
            y: '',
            color: '',
            opacity: ''
        });

        // Calculate background styles for sliders based on current options
        const backgrounds = useMemo(() => {
            let response = {
                lines: '',
                length: '',
                width: '',
                radius: '',
                corners: '',
                speed: ''
            };

            // Iterate through slider keys to create background gradients
            sliderKeys.forEach((key) => {
                const currentValue = spinnerOptions[key];
                const sliderObject = SpinnerSliders[key];
                const progress = ((currentValue - +sliderObject.min) / (+sliderObject.max - +sliderObject.min)) * 100;
                response[key] = `linear-gradient(to right, #122DB2 ${progress}%, #F5F6F7 ${progress}%)`;
            });

            return response;
        }, [spinnerOptions]);

        // Handle changes to the slider input
        const onSliderChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
            const key = event.target.name;
            setSpinnerOptions((prevState) => ({...prevState, [key]: +event.target.value}));
        }, []);

        // Update the spinner animation based on user selection
        const handleAnimationUpdate = useCallback((event: ChangeEvent<HTMLInputElement>) => {
            setSpinnerAnimation(event.target.value);
        }, []);

        // Toggle the spin direction between clockwise and counterclockwise
        const handleSpinDirectionUpdate = useCallback(() => {
            setSpinDirection((prevValue) => (prevValue > 0 ? -1 : 1));
        }, []);

        // Toggle the visibility of the settings container based on screen width
        const toggleContainer = () => {
            if (window.innerWidth < 400) {
                setIsContainerOpen((prev) => !prev);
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

        const closePopup = () => {
            const popup: HTMLElement = document.querySelector('.shadow-popup');
            if (popup) {
                popup.style.display = 'none';
            }
        };

        const handleColorChange = (event: ChangeEvent<HTMLInputElement>) => {
            const key = event.target.name;
            setSpinnerOptions((prevState) => ({...prevState, [key]: event.target.value}));
        };

        const handleShadowColorInput = (event: ChangeEvent<HTMLInputElement>) => {
            setBoxShadowOptions((prevVal) => ({...prevVal, color: event.target.value}));
        };

        const handleShadowSetting = (event: ChangeEvent<HTMLInputElement>) => {
            setBoxShadowOptions((prevVal) => ({...prevVal, [event.target.name]: event.target.value}));
        };

        useEffect(() => {
            document.addEventListener('click', () => {
                closePopup();
            });
        });

        const shadow = useMemo(() => {
            return getBoxShadowString(boxShadowOptions);
        }, [boxShadowOptions]);

        // Handle window resize events to manage container visibility
        useEffect(() => {
            const handleResize = () => {
                if (window.innerWidth > 400) {
                    setIsContainerOpen(true); // Always show when width > 400px
                } else {
                    setIsContainerOpen(false); // Hide when width < 400px
                }
            };
            window.addEventListener('resize', handleResize);
            return () => {
                window.removeEventListener('resize', handleResize);
            };
        }, []);

        return (
            <YMap location={LOCATION} ref={(x) => (map = x)}>
                <YMapDefaultSchemeLayer />
                <YMapDefaultFeaturesLayer />
                <YMapControls position="left">
                    <YMapSpinner
                        lines={spinnerOptions.lines}
                        length={spinnerOptions.length}
                        width={spinnerOptions.width}
                        radius={spinnerOptions.radius}
                        corners={spinnerOptions.corners}
                        color={spinnerOptions.color}
                        fadeColor={spinnerOptions.fadeColor}
                        animation={spinnerAnimation}
                        speed={spinnerOptions.speed}
                        shadow={shadow}
                        direction={spinDirection}
                        zIndex={spinnerOptions.zIndex}
                    />
                </YMapControls>
                <YMapControls position="top right">
                    <YMapControl>
                        <button className="filter-button custom-button" onClick={toggleContainer} />
                        <div className="color-settings">
                            <div className="setting-block">
                                <input
                                    onChange={handleColorChange}
                                    type="color"
                                    name="color"
                                    id="color"
                                    value={spinnerOptions.color}
                                />
                                {/* <div className="color-preview"></div> */}
                                <label htmlFor="color">primary color</label>
                            </div>
                            <div className="setting-block">
                                <input
                                    onChange={handleColorChange}
                                    type="color"
                                    name="fadeColor"
                                    id="fadeColor"
                                    value={spinnerOptions.fadeColor}
                                />
                                {/* <div className="color-preview"></div> */}
                                <label htmlFor="fadeColor">fade color</label>
                            </div>
                            <div onClick={(e) => openPopup(e)} className="setting-block">
                                <div className="shadow-preview"></div>
                                <label htmlFor="shadow">shadow</label>
                                <div onClick={(e) => e.stopPropagation()} className="shadow-popup">
                                    <div className="shadow-wrapper">
                                        <input
                                            onInput={handleShadowColorInput}
                                            type="text"
                                            id="hexColor"
                                            className="color-input"
                                            placeholder="#RRGGBB"
                                            value={boxShadowOptions.color}
                                        />
                                        <div className="percent-wrapper">
                                            <input
                                                onInput={handleShadowSetting}
                                                name="opacity"
                                                type="number"
                                                min="0"
                                                max="100"
                                                placeholder="0"
                                                id="percent-input"
                                                value={boxShadowOptions.opacity}
                                            />
                                            <span className="suffix">%</span>
                                        </div>
                                    </div>
                                    <div className="input-container mb-12">
                                        <input
                                            onInput={handleShadowSetting}
                                            name="blur"
                                            type="number"
                                            placeholder="blur"
                                            className="shadow-setting-input"
                                            value={boxShadowOptions.blur}
                                        />
                                        <span className="suffix">px</span>
                                    </div>
                                    <div className="input-container mb-4">
                                        <input
                                            onInput={handleShadowSetting}
                                            name="x"
                                            type="number"
                                            placeholder="X"
                                            className="shadow-setting-input"
                                            value={boxShadowOptions.x}
                                        />
                                        <span className="suffix">px</span>
                                    </div>
                                    <div className="input-container">
                                        <input
                                            onInput={handleShadowSetting}
                                            name="y"
                                            type="number"
                                            placeholder="Y"
                                            className="shadow-setting-input"
                                            value={boxShadowOptions.y}
                                        />
                                        <span className="suffix">px</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div
                            className="container"
                            style={{display: window.innerWidth > 400 || isContainerOpen ? 'block' : 'none'}}
                        >
                            <div className="settings-header">
                                <div className="settings-header-title">Settings</div>
                                <button className="close-button custom-button" onClick={toggleContainer}></button>
                            </div>
                            <div className="sliders">
                                {sliderKeys.map((key) => (
                                    <div className="slider-container" key={key}>
                                        <label className="slider-name">{SpinnerSliders[key].name}</label>
                                        <input
                                            type="range"
                                            min={SpinnerSliders[key].min}
                                            name={key}
                                            onChange={onSliderChange}
                                            max={SpinnerSliders[key].max}
                                            step={SpinnerSliders[key].step}
                                            value={spinnerOptions[key]} // Ensure correct indexing
                                            style={{background: backgrounds[key]}}
                                            className="slider"
                                        />
                                    </div>
                                ))}
                            </div>
                            <hr />
                            <div className="animations">
                                {spinnerAnimationKeys.map((key) => (
                                    <div className="animations-option" key={key}>
                                        <input
                                            type="radio"
                                            name="spinner-animation"
                                            onChange={handleAnimationUpdate}
                                            checked={spinnerAnimation === SpinnerAnimation[key]}
                                            value={SpinnerAnimation[key]}
                                            id={key}
                                        />
                                        <label htmlFor={key}>{key}</label>
                                    </div>
                                ))}
                            </div>
                            <hr />
                            <div className="direction-picker">
                                <input
                                    type="checkbox"
                                    name="spin-direction"
                                    id="spin-direction"
                                    onChange={handleSpinDirectionUpdate}
                                    value={spinDirection}
                                    checked={spinDirection === 1}
                                />
                                <label htmlFor="spin-direction">Clockwise direction</label>
                            </div>
                        </div>
                    </YMapControl>
                </YMapControls>
            </YMap>
        );
    }
}
