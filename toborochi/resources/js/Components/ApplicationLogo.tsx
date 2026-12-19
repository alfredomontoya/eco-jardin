import { SVGAttributes } from 'react';

export default function ApplicationLogo(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            {...props}
            viewBox="0 0 64 64"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Jardín"
            focusable="false"
        >
            {/* Tallo y ramas */}
            <path
                d="M29.5 63c1.2-9.5 1.4-17 1.6-23.5h1.8c.5 7 1.2 14 2.1 23.5z"
                fill="var(--color-bark-fill, #a77b61)"
            />
            <path
                d="M32 45c-5.2-5.8-10.4-8-16.2-9.8M32 43.5c5.4-5.8 10.8-8 16.6-9.8"
                fill="none"
                stroke="var(--color-bark-fill, #a77b61)"
                strokeWidth="2.6"
                strokeLinecap="round"
            />
            <path
                d="M32 39.5V23"
                fill="none"
                stroke="var(--color-border, #857c71)"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity=".65"
            />

            {/* Copa: hojas del toborochi */}
            <g fill="var(--color-secondary-hover, #20ad70)">
                <circle cx="20" cy="29" r="10.5" />
                <circle cx="44" cy="29" r="10.5" />
                <circle cx="32" cy="35" r="10" />
            </g>
            <g fill="var(--color-secondary, #35c982)">
                <circle cx="32" cy="19" r="12.5" />
                <circle cx="21" cy="26" r="11" />
                <circle cx="43" cy="26" r="11" />
                <circle cx="27" cy="32" r="9.5" />
                <circle cx="38" cy="32" r="9.5" />
            </g>
            <g fill="var(--color-success-text, #0f6b3e)" opacity=".9">
                <circle cx="27" cy="14" r="6" />
                <circle cx="17" cy="23" r="5" />
                <circle cx="39" cy="21" r="5.5" />
                <circle cx="30" cy="29" r="4.5" />
            </g>

            {/* Flores rosadas */}
            <g fill="var(--color-brand, #f04f91)">
                <g transform="translate(20 20)">
                    <circle cx="0" cy="-3" r="2.2" />
                    <circle cx="2.8" cy="-0.9" r="2.2" />
                    <circle cx="1.7" cy="2.4" r="2.2" />
                    <circle cx="-1.7" cy="2.4" r="2.2" />
                    <circle cx="-2.8" cy="-0.9" r="2.2" />
                    <circle
                        cx="0"
                        cy="0"
                        r="1.3"
                        fill="var(--color-brand-soft, #f7d5e2)"
                    />
                </g>
                <g transform="translate(44 20)">
                    <circle cx="0" cy="-3" r="2.2" />
                    <circle cx="2.8" cy="-0.9" r="2.2" />
                    <circle cx="1.7" cy="2.4" r="2.2" />
                    <circle cx="-1.7" cy="2.4" r="2.2" />
                    <circle cx="-2.8" cy="-0.9" r="2.2" />
                    <circle
                        cx="0"
                        cy="0"
                        r="1.3"
                        fill="var(--color-brand-soft, #f7d5e2)"
                    />
                </g>
                <g transform="translate(32 11) scale(.85)">
                    <circle cx="0" cy="-3" r="2.2" />
                    <circle cx="2.8" cy="-0.9" r="2.2" />
                    <circle cx="1.7" cy="2.4" r="2.2" />
                    <circle cx="-1.7" cy="2.4" r="2.2" />
                    <circle cx="-2.8" cy="-0.9" r="2.2" />
                    <circle
                        cx="0"
                        cy="0"
                        r="1.3"
                        fill="var(--color-brand-soft, #f7d5e2)"
                    />
                </g>
                <g transform="translate(24 34) scale(.8)">
                    <circle cx="0" cy="-3" r="2.2" />
                    <circle cx="2.8" cy="-0.9" r="2.2" />
                    <circle cx="1.7" cy="2.4" r="2.2" />
                    <circle cx="-1.7" cy="2.4" r="2.2" />
                    <circle cx="-2.8" cy="-0.9" r="2.2" />
                    <circle
                        cx="0"
                        cy="0"
                        r="1.3"
                        fill="var(--color-brand-soft, #f7d5e2)"
                    />
                </g>
                <g transform="translate(41 34) scale(.8)">
                    <circle cx="0" cy="-3" r="2.2" />
                    <circle cx="2.8" cy="-0.9" r="2.2" />
                    <circle cx="1.7" cy="2.4" r="2.2" />
                    <circle cx="-1.7" cy="2.4" r="2.2" />
                    <circle cx="-2.8" cy="-0.9" r="2.2" />
                    <circle
                        cx="0"
                        cy="0"
                        r="1.3"
                        fill="var(--color-brand-soft, #f7d5e2)"
                    />
                </g>
            </g>

            {/* Fruto abierto en algodón */}
            <g
                fill="var(--color-cotton-strong, #d5cdc1)"
                stroke="var(--color-border, #857c71)"
                strokeWidth=".5"
            >
                <circle cx="15.5" cy="34.5" r="2.8" />
                <circle cx="18" cy="35.5" r="2.3" />
                <circle cx="49" cy="33.5" r="2.8" />
                <circle cx="46.6" cy="35" r="2.2" />
            </g>
        </svg>
    );
}
