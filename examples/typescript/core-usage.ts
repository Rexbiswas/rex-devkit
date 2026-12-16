import {
  PACKAGE_NAME,
  PACKAGE_VERSION,
  clamp,
  deepClone,
  generateUUID,
  slugify,
  unique,
} from '../../dist/index.js';
import { CORE_MODULE_NAME, chunk } from '../../dist/core/index.js';

const name: string = PACKAGE_NAME;
const version: string = PACKAGE_VERSION;
const coreName: string = CORE_MODULE_NAME;
const numbers: number[] = unique([1, 1, 2, 3]);
const pairs: number[][] = chunk(numbers, 2);
const slug: string = slugify(`${name} ${version} ${coreName}`);
const cloned = deepClone({ pairs, slug });
const bounded: number = clamp(cloned.pairs.length, 0, 10);
const id: string = generateUUID();

console.log({ bounded, id, slug });
