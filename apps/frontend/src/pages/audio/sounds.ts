// src/pages/audio/sounds.ts
import ambiente1 from '@/assets/Audios/AmbienteSonido.mp3';
import ambiente2 from '@/assets/Audios/AmbienteSonido2.mp3';
import ambiente3 from '@/assets/Audios/SonidoAmbiente3.mp3';
import ambiente4 from '@/assets/Audios/SonidoAmbiente4.mp3';

import expandir from '@/assets/Audios/Expandir.mp3';
import hoverButton from '@/assets/Audios/hover-button-287656.mp3';
import notif from '@/assets/Audios/Notifi.mp3';
import popupClic from '@/assets/Audios/Pop-up clic.mp3';
import popupUp from '@/assets/Audios/pop-up.mp3';
import rightAnswer from '@/assets/Audios/Rightanswer.mp3';
import seleccionRespuesta from '@/assets/Audios/Seleccion respuesta.mp3';
import sonidoClick from '@/assets/Audios/SonidoClick.mp3';
import transition1 from '@/assets/Audios/Transition1.mp3';
import transition2 from '@/assets/Audios/Transition2.mp3';
import transition3 from '@/assets/Audios/Transition3.mp3';
import tutorial1 from '@/assets/Audios/Tutorialop1.mp3';
import tutorial2 from '@/assets/Audios/Tutorialop2.mp3';
import tutorial3 from '@/assets/Audios/Tutorialop3.mp3';
import uiPop from '@/assets/Audios/ui-pop-sound-316482.mp3';
import wrongAnswer from '@/assets/Audios/wrong-answer-129254.mp3';

// Claves de sonido que se usan con useAudio().play('clave')
export type SoundKey =
  | 'ui.click'
  | 'ui.hover'
  | 'ui.continue'
  | 'ui.modalOpen'
  | 'ui.popup'
  | 'feedback.select'
  | 'feedback.correct'
  | 'feedback.wrong'
  | 'feedback.drop'
  | 'timer.tick'
  | 'timer.warning'
  | 'misc.transition1'
  | 'misc.transition2'
  | 'misc.transition3'
  | 'ambient.1'
  | 'ambient.2'
  | 'ambient.3'
  | 'ambient.4'
  | 'tutorial.1'
  | 'tutorial.2'
  | 'tutorial.3';

// Mapeo clave → archivo
export const SOUND_MANIFEST: Record<SoundKey, string> = {
  'ui.click': sonidoClick,
  'ui.hover': hoverButton,
  'ui.continue': uiPop,
  'ui.modalOpen': expandir,
  'ui.popup': popupUp,

  'feedback.select': seleccionRespuesta,
  'feedback.correct': rightAnswer,
  'feedback.wrong': wrongAnswer,
  'feedback.drop': popupClic,

  'timer.tick': notif,
  'timer.warning': transition2,

  'misc.transition1': transition1,
  'misc.transition2': transition2,
  'misc.transition3': transition3,

  'ambient.1': ambiente1,
  'ambient.2': ambiente2,
  'ambient.3': ambiente3,
  'ambient.4': ambiente4,

  'tutorial.1': tutorial1,
  'tutorial.2': tutorial2,
  'tutorial.3': tutorial3,
};

// Grupos/canales (para controle de volumen por tipo)
export type SoundGroup = 'master' | 'ui' | 'feedback' | 'timer' | 'ambient';

export const SOUND_GROUP: Record<SoundKey, SoundGroup> = {
  'ui.click': 'ui',
  'ui.hover': 'ui',
  'ui.continue': 'ui',
  'ui.modalOpen': 'ui',
  'ui.popup': 'ui',

  'feedback.select': 'feedback',
  'feedback.correct': 'feedback',
  'feedback.wrong': 'feedback',
  'feedback.drop': 'feedback',

  'timer.tick': 'timer',
  'timer.warning': 'timer',

  'misc.transition1': 'ui',
  'misc.transition2': 'ui',
  'misc.transition3': 'ui',

  'ambient.1': 'ambient',
  'ambient.2': 'ambient',
  'ambient.3': 'ambient',
  'ambient.4': 'ambient',

  'tutorial.1': 'ui',
  'tutorial.2': 'ui',
  'tutorial.3': 'ui',
};

// ========= Helpers extra para ambiente =========

// Lista de claves de ambiente (útil para elegir/cambiar track)
export const AMBIENT_KEYS = [
  'ambient.1',
  'ambient.2',
  'ambient.3',
  'ambient.4',
] as const satisfies ReadonlyArray<SoundKey>;

// Ambiente por defecto para autostart
export const DEFAULT_AMBIENT_KEY: SoundKey = 'ambient.2';

// Saber si una clave es de ambiente
export const isAmbientKey = (k: SoundKey) => SOUND_GROUP[k] === 'ambient';

// Rotación simple de ambientes (si algún día quieres variar automáticamente)
let _ambientIndex = 0;
export function nextAmbientKey(): SoundKey {
  const k = AMBIENT_KEYS[_ambientIndex % AMBIENT_KEYS.length];
  _ambientIndex += 1;
  return k;
}
