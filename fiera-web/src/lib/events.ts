/** Comunicación mínima entre componentes cliente sin estado global. */

export const SELECT_SERVICE_EVENT = 'fiera:select-service';

export function selectService(id: string) {
  window.dispatchEvent(new CustomEvent<string>(SELECT_SERVICE_EVENT, { detail: id }));
}
