import React from 'react';
import logoUrl from '../assets/brand/logo.svg';

export interface ScreenHeaderProps {
  title?: string;
  rightSlot?: React.ReactNode;
  isMenu?: boolean;
}

export function ScreenHeader({
  title,
  rightSlot,
  isMenu = false,
}: ScreenHeaderProps): React.ReactElement {
  return (
    <header className={`screen-header${isMenu ? ' screen-header--menu' : ''}`}>
      {isMenu ? (
        <img className="brand-header-logo" src={logoUrl} alt="BalanceAct" />
      ) : (
        <h1 className="screen-title">{title}</h1>
      )}
      {rightSlot ? (
        <div>{rightSlot}</div>
      ) : (
        <img className="brand-header-logo" src={logoUrl} alt="BalanceAct" />
      )}
    </header>
  );
}
