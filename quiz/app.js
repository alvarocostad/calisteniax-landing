(function () {
  var $ = function (id) { return document.getElementById(id); };
  var resp = {}, n = 0, bloqueado = false, CLAVE = "cx-quiz";
  try { resp = JSON.parse(sessionStorage.getItem(CLAVE)) || {}; } catch (e) {}
  var guardar = function () { try { sessionStorage.setItem(CLAVE, JSON.stringify(resp)); } catch (e) {} };

  function ir(id, foco) {
    document.querySelectorAll(".p").forEach(function (s) { s.classList.toggle("on", s.id === id); });
    window.scrollTo(0, 0);
    if (foco) $(foco).focus({ preventScroll: true });
  }
  function avance(x) {
    document.querySelector("#barra i").style.transform = "scaleX(" + x + ")";
    $("barra").setAttribute("aria-valuenow", Math.round(x * 100));
  }
  function marcar() {
    var p = PREGUNTAS[n], sel = resp[p.id] || [];
    document.querySelectorAll(".op").forEach(function (b) { b.setAttribute("aria-checked", sel.indexOf(b.dataset.id) > -1); });
    $("seguir").disabled = !sel.length;
  }
  function mostrar() {
    var p = PREGUNTAS[n]; bloqueado = false;
    avance(n / PREGUNTAS.length);
    $("cuenta").textContent = (n + 1) + " de " + PREGUNTAS.length;
    $("preg").textContent = p.t;
    $("ayuda").textContent = p.multi ? "Podés marcar más de una." : (p.h || "");
    var caja = $("ops"); caja.textContent = "";
    caja.setAttribute("role", p.multi ? "group" : "radiogroup"); caja.setAttribute("aria-labelledby", "preg");
    p.o.forEach(function (o) {
      var b = document.createElement("button"); b.type = "button"; b.className = "op"; b.dataset.id = o[0];
      b.setAttribute("role", p.multi ? "checkbox" : "radio"); b.append(o[1]);
      if (p.multi) { var i = document.createElement("i"); i.textContent = "✓"; i.setAttribute("aria-hidden", "true"); b.append(i); }
      b.onclick = function () { elegir(p, o); };
      caja.append(b);
    });
    // En las de una sola respuesta el botón aparece solo si volvió para atrás.
    $("seguir").style.visibility = p.multi || (resp[p.id] || []).length ? "visible" : "hidden";
    marcar(); $("preg").focus({ preventScroll: true });
  }
  function elegir(p, o) {
    if (bloqueado) return;
    if (!p.multi) {
      resp[p.id] = [o[0]]; guardar(); marcar(); bloqueado = true;
      setTimeout(siguiente, 260); // un instante para ver qué se marcó
      return;
    }
    var sel = (resp[p.id] || []).slice(), i = sel.indexOf(o[0]);
    if (i > -1) sel.splice(i, 1);
    else if (o[2]) sel = [o[0]]; // "estoy bien" no convive con las demás
    else { sel = sel.filter(function (id) { return !p.o.some(function (x) { return x[0] === id && x[2]; }); }); sel.push(o[0]); }
    resp[p.id] = sel; guardar(); marcar();
  }
  function siguiente() {
    bloqueado = false;
    if (!(resp[PREGUNTAS[n].id] || []).length) return;
    if (n < PREGUNTAS.length - 1) { n++; mostrar(); window.scrollTo(0, 0); }
    else { avance(1); ir("datos"); }
  }
  document.querySelector("[data-ir]").onclick = function () { ir("antes"); };
  $("arrancar").onclick = function () { n = 0; ir("quiz"); mostrar(); };
  $("seguir").onclick = siguiente;
  $("volver").onclick = function () { if (bloqueado) return; if (n) { n--; mostrar(); } else { avance(0); ir("antes"); } };
  $("datosSub").textContent = CONFIG.ENVIO ? "Dejame tu nombre y tu mail y te la mando a tu bandeja." : "Dejame tu nombre y tu mail y te la muestro.";

  $("form").onsubmit = async function (ev) {
    ev.preventDefault();
    var malo = null, ver = function (id, ok) { $(id).setAttribute("aria-invalid", !ok); if (!ok && !malo) malo = $(id); };
    ver("nombre", $("nombre").value.trim()); ver("email", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($("email").value.trim())); ver("mayor", $("mayor").checked);
    $("error").textContent = malo ? { nombre: "Falta tu nombre.", email: "Revisá el mail, algo no está bien.", mayor: "Para seguir necesito que marques la primera casilla." }[malo.id] : "";
    if (malo) { malo.focus(); return; }
    var rep;
    try { rep = armarReporte($("nombre").value, resp); } catch (e) { n = 0; ir("quiz"); mostrar(); return; }
    ir("carga"); $("enviar").disabled = true;
    var lineas = ["Leyendo tus respuestas...", "Cruzando los datos...", "Escribiendo tu hoja de ruta..."], k = 0;
    var reloj = setInterval(function () { k = Math.min(k + 1, 2); $("linea").textContent = lineas[k]; }, 1100);
    var espera = new Promise(function (ok) { setTimeout(ok, 3200); }), enviado = false;
    try {
      if (CONFIG.ENVIO) {
        var corte = new AbortController(), limite = setTimeout(function () { corte.abort(); }, 25000);
        var res = await fetch(CONFIG.ENVIO, { method: "POST", signal: corte.signal, headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ nombre: $("nombre").value.trim(), email: $("email").value.trim(), whatsapp: $("wa").value.trim(), web: $("web").value,
            mayor: true, news: $("news").checked, de: new URLSearchParams(location.search).get("de") || "", respuestas: resp }) });
        clearTimeout(limite);
        var dato = await res.json(); if (!dato.ok) throw new Error(dato.error);
        enviado = !!dato.mail;
      }
      await espera;
      final(rep, enviado);
    } catch (e) {
      $("error").textContent = "Algo falló de mi lado. Tocá el botón otra vez."; ir("datos");
    }
    clearInterval(reloj); $("enviar").disabled = false; $("linea").textContent = lineas[0];
  };

  function final(rep, enviado) {
    avance(0);
    var v = CONFIG.VIDEO, q = rep.clips, partes = q ? [v.inicio, v.medio[q.medio], v.calistenia[q.calistenia], v.historia, v.invitacion[q.invitacion]] : [];
    var hayVideo = !!q && partes.every(Boolean);
    if (hayVideo && v.casos) partes.splice(4, 0, v.casos);
    $("enviado").hidden = !enviado; $("enviado").lastElementChild.textContent = "Tu reporte va camino a tu bandeja.";
    $("finTitulo").textContent = hayVideo ? "Mirá esto antes de leer tu reporte." : rep.nombre + ", tu foco: " + rep.titulo.charAt(0).toLowerCase() + rep.titulo.slice(1) + ".";
    $("finSub").textContent = hayVideo ? "Lo que decide si tu reporte cambia algo o queda en otro mail más." : "";
    $("spam").textContent = enviado ? "Si en unos minutos no lo ves, fijate en promociones o spam." : "";
    var c = CAMINOS[rep.camino];
    $("accionTxt").textContent = c.texto; $("accionBtn").textContent = c.boton; $("accionBtn").href = c.url;
    if (rep.camino === "llamada") {
      $("accionBtn").href = "#agenda"; $("accionBtn").removeAttribute("target");
      $("agenda").src = c.url + "?hide_gdpr_banner=1&embed_type=Inline&embed_domain=" + encodeURIComponent(location.hostname || "quiz.alvarocx.online"); $("agenda").hidden = false;
    }
    pintar(rep, hayVideo); $("reporteCaja").open = !hayVideo; $("reporteCaja").firstElementChild.hidden = !hayVideo;
    if (!hayVideo) $("video").after($("reporteCaja")); // sin video, el reporte va primero
    if (hayVideo) armarVideo(partes);
    ir("final", "finTitulo");
    try { sessionStorage.removeItem(CLAVE); } catch (e) {}
  }
  function el(t, txt, clase) { var x = document.createElement(t); x.textContent = txt; if (clase) x.className = clase; return x; }
  function pintar(rep, conTitulo) {
    var a = $("reporte"), ol = document.createElement("ol"); a.textContent = "";
    if (conTitulo) a.append(el("p", rep.nombre + ", tu foco: " + rep.titulo.charAt(0).toLowerCase() + rep.titulo.slice(1), "foco"));
    rep.espejo.forEach(function (t) { a.append(el("p", t)); });
    a.append(el("h3", "Tu hoja de ruta"));
    rep.puntos.forEach(function (p) { var li = document.createElement("li"), d = document.createElement("div"); d.append(el("b", p[0])); p[1].split("\n").forEach(function (t) { d.append(el("p", t)); }); li.append(d); ol.append(li); });
    a.append(ol); if (rep.bien) a.append(el("p", rep.bien, "bien"));
    if (rep.calistenia) a.append(el("h3", rep.calistenia[0]), el("p", rep.calistenia[1]));
    a.append(el("h3", "Cómo vas a saber que funciona"), el("p", rep.senal), el("h3", "Por dónde empezar"), el("p", rep.cierre), el("p", rep.final), el("p", "Álvaro"), el("p", AVISO_SALUD, "aviso"));
  }
  // Pasa los clips uno atrás del otro en el mismo reproductor.
  function armarVideo(partes) {
    var v = document.createElement("video"), i = 0; v.controls = true; v.playsInline = true; v.preload = "metadata"; v.src = partes[0];
    v.onended = function () { if (++i < partes.length) { v.src = partes[i]; v.play(); } else { i = 0; v.src = partes[0]; } };
    partes.slice(1).forEach(function (s) { var l = document.createElement("link"); l.rel = "prefetch"; l.href = s; document.head.append(l); });
    $("video").replaceChildren(v);
  }
})();
