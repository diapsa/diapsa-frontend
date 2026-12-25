'use client';

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { ProductDetail } from '@/types/product';
import { useContactForm } from '@/lib/hooks/useContactForm';
import { sanitizeContactFormData } from '@/lib/utils/sanitizeFormData';
import { getStorageUrl } from '@/lib/api/config';
import { nombreEquipo, whatsappEquipo } from '@/lib/cotizar-equipo';
import InputField, { TextareaField, SelectField } from '@/components/atoms/InputField';
import LoadingSpinner from '@/components/atoms/LoadingSpinner';
import SuccessMessage from '@/components/atoms/SuccessMessage';
import RateLimitNotice from '@/components/molecules/RateLimitNotice';
import { FormErrors } from '@/components/atoms/FormFieldError';

/**
 * ContactFormProduct
 * Cotización desde la ficha de un equipo (rehecho el 2026-12-24). Pedía nueve
 * datos obligatorios, el formulario más pesado del sitio, a quien ya había
 * elegido su cámara. Quedan obligatorios nombre, correo y puesto; este último
 * lo exige el CMS (ContactFormType::Producto en diapsa-cms). El equipo se
 * enseña a un lado y se manda solo: producto, marca y categoría deben seguir
 * saliendo como datos separados, porque el CMS los usa para reconocer el
 * equipo, y el comentario viaja en problem_to_resolve, que es el texto que el
 * CMS enseña al preparar la respuesta.
 */

interface Props {
    product: ProductDetail;
    onSuccess?: () => void;
}

const CANTIDADES = [
    { value: '1', label: '1 equipo' },
    { value: '2-5', label: '2 a 5 equipos' },
    { value: '6-10', label: '6 a 10 equipos' },
    { value: '10+', label: 'Más de 10 equipos' },
];

const VACIO = { name: '', email: '', job_title: '', phone: '', company: '', amount_product: '', problem_to_resolve: '' };
type Campo = keyof typeof VACIO;

export default function ContactFormProduct({ product, onSuccess }: Props) {
    const { submitForm, loading, success, errors: apiErrors, rateLimitExceeded, retryAfter, resetForm, validateField } = useContactForm();
    const [datos, setDatos] = useState(VACIO);
    const [fallos, setFallos] = useState<Partial<Record<Campo, string>>>({});

    // Al enviar, el formulario se cambia por un aviso corto: sin esto podía quedar fuera de la vista
    const equipo = nombreEquipo(product);
    const caja = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (success || rateLimitExceeded) caja.current?.scrollIntoView({ block: 'center' });
    }, [success, rateLimitExceeded]);
    // Lo que rechaza el CMS (un correo con el dominio mal escrito) se señala en su campo
    useEffect(() => {
        const campo = (['name', 'email', 'phone', 'company'] as const).find((c) => apiErrors[c]?.length);
        const entrada = campo && caja.current?.querySelector<HTMLElement>(`[name="${campo}"]`);
        if (!entrada) return;
        entrada.focus({ preventScroll: true });
        entrada.scrollIntoView({ block: 'center' });
    }, [apiErrors]);

    const principal = product.images.find((i) => i.type === 'main') ?? product.images[0];
    const foto = principal ? getStorageUrl(principal.url) || principal.url : null;

    const cambiar = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const campo = e.target.name as Campo;
        setDatos((d) => ({ ...d, [campo]: e.target.value }));
        setFallos((f) => ({ ...f, [campo]: undefined }));
    };

    const revisar = (campo: Campo, valor: string): string | undefined => {
        if (campo === 'job_title') return valor.trim() ? undefined : 'El puesto es obligatorio';
        return validateField(campo, valor) ?? undefined;
    };
    const alSalir = (e: { target: { name: string; value: string } }) => {
        const campo = e.target.name as Campo;
        // Pasar por un campo vacío no es un error; se avisa al enviar
        if (e.target.value) setFallos((f) => ({ ...f, [campo]: revisar(campo, e.target.value) }));
    };

    const enviar = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formulario = e.currentTarget;
        const nuevos: Partial<Record<Campo, string>> = {};
        for (const c of ['name', 'email', 'job_title', 'phone', 'company'] as const) {
            const fallo = revisar(c, datos[c]);
            if (fallo) nuevos[c] = fallo;
        }
        setFallos(nuevos);
        const primero = Object.keys(nuevos)[0];
        if (primero) {
            formulario.querySelector<HTMLElement>(`[name="${primero}"]`)?.focus();
            return;
        }

        // Sin las llaves vacías: el CMS las guarda como null y luego no deja editar el contacto
        const opcionales = Object.fromEntries(
            Object.entries({ amount_product: datos.amount_product, problem_to_resolve: datos.problem_to_resolve.trim() }).filter(([, v]) => v),
        );
        const enviado = await submitForm(
            sanitizeContactFormData({
                name: datos.name,
                email: datos.email,
                phone: datos.phone,
                company: datos.company,
                form_type: 'products',
                custom_fields: {
                    job_title: datos.job_title.trim(),
                    ...opcionales,
                    product: equipo,
                    brand: product.brand.name,
                    category: product.category.name,
                },
            }),
        );
        if (enviado) {
            setDatos(VACIO);
            onSuccess?.();
        }
    };

    const error = (campo: Campo) => fallos[campo] || apiErrors[campo]?.[0];
    const comun = (campo: Campo) => ({ name: campo, value: datos[campo], onChange: cambiar, onBlur: alSalir, error: error(campo), disabled: loading });
    const generales = apiErrors.general || [];

    return (
        <div ref={caja} className="mx-auto grid max-w-6xl grid-cols-1 overflow-hidden rounded-sm bg-white shadow-xl ring-1 ring-black/10 lg:grid-cols-[20rem_minmax(0,1fr)]">
            {/* Lo que se está cotizando, siempre a la vista */}
            <div className="flex items-center gap-5 border-b-4 border-secondary bg-gray-50 p-5 lg:flex-col lg:items-start lg:border-b-0 lg:border-l-4 lg:p-8">
                {foto && (
                    <div className="relative h-24 w-24 shrink-0 lg:h-52 lg:w-full">
                        <Image src={foto} alt="" fill sizes="(max-width: 1024px) 96px, 256px" className="object-contain" />
                    </div>
                )}
                <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-secondary-dark">Vas a cotizar</p>
                    <p className="mt-1 text-lg font-extrabold leading-snug text-primary lg:text-xl">{equipo}</p>
                </div>
            </div>

            <div className="p-5 sm:p-8">
                {success ? (
                    <SuccessMessage
                        message={`Listo. Recibimos tu solicitud de ${equipo} y un especialista te contacta con la cotización.`}
                        icon
                        onDismiss={resetForm}
                    />
                ) : rateLimitExceeded && retryAfter ? (
                    <RateLimitNotice retryAfter={retryAfter} onRetryReady={resetForm} />
                ) : (
                    <>
                        <h2 className="text-2xl font-extrabold leading-tight text-primary lg:text-3xl">Solicita tu cotización</h2>
                        <form onSubmit={enviar} noValidate className="mt-5 space-y-4">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <InputField label="Nombre completo" type="text" autoComplete="name" required {...comun('name')} />
                                <InputField label="Correo electrónico" type="email" autoComplete="email" required {...comun('email')} />
                                <InputField label="Puesto" type="text" autoComplete="organization-title" required {...comun('job_title')} />
                                <InputField label="WhatsApp o teléfono (opcional)" type="tel" autoComplete="tel" {...comun('phone')} />
                                <InputField label="Empresa (opcional)" type="text" autoComplete="organization" {...comun('company')} />
                                <SelectField label="Cantidad (opcional)" options={CANTIDADES} placeholder="Elige una opción" {...comun('amount_product')} />
                            </div>
                            <TextareaField label="¿Para qué lo necesitas? (opcional)" rows={2} maxLength={500} {...comun('problem_to_resolve')} />

                            {/* El aviso va junto al botón: arriba quedaba fuera de la pantalla */}
                            {generales.length > 0 && <FormErrors errors={generales} />}

                            <div className="flex flex-col gap-3 sm:flex-row">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex flex-1 items-center justify-center gap-2 rounded-xs bg-secondary px-6 py-3 font-bold text-primary transition-colors hover:bg-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {loading ? (
                                        <>
                                            <LoadingSpinner size="small" color="white" />
                                            Enviando...
                                        </>
                                    ) : (
                                        'Pedir cotización'
                                    )}
                                </button>
                                <a
                                    href={whatsappEquipo(equipo)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex flex-1 items-center justify-center rounded-xs border-2 border-primary px-6 py-3 font-bold text-primary transition-colors hover:bg-primary hover:text-white"
                                >
                                    Cotizar por WhatsApp
                                </a>
                            </div>
                            <p className="text-center text-xs text-tertiary">
                                Al enviar aceptas nuestro{' '}
                                <Link prefetch={false} href="/aviso-privacidad" target="_blank" className="font-semibold text-primary underline">
                                    aviso de privacidad
                                </Link>
                                .
                            </p>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
}
