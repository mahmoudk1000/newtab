/** Remove the previous build output so stale files never ship in the xpi. */
import { rmSync } from 'node:fs';

rmSync('dist', { recursive: true, force: true });
console.log('Cleaned dist/');
