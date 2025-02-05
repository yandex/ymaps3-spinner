import type {YMapLocationRequest, LngLatBounds} from '@yandex/ymaps3-types';

// Load the spinner package based on the current environment
ymaps3.import.loaders.unshift(async (pkg) => {
    // Only proceed if the package is '@yandex/ymaps3-spinner'
    if (!pkg.startsWith('@yandex/ymaps3-spinner')) {
        return;
    }

    // Load the script from local or CDN based on the environment
    const scriptUrl = location.href.includes('localhost')
        ? `/dist/index.js` // Local development
        : `https://unpkg.com/${pkg}/dist/index.js`; // Production

    await ymaps3.import.script(scriptUrl);
    return window['@yandex/ymaps3-spinner']; // Return the loaded spinner
});

// Define the geographical bounds for the map location
const BOUNDS: LngLatBounds = [
    [54.58311, 25.9985], // Southwest corner
    [56.30248, 24.47889] // Northeast corner
];

// Export the location request object with defined bounds
export const LOCATION: YMapLocationRequest = {bounds: BOUNDS};

export type SliderKey = 'lines' | 'length' | 'width' | 'radius' | 'corners' | 'speed';
interface SliderProperties {
    name: string; // The name of the slider
    min: number; // Minimum value
    max: number; // Maximum value
    step: number; // Increment step
}

// Configuration for spinner sliders, defining parameters for customization
export const SpinnerSliders: Record<SliderKey, SliderProperties> = {
    lines: {
        name: 'amount',
        min: 5,
        max: 20,
        step: 1
    },
    length: {
        name: 'length',
        min: 0,
        max: 80,
        step: 1
    },
    width: {
        name: 'width',
        min: 2,
        max: 52,
        step: 1
    },
    radius: {
        name: 'radius',
        min: 0,
        max: 84,
        step: 1
    },
    corners: {
        name: 'corners',
        min: 0,
        max: 1,
        step: 0.1
    },
    speed: {
        name: 'speed',
        min: 0.5,
        max: 2.2,
        step: 0.1
    }
};

// Export the keys of the spinner sliders for easy reference
export const sliderKeys = Object.keys(SpinnerSliders) as Array<keyof typeof SpinnerSliders>;

// Define types for spinner animation names and values
export type SpinnerAnimationName = 'fade fast' | 'fade slow' | 'default' | 'shrink';
type SpinnerAnimationValue =
    | 'spinner-line-fade-default'
    | 'spinner-line-fade-quick'
    | 'spinner-line-fade-more'
    | 'spinner-line-shrink';

// Mapping of animation names to their corresponding CSS class names
export const SpinnerAnimation: Record<SpinnerAnimationName, SpinnerAnimationValue> = {
    default: 'spinner-line-fade-default',
    'fade fast': 'spinner-line-fade-quick',
    shrink: 'spinner-line-shrink',
    'fade slow': 'spinner-line-fade-more'
};

// Export the keys of the spinner animations for easy reference
export const spinnerAnimationKeys = Object.keys(SpinnerAnimation) as Array<keyof typeof SpinnerAnimation>;

export type BoxShadowOptions = {
    color: string;
    opacity: string;
    blur: string;
    x: string;
    y: string;
};

export const getBoxShadowString = (options: BoxShadowOptions) => {
    const {x, y, blur, color, opacity} = options;

    // Validate inputs and set default values if necessary
    const validX = x !== '' ? `${x}px` : '0';
    const validY = y !== '' ? `${y}px` : '0';
    const validBlur = blur !== '' ? `${blur}px` : '0px';

    // Convert opacity from 0-100 to 0-255 and then to hex
    const alpha = Math.round((+opacity / 100) * 255);
    const alphaHex = alpha.toString(16).padStart(2, '0'); // Ensure two digits

    const validColor = color.startsWith('#') ? color + alphaHex : color; // Append alpha to color

    return `${validX} ${validY} ${validBlur} 0 ${validColor}`;
};
