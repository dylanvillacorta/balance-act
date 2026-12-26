// @vitest-environment jsdom
import fs from 'node:fs';
import path from 'node:path';
import { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import logoUrl from '../../src/renderer/assets/brand/logo.svg';
import { ScreenHeader } from '../../src/renderer/components/ScreenHeader';
import { SplashScreen } from '../../src/renderer/screens/SplashScreen';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const BRAND_DIR = path.resolve(process.cwd(), 'src/renderer/assets/brand');

describe('Isologo único', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  function renderedLogos(element: React.ReactElement): (string | null)[] {
    act(() => root.render(element));
    return Array.from(container.querySelectorAll('img[alt="BalanceAct"]')).map((img) =>
      img.getAttribute('src'),
    );
  }

  it('SPLASH y los encabezados muestran el mismo logo.svg', () => {
    expect(logoUrl).toBeTruthy();
    expect(renderedLogos(<SplashScreen />)).toEqual([logoUrl]);
    expect(renderedLogos(<ScreenHeader title="Configuración" />)).toEqual([logoUrl]);
    expect(renderedLogos(<ScreenHeader isMenu rightSlot={<span>Usuario</span>} />)).toEqual([logoUrl]);
  });

  it('logo.svg es el único archivo de isologo', () => {
    expect(fs.readdirSync(BRAND_DIR).filter((file) => file.startsWith('logo'))).toEqual(['logo.svg']);
  });
});
