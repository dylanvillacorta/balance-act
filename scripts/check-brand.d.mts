export const APPROVED_HASHES: {
  logoSvgLf: string;
  logoPortadaPng: string;
  iconPng: string;
  iconIco: string;
};

export const IMAGE_EXTENSIONS: string[];
export const ALLOWED_SRC_IMAGES: string[];
export const DOC_SUBMODULES: string[];
export const FIGURE_TO_CAPTURE: Record<string, string>;

export function sha256Buffer(buf: Buffer | Uint8Array): string;
export function sha256SvgNormalized(bufOrString: Buffer | string): string;
export function listFilesRecursive(dir: string, baseDir?: string): string[];
export function isLogoFileName(relOrBasePath: string): boolean;
export function isImageFileName(relOrBasePath: string): boolean;

export function checkApprovedHashes(
  rootDir?: string,
  expected?: typeof APPROVED_HASHES,
): string[];
export function checkSvgIntegrity(svgContent: string, label?: string): string[];
export function checkSvgFile(rootDir?: string): string[];
export function checkSingleLogoInSrc(rootDir?: string): string[];
export function checkDocsSubmodules(
  rootDir?: string,
  options?: { requireSubmodules?: boolean },
): { errors: string[]; warnings: string[] };
export function readAsarArchive(asarPath: string): {
  entries: Array<{ path: string; size: number; offset: string | number; unpacked: boolean }>;
  readFile: (entry: { path: string; size: number; offset: string | number; unpacked: boolean }) => Buffer;
};
export function checkPackagedRelease(
  rootDir?: string,
  expected?: typeof APPROVED_HASHES,
): string[];
export function runBrandCheck(options?: {
  rootDir?: string;
  release?: boolean;
}): { errors: string[]; warnings: string[] };
