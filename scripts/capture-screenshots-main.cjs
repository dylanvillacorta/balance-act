// Entrada Electron para capturas programáticas de BalanceAct:
// redirige appData, userData y BALANCEACT_DATA_DIR a un directorio temporal en os.tmpdir(),
// siembra perfiles e historial con semilla fija, carga el proceso principal compilado
// y recorre todas las pantallas y estados a 1920x1080.
/* eslint-disable @typescript-eslint/no-var-requires */
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

const profile = process.env.BALANCEACT_SHOTS_PROFILE;
const outDir = process.env.BALANCEACT_SHOTS_OUT;

if (!profile || !outDir) {
  console.error('Lance este archivo mediante scripts/capture-screenshots.mjs');
  process.exit(1);
}

const dataDir = process.env.BALANCEACT_DATA_DIR || path.join(profile, 'Local', 'BalanceAct');
process.env.BALANCEACT_DATA_DIR = dataDir;

app.setPath('appData', path.join(profile, 'Roaming'));
app.setPath('userData', path.join(profile, 'Roaming', 'BalanceAct'));

app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
app.commandLine.appendSwitch('force-device-scale-factor', '1');

const { DECK } = require(path.join(__dirname, '..', 'dist-electron', 'src', 'shared', 'deck.js'));

const W = 1920;
const H = 1080;
const MAIN_TIMEOUT_MS = 100_000;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const USERS = {
  valeria: {
    id: 'user-1700000001000-val001',
    name: 'Valeria Quispe',
    createdAt: '2026-12-01T10:00:00.000Z',
    lastActiveAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  diego: {
    id: 'user-1700000002000-die002',
    name: 'Diego Salazar',
    createdAt: '2026-12-02T14:00:00.000Z',
    lastActiveAt: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
  },
  ana: {
    id: 'user-1700000003000-ana003',
    name: 'Ana Torres',
    createdAt: '2026-12-03T16:00:00.000Z',
    lastActiveAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
};

function clampArea(value) {
  return Math.max(0, Math.min(100, value));
}

function buildSeededGame({
  id,
  startedAt,
  endedAt = null,
  status = 'in_progress',
  pre = { mood: 3, stress: 3 },
  post = null,
  steps = [],
  pendingCardId = null,
  activeMs = 240_000,
}) {
  let values = { studies: 50, friends: 50, rest: 50 };
  const decisions = [];
  const cededCounts = { studies: 0, friends: 0, rest: 0 };
  let rebalanceCount = 0;

  for (let i = 0; i < steps.length; i++) {
    const { cardId, side, decisionMs = 4200 } = steps[i];
    const card = DECK.find((c) => c.id === cardId);
    if (!card) {
      throw new Error(`Carta no encontrada en DECK: ${cardId}`);
    }
    const before = { ...values };
    const delta = { ...card[side].delta };
    const after = {
      studies: clampArea(before.studies + delta.studies),
      friends: clampArea(before.friends + delta.friends),
      rest: clampArea(before.rest + delta.rest),
    };
    const ceded = ['studies', 'friends', 'rest'].filter((area) => delta[area] < 0);
    for (const area of ceded) {
      cededCounts[area] += 1;
    }
    const beforeSpread = Math.max(before.studies, before.friends, before.rest) - Math.min(before.studies, before.friends, before.rest);
    const afterSpread = Math.max(after.studies, after.friends, after.rest) - Math.min(after.studies, after.friends, after.rest);
    const rebalance = afterSpread < beforeSpread;
    if (rebalance) {
      rebalanceCount += 1;
    }

    decisions.push({
      week: i + 1,
      cardId,
      side,
      before,
      delta,
      after,
      ceded,
      rebalance,
      decisionMs,
    });
    values = after;
  }

  const limitHits = [];
  for (const area of ['studies', 'friends', 'rest']) {
    if (values[area] <= 0) limitHits.push({ area, extreme: 'min' });
    if (values[area] >= 100) limitHits.push({ area, extreme: 'max' });
  }

  let endReason = null;
  if (limitHits.length > 0) {
    endReason = 'limit';
  } else if (decisions.length >= 16) {
    endReason = 'semester';
  }

  const totalDecisionMs = decisions.reduce((acc, d) => acc + d.decisionMs, 0);
  const meanDecisionMs = decisions.length > 0 ? Math.round(totalDecisionMs / decisions.length) : null;

  return {
    id,
    startedAt,
    endedAt,
    status,
    pre,
    post,
    values,
    weeksPlayed: decisions.length,
    pendingCardId: endReason === null ? pendingCardId : null,
    decisions,
    endReason,
    limitHits,
    cededCounts,
    rebalanceCount,
    activeMs,
    meanDecisionMs,
  };
}

function writeUserGames(userId, games) {
  const userDir = path.join(dataDir, 'users', userId);
  fs.mkdirSync(userDir, { recursive: true });
  fs.writeFileSync(path.join(userDir, 'games.json'), JSON.stringify(games, null, 2), 'utf-8');
}

function writeUserSettings(userId, patch = {}) {
  const userDir = path.join(dataDir, 'users', userId);
  fs.mkdirSync(userDir, { recursive: true });
  const settings = {
    version: 1,
    highContrast: false,
    textSize: 'normal',
    reduceMotion: true,
    audioEnabled: true,
    audioVolume: 0.7,
    hasSeenGuide: true,
    ...patch,
  };
  fs.writeFileSync(path.join(userDir, 'settings.json'), JSON.stringify(settings, null, 2), 'utf-8');
}

function seedInitialData() {
  fs.mkdirSync(dataDir, { recursive: true });

  const usersData = {
    version: 1,
    activeUserId: null,
    users: [USERS.valeria, USERS.diego, USERS.ana],
  };
  fs.writeFileSync(path.join(dataDir, 'users.json'), JSON.stringify(usersData, null, 2), 'utf-8');

  writeUserSettings(USERS.valeria.id, { hasSeenGuide: true, reduceMotion: true });
  writeUserSettings(USERS.diego.id, { hasSeenGuide: true, reduceMotion: true });
  writeUserSettings(USERS.ana.id, { hasSeenGuide: true, reduceMotion: true });

  // Valeria: 1 partida en curso (semana 7, descanso en 15 = zona de riesgo, c10 pendiente) + 2 completadas
  const valeriaInProgress = buildSeededGame({
    id: 'game-valeria-inprogress-7',
    startedAt: '2026-12-14T08:15:00.000Z',
    status: 'in_progress',
    pre: { mood: 3, stress: 3 },
    pendingCardId: 'c10',
    activeMs: 128_000,
    steps: [
      { cardId: 'c01', side: 'left', decisionMs: 3800 },
      { cardId: 'c02', side: 'left', decisionMs: 4100 },
      { cardId: 'c05', side: 'left', decisionMs: 3500 },
      { cardId: 'c06', side: 'left', decisionMs: 4600 },
      { cardId: 'c03', side: 'right', decisionMs: 3200 },
      { cardId: 'c07', side: 'left', decisionMs: 4400 },
    ],
  });

  const valeriaCompletedLimit = buildSeededGame({
    id: 'game-valeria-completed-limit',
    startedAt: '2026-12-10T15:00:00.000Z',
    endedAt: '2026-12-10T15:06:00.000Z',
    status: 'completed',
    pre: { mood: 3, stress: 4 },
    post: { mood: 2, stress: 4 },
    activeMs: 185_000,
    steps: [
      { cardId: 'c01', side: 'left', decisionMs: 4100 },
      { cardId: 'c02', side: 'left', decisionMs: 3900 },
      { cardId: 'c05', side: 'left', decisionMs: 4200 },
      { cardId: 'c06', side: 'left', decisionMs: 3800 },
      { cardId: 'c08', side: 'left', decisionMs: 4500 },
      { cardId: 'c09', side: 'left', decisionMs: 5100 },
    ],
  });

  const valeriaCompletedSemester = buildSeededGame({
    id: 'game-valeria-completed-sem',
    startedAt: '2026-12-06T11:30:00.000Z',
    endedAt: '2026-12-06T11:39:00.000Z',
    status: 'completed',
    pre: { mood: 4, stress: 2 },
    post: { mood: 4, stress: 2 },
    activeMs: 312_000,
    steps: [
      { cardId: 'c01', side: 'right', decisionMs: 3900 },
      { cardId: 'c02', side: 'left', decisionMs: 4200 },
      { cardId: 'c03', side: 'right', decisionMs: 3600 },
      { cardId: 'c04', side: 'right', decisionMs: 4100 },
      { cardId: 'c05', side: 'right', decisionMs: 3700 },
      { cardId: 'c09', side: 'left', decisionMs: 4400 },
      { cardId: 'c10', side: 'right', decisionMs: 4800 },
      { cardId: 'c11', side: 'left', decisionMs: 4300 },
      { cardId: 'c12', side: 'left', decisionMs: 4000 },
      { cardId: 'c13', side: 'right', decisionMs: 3900 },
      { cardId: 'c14', side: 'right', decisionMs: 4600 },
      { cardId: 'c17', side: 'right', decisionMs: 5200 },
      { cardId: 'c18', side: 'right', decisionMs: 4900 },
      { cardId: 'c19', side: 'left', decisionMs: 4500 },
      { cardId: 'c20', side: 'left', decisionMs: 4700 },
      { cardId: 'c21', side: 'left', decisionMs: 4300 },
    ],
  });

  const diegoCompleted = buildSeededGame({
    id: 'game-diego-completed-prev',
    startedAt: '2026-12-13T16:20:00.000Z',
    endedAt: '2026-12-13T16:25:00.000Z',
    status: 'completed',
    pre: { mood: 3, stress: 3 },
    post: { mood: 4, stress: 2 },
    activeMs: 140_000,
    steps: [
      { cardId: 'c01', side: 'left', decisionMs: 3600 },
      { cardId: 'c02', side: 'left', decisionMs: 3900 },
      { cardId: 'c05', side: 'left', decisionMs: 4100 },
      { cardId: 'c06', side: 'left', decisionMs: 3700 },
      { cardId: 'c08', side: 'left', decisionMs: 4300 },
      { cardId: 'c09', side: 'left', decisionMs: 4600 },
    ],
  });

  writeUserGames(USERS.valeria.id, [valeriaInProgress, valeriaCompletedLimit, valeriaCompletedSemester]);
  writeUserGames(USERS.diego.id, [diegoCompleted]);
  writeUserGames(USERS.ana.id, []);
}

seedInitialData();
require(path.join(__dirname, '..', 'dist-electron', 'electron', 'main.js'));

async function run() {
  await app.whenReady();

  let win;
  const t0 = Date.now();
  while (!(win = BrowserWindow.getAllWindows()[0])) {
    if (Date.now() - t0 > 15000) {
      throw new Error('Tiempo agotado esperando la ventana principal de Electron.');
    }
    await wait(50);
  }

  const wc = win.webContents;
  if (wc.isLoading()) {
    await new Promise((resolve) => wc.once('did-finish-load', resolve));
  }

  win.setContentSize(W, H);
  win.setResizable(false);
  win.center();
  win.show();
  win.focus();
  wc.setBackgroundThrottling(false);

  const js = (code) => wc.executeJavaScript(code, true);

  // Semilla determinista para Math.random en renderer durante capturas
  await js('(() => { window.Math.random = () => 0; })()');

  async function shot(name) {
    await js('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))');
    await wait(150);
    wc.invalidate();
    await wait(150);
    let img = await wc.capturePage();
    const size = img.getSize();
    if (size.width !== W || size.height !== H) {
      img = img.resize({ width: W, height: H, quality: 'best' });
    }
    const png = img.toPNG();
    if (!png || png.length === 0) {
      throw new Error(`Captura vacía: ${name}`);
    }
    fs.writeFileSync(path.join(outDir, name), png);
    console.log('captura:', name, `(${size.width}x${size.height})`);
  }

  async function waitSelector(selector, timeout = 15000) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const ok = await js(`Boolean(document.querySelector(${JSON.stringify(selector)}))`);
      if (ok) return;
      await wait(50);
    }
    throw new Error(`Tiempo agotado esperando selector: ${selector}`);
  }

  async function waitText(text, timeout = 15000) {
    const start = Date.now();
    const needle = text.toUpperCase();
    while (Date.now() - start < timeout) {
      const ok = await js(
        `document.body.innerText.toUpperCase().includes(${JSON.stringify(needle)})`,
      );
      if (ok) return;
      await wait(50);
    }
    throw new Error(`Tiempo agotado esperando texto: ${text}`);
  }

  async function clickSelector(selector) {
    const ok = await js(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return false;
      el.click();
      return true;
    })()`);
    if (!ok) throw new Error(`No se encontró selector para clic: ${selector}`);
    await wait(150);
  }

  async function clickButtonByText(text) {
    const ok = await js(`(() => {
      const needle = ${JSON.stringify(text)}.toUpperCase();
      const buttons = [...document.querySelectorAll('button:not([disabled])')];
      const exact = buttons.find((b) => (b.innerText || '').trim().toUpperCase() === needle);
      const partial = exact || buttons.find((b) => (b.innerText || '').toUpperCase().includes(needle));
      if (!partial) return false;
      partial.click();
      return true;
    })()`);
    if (!ok) throw new Error(`No se encontró botón con texto: ${text}`);
    await wait(150);
  }

  // 01. SPLASH (antes de los 2500 ms)
  await waitSelector('.splash-screen', 5000);
  await shot('01-splash.png');

  // 02. USER_SELECT
  await waitSelector('#profile-name-input', 10000);
  await shot('02-perfiles.png');

  // 03. USER_SELECT con diálogo Eliminar perfil
  await clickSelector('button[aria-label="Eliminar perfil Ana Torres"]');
  await waitSelector('[role="dialog"]');
  await shot('03-dialogo-eliminar-perfil.png');
  await clickButtonByText('Cancelar');
  await wait(100);

  // Entrar como Valeria Quispe -> 04. MENU con partida en curso (Semana 7 de 16)
  await clickSelector('div[aria-label="Ingresar como Valeria Quispe"]');
  await waitText('Continuar · Semana 7 de 16');
  await shot('04-menu-con-partida.png');

  // 05. MENU diálogo Nueva partida
  await clickButtonByText('Nueva partida');
  await waitSelector('[role="dialog"]');
  await shot('05-dialogo-nueva-partida.png');
  await clickButtonByText('Continuar la partida');
  await wait(100);

  // 08. RECORDS lista
  await clickButtonByText('Ver avance');
  await waitText('EN CURSO');
  await shot('08-avance-lista.png');

  // 09. RECORDS detalle
  await clickSelector('tbody tr.is-clickable');
  await waitText('Volver a la lista');
  await shot('09-avance-detalle.png');
  await clickButtonByText('Volver a la lista');
  await waitText('EN CURSO');
  await clickButtonByText('Volver al menú');
  await waitText('Continuar · Semana 7 de 16');

  // 07. SETTINGS + variantes alto contraste y texto grande
  await clickButtonByText('Configuración');
  await waitText('Se guarda al instante en este perfil');
  await shot('07-ajustes.png');

  await clickSelector('button[aria-label="Alto contraste"]');
  await wait(150);
  await shot('07b-ajustes-alto-contraste.png');

  // Desactivar alto contraste y activar texto grande
  await clickSelector('button[aria-label="Alto contraste"]');
  await wait(100);
  await clickButtonByText('Grande');
  await wait(150);
  await shot('07c-ajustes-texto-grande.png');

  // Volver a texto normal
  await clickButtonByText('Normal');
  await wait(100);

  // 10-12. GUIDE pasos 1 a 3
  await clickButtonByText('Ver instrucciones de nuevo');
  await waitText('OBSERVA');
  await shot('10-guia-paso-1.png');

  await clickButtonByText('Siguiente');
  await waitText('ELIGE');
  await shot('11-guia-paso-2.png');

  await clickButtonByText('Siguiente');
  await waitText('APRENDE');
  await shot('12-guia-paso-3.png');

  await clickButtonByText('Volver a configuración');
  await waitText('Se guarda al instante en este perfil');
  await clickButtonByText('Volver al menú');
  await waitText('Continuar · Semana 7 de 16');

  // Cambiar a Diego Salazar (sin partidas) -> 06. MENU sin partida
  await clickSelector('.user-chip');
  await waitSelector('#profile-name-input');
  await clickSelector('div[aria-label="Ingresar como Diego Salazar"]');
  await waitText('Jugar · Empezar semestre');
  await shot('06-menu-sin-partida.png');

  // 13. PRE (Autorreporte inicial)
  await clickButtonByText('Jugar · Empezar semestre');
  await waitText('Autorreporte inicial');
  await js(`(() => {
    const groups = [...document.querySelectorAll('[role="radiogroup"]')];
    groups[0]?.querySelectorAll('button')[2]?.click();
    groups[1]?.querySelectorAll('button')[2]?.click();
  })()`);
  await wait(100);
  await shot('13-autorreporte-inicial.png');

  // 14. GAME esperando decisión (Semana 1 de 16)
  await clickButtonByText('Empezar semestre');
  await waitText('Semana 1 de 16');
  await shot('14-juego-decision.png');

  // 15. GAME retroalimentación inmediata
  await clickSelector('.game-option-card.is-interactive');
  await waitText('Siguiente semana');
  await shot('15-juego-retroalimentacion.png');

  // Volver al menú y cambiar a Valeria Quispe para área en riesgo y cierre por mínimo
  await clickButtonByText('Salir al menú');
  await waitText('Continuar · Semana');
  await clickSelector('.user-chip');
  await waitSelector('#profile-name-input');
  await clickSelector('div[aria-label="Ingresar como Valeria Quispe"]');
  await waitText('Continuar · Semana 7 de 16');

  // 16. GAME área en zona de riesgo (Valeria semana 7, Descanso en 15)
  await clickButtonByText('Continuar · Semana 7 de 16');
  await waitText('Descanso está cerca del mínimo.');
  await shot('16-juego-area-en-riesgo.png');

  // Elegir opción A (Terminarlo tú de madrugada, Descanso -15 => 0) -> 17. Cierre por mínimo
  await clickButtonByText('Terminarlo tú de madrugada');
  await waitText('Ver cierre');
  await clickButtonByText('Ver cierre');
  await waitText('llegó al mínimo');
  await shot('17-juego-cierre-minimo.png');

  // 21. POST (Autorreporte final)
  await clickButtonByText('Continuar');
  await waitText('Autorreporte final');
  await js(`(() => {
    const groups = [...document.querySelectorAll('[role="radiogroup"]')];
    groups[0]?.querySelectorAll('button')[1]?.click();
    groups[1]?.querySelectorAll('button')[3]?.click();
  })()`);
  await wait(100);
  await shot('21-autorreporte-final.png');

  // 22. RESULTS (cierre por límite)
  await clickButtonByText('Ver resultados');
  await waitText('Resultados');
  await shot('22-resultados.png');

  // 23. RESULTS detalle
  await clickButtonByText('Ver detalle');
  await waitText('Detalle de resultados');
  await shot('23-resultados-detalle.png');

  // Volver al menú -> USER_SELECT
  await clickButtonByText('Volver al menú');
  await waitText('Jugar · Empezar semestre');
  await clickSelector('.user-chip');
  await waitSelector('#profile-name-input');

  // Sembrar partida para Ana Torres en semana 10 con Estudios=85 y c12 pendiente -> cierre por máximo
  const anaMaxGame = buildSeededGame({
    id: 'game-ana-max-closure',
    startedAt: '2026-12-13T18:00:00.000Z',
    status: 'in_progress',
    pre: { mood: 4, stress: 3 },
    pendingCardId: 'c12',
    activeMs: 160_000,
    steps: [
      { cardId: 'c01', side: 'right', decisionMs: 3900 },
      { cardId: 'c02', side: 'left', decisionMs: 4100 },
      { cardId: 'c03', side: 'left', decisionMs: 3800 },
      { cardId: 'c04', side: 'left', decisionMs: 4200 },
      { cardId: 'c05', side: 'left', decisionMs: 4000 },
      { cardId: 'c06', side: 'right', decisionMs: 3700 },
      { cardId: 'c07', side: 'right', decisionMs: 4300 },
      { cardId: 'c08', side: 'right', decisionMs: 4100 },
      { cardId: 'c11', side: 'left', decisionMs: 4400 },
    ],
  });
  writeUserGames(USERS.ana.id, [anaMaxGame]);

  await clickSelector('div[aria-label="Ingresar como Ana Torres"]');
  await waitText('Continuar · Semana 10 de 16');
  await clickButtonByText('Continuar · Semana 10 de 16');
  await waitText('Quedarte ensayando la charla');
  await clickButtonByText('Quedarte ensayando la charla');
  await waitText('Ver cierre');
  await clickButtonByText('Ver cierre');
  await waitText('llegó al máximo');
  await shot('18-juego-cierre-maximo.png');

  // Salir al menú y cambiar a Diego Salazar con partida en semana 16 -> semestre completo
  await clickButtonByText('Salir al menú');
  await waitSelector('.user-chip');
  await clickSelector('.user-chip');
  await waitSelector('#profile-name-input');

  const diegoWeek16Game = buildSeededGame({
    id: 'game-diego-semester-16',
    startedAt: '2026-12-12T10:00:00.000Z',
    status: 'in_progress',
    pre: { mood: 3, stress: 3 },
    pendingCardId: 'c24',
    activeMs: 295_000,
    steps: [
      { cardId: 'c01', side: 'right', decisionMs: 3800 },
      { cardId: 'c02', side: 'left', decisionMs: 4000 },
      { cardId: 'c03', side: 'right', decisionMs: 3500 },
      { cardId: 'c04', side: 'right', decisionMs: 4200 },
      { cardId: 'c05', side: 'right', decisionMs: 3700 },
      { cardId: 'c09', side: 'left', decisionMs: 4400 },
      { cardId: 'c10', side: 'right', decisionMs: 4600 },
      { cardId: 'c11', side: 'left', decisionMs: 4300 },
      { cardId: 'c12', side: 'left', decisionMs: 4100 },
      { cardId: 'c13', side: 'right', decisionMs: 3900 },
      { cardId: 'c14', side: 'right', decisionMs: 4500 },
      { cardId: 'c17', side: 'right', decisionMs: 5000 },
      { cardId: 'c18', side: 'right', decisionMs: 4800 },
      { cardId: 'c19', side: 'left', decisionMs: 4400 },
      { cardId: 'c20', side: 'left', decisionMs: 4700 },
    ],
  });
  writeUserGames(USERS.diego.id, [diegoWeek16Game]);

  await clickSelector('div[aria-label="Ingresar como Diego Salazar"]');
  await waitText('Continuar · Semana 16 de 16');
  await clickButtonByText('Continuar · Semana 16 de 16');
  await waitText('Celebrar con amigos y descansar');
  await clickButtonByText('Celebrar con amigos y descansar');
  await waitText('Ver resumen del semestre');
  await shot('19-juego-retroalimentacion-semana-16.png');

  await clickButtonByText('Ver resumen del semestre');
  await waitText('Semestre completo');
  await shot('20-juego-semestre-completo.png');

  await clickButtonByText('Continuar');
  await waitText('Autorreporte final');
  await js(`(() => {
    const groups = [...document.querySelectorAll('[role="radiogroup"]')];
    groups[0]?.querySelectorAll('button')[3]?.click();
    groups[1]?.querySelectorAll('button')[1]?.click();
  })()`);
  await wait(100);
  await clickButtonByText('Ver resultados');
  await waitText('Resultados');
  await shot('24-resultados-semestre-completo.png');

  console.log('Todas las capturas generadas correctamente en:', outDir);
  if (!win.isDestroyed()) {
    win.destroy();
  }
}

const mainTimer = setTimeout(() => {
  console.error(`Tiempo límite interno agotado (${MAIN_TIMEOUT_MS} ms).`);
  app.exit(1);
}, MAIN_TIMEOUT_MS);

run()
  .then(() => {
    clearTimeout(mainTimer);
    app.exit(0);
  })
  .catch((err) => {
    clearTimeout(mainTimer);
    console.error('Error en captura de pantallas:', err);
    app.exit(1);
  });
