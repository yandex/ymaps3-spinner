import { YMapControl } from '@yandex/ymaps3-types';
import {Spinner} from 'spin.js';
import 'spin.js/spin.css';
import '../index.css';
import { YMapSpinnerVuefyOptions } from './vue';

export interface YMapSpinnerProps {
    lines: number; // The number of lines to draw
    length: number; // The length of each line
    width: number; // The line thickness
    radius: number; // The radius of the inner circle
    scale: number; // Scales overall size of the spinner
    corners: number; // Corner roundness (0..1)
    speed: number; // Rounds per second
    rotate: number; // The rotation offset
    animation: string; // The CSS animation name for the lines
    direction: number; // 1: clockwise, -1: counterclockwise
    color: string | string[]; // CSS color or array of colors
    fadeColor: string | string[]; // CSS color or array of colors
    top: string; // Top position relative to parent
    left: string; // Left position relative to parent
    shadow: string; // Box-shadow for the lines
    zIndex: number; // The z-index (defaults to 9)
    className: string; // The CSS class to assign to the spinner
    position: string; // Element positioning
}

const defaultYMapSpinnerProps: YMapSpinnerProps = Object.freeze({
    lines: 12,
    length: 7,
    width: 5,
    radius: 10,
    scale: 1.0,
    corners: 1,
    color: '#000',
    fadeColor: 'transparent',
    animation: 'spinner-line-fade-default',
    rotate: 0,
    direction: 1,
    speed: 1,
    zIndex: 9,
    className: 'spinner',
    top: '50%',
    left: '50%',
    shadow: '0 0 1px transparent',
    position: 'absolute'
});
type DefaultProps = typeof defaultYMapSpinnerProps;

export class YMapSpinner extends ymaps3.YMapComplexEntity<Partial<YMapSpinnerProps>, DefaultProps> {
    static defaultProps = defaultYMapSpinnerProps;
    static [ymaps3.optionsKeyVuefy] = YMapSpinnerVuefyOptions;
    private _element!: HTMLElement;
    private _control!: YMapControl;

    // Method for create a DOM control element
    _createElement(props: Partial<YMapSpinnerProps>) {
        // Create a root element
        const element = document.createElement('div');
        element.className = 'ymaps3-spinner-container'

        this._updateWrapper(element);
        
        new Spinner(props).spin(element);

        return element;
    }

    private _updateWrapper(element: HTMLElement) {
        const size = this._props.radius + this._props.length + this._props.width;

        element.style.height = size * 2 + 'px';
        element.style.width = size * 2 + 'px';
    }

    protected _onUpdate() {
        this.removeChild(this._control)
        this._element = this._createElement(this._props);
        this._control = new ymaps3.YMapControl({}, this._element)
        this.addChild(this._control)
    }

    protected _onAttach() {
        this._element = this._createElement(this._props);
        this._control = new ymaps3.YMapControl({}, this._element)
        this.addChild(this._control)
    }

    // Method for detaching control from the map
    protected _onDetach() {
        this._element = undefined;
        this.removeChild(this._control)
        this._control = undefined;
    }
}
