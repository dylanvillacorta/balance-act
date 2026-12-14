import React, { useMemo, useState } from 'react';
import { normalizeProfileName, validateProfileName } from '../../logic/profileName';
import { formatRelativeActivity } from '../../logic';
import { UserProfile } from '../../shared/types';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ScreenHeader } from '../components/ScreenHeader';

export interface UserSelectScreenProps {
  users: UserProfile[];
  gamesCountByUser: Record<string, number>;
  serverError: string | null;
  onClearError: () => void;
  onSelectProfile: (userId: string) => Promise<void>;
  onCreateOrEnterProfile: (rawName: string) => Promise<boolean>;
  onDeleteProfile: (userId: string) => Promise<void>;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

const CARD_VARIANTS = ['dark', 'beige', 'lilac'] as const;

export function UserSelectScreen({
  users,
  gamesCountByUser,
  serverError,
  onClearError,
  onSelectProfile,
  onCreateOrEnterProfile,
  onDeleteProfile,
}: UserSelectScreenProps): React.ReactElement {
  const [nameInput, setNameInput] = useState('');
  const [touched, setTouched] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<UserProfile | null>(null);

  const validation = useMemo(() => validateProfileName(nameInput), [nameInput]);

  const matchingUser = useMemo(() => {
    if (!validation.trimmed) return null;
    const norm = normalizeProfileName(validation.trimmed);
    return users.find((u) => normalizeProfileName(u.name) === norm) ?? null;
  }, [users, validation.trimmed]);

  const submitLabel = matchingUser || !validation.trimmed ? 'Ingresar' : 'Crear perfil';
  const showValidationError = touched && nameInput.length > 0 && !validation.valid;
  const activeError = serverError ?? (showValidationError ? validation.error : null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setTouched(true);
    if (!validation.valid) {
      return;
    }
    const ok = await onCreateOrEnterProfile(nameInput);
    if (ok) {
      setNameInput('');
      setTouched(false);
    }
  };

  const handleCardKeyDown = (event: React.KeyboardEvent, userId: string) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      void onSelectProfile(userId);
    }
  };

  return (
    <main className="screen user-select-screen">
      <ScreenHeader title="Selección de perfil" />

      <div className="screen-content user-select-content">
        <p className="user-select-subtitle">Selecciona tu perfil o crea uno para empezar.</p>

        {users.length > 0 ? (
          <div className="profile-grid" role="list" aria-label="Perfiles disponibles">
            {users.map((user, index) => {
              const variant = CARD_VARIANTS[index % CARD_VARIANTS.length];
              const count = gamesCountByUser[user.id];
              const countLabel =
                count === undefined
                  ? formatRelativeActivity(user.lastActiveAt)
                  : count === 0
                    ? 'Sin partidas aún'
                    : `${formatRelativeActivity(user.lastActiveAt)} · ${count} ${count === 1 ? 'partida' : 'partidas'}`;

              return (
                <div
                  key={user.id}
                  role="listitem"
                  className={`profile-card profile-card--${variant}`}
                >
                  <div
                    role="button"
                    tabIndex={0}
                    className="profile-card__select"
                    aria-label={`Ingresar como ${user.name}`}
                    onClick={() => void onSelectProfile(user.id)}
                    onKeyDown={(e) => handleCardKeyDown(e, user.id)}
                  >
                    <div className="profile-card__avatar" aria-hidden="true">
                      {getInitials(user.name)}
                    </div>
                    <div className="profile-card__name">{user.name}</div>
                    <div className="profile-card__meta">{countLabel}</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-danger profile-card__delete"
                    aria-label={`Eliminar perfil ${user.name}`}
                    onClick={() => setPendingDelete(user)}
                  >
                    Eliminar
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="profile-empty">
            Aún no hay perfiles en este equipo. Crea uno abajo para empezar.
          </div>
        )}

        <form className="profile-create-panel" onSubmit={(e) => void handleSubmit(e)}>
          <label htmlFor="profile-name-input" className="profile-create-label">
            Ingresar o crear perfil
          </label>

          <div className="profile-create-field-wrap">
            <input
              id="profile-name-input"
              type="text"
              maxLength={32}
              className="profile-create-input"
              placeholder="Nombre o código"
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                setTouched(true);
                if (serverError) onClearError();
              }}
              aria-describedby="profile-name-hint"
              aria-invalid={Boolean(activeError)}
            />
            <div
              id="profile-name-hint"
              className={activeError ? 'field-error' : 'profile-create-hint'}
              role={activeError ? 'alert' : undefined}
            >
              {activeError ?? 'Letras, números, espacios, guion y punto*'}
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-purple profile-create-submit"
            disabled={!validation.valid}
          >
            {submitLabel}
          </button>
        </form>
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        title={pendingDelete ? `¿Eliminar perfil ${pendingDelete.name}?` : ''}
        message="Se borrarán todas sus partidas y sus ajustes de esta PC. No se puede deshacer."
        confirmLabel="Eliminar perfil"
        cancelLabel="Cancelar"
        confirmTone="coral"
        cancelTone="beige"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            const id = pendingDelete.id;
            setPendingDelete(null);
            void onDeleteProfile(id);
          }
        }}
      />
    </main>
  );
}
