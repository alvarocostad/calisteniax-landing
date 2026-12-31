/* CalisteniaX · Quiz "Qué te está frenando"
   Preguntas + lógica + textos del reporte. Lo usan la página, el mail y el visor interno.
   Si cambiás un texto acá, volvé a pegar este archivo en Apps Script. */

var PREGUNTAS = [
  { id: "objetivo", t: "¿Qué querés lograr primero?", o: [
    ["bajar10", "Tengo más de 10 kg para bajar"],
    ["panza", "Bajar la panza y volver a estar en forma"],
    ["musculo", "Que se note que entreno: músculo y fuerza"],
    ["dominada", "Hacer mis primeras dominadas"],
    ["skill", "Sacar un movimiento: muscle up, vertical, front lever"],
    ["constancia", "Volver a ser constante y moverme bien"]] },
  { id: "entreno", t: "En una semana normal, ¿cómo entrenás?", h: "La semana normal, no la mejor.", o: [
    ["nada", "Hoy no estoy entrenando"],
    ["cardio", "Correr, bici o clases, algunos días"],
    ["cardio_diario", "Cardio o HIIT casi todos los días, a fondo"],
    ["ganas", "Entreno en casa, parque o gimnasio, pero sin un plan"],
    ["fuerza34", "Pesas o gimnasio 2 a 4 veces, con un plan que progresa"],
    ["calis34", "Calistenia 2 a 4 veces, con un plan que progresa"],
    ["fuerza56", "Fuerza o calistenia 5 o 6 veces, a fondo"]] },
  { id: "barra", t: "Si te colgás de una barra ahora, ¿qué pasa?", h: "Si no lo probaste, elegí lo que creas.", o: [
    ["sin_barra", "No tengo una barra donde probar"],
    ["no_se", "No sé, hace mucho que no me cuelgo"],
    ["cuelga_poco", "Aguanto menos de 30 segundos"],
    ["cuelga30", "Aguanto 30 segundos, pero no subo"],
    ["dom1_4", "Hago de 1 a 4 dominadas completas"],
    ["dom5", "Hago de 5 a 9 dominadas completas"],
    ["dom10", "Hago 10 o más, sin balancearme"],
    ["avanzado", "Ya hago muscle ups o figuras como el front lever"]] },
  { id: "dolor", t: "¿Te duele algo al moverte?", o: [
    ["no", "No, nada"],
    ["leve", "Una molestia que va y viene"],
    ["fuerte", "Sí, un dolor o lesión que me frena"]] },
  { id: "energia", multi: true, t: "¿Cómo te sentís en un día normal?", o: [
    ["tarde", "Arranco bien y a la tarde me apago"],
    ["despierto_cansado", "Cansado desde que me despierto"],
    ["acelerado", "Acelerado y agotado a la vez"],
    ["cafe", "Necesito café para llegar al final"],
    ["mecha_corta", "Con menos paciencia o la cabeza nublada"],
    ["bien", "Bien, con energía", true]] },
  { id: "sueno", multi: true, t: "¿Cómo dormís de verdad?", o: [
    ["madrugada", "Me despierto a la madrugada y me cuesta volver a dormir"],
    ["cabeza", "No puedo apagar la cabeza y me acuesto tarde"],
    ["menos7", "Menos de 7 horas casi todas las noches"],
    ["bien", "7 horas o más, y descanso bien", true]] },
  { id: "pasos", t: "¿Cuántos pasos hacés en un día normal?", h: "Tu celular lo sabe, si no te acordás.", o: [
    ["p4", "Menos de 4.000"],
    ["p7", "Entre 4.000 y 7.000"],
    ["p10", "Entre 7.000 y 10.000"],
    ["pmas", "Más de 10.000"],
    ["p_nose", "Ni idea"]] },
  { id: "comida", multi: true, t: "¿Cómo comés de verdad?", o: [
    ["sin_orden", "Bastante sano, pero sin un orden"],
    ["finde", "Bien hasta que llega la noche, el finde o un viaje"],
    ["picoteo", "Pico o pido comida más de lo que me gustaría"],
    ["cero", "Necesito empezar de cero"],
    ["ordenado", "Ordenado: tengo una estructura y la sostengo", true]] },
  { id: "proteina", t: "¿Y la proteína?", h: "Carne, pollo, pescado, huevos, lácteos, legumbres.", o: [
    ["cubierta", "Sé cuánto necesito y llego casi siempre"],
    ["porcion", "Una buena porción en casi todas las comidas"],
    ["a_veces", "Algunos días sí, otros no"],
    ["no_pienso", "La verdad, casi no lo pienso"]] },
  { id: "alcohol", t: "¿Cuántas copas o vasos de alcohol tomás por semana?", h: "Una semana normal, sin vueltas.", o: [
    ["a2", "De 0 a 2"],
    ["a6", "De 3 a 6"],
    ["a10", "De 7 a 10"],
    ["a15", "De 11 a 15"],
    ["amas", "Más de 15"]] },
  { id: "vida", multi: true, t: "¿Cómo es tu vida hoy?", o: [
    ["horas", "Muchas horas de trabajo y bastante estrés"],
    ["cambia", "Viajes, turnos o semanas que nunca son iguales"],
    ["hijos", "Hijos chicos que marcan el ritmo"],
    ["tiempo_mal", "Tengo tiempo, pero no lo estoy usando bien"],
    ["previsible", "Ocupada, pero bastante previsible"]] },
  { id: "ayuda", t: "¿Qué estás buscando?", h: "Así te mando lo que te sirve y nada más.", o: [
    ["solo", "Aplicar los consejos por mi cuenta"],
    ["comunidad", "Entrenar acompañado, en comunidad"],
    ["contame", "Ver mi reporte y saber cómo trabajás"],
    ["uno_a_uno", "Un entrenador que me lleve de la mano"]] }
];

/* ---------- validación (también corre del lado del mail) ---------- */
function limpiarRespuestas(r) {
  var out = {};
  PREGUNTAS.forEach(function (p) {
    var val = p.o.map(function (o) { return o[0]; });
    var sel = [].concat((r && r[p.id]) || []).filter(function (x, i, a) { return val.indexOf(x) > -1 && a.indexOf(x) === i; });
    if (!sel.length) throw new Error("Falta responder: " + p.id);
    out[p.id] = p.multi ? sel : [sel[0]];
  });
  return out;
}

/* ---------- puntaje: 0 = resuelto, 1 = es lo que más frena ---------- */
function puntajes(r) {
  var tiene = function (q, id) { return r[q].indexOf(id) > -1; };
  var uno = function (q) { return r[q][0]; };
  var alc = { a2: 0, a6: 0, a10: 1, a15: 2, amas: 2 }[uno("alcohol")];
  var d = (tiene("sueno", "menos7") ? 3 : 0) + (tiene("sueno", "madrugada") ? 2 : 0) + (tiene("sueno", "cabeza") ? 1 : 0) +
          (tiene("energia", "despierto_cansado") ? 1 : 0) + (tiene("energia", "acelerado") ? 1 : 0) + alc;
  var e = { nada: 4, ganas: 3, cardio: 3, cardio_diario: 3, fuerza34: 0, calis34: 0, fuerza56: 0 }[uno("entreno")];
  var c = { cubierta: 0, porcion: 0, a_veces: 2, no_pienso: 3 }[uno("proteina")] +
          (tiene("comida", "sin_orden") ? 1 : 0) + (tiene("comida", "finde") ? 1 : 0) +
          (tiene("comida", "picoteo") ? 1 : 0) + (tiene("comida", "cero") ? 2 : 0) + alc;
  var m = { p4: 3, p7: 2, p10: 0, pmas: 0, p_nose: 1.5 }[uno("pasos")];
  var tope = function (x) { return Math.round(Math.min(1, x) * 100) / 100; };
  return { descanso: tope(d / 5), entreno: tope(e / 4), comida: tope(c / 5), movimiento: tope(m / 4) };
}

/* Orden de decisión. Está escrito para poder leerlo y discutirlo. */
function elegirFoco(r) {
  var p = puntajes(r);
  if (r.dolor[0] === "fuerte") return "dolor";              // 1. seguridad antes que todo
  if (p.descanso >= 0.8) return "descanso";                 // 2. sin dormir, nada rinde
  if (r.entreno[0] === "nada") return "entreno";            // 3. si no hay fuerza, se arranca por ahí
  var orden = ["entreno", "descanso", "comida", "movimiento"], mejor = orden[0];
  orden.forEach(function (k) { if (p[k] > p[mejor]) mejor = k; });   // 4. gana el puntaje más alto
  if (mejor === "movimiento" && esAvanzado(r)) return "precision";    // 5. a un avanzado no se le pone de foco caminar
  return p[mejor] < 0.4 ? "precision" : mejor;              // 6. si nada pesa, ajuste fino
}

var FOCOS = {
  dolor: "Primero, ese dolor",
  descanso: "Arreglá el descanso",
  entreno: "Entrená con un plan",
  comida: "Ordená la comida",
  movimiento: "Movete más todos los días",
  precision: "Elegí una sola meta"
};

function unir(a) {
  if (a.length < 2) return a.join("");
  var u = a[a.length - 1];
  return a.slice(0, -1).join(", ") + (/^(i|hi)/i.test(u) ? " e " : " y ") + u;
}

/* ---------- el espejo: le devuelve lo que contó ---------- */
function espejo(r, foco) {
  var uno = function (q) { return r[q][0]; }, tiene = function (q, id) { return r[q].indexOf(id) > -1; };
  var quiere = { bajar10: "Querés bajar más de 10 kilos", panza: "Querés bajar la panza y volver a estar en forma",
    musculo: "Querés que se note que entrenás", dominada: /^(dom|avanzado)/.test(uno("barra")) ? "Querés mejorar tus dominadas" : "Querés tus primeras dominadas", skill: "Querés sacar un movimiento avanzado",
    constancia: "Querés volver a ser constante" }[uno("objetivo")];
  var hoy = [["entreno", { nada: "no estás entrenando", cardio: "hacés cardio o clases algunos días", cardio_diario: "hacés cardio a fondo casi todos los días",
    ganas: "entrenás, pero sin un plan", fuerza34: "entrenás fuerza con un plan", calis34: "entrenás calistenia con un plan", fuerza56: "entrenás a fondo 5 o 6 veces por semana" }[uno("entreno")]]], sumar = function (tema, x) { hoy.push([tema, x]); };
  if (uno("dolor") === "leve") sumar("dolor", "tenés una molestia que va y viene");
  if (uno("barra") === "dom10") sumar("entreno", "hacés 10 dominadas o más");
  if (uno("barra") === "avanzado") sumar("entreno", "ya manejás movimientos avanzados en la barra");
  if (tiene("sueno", "menos7")) sumar("descanso", "dormís menos de 7 horas");
  if (tiene("sueno", "madrugada")) sumar("descanso", "te despertás a la madrugada");
  else if (tiene("sueno", "cabeza")) sumar("descanso", "te cuesta apagar la cabeza a la noche");
  if (tiene("sueno", "bien")) sumar("descanso", foco === "descanso" ? "dormís tus horas, pero no te alcanza para recuperarte" : "descansás bien");
  var copas = { a10: "7 a 10", a15: "11 a 15", amas: "más de 15" }[uno("alcohol")];
  if (copas) sumar("alcohol", "tomás " + (uno("alcohol") === "amas" ? copas : "de " + copas) + " copas por semana");
  if (uno("proteina") === "a_veces" || uno("proteina") === "no_pienso") sumar("proteina", uno("proteina") === "a_veces" ? "la proteína aparece cuando aparece" : "casi no pensás en la proteína");
  if (tiene("comida", "finde")) sumar("comida", "la comida se te desarma a la noche o el finde");
  else if (tiene("comida", "cero")) sumar("comida", "sentís que con la comida hay que empezar de cero");
  else if (tiene("comida", "picoteo")) sumar("comida", "picás o pedís comida más de lo que querés");
  if (uno("pasos") === "p4") sumar("movimiento", "caminás menos de 4.000 pasos");
  var vida = [];
  if (tiene("vida", "horas")) vida.push("muchas horas de trabajo");
  if (tiene("vida", "cambia")) vida.push("semanas que cambian todo el tiempo");
  if (tiene("vida", "hijos")) vida.push("hijos chicos");
  // Máximo 4 datos. Se quedan cómo entrena, la molestia y lo que tiene que ver con su foco; el resto entra si hay lugar.
  var peso = function (x) { return x[0] === "entreno" || x[0] === "dolor" ? 0 : x[0] === foco || (foco === "descanso" && x[0] === "alcohol") || (foco === "comida" && x[0] === "proteina") ? 1 : x[0] === "proteina" ? 3 : 2; };
  var quedan = hoy.slice().sort(function (a, b) { return peso(a) - peso(b); }).slice(0, 4);
  hoy = hoy.filter(function (x) { return quedan.indexOf(x) > -1; }).map(function (x) { return x[1]; });
  var s = quiere + ". Hoy " + unir(hoy) + "." + (vida.length ? " Y todo eso con " + unir(vida) + "." : "");
  var fin = {
    dolor: "Con un dolor que te frena, sumar entrenamiento a ciegas no es valentía, es apostar. Primero hay que saber qué es.",
    descanso: "Eso no es falta de ganas. Le estás pidiendo resultados a un cuerpo que no llega a recuperarse.",
    entreno: uno("entreno") === "nada" ? "No te falta información. Te falta un punto de partida chico, que entre en tu semana de verdad." :
      "El esfuerzo está. Lo que falta es que cada semana le pida al cuerpo un poco más que la anterior.",
    comida: puntajes(r).entreno < 0.5 ? "El entrenamiento no es lo que te frena. La comida todavía no acompaña lo que hacés." :
      "Ganas de moverte tenés. Pero la comida se lleva una parte de ese esfuerzo todas las semanas.",
    movimiento: "No estás lejos. Lo que falta pasa fuera del entrenamiento: las otras horas del día estás muy quieto.",
    precision: "Tenés resuelto lo que a la mayoría le cuesta. Desde acá no se trata de hacer más, sino de elegir mejor."
  }[foco];
  return [s, fin];
}

/* ---------- los puntos de la hoja de ruta (cada consejo va en su renglón) ---------- */
function puntoDescanso(r, esFoco) {
  var tiene = function (q, id) { return r[q].indexOf(id) > -1; }, a = r.alcohol[0], mucho = a === "a10" || a === "a15" || a === "amas";
  var mal = !tiene("sueno", "bien"), agotado = !mal && tiene("energia", "despierto_cansado"), t = [];
  if (mal) t.push(tiene("sueno", "menos7") ? "Buscá llegar a 7 horas o más. No hace falta de golpe: acostate 20 minutos antes esta semana y otros 20 la que viene." :
    "Poné una hora fija para acostarte y cuidala como una reunión.");
  else if (!mucho && !agotado) t.push("Ya dormís 7 horas o más. No lo negocies: es lo que hace rendir todo lo demás.");
  if (mucho) t.push(a === "amas" ? "El alcohol empeora el sueño, incluso con dos copas. Bajalo de a poco, sin cortarlo de golpe. Si te cuesta, hablalo con tu médico: es más común de lo que parece." :
    "El alcohol empeora el sueño, incluso con dos copas. Dejá de lunes a jueves sin alcohol y elegí el momento del finde que más vale la pena.");
  if (agotado) t.push("Si dormís bien y te seguís levantando cansado durante varias semanas, consultalo con tu médico.");
  if (tiene("sueno", "cabeza")) t.push("Dejá el celular 30 minutos antes y anotá en un papel lo que te da vueltas. Mañana sigue ahí.");
  if (tiene("energia", "cafe") || (mal && tiene("energia", "tarde"))) t.push("El último café, al menos 6 horas antes de acostarte.");
  if (!esFoco) t = t.slice(0, 2); // lo que no es su foco va corto: dos pasos como mucho
  return ["Descanso", t.join("\n")];
}
function puntoEntreno(r) {
  var e = r.entreno[0], b = r.barra[0], maldormido = puntajes(r).descanso >= 0.6, skill = r.objetivo[0] === "skill", t = [];
  if (r.dolor[0] === "fuerte") return ["Entrenamiento", "Antes de sumar ejercicios, que un médico o un kinesiólogo te revise ese dolor y te diga qué podés hacer. Con esa respuesta, el plan se arma alrededor de lo que sí podés mover. Si el dolor es en el pecho, o viene con mareos o falta de aire, no esperes un turno: buscá atención médica ya."];
  t.push({
    nada: "Dos días fijos de fuerza esta semana, de 30 a 40 minutos, con tres ejercicios: " + (/^(dom|avanzado)/.test(b) ? "flexiones" : "flexiones con las manos en una mesa o en la pared") + ", remo y sentadillas. De cada uno, la versión que te salga bien entre 3 y 10 veces. Cuando esas dos sesiones salgan solas, sumás la tercera.",
    cardio: "Pasá 2 de esos días a fuerza. El cardio te hace bien, pero solo no le da al músculo un motivo para crecer ni para quedarse mientras bajás de peso.",
    cardio_diario: "Bajá el cardio fuerte a 1 o 2 días y poné 3 de fuerza, con un día en el medio. Ir a fondo todos los días cansa, y cansarse no es lo mismo que progresar.",
    ganas: "Elegí 3 días y repetí los mismos ejercicios durante 4 semanas. Anotá lo que hacés y sumá una repetición, o pasá a una versión más difícil. Si no se repite, no hay con qué comparar.",
    fuerza34: "La frecuencia está bien. Revisá que cada semana algo suba: una repetición, más recorrido o una versión más difícil. Si hace un mes que está todo igual, ahí está el freno.",
    calis34: "La frecuencia está bien. Subí de versión solo cuando completes todas las series con el máximo de repeticiones que te pusiste, dos entrenamientos seguidos.",
    fuerza56: maldormido ? "Bajá a 3 o 4 días durante las próximas 3 semanas. Con este descanso, el quinto y el sexto día te suman cansancio, no progreso." :
      "El volumen alcanza. Ordenalo en bloques de 4 semanas: tres subiendo de a poco y una más liviana."
  }[e]);
  if (r.dolor[0] === "leve") t.push("Con esa molestia, quedate en el recorrido que no duele, y si colgarte la despierta, dejá la barra por ahora. Si no afloja o empeora, que la revise un médico o un kinesiólogo.");
  t.push({
    sin_barra: "Sin barra, el remo va debajo de una mesa firme: pecho hacia el borde y cuerpo derecho. Antes de cargarle tu peso, comprobá que no se mueva. La primera meta son 10 con las piernas estiradas.",
    no_se: "En la barra, empezá por colgarte y tomá el tiempo: la primera meta es aguantar 30 segundos.",
    cuelga_poco: "En la barra, la primera meta es colgarte 3 veces de 30 segundos. Antes de eso, todavía no busques la dominada.",
    cuelga30: "En la barra ya tenés el agarre. El paso que sigue es bajar lento, de 5 a 7 segundos, arrancando desde arriba.",
    dom1_4: "En la barra, hacé varias series cortas, 2 o 3 veces por semana, y dejate siempre una repetición guardada.",
    dom5: "En la barra ya tenés base. La marca que sigue son 10 dominadas sin balancearte: repartilas en más series, sin llegar al límite en todas.",
    dom10: skill ? "Con 10 dominadas, sumar repeticiones ya no es el camino al muscle up. Ahora buscá tirar más alto: 3 dominadas con el pecho a la barra y 10 fondos en barra recta. Para el front lever: 30 segundos de hollow y 8 elevaciones de piernas colgado." :
      "Con 10 dominadas, no persigas repeticiones infinitas. Sumá algo de peso o pasá a una versión más difícil, y volvé a un número más bajo.",
    avanzado: "Elegí una sola figura por bloque de 4 semanas y trabajala al principio del entrenamiento, descansado. Cuando la aguantes 10 segundos limpios en 3 series, pasá a la siguiente. Y no sueltes el básico que la sostiene."
  }[b]);
  if (b === "sin_barra" && skill) t.push("El vertical lo podés empezar contra la pared. Para el muscle up y el front lever vas a necesitar una barra, propia o de un parque.");
  if (b === "sin_barra" && r.objetivo[0] === "dominada") t.push("Para las dominadas vas a necesitar una barra, propia o de un parque. El remo te va preparando.");
  if (skill && ["no_se", "cuelga_poco", "cuelga30", "dom1_4"].indexOf(b) > -1) t.push("El movimiento que querés se apoya en una base. Tu primera marca son 5 dominadas limpias y 8 fondos.");
  return ["Entrenamiento", t.join("\n")];
}
function puntoComida(r, esFoco) {
  var p = r.proteina[0], tiene = function (id) { return r.comida.indexOf(id) > -1; }, t = [], falta = p === "a_veces" || p === "no_pienso", o = r.objetivo[0];
  // Quien arranca de cero recibe una sola regla.
  if (tiene("cero")) return ["Comida", "No cambies todo el lunes. " + (falta ? "Una sola regla durante dos semanas: una porción de proteína del tamaño de tu palma en el almuerzo y en la cena. Lo demás sigue igual por ahora." :
    "La proteína ya aparece, y eso es mucho. Ordená el almuerzo durante dos semanas y después seguí con la cena.")];
  t.push({
    cubierta: "La proteína ya la tenés. Sostenela.",
    porcion: o === "bajar10" ? "Ya comés proteína en casi todas las comidas. Sostenelo: te ayuda a cuidar el músculo mientras bajás." : "Ya comés proteína en casi todas las comidas. Ahora ponele número: entre 1,6 y 2,2 gramos por kilo de peso por día.",
    a_veces: "Empezá por la proteína: una porción del tamaño de tu palma en cada comida principal. Son unos 30 gramos de proteína y no necesitás balanza.",
    no_pienso: "Empezá por la proteína: una porción del tamaño de tu palma en cada comida principal. Con eso alcanza para arrancar, sin balanza."
  }[p]);
  if (tiene("finde")) t.push("Para la noche y el finde, decidí antes: qué comida es libre y cuál no. Con 8 de cada 10 comidas ordenadas, el asado entra.");
  if (tiene("picoteo")) t.push("Si picás a la tarde, casi siempre faltó comida antes. Sumá una merienda con proteína.");
  if (tiene("sin_orden")) t.push("Comer sano sin un orden no alcanza para saber qué ajustar. Repetí los mismos dos desayunos y dos almuerzos entre semana.");
  if (tiene("ordenado")) t.push(falta ? "El resto ya está ordenado: no lo toques." : o === "musculo" ? "Si el peso no se mueve en 3 semanas y querés crecer, sumá un puño más de arroz, papa o pan en los días que entrenás." :
    o === "bajar10" || o === "panza" ? "Si en 3 semanas la cintura no cambia, ajustá una sola cosa y volvé a medir." : "Con la comida ordenada, por ahora no busques más cambios.");
  if (!esFoco) t = t.slice(0, 2);
  return ["Comida", t.join("\n")];
}
function puntoMovimiento(r) {
  if (r.dolor[0] === "fuerte") return ["Pasos", "Por ahora no busques un número. Preguntá en la consulta cuánto te conviene caminar, y mientras tanto no camines con dolor."];
  return ["Pasos", {
    p4: "Subí de a 1.500 o 2.000 pasos sobre lo que hacés hoy. Diez minutos después de cada comida ya te acercan. La meta para más adelante es 8.000.",
    p7: "Estás cerca. Con una caminata de 15 a 20 minutos por día llegás a unos 8.000 pasos.",
    p10: "Ya estás donde hace falta. Sostenelo, sobre todo los días que no entrenás.",
    pmas: "De sobra. Acá no hay nada para corregir.",
    p_nose: "Mirá el promedio de la última semana en tu celular. Si te da menos de 7.000, sumá una caminata de 15 a 20 minutos por día."
  }[r.pasos[0]]];
}

/* ---------- por qué calistenia: cambia según de dónde viene la persona ---------- */
function esAvanzado(r) { return r.barra[0] === "dom10" || r.barra[0] === "avanzado" || (r.entreno[0] === "calis34" && r.barra[0] === "dom5"); }
function porQueCalistenia(r) {
  if (esAvanzado(r)) return ["Lo que cambia con un método", "A esta altura no suele faltar otro ejercicio. Falta saber qué marca te abre la que sigue. Medís dónde estás, trabajás 4 semanas lo que falta y volvés a medir. Y conviene que alguien mire tus videos: hay errores que desde adentro no se ven."];
  if (r.entreno[0] === "fuerza34" || r.entreno[0] === "fuerza56") return ["Qué te suma la calistenia", "Si el gimnasio te funciona, no hace falta que lo dejes. En una máquina el recorrido ya viene guiado. Con tu cuerpo lo controlás vos: la misma repetición te pide fuerza, equilibrio y coordinación. Y si la hacés completa, también trabajás la movilidad."];
  if (r.entreno[0] === "calis34") return ["Cómo seguir con la calistenia", "Ya entrenás con tu cuerpo. Lo que ordena el camino es medir: ves dónde estás, trabajás 4 semanas lo que falta para el movimiento que sigue y volvés a medir. Así sabés cuándo subir, sin adivinar."];
  return ["Por qué con calistenia", "Fuerza y músculo podés ganar en un gimnasio o con tu cuerpo. La diferencia es que acá el recorrido no lo guía una máquina, lo controlás vos: en la misma repetición entrenás también equilibrio y coordinación. Y como alcanza con el piso y " + (r.barra[0] === "sin_barra" ? "una mesa firme" : "una barra") + ", entra en tu semana aunque se complique."];
}

/* Qué clips del video le tocan. Con dolor fuerte no hay video. */
function clipsVideo(r, foco, camino) {
  if (foco === "dolor") return null;
  return { medio: foco !== "entreno" ? foco : r.entreno[0] === "nada" ? "entreno_cero" : "entreno_sinplan",
    calistenia: esAvanzado(r) ? "avanzado" : "base", invitacion: camino === "llamada" ? "llamada" : "otros" };
}

function armarReporte(nombre, respuestas) {
  var r = limpiarRespuestas(respuestas), foco = elegirFoco(r), p = puntajes(r);
  var arm = { descanso: puntoDescanso, entreno: puntoEntreno, comida: puntoComida, movimiento: puntoMovimiento };
  var claves = ["descanso", "entreno", "comida", "movimiento"];
  // Lo que ya está resuelto no gasta un punto de la hoja de ruta: se nombra en una línea y listo.
  var bien = [];
  if (p.descanso === 0 && r.sueno[0] === "bien" && ["cafe", "despierto_cansado"].every(function (x) { return r.energia.indexOf(x) < 0; })) bien.push("descanso");
  if (p.movimiento === 0 && foco !== "dolor") bien.push("movimiento");
  claves = claves.filter(function (k) { return bien.indexOf(k) < 0; });
  var primero = foco === "dolor" || foco === "precision" ? "entreno" : foco;
  claves.sort(function (a, b) { return a === primero ? -1 : b === primero ? 1 : p[b] - p[a]; });
  var segundo = { descanso: "el descanso", entreno: "el entrenamiento", comida: "la comida", movimiento: "los pasos" };
  var senal = {
    dolor: "Que sabés qué es ese dolor y qué movimientos podés hacer sin que duela.",
    descanso: "En 2 semanas: te despertás antes de la alarma algún día, llegás a la tarde sin arrastrarte y el entrenamiento cuesta menos.",
    entreno: "En 4 semanas: tenés anotado cada entrenamiento y en al menos dos ejercicios hacés más que el primer día.",
    comida: "En 3 semanas: llegás a la noche con menos hambre y la cintura, medida siempre a la misma hora, empieza a moverse.",
    movimiento: "En 2 semanas: tu promedio de pasos subió y lo sostuviste también el finde.",
    precision: "En 4 semanas: tenés una meta elegida, el número de hoy y uno nuevo para comparar."
  }[foco];
  var cierre = {
    dolor: "Empezá por la consulta. Mientras tanto, " + (claves.indexOf("descanso") > -1 ? "el descanso sí lo podés ir ordenando." : "la comida sí la podés ir ordenando."),
    precision: "Elegí una sola meta que puedas medir, dale 90 días y ordená todo lo demás alrededor de eso."
  }[foco] || "Empezá por " + segundo[foco] + ". Cuando eso esté firme, sumá " + segundo[claves[1]] + ". Si arrancás con todo junto el lunes, es más fácil que lo dejes.";
  var camino = foco === "dolor" ? "medico" : { solo: "recursos", comunidad: "comunidad", contame: "llamada", uno_a_uno: "llamada" }[r.ayuda[0]];
  return {
    nombre: String(nombre || "").trim(), foco: foco, titulo: FOCOS[foco], puntajes: p, espejo: espejo(r, foco),
    puntos: claves.map(function (k) { return arm[k](r, k === primero); }), bien: bien.length ? "Lo que ya tenés resuelto: " + unir(bien.map(function (k) { return segundo[k]; })) + ". Eso no lo toques." : "",
    senal: senal, cierre: cierre,
    final: "Esa es tu hoja de ruta. Saber qué hacer es la parte fácil. Lo que lo hace pasar es un sistema que entre en tu semana de verdad.",
    calistenia: foco === "dolor" ? null : porQueCalistenia(r), camino: camino, clips: clipsVideo(r, foco, camino)
  };
}

var CAMINOS = {
  llamada: { texto: "Si querés que lo armemos juntos, elegí un horario. Son 45 minutos y hablás conmigo.", boton: "Elegir un horario", url: "https://calendly.com/costaalvaromanuel/calisteniax" },
  comunidad: { texto: "Estoy armando un grupo para entrenar acompañados. Anotate y te aviso cuando abra.", boton: "Anotarme en la lista", url: "https://tally.so/r/Dqe0yl" },
  recursos: { texto: "Para aplicarlo por tu cuenta, acá tenés las guías gratis.", boton: "Ver las guías", url: "https://alvarocx.online/recursos/" },
  medico: { texto: "Cuando tengas la respuesta del médico o del kinesiólogo, escribime y vemos cómo seguir.", boton: "Escribirme por Instagram", url: "https://www.instagram.com/alvarocosta.fit/" }
};
var AVISO_SALUD = "Este reporte es educativo y sale de tus respuestas. No es un diagnóstico médico ni un plan nutricional. Si tenés una condición de salud, tomás medicación o hace mucho que no te movés, consultá con tu médico antes de empezar.";

if (typeof module !== "undefined") module.exports = { PREGUNTAS: PREGUNTAS, armarReporte: armarReporte, CAMINOS: CAMINOS, FOCOS: FOCOS };
