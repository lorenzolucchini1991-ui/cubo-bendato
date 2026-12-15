// Fase in costruzione.
import { h } from '../dom.js';
export const lastStep = () => 0;
export function mount(c) { c.append(h('p', {}, 'In arrivo.')); }
