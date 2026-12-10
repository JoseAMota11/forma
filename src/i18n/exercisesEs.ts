import type { Exercise, ExerciseMistake, MovementPhase } from '../data/exercises';
import type { Language } from './translations';

interface ExerciseTranslation {
  name: string;
  tagline: string;
  breathing: string;
  biomechanicsNote: string;
  phases: Pick<MovementPhase, 'name' | 'cue' | 'angleNote'>[];
  formSteps: string[];
  commonMistakes: ExerciseMistake[];
}

export const EXERCISES_ES: Record<string, ExerciseTranslation> = {
  'push-up': {
    name: 'Flexión estricta con tempo',
    tagline: 'Empuje horizontal en cadena cerrada con protracción escapular natural.',
    breathing: 'Inhala de forma continua en la bajada de 3 segundos; exhala con fuerza al superar el punto crítico.',
    biomechanicsNote: 'Permite el deslizamiento escapular libre sobre la caja torácica, fortaleciendo el serrato anterior antes de pasar a cargas en banco.',
    phases: [
      { name: 'Posición inicial', cue: 'Enrosca las manos al suelo, aprieta glúteos y activa la retroversión pélvica.', angleNote: 'Tronco 180° recto' },
      { name: 'Excéntrica', cue: 'Acerca el pecho a las manos manteniendo los codos a 40° respecto al torso.', angleNote: 'Codos a 40°' },
      { name: 'Pausa inferior', cue: 'Mantén el esternón a 2 cm del suelo con escápulas retraídas.', angleNote: 'Hombro a 90°' },
      { name: 'Concéntrica', cue: 'Empuja el suelo con firmeza y termina en protracción escapular completa.', angleNote: 'Bloqueo completo' },
    ],
    formSteps: [
      'Coloca las manos ligeramente más anchas que los hombros con los dedos medios apuntando al frente.',
      'Bloquea rodillas, aprieta glúteos y abdomen para alinear orejas, caderas y tobillos.',
      'Desciende controlado durante 3 segundos permitiendo que las escápulas se junten con suavidad.',
      'Mantén los codos a ~40° hacia atrás en lugar de abrirlos a 90°.',
      'Empuja con energía hasta extender codos y separa activamente las escápulas arriba.',
    ],
    commonMistakes: [
      { mistake: 'La zona lumbar se hunde hacia el suelo', correction: 'Mete ligeramente la pelvis y baja las costillas hacia la cadera antes de flexionar codos.' },
      { mistake: 'Codos abiertos a 90° en forma de T', correction: 'Rota las fosas de los codos hacia adelante para trazar una flecha limpia de 40°.' },
    ],
  },
  'incline-dumbbell-press': {
    name: 'Press inclinado con mancuernas',
    tagline: 'Énfasis en la porción clavicular del pectoral con trayectoria unilateral libre.',
    breathing: 'Inhala profundo arriba, mantén el bloqueo abdominal abajo y exhala al pasar la mitad del recorrido.',
    biomechanicsNote: 'La inclinación de 30° alinea la cabeza clavicular del pectoral mayor directamente contra la fuerza vertical de la gravedad.',
    phases: [
      { name: 'Preparación', cue: 'Ajusta el banco a 30°, planta los pies con firmeza y deprime escápulas contra el respaldo.', angleNote: 'Banco a 30°' },
      { name: 'Excéntrica', cue: 'Baja las mancuernas ligeramente por fuera del pecho superior con antebrazos verticales.', angleNote: 'Antebrazo vertical 90°' },
      { name: 'Estiramiento', cue: 'Pausa breve en estiramiento clavicular sin adelantar los hombros.', angleNote: 'Codo 15° bajo torso' },
      { name: 'Concéntrica', cue: 'Empuja hacia arriba y ligeramente hacia adentro en un arco convergente suave.', angleNote: 'Arco convergente' },
    ],
    formSteps: [
      'Ajusta el banco a 30°: ángulos mayores desplazan demasiado trabajo al deltoides anterior.',
      'Planta los pies planos y mantén un arco torácico natural con escápulas firmes en el respaldo.',
      'Desciende las mancuernas en 3 segundos manteniendo las muñecas apiladas sobre los codos.',
      'Haz una pausa de 1 segundo en estiramiento cómodo del pecho sin rebotar.',
      'Empuja arriba en un arco suave sin chocar las mancuernas al final.',
    ],
    commonMistakes: [
      { mistake: 'Banco demasiado inclinado (45°–60°)', correction: 'Baja el respaldo a 25°–30° para alinear las fibras pectorales superiores.' },
      { mistake: 'Muñecas dobladas hacia atrás bajo cargas altas', correction: 'Apunta los nudillos al techo manteniendo la muñeca neutra y alineada.' },
    ],
  },
  'barbell-bench-press': {
    name: 'Press de banca con barra',
    tagline: 'Empuje horizontal de máxima tensión mecánica con impulso de piernas.',
    breathing: 'Inhala arriba, sostén maniobra de Valsalva al bajar y tocar, y exhala tras superar el punto medio.',
    biomechanicsNote: 'Una ligera trayectoria en J reduce el brazo de momento horizontal en la articulación del hombro durante el bloqueo.',
    phases: [
      { name: 'Despegue', cue: 'Coloca la barra sobre los hombros; retrae y deprime escápulas en el banco.', angleNote: 'Agarre 1.5× hombros' },
      { name: 'Excéntrica', cue: 'Baja la barra hacia el esternón inferior con los codos metidos a ~50°.', angleNote: 'Descenso en J' },
      { name: 'Toque en pecho', cue: 'Toca de forma ligera y controlada en la línea inferior del pecho sin rebotar.', angleNote: 'Antebrazos verticales' },
      { name: 'Empuje total', cue: 'Impulsa los pies horizontalmente y presiona la barra ligeramente hacia atrás.', angleNote: 'Trayectoria en J' },
    ],
    formSteps: [
      'Acuéstate con los ojos bajo la barra y toma un agarre ~1.5× el ancho de tus hombros.',
      'Fija las escápulas atrás y abajo contra el banco manteniendo los glúteos apoyados.',
      'Saca la barra llevándola sobre los hombros sin perder la compactación escapular.',
      'Baja con control hacia la parte baja del esternón con antebrazos verticales de perfil.',
      'Inicia el empuje con tensión de piernas llevando la barra ligeramente atrás hacia los soportes.',
    ],
    commonMistakes: [
      { mistake: 'Rebotar la barra en el pecho y levantar la cadera', correction: 'Usa una pausa estricta de 1 segundo y empuja los pies hacia atrás, no hacia arriba.' },
      { mistake: 'Bajar la barra demasiado alto cerca de la clavícula', correction: 'Apunta a la línea inferior del pecho para mantener los codos seguros a 45°–55°.' },
    ],
  },
  'weighted-dip': {
    name: 'Fondos lastrados en paralelas',
    tagline: 'Constructor de pecho inferior y tríceps con gran extensión de hombro.',
    breathing: 'Inhala durante el descenso controlado; bloquea y exhala con fluidez al extender.',
    biomechanicsNote: 'Combina torque de flexión de hombro con fuerte extensión de codo para máximo reclutamiento en cadena cerrada.',
    phases: [
      { name: 'Soporte inicial', cue: 'Deprime los hombros lejos de las orejas e inclina el torso 20° adelante.', angleNote: 'Torso 20° inclinado' },
      { name: 'Excéntrica', cue: 'Baja lentamente hasta que el brazo alcance la paralela con codos hacia atrás.', angleNote: 'Hombro a 90°' },
      { name: 'Control inferior', cue: 'Mantén el pecho erguido sin dejar caer los hombros hacia adelante.', angleNote: 'Depresión activa' },
      { name: 'Concéntrica', cue: 'Extiende los codos con potencia conservando la ligera inclinación del torso.', angleNote: 'Extensión completa' },
    ],
    formSteps: [
      'Sostente sobre las paralelas con brazos bloqueados y escápulas deprimidas.',
      'Cruza suavemente los tobillos e inclina el torso ~20° adelante para enfatizar el pectoral inferior.',
      'Desciende durante 3 segundos hasta que el húmero quede paralelo al suelo.',
      'Mantén los antebrazos casi verticales y evita que los hombros suban hacia las orejas.',
      'Empuja con fuerza hasta bloquear los codos sin hiperextender la zona lumbar.',
    ],
    commonMistakes: [
      { mistake: 'Encoger los hombros hacia las orejas en el fondo', correction: 'Empuja activamente las barras hacia el suelo para mantener la depresión escapular.' },
      { mistake: 'Bajar rápido más allá de la movilidad activa del hombro', correction: 'Detente en la paralela del brazo hasta mejorar la movilidad de la cápsula anterior.' },
    ],
  },
  'goblet-squat': {
    name: 'Sentadilla Goblet contrabalanceada',
    tagline: 'Sentadilla con carga anterior que enseña torso erguido y profundidad limpia.',
    breathing: 'Inhalación diafragmática 360° antes de bajar; exhala suavemente al superar la paralela.',
    biomechanicsNote: 'El contrapeso frontal adelanta el centro de masa, permitiendo mayor flexión de rodilla con menor cizalla lumbar.',
    phases: [
      { name: 'Apoyo y agarre', cue: 'Pega la pesa rusa al esternón y fija el trípode plantar completo.', angleNote: 'Postura 1.1× cadera' },
      { name: 'Excéntrica', cue: 'Flexiona rodillas y cadera al unísono guiando rodillas sobre el 2.º dedo.', angleNote: 'Torso 75° erguido' },
      { name: 'Profundidad', cue: 'Codos rozan el interior de las rodillas; talones firmes y pecho alto.', angleNote: 'Cadera bajo rodilla' },
      { name: 'Concéntrica', cue: 'Empuja uniformemente por el mediopié hasta extender cadera y rodillas.', angleNote: 'Trayectoria vertical' },
    ],
    formSteps: [
      'Sujeta una pesa rusa o mancuerna pegada al esternón con los codos apuntando abajo.',
      'Separa los pies ligeramente más allá del ancho de cadera con puntas a 15°–25°.',
      'Inhala expandiendo el abdomen y baja con suavidad entre los talones.',
      'Pausa 2 segundos abajo con toda la planta apoyada y la columna neutra.',
      'Sube con fuerza empujando el suelo de manera uniforme con ambos pies.',
    ],
    commonMistakes: [
      { mistake: 'Levantar los talones al bajar profundo', correction: 'Usa pequeñas cuñas bajo los talones o abre ligeramente la postura mientras mejoras tobillos.' },
      { mistake: 'Separar la pesa del pecho', correction: 'Activa dorsales y mantén el peso pegado al esternón para proteger la espalda baja.' },
    ],
  },
  'high-bar-back-squat': {
    name: 'Sentadilla trasera barra alta',
    tagline: 'Sentadilla axial bilateral fundamental para potencia de cuádriceps y glúteos.',
    breathing: 'Respiración profunda de Valsalva arriba en cada repetición; exhala cerca del bloqueo.',
    biomechanicsNote: 'La barra alta mantiene el torso más vertical, aumentando la demanda extensora sobre la rodilla frente a la cadera.',
    phases: [
      { name: 'Apoyo y bloqueo', cue: 'Apoya la barra sobre los trapecios, mete codos debajo y bloquea el core 360°.', angleNote: 'Barra sobre mediopié' },
      { name: 'Excéntrica', cue: 'Flexiona rodillas y cadera a la vez manteniendo la barra sobre el centro del pie.', angleNote: 'Rodilla 125°' },
      { name: 'Reversión baja', cue: 'Supera la paralela con control sin relajar la tensión abdominal.', angleNote: 'Cadera bajo rótula' },
      { name: 'Concéntrica', cue: 'Empuja la espalda alta contra la barra subiendo cadera y hombros a la vez.', angleNote: 'Línea vertical' },
    ],
    formSteps: [
      'Coloca la barra sobre la masa del trapecio superior, nunca sobre la vértebra C7.',
      'Usa un agarre lo bastante cerrado para compactar la espalda alta y apunta codos abajo.',
      'Da 2–3 pasos firmes atrás, bloquea el abdomen 360° y enraíza los pies.',
      'Baja controlado en 3 segundos permitiendo que las rodillas avancen sobre los pies.',
      'Sube con potencia manteniendo sincronizado el ascenso de cadera y pecho.',
    ],
    commonMistakes: [
      { mistake: 'Rodillas colapsando hacia adentro (valgo)', correction: 'Piensa en separar el suelo con los pies y alinea las rodillas con las puntas.' },
      { mistake: 'La cadera sube más rápido que el pecho', correction: 'Empuja con los cuádriceps desde el fondo y dirige los trapecios arriba contra la barra.' },
    ],
  },
  'bulgarian-split-squat': {
    name: 'Sentadilla búlgara con mancuernas',
    tagline: 'Ejercicio unilateral clave para hipertrofia y corrección de asimetrías.',
    breathing: 'Inhala constante al descender; exhala fuerte empujando el talón delantero contra el suelo.',
    biomechanicsNote: 'La carga unilateral recluta intensamente el glúteo medio y los oblicuos para estabilizar la pelvis en el plano frontal.',
    phases: [
      { name: 'Calibración', cue: 'Apoya el empeine atrás en banco a altura de rodilla; 85% del peso delante.', angleNote: 'Tibia frontal 15°' },
      { name: 'Excéntrica', cue: 'Baja la rodilla trasera hacia abajo y ligeramente atrás con torso a 15°.', angleNote: 'Flexión cadera 105°' },
      { name: 'Estiramiento', cue: 'Detén la rodilla trasera a 3 cm del suelo sintiendo glúteo y cuádriceps tensos.', angleNote: 'Rodilla frontal 100°' },
      { name: 'Concéntrica', cue: 'Empuja por el mediopié delantero sin impulsarte con la pierna trasera.', angleNote: 'Control arriba' },
    ],
    formSteps: [
      'Siéntate en el borde del banco, estira una pierna y marca ese talón como posición del pie frontal.',
      'Apoya suavemente el empeine trasero manteniendo separación lateral al ancho de caderas.',
      'Sostén mancuernas a los lados e inclina el torso ~15° adelante.',
      'Desciende en 3 segundos hasta que la rodilla trasera se acerque al suelo.',
      'Sube exclusivamente con la pierna delantera sin hiperextender la rodilla arriba.',
    ],
    commonMistakes: [
      { mistake: 'Pies alineados en una sola línea estrecha', correction: 'Coloca los pies como rieles de tren al ancho de cadera para estabilidad instantánea.' },
      { mistake: 'Arquear la zona lumbar por intentar quedar totalmente vertical', correction: 'Permite una inclinación natural de 10°–20° paralela a la tibia delantera.' },
    ],
  },
  'kettlebell-hinge-rdl': {
    name: 'Peso muerto rumano con pesa rusa',
    tagline: 'Patrón base de bisagra de cadera para columna neutra y carga isquiotibial.',
    breathing: 'Inhala hacia las costillas bajas antes de llevar la cadera atrás; exhala al extender.',
    biomechanicsNote: 'Construye la disociación lumbo-pélvica para que el estiramiento isquiotibial —y no la flexión lumbar— marque el recorrido.',
    phases: [
      { name: 'Alineación alta', cue: 'Activa dorsales, desbloquea rodillas ~15° y alinea costillas sobre pelvis.', angleNote: 'Rodilla 165° fija' },
      { name: 'Bisagra cadera', cue: 'Empuja la cadera horizontalmente atrás rozando los muslos con la pesa.', angleNote: 'Tibias verticales' },
      { name: 'Tensión máxima', cue: 'Detente en cuanto la cadera deje de retroceder, con isquios tensos.', angleNote: 'Bisagra 75°' },
      { name: 'Extensión', cue: 'Lleva la cadera adelante apretando glúteos hasta quedar erguido.', angleNote: 'Bloqueo neutro' },
    ],
    formSteps: [
      'Párate con pies al ancho de cadera sosteniendo la pesa rusa pegada a los muslos.',
      'Mantén un leve desbloqueo de rodillas de 15° congelado durante todo el movimiento.',
      'Empuja la cadera hacia la pared trasera conservando la espalda larga y firme.',
      'Baja solo hasta donde la cadera deje de moverse atrás (normalmente bajo las rodillas).',
      'Contrae glúteos para devolver la cadera bajo los hombros sin inclinarte atrás.',
    ],
    commonMistakes: [
      { mistake: 'Convertir la bisagra en una sentadilla', correction: 'Mantén las tibias estrictamente verticales sin adelantar las rodillas.' },
      { mistake: 'Redondear la lumbar por intentar tocar el suelo', correction: 'Finaliza la bajada exactamente cuando cesa el retroceso de la pelvis.' },
    ],
  },
  'barbell-rdl': {
    name: 'Peso muerto rumano con barra',
    tagline: 'Hipertrofia máxima en estiramiento para isquiotibiales, glúteos y erectores.',
    breathing: 'Inhala y compacta el abdomen arriba; mantén el tronco rígido abajo y exhala al bloquear.',
    biomechanicsNote: 'El inicio excéntrico desde arriba maximiza la hipertrofia mediada por estiramiento en bíceps femoral y semimembranoso.',
    phases: [
      { name: 'Anclaje dorsal', cue: 'Activa dorsales pegando la barra a los muslos; desbloquea rodillas 15°.', angleNote: 'Barra en contacto' },
      { name: 'Bisagra lenta', cue: 'Desliza la cadera atrás afeitando los muslos y tibias con la barra.', angleNote: 'Tibia vertical 90°' },
      { name: 'Carga isquios', cue: 'Pausa de 1 segundo a media tibia con columna torácica y lumbar plana.', angleNote: 'Torso ~25° sobre suelo' },
      { name: 'Empuje glúteo', cue: 'Empuja el suelo y proyecta la cadera adelante hasta erguirte.', angleNote: 'Sin hiperextender' },
    ],
    formSteps: [
      'Saca la barra a altura de cadera con agarre prono justo por fuera de los muslos.',
      'Deprime dorsales como si exprimieras naranjas en las axilas para pegar la barra.',
      'Desbloquea rodillas y lleva la cadera atrás durante una excéntrica estricta de 3 segundos.',
      'Pausa 1 segundo en estiramiento máximo (media tibia) sin redondear la espalda.',
      'Impulsa la cadera adelante con glúteos firmes sin reclinarte atrás arriba.',
    ],
    commonMistakes: [
      { mistake: 'Dejar que la barra se separe hacia adelante de las piernas', correction: 'Tira activamente de la barra hacia los muslos con dorsales para reducir carga lumbar.' },
      { mistake: 'Mirar arriba al espejo extendiendo el cuello', correction: 'Fija la mirada 2 metros adelante en el suelo para mantener el cuello neutro.' },
    ],
  },
  'conventional-deadlift': {
    name: 'Peso muerto convencional con barra',
    tagline: 'Levantamiento completo de cadena posterior desde suelo muerto para fuerza pura.',
    breathing: 'Respiración diafragmática completa antes de quitar holgura; sostén hasta el bloqueo o apoyo.',
    biomechanicsNote: 'El inicio desde reposo en suelo elimina el ciclo estiramiento-acortamiento, exigiendo máxima tasa de producción de fuerza.',
    phases: [
      { name: 'Cuña sobre pie', cue: 'Barra sobre mediopié; acerca tibias a la barra y quita holgura con dorsales.', angleNote: 'Barra a 2.5 cm tibia' },
      { name: 'Despegue suelo', cue: 'Empuja el suelo con piernas evitando que la cadera se dispare antes.', angleNote: 'Ángulo estable' },
      { name: 'Paso de rodillas', cue: 'Al superar rodillas, proyecta la cadera con fuerza hacia la barra.', angleNote: 'Barra vertical' },
      { name: 'Bloqueo y pausa', cue: 'Párate erguido con costillas apiladas; baja en bisagra a parada muerta.', angleNote: 'Extensión completa' },
    ],
    formSteps: [
      'Acércate hasta que la barra corte exactamente el centro del pie (a unos 2.5 cm de las tibias).',
      'Haz bisagra y agarra justo por fuera de las piernas sin rodar la barra.',
      'Acerca suavemente las tibias a la barra, eleva el pecho y tensa la holgura de los discos.',
      'Empuja el suelo con los cuádriceps para despegar la barra con fluidez.',
      'Al pasar las rodillas, cierra glúteos para erguirte; baja controlado y reinicia cada repetición.',
    ],
    commonMistakes: [
      { mistake: 'Tirar de golpe con brazos flojos desde el suelo', correction: 'Genera tensión hasta oír el clic de los discos contra la barra antes de despegar.' },
      { mistake: 'Hiperextender la espalda baja arriba', correction: 'Termina apretando glúteos y abdominales como una plancha erguida.' },
    ],
  },
  'lat-pulldown': {
    name: 'Jalón al pecho agarre neutro',
    tagline: 'Tirón vertical escalable que aísla el dorsal ancho en extensión completa.',
    breathing: 'Exhala llevando los codos hacia las caderas; inhala en el estiramiento controlado arriba.',
    biomechanicsNote: 'El agarre neutro al ancho de hombros alinea el húmero en el plano sagital, maximizando la palanca de fibras dorsales bajas.',
    phases: [
      { name: 'Estiramiento alto', cue: 'Permite una ligera elevación escapular arriba para estirar por completo los dorsales.', angleNote: 'Hombro 170°' },
      { name: 'Fijación escapular', cue: 'Deprime las escápulas hacia abajo antes de flexionar los codos.', angleNote: 'Depresión escapular' },
      { name: 'Contracción máxima', cue: 'Dirige los codos hacia los bolsillos frontales llevando el agarre al pecho alto.', angleNote: 'Torso 15° atrás' },
      { name: 'Retorno lento', cue: 'Controla el ascenso durante 2 segundos resistiendo la tracción.', angleNote: 'Línea de cable limpia' },
    ],
    formSteps: [
      'Ajusta las almohadillas sobre los muslos y toma un agarre neutro al ancho de los hombros.',
      'Inicia con los brazos extendidos arriba logrando un estiramiento dorsal completo.',
      'Comienza cada repetición bajando los hombros lejos de las orejas.',
      'Conduce los codos hacia las caderas hasta acercar las manos a la clavícula.',
      'Pausa 1 segundo abajo y regresa lentamente arriba sin dejar caer las placas.',
    ],
    commonMistakes: [
      { mistake: 'Inclinarse 45° hacia atrás convirtiéndolo en remo', correction: 'Mantén el torso entre 10° y 15° para conservar la línea vertical sobre los dorsales.' },
      { mistake: 'Tirar con muñecas flexionadas y exceso de bíceps', correction: 'Usa agarre falso sin pulgar y concéntrate en bajar los codos como palancas.' },
    ],
  },
  'strict-pull-up': {
    name: 'Dominada estricta pronada',
    tagline: 'Referencia en cadena cerrada para amplitud dorsal y fuerza relativa.',
    breathing: 'Exhala elevando el pecho hacia la barra; inhala controlado hasta colgar por completo.',
    biomechanicsNote: 'La suspensión libre exige aducción humeral, depresión escapular y control abdominal anti-balanceo simultáneos.',
    phases: [
      { name: 'Colgado activo', cue: 'Activa dorsales desde extensión total, cruza tobillos y mantén abdomen firme.', angleNote: 'Extensión total' },
      { name: 'Subida estricta', cue: 'Baja los codos hacia las costillas proyectando el esternón a la barra.', angleNote: 'Torso vertical' },
      { name: 'Pausa superior', cue: 'Supera la barra limpiamente con barbilla/clavícula sin estirar el cuello.', angleNote: 'Escápulas deprimidas' },
      { name: 'Excéntrica', cue: 'Desciende en 2 segundos completos hasta extender totalmente los codos.', angleNote: 'Sin balanceo' },
    ],
    formSteps: [
      'Sujeta la barra ligeramente más allá del ancho de hombros con palmas al frente.',
      'Mantén una leve tensión de cuerpo hueco con glúteos y abdomen firmes para evitar vaivén.',
      'Deprime primero las escápulas y luego empuja los codos abajo hacia las costillas.',
      'Sube hasta superar la barra con la barbilla dirigiendo el pecho alto hacia ella.',
      'Desciende suave en 2 segundos hasta estirar los brazos por completo en cada repetición.',
    ],
    commonMistakes: [
      { mistake: 'Medias repeticiones sin estirar los codos abajo', correction: 'Extiende por completo los brazos en cada repetición para aprovechar la zona estirada.' },
      { mistake: 'Rotar los hombros hacia adelante arriba', correction: 'Mantén el pecho orgulloso y lleva el esternón a la barra en lugar de estirar el cuello.' },
    ],
  },
  'weighted-pull-up': {
    name: 'Dominada lastrada con cinturón',
    tagline: 'Sobrecarga progresiva vertical para densidad dorsal y fuerza de agarre.',
    breathing: 'Inhala profundo en colgado activo, estabiliza el tronco contra el lastre y exhala al subir.',
    biomechanicsNote: 'El lastre vertical escala la tensión mecánica más allá del umbral de resistencia con peso corporal.',
    phases: [
      { name: 'Colgado lastrado', cue: 'Estabiliza el disco entre los muslos hasta detener cualquier péndulo.', angleNote: 'Cero balanceo' },
      { name: 'Fase de empuje', cue: 'Acelera bajando los codos con potencia hacia la caja torácica.', angleNote: 'Alta potencia' },
      { name: 'Cierre arriba', cue: 'Pasa la barra limpiamente con hombros abajo y atrás.', angleNote: 'Pecho elevado' },
      { name: 'Bajada frenada', cue: 'Resiste la gravedad durante 2 segundos completos hasta colgar activo.', angleNote: 'Protege tendones' },
    ],
    formSteps: [
      'Asegura el disco en un cinturón de lastre sobre la cadera para que cuelgue vertical.',
      'Desciende del cajón al colgado activo y frena todo balanceo antes de iniciar.',
      'Activa con depresión escapular firme y dirige los codos hacia la cintura.',
      'Supera la barra limpiamente sin patear con las rodillas.',
      'Baja con estricto control excéntrico para cuidar tendones de bíceps y codos.',
    ],
    commonMistakes: [
      { mistake: 'Dejarse caer rápido abajo bajo carga', correction: 'Respeta una bajada controlada de 2 segundos hasta la extensión completa.' },
      { mistake: 'Impulsar el disco adelante balanceando piernas', correction: 'Mantén las piernas rectas o cruzadas con glúteos activados.' },
    ],
  },
  'seated-cable-row': {
    name: 'Remo sentado en polea baja',
    tagline: 'Tirón horizontal de tensión constante para grosor de espalda media y romboides.',
    breathing: 'Exhala llevando el agarre hacia las costillas bajas; inhala abriendo escápulas al frente.',
    biomechanicsNote: 'La línea horizontal del cable ofrece resistencia uniforme desde la protracción máxima hasta la retracción escapular.',
    phases: [
      { name: 'Estiramiento', cue: 'Deja que las escápulas se deslicen adelante manteniendo la lumbar erguida.', angleNote: 'Torso vertical 90°' },
      { name: 'Retracción', cue: 'Junta las escápulas atrás conduciendo los codos pegados al torso.', angleNote: 'Codos pegados' },
      { name: 'Pausa dorsal', cue: 'Sostén el agarre junto al abdomen alto durante 1 segundo completo.', angleNote: 'Retracción total' },
      { name: 'Excéntrica', cue: 'Extiende los brazos adelante con control sin colapsar la espalda baja.', angleNote: 'Tensión constante' },
    ],
    formSteps: [
      'Siéntate erguido con rodillas ligeramente flexionadas y columna alineada.',
      'Comienza con los brazos extendidos dejando que las escápulas se abran adelante.',
      'Tira del agarre hacia el abdomen superior conduciendo los codos rectos atrás.',
      'Sostén la retracción máxima 1 segundo sin encoger los trapecios hacia las orejas.',
      'Controla el retorno hacia adelante hasta recuperar un estiramiento amplio.',
    ],
    commonMistakes: [
      { mistake: 'Balancear el torso atrás usando impulso lumbar', correction: 'Mantén el ángulo del torso fijo: solo se mueven los brazos y las escápulas.' },
      { mistake: 'Subir los hombros y abrir los codos en exceso', correction: 'Mantén hombros bajos y desliza los codos rozando los costados.' },
    ],
  },
  'chest-supported-row': {
    name: 'Remo inclinado con pecho apoyado',
    tagline: 'Remo de hipertrofia sin impulso que elimina la fatiga lumbar.',
    breathing: 'Exhala conduciendo los codos atrás y arriba; inhala regresando al estiramiento.',
    biomechanicsNote: 'El apoyo torácico elimina la fatiga espinal axial, aislando romboides, trapecio medio y deltoides posterior.',
    phases: [
      { name: 'Apoyo en banco', cue: 'Apoya el esternón sobre banco a 30° con brazos colgando verticales.', angleNote: 'Banco a 30°' },
      { name: 'Remo concéntrico', cue: 'Lleva las mancuernas hacia las caderas con codos a 45°.', angleNote: 'Húmero a 45°' },
      { name: 'Pausa arriba', cue: 'Aprieta romboides y hombro posterior sin despegar el pecho del banco.', angleNote: 'Esternón fijo' },
      { name: 'Estiramiento', cue: 'Baja lentamente en 2 segundos permitiendo la apertura escapular.', angleNote: 'Protracción total' },
    ],
    formSteps: [
      'Ajusta un banco a 30° y apóyate boca abajo con los pies firmes en el suelo.',
      'Deja colgar las mancuernas verticalmente hasta abrir por completo las escápulas.',
      'Rema con suavidad hacia las costillas manteniendo los codos a 45°.',
      'Pausa 1 segundo arriba sin levantar el pecho del respaldo.',
      'Baja con control hasta la extensión total antes de la siguiente repetición.',
    ],
    commonMistakes: [
      { mistake: 'Despegar el pecho del banco para dar tirones', correction: 'Reduce 10% el peso y mantén el esternón pegado todo el tiempo.' },
      { mistake: 'Flexionar muñecas y bíceps hacia los hombros', correction: 'Piensa en llevar los codos atrás hacia los bolsillos.' },
    ],
  },
  'barbell-bent-over-row': {
    name: 'Remo inclinado con barra',
    tagline: 'Remo libre pesado que combina potencia dorsal con isometría en bisagra.',
    breathing: 'Activa el core antes de inclinarte; exhala al subir a las costillas y estabiliza abajo.',
    biomechanicsNote: 'Exige sostener torque isométrico en los erectores espinales mientras genera alta potencia concéntrica de tracción.',
    phases: [
      { name: 'Anclaje bisagra', cue: 'Inclina la cadera atrás dejando el torso a 35°–45° con columna bloqueada.', angleNote: 'Torso a 40°' },
      { name: 'Tirón firme', cue: 'Lleva la barra a las costillas bajas con codos a ~45°.', angleNote: 'Barra sobre mediopié' },
      { name: 'Contacto', cue: 'Sostén una breve contracción arriba sin levantar el torso.', angleNote: 'Sin rebote de cadera' },
      { name: 'Excéntrica', cue: 'Baja la barra con control hasta brazos rectos manteniendo la bisagra.', angleNote: 'Erectores isométricos' },
    ],
    formSteps: [
      'Toma la barra ligeramente más allá del ancho de hombros e inclínate a 40° en bisagra.',
      'Fija isquiotibiales, glúteos y abdomen para que el ángulo de la espalda no cambie.',
      'Rema con decisión hacia la parte baja del esternón apretando escápulas.',
      'Haz una pausa breve al contactar sin dar sacudidas con la cadera.',
      'Baja en 2 segundos hasta estirar brazos manteniendo la barra cerca de las piernas.',
    ],
    commonMistakes: [
      { mistake: 'Ponerse casi vertical (70°+) convirtiéndolo en encogimiento', correction: 'Mantén una inclinación de 35°–45° para que trabajen las fibras horizontales.' },
      { mistake: 'Redondear la espalda baja con la fatiga', correction: 'Finaliza la serie o apoya en el suelo en cuanto se pierda la neutralidad lumbar.' },
    ],
  },
  'seated-dumbbell-press': {
    name: 'Press militar sentado con mancuernas',
    tagline: 'Empuje vertical apoyado en el plano escapular para deltoides anterior y lateral.',
    breathing: 'Inhala al bajar a la altura de las orejas; exhala empujando suavemente sobre la cabeza.',
    biomechanicsNote: 'Empujar en el plano escapular a 30° alinea la cabeza humeral de forma óptima dentro de la cavidad glenoidea.',
    phases: [
      { name: 'Plano escapular', cue: 'Ajusta el banco a 80°, sostén mancuernas junto a orejas con codos 30° adelante.', angleNote: 'Plano escapular 30°' },
      { name: 'Empuje vertical', cue: 'Presiona hacia arriba manteniendo antebrazos verticales y costillas alineadas.', angleNote: 'Antebrazos verticales' },
      { name: 'Bloqueo alto', cue: 'Finaliza con bíceps junto a las orejas y escápulas en rotación superior.', angleNote: 'Rotación completa' },
      { name: 'Excéntrica', cue: 'Desciende en 2 segundos a altura de hombros sin abrir las costillas.', angleNote: 'Profundidad controlada' },
    ],
    formSteps: [
      'Coloca el respaldo un punto por debajo de la vertical (80°) y planta los pies con fuerza.',
      'Sostén las mancuernas a la altura de las orejas con codos ~30° por delante del torso.',
      'Activa el abdomen para mantener la lumbar apoyada sin hiperarquear.',
      'Empuja suave arriba hasta extender brazos sin chocar las mancuernas.',
      'Baja controlado en 2 segundos de vuelta a la altura de las orejas.',
    ],
    commonMistakes: [
      { mistake: 'Abrir los codos completamente en línea con las orejas', correction: 'Adelanta los codos 30° al plano escapular para dar espacio subacromial sin dolor.' },
      { mistake: 'Despegar las costillas arqueando la espalda baja', correction: 'Exhala suavemente para bajar costillas y activar abdomen antes de empujar.' },
    ],
  },
  'standing-overhead-press': {
    name: 'Press militar estricto de pie con barra',
    tagline: 'Empuje vertical de cuerpo completo para fuerza de hombros y rigidez central.',
    breathing: 'Inhala y aprieta glúteos/abdomen abajo; supera la frente y exhala arriba.',
    biomechanicsNote: 'Exige rigidez de toda la cadena cinética desde el trípode plantar pasando por glúteos y core hasta el bloqueo.',
    phases: [
      { name: 'Rack frontal', cue: 'Agarre justo fuera de hombros, codos algo delante de la barra y glúteos firmes.', angleNote: 'Antebrazos apilados' },
      { name: 'Despeje facial', cue: 'Retrae suavemente el mentón para que la barra suba en línea recta vertical.', angleNote: 'Trayectoria recta' },
      { name: 'Ventana arriba', cue: 'Asoma la cabeza suavemente al pasar la frente y apila sobre el mediopié.', angleNote: 'Apilado sobre talones' },
      { name: 'Excéntrica', cue: 'Guía la barra recta de vuelta a las clavículas con codos adelante.', angleNote: 'Sin impulso de rodilla' },
    ],
    formSteps: [
      'Apoya la barra sobre el pecho alto con manos justo fuera de los hombros y muñecas neutras.',
      'Aprieta glúteos y cuádriceps con firmeza creando una base inmóvil.',
      'Retrae ligeramente el mentón y empuja la barra en línea vertical sin rodear la nariz.',
      'Al superar la frente, alinea el torso bajo la barra para que quede sobre los talones.',
      'Baja con control de vuelta a la clavícula sin inclinarte hacia atrás.',
    ],
    commonMistakes: [
      { mistake: 'Inclinarse atrás como un press inclinado', correction: 'Bloquea glúteos y cuádriceps y mantén costillas abajo antes de empujar.' },
      { mistake: 'Desviar la barra hacia adelante al rodear la cara', correction: 'Retrae levemente el mentón para subir en línea vertical sobre el centro del pie.' },
    ],
  },
  'cable-lateral-raise': {
    name: 'Elevación lateral en polea a altura de muñeca',
    tagline: 'Abducción de tensión constante para amplitud del deltoides lateral desde el estiramiento.',
    breathing: 'Exhala proyectando el brazo en el plano escapular; inhala regresando controlado.',
    biomechanicsNote: 'La polea a altura de cadera alinea el cable perpendicular al húmero al inicio, eliminando la zona muerta de las mancuernas.',
    phases: [
      { name: 'Tensión cruzada', cue: 'Coloca la polea a altura de muñeca para tensión horizontal cruzando el muslo.', angleNote: 'Polea a altura cadera' },
      { name: 'Barrido lateral', cue: 'Proyecta los nudillos hacia la pared lateral 20° hacia adelante.', angleNote: 'Arco escapular 20°' },
      { name: 'Altura hombro', cue: 'Pausa a 85°–90° de abducción manteniendo trapecios relajados.', angleNote: 'Brazo paralelo' },
      { name: 'Excéntrica', cue: 'Desciende lento en 2 segundos cruzando frente al muslo sin aflojar el cable.', angleNote: 'Tensión continua' },
    ],
    formSteps: [
      'Sitúa la polea a altura de muñeca/cadera en lugar del suelo para maximizar tensión inicial.',
      'Párate de lado a la columna sujetando el agarre con la mano más alejada.',
      'Barre el brazo hacia afuera y ligeramente adelante (~20°), pensando en alejar la mano.',
      'Detente a la altura del hombro para evitar que el trapecio superior domine.',
      'Baja lentamente durante 2 segundos manteniendo el cable tenso.',
    ],
    commonMistakes: [
      { mistake: 'Encoger el trapecio para levantar más peso', correction: 'Piensa en empujar tu mano hacia la pared opuesta en vez de subir el hombro.' },
      { mistake: 'Rotar el pulgar hacia abajo internamente', correction: 'Mantén el pulgar neutro o ligeramente elevado para cuidar el hombro.' },
    ],
  },
  'incline-dumbbell-curl': {
    name: 'Curl inclinado con mancuernas',
    tagline: 'Curl con extensión de hombro para máximo estiramiento de la cabeza larga del bíceps.',
    breathing: 'Exhala flexionando con palmas supinadas; inhala en la bajada de 3 segundos.',
    biomechanicsNote: 'Al cruzar la cabeza larga del bíceps la articulación del hombro, situar el húmero detrás del torso la pre-estira.',
    phases: [
      { name: 'Colgado atrás', cue: 'Siéntate en banco a 45° dejando los codos colgando detrás del torso.', angleNote: 'Hombro 35° atrás' },
      { name: 'Curl supinado', cue: 'Flexiona codos girando meñiques arriba sin adelantar el brazo.', angleNote: 'Húmero fijo' },
      { name: 'Flexión máxima', cue: 'Aprieta el bíceps a 135° sin descansar las pesas sobre los hombros.', angleNote: 'Tensión constante' },
      { name: 'Bajada lenta', cue: 'Desciende en 3 segundos completos hasta estirar del todo los codos.', angleNote: 'Extensión total' },
    ],
    formSteps: [
      'Ajusta el banco a 45° y apoya la espalda plana contra el respaldo.',
      'Deja que los brazos cuelguen verticalmente detrás de la caja torácica con palmas al frente.',
      'Flexiona los codos suavemente manteniendo el húmero fijo apuntando al suelo.',
      'Haz una pausa de 1 segundo arriba manteniendo la tensión sin relajar al final.',
      'Baja lento durante 3 segundos hasta activar ligeramente el tríceps abajo.',
    ],
    commonMistakes: [
      { mistake: 'Adelantar los codos frente a las costillas al subir', correction: 'Mantén los brazos apuntando rectos al suelo durante toda la serie.' },
      { mistake: 'Cortar el recorrido sin estirar el brazo abajo', correction: 'Extiende por completo los codos abajo para maximizar el estímulo en estiramiento.' },
    ],
  },
  'overhead-cable-triceps-extension': {
    name: 'Extensión de tríceps sobre cabeza en polea',
    tagline: 'Aislamiento de cabeza larga aprovechando la flexión de hombro para máxima hipertrofia.',
    breathing: 'Exhala extendiendo antebrazos arriba; inhala lento en el estiramiento trasero.',
    biomechanicsNote: 'La flexión de hombro sobre la cabeza elonga la cabeza larga biarticular del tríceps, superando en estímulo a los jalones abajo.',
    phases: [
      { name: 'Base escalonada', cue: 'Da la espalda a la polea media en postura escalonada con codos altos.', angleNote: 'Hombro 140° arriba' },
      { name: 'Estiramiento', cue: 'Deja que los antebrazos se plieguen tras la cabeza bajo tensión controlada.', angleNote: 'Estiramiento total' },
      { name: 'Extensión', cue: 'Extiende los codos sobre un eje fijo sin abrir los brazos a los lados.', angleNote: 'Codos fijos' },
      { name: 'Bloqueo', cue: 'Sostén el bloqueo completo 1 segundo con abdomen firme.', angleNote: 'Bloqueo 180°' },
    ],
    formSteps: [
      'Coloca una cuerda larga en polea media y ponte de espaldas en postura escalonada.',
      'Sube los codos junto a las orejas fijando el húmero en posición.',
      'Permite que la cuerda lleve las manos detrás de la cabeza en flexión profunda.',
      'Extiende los antebrazos hacia adelante y arriba hasta bloquear con firmeza.',
      'Resiste el regreso al estiramiento durante 3 segundos controlados.',
    ],
    commonMistakes: [
      { mistake: 'Abrir codos hacia afuera convirtiéndolo en empuje', correction: 'Mantén los codos apuntando adelante-arriba como bisagras fijas.' },
      { mistake: 'Hiperextender la lumbar para contrarrestar la polea', correction: 'Inclina el torso ligeramente 15° adelante y aprieta el abdomen.' },
    ],
  },
  'standing-calf-raise': {
    name: 'Elevación de talones de pie con pausa',
    tagline: 'Constructor de gastrocnemio con rodilla recta y pausa en estiramiento inferior.',
    breathing: 'Exhala elevándote sobre la bola del dedo gordo; inhala lento al bajar talones.',
    biomechanicsNote: 'La rodilla extendida mantiene elongado al gastrocnemio biarticular, maximizando su producción de fuerza frente a la variante sentada.',
    phases: [
      { name: 'Pausa inferior', cue: 'Sostén 2 segundos en dorsiflexión máxima eliminando el rebote del tendón.', angleNote: 'Dorsiflexión total' },
      { name: 'Impulso plantar', cue: 'Empuja por el primer y segundo metatarso sin volcar los tobillos.', angleNote: 'Rodilla extendida' },
      { name: 'Pico superior', cue: 'Aprieta los gemelos arriba durante 1 segundo completo.', angleNote: 'Flexión plantar' },
      { name: 'Bajada lenta', cue: 'Desciende suave durante 3 segundos de vuelta al estiramiento.', angleNote: 'Cero rebote' },
    ],
    formSteps: [
      'Apoya las puntas de los pies sobre el bloque con las rodillas rectas (sin hiperextender).',
      'Baja los talones hasta sentir un estiramiento profundo y pausa 2 segundos completos.',
      'Impulsa con energía hacia arriba a través de la base del dedo gordo.',
      'Sostén la contracción arriba 1 segundo antes de bajar durante 3 segundos.',
      'Evita rebotar abajo: el efecto elástico del tendón de Aquiles roba tensión al músculo.',
    ],
    commonMistakes: [
      { mistake: 'Rebotar rápido en la parte baja', correction: 'Impón una pausa muerta estricta de 2 segundos abajo en cada repetición.' },
      { mistake: 'Cargar el peso sobre el borde externo del pie', correction: 'Concentra el empuje sobre la base del primer y segundo dedo.' },
    ],
  },
  'dead-bug-press': {
    name: 'Bicho muerto en cuerpo hueco',
    tagline: 'Ejercicio anti-extensión de precisión que conecta costillas y pelvis.',
    breathing: 'Exhala largo y sostenido mientras extiendes brazo y pierna opuestos, lumbar pegada al suelo.',
    biomechanicsNote: 'Entrena el transverso y recto abdominal para resistir la extensión lumbar bajo palanca dinámica de extremidades.',
    phases: [
      { name: 'Apoyo lumbar', cue: 'Presiona suavemente la lumbar contra el suelo con rodillas a 90° sobre caderas.', angleNote: 'Pelvis neutra' },
      { name: 'Extensión cruzada', cue: 'Alarga talón y brazo opuestos manteniendo costillas ancladas abajo.', angleNote: 'Sin hueco lumbar' },
      { name: 'Pausa extendida', cue: 'Sostén el talón a 8 cm del suelo con exhalación abdominal completa.', angleNote: 'Máxima anti-extensión' },
      { name: 'Retorno', cue: 'Regresa rodilla y brazo al centro suavemente mientras inhalas.', angleNote: 'Tempo controlado' },
    ],
    formSteps: [
      'Acuéstate boca arriba con brazos apuntando al techo y caderas/rodillas a 90°.',
      'Exhala completo para bajar las costillas y apoyar suavemente la lumbar en la colchoneta.',
      'Extiende despacio pierna derecha y brazo izquierdo hacia el suelo mientras exhalas.',
      'Detente antes de que la espalda baja intente arquearse o despegarse.',
      'Pausa 1 segundo al máximo alcance, inhala suave y vuelve al centro antes de alternar.',
    ],
    commonMistakes: [
      { mistake: 'Arquear la zona lumbar al bajar la pierna', correction: 'Mantén la pierna más alta hasta que el abdomen sostenga la lumbar plana sin esfuerzo.' },
      { mistake: 'Acelerar repeticiones conteniendo la respiración', correction: 'Acompaña cada extensión con una exhalación lenta de 3 segundos.' },
    ],
  },
  'ab-wheel-rollout': {
    name: 'Extensión con rueda abdominal de rodillas',
    tagline: 'Anti-extensión de brazo de palanca largo que genera altísima tensión en el recto.',
    breathing: 'Inhala antes de rodar, sostén bloqueo abdominal firme en la extensión y exhala al recoger.',
    biomechanicsNote: 'Aumentar la distancia horizontal entre rodillas y manos multiplica exponencialmente el torque gravitatorio sobre el abdomen.',
    phases: [
      { name: 'Retroversión', cue: 'Aprieta glúteos y mete la pelvis formando una ligera curva hueca.', angleNote: 'Torso hueco' },
      { name: 'Extensión', cue: 'Desplaza cadera y brazos hacia adelante a la vez sin dejar la cadera atrás.', angleNote: 'Cadera abierta' },
      { name: 'Palanca máxima', cue: 'Pausa 1 segundo en la máxima extensión controlada sin hundir la lumbar.', angleNote: 'Pico de palanca' },
      { name: 'Recogida', cue: 'Regresa acercando costillas a pelvis y empujando abajo con dorsales.', angleNote: 'Sin flexión de cadera' },
    ],
    formSteps: [
      'Arrodíllate sobre una colchoneta sujetando la rueda bajo los hombros con brazos rectos.',
      'Mete la pelvis y aprieta con firmeza los glúteos antes de iniciar el desplazamiento.',
      'Rueda despacio hacia adelante moviendo cadera y hombros como una sola tabla.',
      'Pausa 1 segundo en tu extensión máxima sin dolor ni arqueo lumbar.',
      'Recoge con abdomen y dorsales deteniéndote antes de la vertical para conservar tensión.',
    ],
    commonMistakes: [
      { mistake: 'Dejar la cadera fija sobre las rodillas y mover solo brazos', correction: 'Abre suavemente la cadera hacia adelante para que todo el torso baje en bloque.' },
      { mistake: 'Hundir la espalda baja en arco excesivo', correction: 'Acorta el recorrido o usa una pared como tope hasta ganar fuerza.' },
    ],
  },
  'hanging-leg-raise': {
    name: 'Elevación estricta de piernas colgado',
    tagline: 'Flexión espinal completa para abdominales eliminando el balanceo y dominio flexor.',
    breathing: 'Exhala con fuerza al enrollar la pelvis hacia las costillas; inhala suave al bajar.',
    biomechanicsNote: 'El acortamiento dinámico real del recto abdominal exige retroversión pélvica y flexión lumbar por encima de los 90°.',
    phases: [
      { name: 'Colgado quieto', cue: 'Deprime suavemente los hombros y frena cualquier balanceo previo.', angleNote: 'Cero impulso' },
      { name: 'Enrollado pélvico', cue: 'Eleva las piernas sobre 90° y enrolla el coxis hacia el techo.', angleNote: 'Flexión lumbar' },
      { name: 'Pausa arriba', cue: 'Sostén la pelvis enrollada cerca de la barra 1 segundo comprimiendo el abdomen.', angleNote: 'Contracción máxima' },
      { name: 'Bajada lenta', cue: 'Desenrolla la columna y baja piernas en 2 segundos sin balancearte atrás.', angleNote: 'Frenado excéntrico' },
    ],
    formSteps: [
      'Cuélgate de una barra con agarre al ancho de hombros y dorsales suavemente activos.',
      'Mantén las piernas rectas (o rodillas flexionadas para escalar) y sube sin patear.',
      'Cuando los muslos superen la paralela, concéntrate en enrollar la pelvis hacia el pecho.',
      'Pausa 1 segundo arriba en flexión espinal máxima.',
      'Desciende controlado en 2 segundos frenando al final para evitar el péndulo.',
    ],
    commonMistakes: [
      { mistake: 'Detenerse a 90° manteniendo la espalda baja plana', correction: 'Enrolla activamente la pelvis más allá de 90°; parar plano entrena sobre todo flexores de cadera.' },
      { mistake: 'Balancear el torso hacia atrás para impulsar piernas', correction: 'Pausa brevemente abajo en cada repetición para eliminar la inercia.' },
    ],
  },
};

export function getLocalizedExercise(exercise: Exercise, language: Language): Exercise {
  if (language !== 'es') return exercise;
  const es = EXERCISES_ES[exercise.slug];
  if (!es) return exercise;

  return {
    ...exercise,
    name: es.name,
    tagline: es.tagline,
    breathing: es.breathing,
    biomechanicsNote: es.biomechanicsNote,
    formSteps: es.formSteps,
    commonMistakes: es.commonMistakes,
    phases: exercise.phases.map((phase, idx) => {
      const t = es.phases[idx];
      if (!t) return phase;
      return {
        ...phase,
        name: t.name,
        cue: t.cue,
        angleNote: t.angleNote,
      };
    }),
  };
}
