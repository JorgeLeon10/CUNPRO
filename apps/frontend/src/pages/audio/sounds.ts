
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

// === claves de sonido quese usara desde useAudio().play('clave') ===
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
  // opcionales / libres por si quieres usarlos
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
  'timer.warning': transition2, // se puede cambiar por otro sonido si se desea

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

// Grupos/Canales para controlar volumen por tipo (coincide con lo que ya te monté)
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