import { CustomVuefyOptions } from "@yandex/ymaps3-types/modules/vuefy";
import { YMapSpinner } from "../YMapSpinner";

export const YMapSpinnerVuefyOptions: CustomVuefyOptions<YMapSpinner> = {
    props: {
        lines: Number,
        length: Number,
        width: Number,
        radius: Number,
        scale: Number,
        corners: Number,
        speed: Number,
        rotate: Number,
        animation: String,
        direction: Number,
        color: [String, Array],
        fadeColor: [String, Array],
        top: String,
        left: String,
        shadow: String,
        zIndex: Number,
        className: String,
        position: String,
    }
};
