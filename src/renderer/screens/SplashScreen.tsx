import React from 'react';
import logoUrl from '../assets/brand/logo.png';

export function SplashScreen(): React.ReactElement {
  return (
    <main className="splash-screen" aria-label="Cargando BalanceAct">
      <div className="splash-content">
        <img className="splash-logo" src={logoUrl} alt="BalanceAct" />
        <div className="splash-bar" role="progressbar" aria-label="Cargando aplicación" aria-valuetext="Cargando">
          <div className="splash-bar__fill" />
        </div>
        <p className="splash-subtitle">Cargando perfiles y ajustes de este equipo...</p>
      </div>
    </main>
  );
}
