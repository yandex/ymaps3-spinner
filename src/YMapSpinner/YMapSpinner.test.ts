import {YMapSpinner} from './YMapSpinner';
import {YMap} from '@yandex/ymaps3-types';
import {LngLatBounds} from '@yandex/ymaps3-types/common/types';

describe('YMapSpinner Component', () => {
    const BOUNDS: LngLatBounds = [
        [0, 0],
        [0, 0]
    ];
    const LOCATION = {bounds: BOUNDS};
    let container: HTMLElement, map: YMap;

    beforeEach(() => {
        container = document.createElement('div');
        Object.assign(container.style, {width: `643px`, height: `856px`});
        document.body.appendChild(container);
        map = new ymaps3.YMap(container, {location: LOCATION}, []);
    });

    afterEach(() => {
        map.destroy();
        container.remove();
    });

    it('should make map and spinner with default properties', () => {
        const spinner = new YMapSpinner({});
        map.addChild(new ymaps3.YMapControls({position: 'left'}, [spinner]));

        expect(spinner).toBeDefined();
        const tree = domToJson(map.container);
        expect(tree).toMatchSnapshot();
    });
});
