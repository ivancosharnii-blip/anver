// Иконки редизайна: линейные, цвет из currentColor.
type P = { size?: number };
const base = { fill: "none", stroke: "currentColor", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

export const IconArrow = ({ size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="1.5" {...base}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const IconBag = () => (
  <svg viewBox="0 0 24 24" strokeWidth="1.5" {...base}><path d="M5 7h14l-1.2 11.1a2 2 0 0 1-2 1.9H8.2a2 2 0 0 1-2-1.9L5 7Z" /><path d="M9 7V6a3 3 0 0 1 6 0v1" /></svg>
);
export const IconLeaf = () => (
  <svg viewBox="0 0 40 40" strokeWidth="1.5" {...base}><path d="M20 35V18" /><path d="M20 18c0-7 5-12 13-12 0 8-5 13-13 13" /><path d="M20 24c0-6-4-10-12-10 0 7 4 11 12 11" /></svg>
);
// Катушка ниток с иглой: «шьём вручную».
export const IconNeedle = () => (
  <svg viewBox="0 0 40 40" strokeWidth="1.6" {...base}>
    <rect x="7" y="5" width="18" height="4.5" rx="1.5" />
    <rect x="7" y="30.5" width="18" height="4.5" rx="1.5" />
    <path d="M10 9.5v21M22 9.5v21" />
    <path d="M10 15l12-2.5M10 20.5l12-2.5M10 26l12-2.5" />
    <path d="M22 23.5c5 .5 9 3.5 9 7.5s-3 4-5 2" />
    <path d="M27 21 36.5 5.5" />
    <path d="M35.2 5.2c.9-.4 1.9.3 1.6 1.3" />
  </svg>
);
export const IconBox = ({ size }: P) => (
  <svg viewBox="0 0 40 40" width={size} height={size} strokeWidth="1.5" {...base}><path d="M20 4 35 11v18L20 36 5 29V11z" /><path d="M5 11l15 7 15-7M20 18v18M12.5 7.5l15 7" /></svg>
);
export const IconReturn = ({ size }: P) => (
  <svg viewBox="0 0 40 40" width={size} height={size} strokeWidth="1.5" {...base}><path d="M8 15a13 13 0 0 1 23-4" /><path d="M31 5v6h-6" /><path d="M32 25a13 13 0 0 1-23 4" /><path d="M9 35v-6h6" /></svg>
);
export const IconCheck = () => (
  <svg viewBox="0 0 24 24" strokeWidth="1.8" {...base}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
export const IconClock = () => (
  <svg viewBox="0 0 24 24" strokeWidth="1.5" {...base}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
);
export const IconCard = () => (
  <svg viewBox="0 0 24 24" strokeWidth="1.5" {...base}><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 10h18M7 15h3" /></svg>
);
export const IconTg = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.4 3.6 2.9 10.7c-1.3.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.4-1.5ZM9.6 14l8.4-7.6c.4-.3-.1-.5-.6-.2L7.6 12.8" /></svg>
);
export const IconWa = () => (
  <svg viewBox="0 0 24 24" strokeWidth="1.8" {...base}><path d="M4 20l1.2-3.6A8 8 0 1 1 8 19z" /><path d="M9 9.5c.3 2 2.2 4.2 4.6 5 .6.2 1.4-.4 1.6-1l-1.5-1-1 .8a5 5 0 0 1-2.4-2.4l.8-1-1-1.5c-.6.2-1.2.6-1.1 1.1Z" fill="currentColor" stroke="none" /></svg>
);
export const IconViber = () => (
  <svg viewBox="0 0 24 24" strokeWidth="1.8" {...base}><path d="M12 3c5 0 8 2 8 7.5S17 18 12 18l-3 3v-3.4C5.6 16.6 4 14.3 4 10.5 4 5 7 3 12 3Z" /><path d="M13 7a3 3 0 0 1 3 3M13 9.5a.8.8 0 0 1 .8.8" /></svg>
);
export const IconIg = () => (
  <svg viewBox="0 0 24 24" strokeWidth="1.8" {...base}><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" /></svg>
);
export const IconPhone = () => (
  <svg viewBox="0 0 24 24" {...base} strokeWidth={1.7}><path d="M5 4h3.5l1.7 4.3-2.2 1.4a11 11 0 0 0 6.3 6.3l1.4-2.2L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4Z" /></svg>
);
