// the choices that the new-instance form and the details' edit mode both offer
import type { GpuDevice } from '@/api/types';
import { gpuLabel } from './format';

type T = Parameters<typeof gpuLabel>[2];

export const gpuOptions = (devices: GpuDevice[], t: T, cpuName: Parameters<typeof gpuLabel>[3]): [string, string][] =>
  ['auto', 'cpu', ...devices.map((d) => String(d.index))].map((g) => [g, gpuLabel(g === 'auto' || g === 'cpu' ? g : +g, devices, t, cpuName)]);

export const kvqOptions = (t: T): [string, string][] => [['f16', t('opt.f16')], ['q8_0', 'q8_0'], ['q4_0', 'q4_0']];
