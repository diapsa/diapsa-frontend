import { Extension, mergeAttributes, type Extensions } from "@tiptap/core";
import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import TextAlign from "@tiptap/extension-text-align";
import Typography from "@tiptap/extension-typography";
import Underline from "@tiptap/extension-underline";
import StarterKit from "@tiptap/starter-kit";

const HeadingAnchor = Extension.create({
    name: "headingAnchor",
    addGlobalAttributes() {
        return [
            {
                types: ["heading"],
                attributes: {
                    id: {
                        default: null,
                        parseHTML: (element) => element.getAttribute("id"),
                        renderHTML: (attributes) => {
                            if (!attributes.id) {
                                return {};
                            }

                            return {
                                id: attributes.id,
                            };
                        },
                    },
                },
            },
        ];
    },
});

/**
 * Ancho y alto de las fotos que van dentro de las guías. Con la medida, el
 * navegador les aparta su lugar y pueden pedirse hasta que uno se acerca, sin
 * que el texto brinque ni el índice caiga en otro renglón. Una foto que no esté
 * aquí se pide al abrir, como siempre.
 */
const MEDIDAS: Record<string, [number, number]> = {
    "alineacion-balanceo-antes-despues.webp": [1600, 980],
    "alineacion-balanceo-orden.webp": [1600, 1450],
    "alineacion-dilatacion-termica.webp": [1600, 1290],
    "balanceo-en-sitio-corridas.webp": [1600, 940],
    "banda-transportadora-alarma-temperatura.webp": [1600, 860],
    "banda-transportadora-camara-sobre-riel.webp": [1600, 1097],
    "banda-transportadora-desalineada-causas.webp": [1600, 1240],
    "banda-transportadora-donde-falla.webp": [1600, 960],
    "termografia-industrial.webp": [1024, 768],
    "3528a78d-2142-4114-80f9-f1dcf7af841b.jpg": [640, 480],
    "6d32e924-99e1-4a6b-b68c-f4e11fa4674c.jpeg": [1052, 592],
};

const ImagenGuia = Image.extend({
    renderHTML({ HTMLAttributes }) {
        const medida = MEDIDAS[String(HTMLAttributes.src ?? "").split("/").pop() ?? ""];
        const espera = medida ? { loading: "lazy", decoding: "async", width: medida[0], height: medida[1] } : {};
        return ["img", mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, espera)];
    },
});

export const tiptapExtensions: Extensions = [
    StarterKit.configure({
        underline: false,
    }),
    HeadingAnchor,
    Underline,
    Highlight.configure({
        multicolor: true,
    }),
    ImagenGuia.configure({
        allowBase64: false,
    }),
    TextAlign.configure({
        types: ["heading", "paragraph"],
    }),
    Typography,
    Subscript,
    Superscript,
];
