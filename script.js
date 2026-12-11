/* ========================================
   APERTURA DELLA BUSTA
======================================== */

const envelope = document.getElementById("envelope");
const cover = document.getElementById("cover");
const inside = document.getElementById("inside");
const invitation = document.getElementById("invitation");
const petalsBox = document.getElementById("petals");

const PETAL_IMAGES = ["foglia1.webp", "foglia2.webp", "foglia3.webp","foglia4.webp" ,"foglia5.webp" ,"foglia6.webp" ,"foglia7.webp"]
  .map((name) => "assets-autunnali/" + name);
const PETAL_COUNT = 45;
const PETAL_DELAY = 1500; // quando il lembo e' quasi aperto

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function launchPetals() {
  const spread = Math.min(650, window.innerWidth * 0.5);
  const lift = Math.min(520, window.innerHeight * 0.55);

  for (let i = 0; i < PETAL_COUNT; i++) {
    const petal = document.createElement("span");
    petal.className = "petal";

    const img = document.createElement("img");
    img.src = PETAL_IMAGES[Math.floor(Math.random() * PETAL_IMAGES.length)];
    img.alt = "";
    img.draggable = false;
    petal.appendChild(img);

    const angle = rand(-85, 85) * Math.PI / 180; // 0 = dritto verso l'alto
    const power = rand(0.55, 1);                 // forza del lancio
    const dur = rand(4, 5.6);
    const delay = rand(0, 1.6);

    petal.style.setProperty("--size", rand(26, 56).toFixed(0) + "px");
    petal.style.setProperty("--dx", (Math.sin(angle) * spread * power).toFixed(0) + "px");
    petal.style.setProperty("--up", Math.max(Math.cos(angle) * lift * power, 120).toFixed(0) + "px");
    petal.style.setProperty("--down", rand(110, 210).toFixed(0) + "px");
    petal.style.setProperty("--spin", rand(-540, 540).toFixed(0) + "deg");
    petal.style.setProperty("--dur", dur.toFixed(2) + "s");
    petal.style.setProperty("--delay", delay.toFixed(2) + "s");

    petalsBox.appendChild(petal);

    // pulizia: elimina il petalo quando ha finito
    setTimeout(() => petal.remove(), (dur + delay) * 1000 + 200);
  }
}

const leafRain = document.getElementById("leafRain");
const MAX_LEAVES = window.innerWidth < 600 ? 10 : 18;
let leafRainOn = false;

function dropLeaf(preRoll) {
  if (document.hidden || leafRain.childElementCount >= MAX_LEAVES) return;

  const leaf = document.createElement("span");
  leaf.className = "fall-leaf";

  const img = document.createElement("img");
  img.src = PETAL_IMAGES[Math.floor(Math.random() * PETAL_IMAGES.length)];
  img.alt = "";
  img.draggable = false;
  leaf.appendChild(img);

  const size = rand(18, 44);
  const dur = 17 - ((size - 18) / 26) * 8;           // grandi piu' veloci: da 17s a 9s
  const elapsed = preRoll ? rand(0, dur * 0.7) : 0;  // all'inizio alcune sono gia' a meta' caduta

  leaf.style.setProperty("--x", rand(0, 100).toFixed(1) + "%");
  leaf.style.setProperty("--size", size.toFixed(0) + "px");
  leaf.style.setProperty("--opacity", rand(0.6, 0.95).toFixed(2));
  leaf.style.setProperty("--dur", dur.toFixed(1) + "s");
  leaf.style.setProperty("--delay", "-" + elapsed.toFixed(1) + "s");
  leaf.style.setProperty("--drift", rand(-80, 120).toFixed(0) + "px");
  leaf.style.setProperty("--sway", rand(20, 55).toFixed(0) + "px");
  leaf.style.setProperty("--sway-dur", rand(2.2, 4).toFixed(2) + "s");
  leaf.style.setProperty("--phase", "-" + rand(0, 3).toFixed(2) + "s");
  leaf.style.setProperty("--tilt", rand(25, 70).toFixed(0) + "deg");

  leafRain.appendChild(leaf);
  setTimeout(() => leaf.remove(), (dur - elapsed) * 1000 + 300);
}

function startLeafRain() {
  if (leafRainOn || !leafRain) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  leafRainOn = true;

  // primo gruppo, gia' sparso sullo schermo
  for (let i = 0; i < Math.round(MAX_LEAVES / 2); i++) dropLeaf(true);

  // poi una foglia nuova ogni 0,7-1,3 secondi
  (function next() {
    dropLeaf(false);
    setTimeout(next, rand(700, 1300));
  })();
}

let opened = false;

/* ========================================
   SUONI (generati dal browser, nessun file)
======================================== */

let audioCtx = null;

function getAudio() {
    if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
}

function noiseBuffer(ctx, seconds) {
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
}

// Ceralacca che si stacca: "tac" secco, piccolo scricchiolio, tonfo sordo
function playSealSound(when = 0) {
    const ctx = getAudio();
    if (!ctx) return;
    const t = ctx.currentTime + when;

    const crack = ctx.createBufferSource();
    crack.buffer = noiseBuffer(ctx, 0.25);

    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 2200;
    band.Q.value = 1.2;

    const crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(0.0001, t);
    crackGain.gain.exponentialRampToValueAtTime(0.35, t + 0.004);
    crackGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    crackGain.gain.exponentialRampToValueAtTime(0.18, t + 0.075);
    crackGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);

    crack.connect(band);
    band.connect(crackGain);
    crackGain.connect(ctx.destination);
    crack.start(t);
    crack.stop(t + 0.25);

    const thump = ctx.createOscillator();
    thump.type = "sine";
    thump.frequency.setValueAtTime(140, t);
    thump.frequency.exponentialRampToValueAtTime(55, t + 0.1);

    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0.4, t);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);

    thump.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    thump.start(t);
    thump.stop(t + 0.14);
}

// Fruscio di carta: rumore filtrato con ampiezza che varia a scatti
function playPaperSound(when = 0, duration = 0.7) {
    const ctx = getAudio();
    if (!ctx) return;
    const t = ctx.currentTime + when;

    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx, duration);

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1200, t);
    filter.frequency.linearRampToValueAtTime(3200, t + duration);
    filter.Q.value = 0.7;

    const gain = ctx.createGain();
    const steps = 14;
    gain.gain.setValueAtTime(0.0001, t);
    for (let i = 1; i <= steps; i++) {
        const envelope = Math.sin((i / steps) * Math.PI);
        gain.gain.linearRampToValueAtTime(
            rand(0.02, 0.1) * envelope + 0.0001,
            t + (i / steps) * duration
        );
    }

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(t);
    src.stop(t + duration);
}

// Apertura della busta

const scene = document.getElementById("scene");
const hint = document.getElementById("hint");

// Tempi della sequenza (millisecondi)
const RISE_DELAY = 4000;    // il cartoncino inizia a salire mentre il lembo finisce di aprirsi
const FRONT_DELAY = 5900;  // il cartoncino, fuori dalla busta, passa in primo piano
const LEAVE_DELAY = 6200;  // la dissolvenza parte poco prima che il cartoncino si fermi (fine discesa: FRONT_DELAY + 1000)
const FADE_DURATION = 900; // durata della dissolvenza della copertina

// Adatta la scena allo schermo (telefoni e finestre basse)
function fitScene() {
    const scale = Math.min(
        1,
        window.innerWidth / 470,
        window.innerHeight / 640
    );

    cover.style.setProperty("--fit", scale.toFixed(3));
}

fitScene();
window.addEventListener("resize", fitScene);

// Dissolvenza dalla busta alla partecipazione
function showInvitation() {
    cover.classList.add("is-leaving");

    setTimeout(() => {
        cover.style.display = "none";
        inside.style.display = "flex";
		startLeafRain();
        window.scrollTo(0, 0);

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                invitation.classList.add("visible");
            });
        });

    }, FADE_DURATION);
}

function openEnvelope() {
    if (opened) return;

    opened = true;

    hint.style.opacity = "0";
	playSealSound(0);                           // la ceralacca si stacca
    playPaperSound(0.6, 0.5);                   // il lembo si solleva
    playPaperSound(RISE_DELAY / 1000, 1.2);     // il cartoncino scivola fuori

    // Fase 1: si apre il lembo
    scene.classList.add("is-open");

    // Fase 2: il cartoncino esce dalla busta
    setTimeout(() => scene.classList.add("is-rise"), RISE_DELAY);

    // Fase 3: il cartoncino passa davanti alla busta
    setTimeout(() => scene.classList.add("is-front"), FRONT_DELAY);

    // Fase 4: si mostra la partecipazione completa
    setTimeout(showInvitation, LEAVE_DELAY);
	setTimeout(launchPetals, PETAL_DELAY);
}


// Clic sulla busta
envelope.addEventListener("click", openEnvelope);

// Accessibilità: apertura anche con Invio o Spazio
envelope.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openEnvelope();
    }
});


/* ========================================
   CONTO ALLA ROVESCIA MATRIMONIO
======================================== */

const weddingDate = new Date(
    "2027-10-18T00:00:00+02:00"
).getTime();

let countdownInterval;

/* ========================================
   PULSANTI FOTO
   - fino alle nozze: caricamento non disponibile
   - dal giorno delle nozze: si possono caricare le foto
   - da FOTO_VISIONE: caricamento chiuso, si possono guardare le foto
======================================== */

const FOTO_VISIONE = new Date("2027-10-18T00:00:00+02:00").getTime();   // da rimettere: 2027-10-22
const FOTO_CARTELLA = "https://drive.google.com/drive/folders/1K33ULAMjFnZevk4aG3n0JgnAb8iHGCbE?usp=sharing";

const photosBtn = document.getElementById("photos-btn");
const photosNote = document.getElementById("photos-note");
const photosView = document.getElementById("photos-view");

const adesso = Date.now();

if (photosBtn && photosNote) {
    if (adesso >= FOTO_VISIONE) {
        // Caricamento chiuso: il pulsante resta grigio, cambia solo la nota
        photosNote.textContent = "Il caricamento delle foto è terminato";
    } else if (adesso >= weddingDate) {
        // Periodo di caricamento
        photosBtn.href = "foto.html";
        photosBtn.classList.remove("is-locked");
        photosBtn.removeAttribute("aria-disabled");
        photosNote.hidden = true;
    }
}

const photosViewNote = document.getElementById("photos-view-note");

if (photosView && adesso >= FOTO_VISIONE) {
    photosView.href = FOTO_CARTELLA;
    photosView.classList.remove("is-locked");
    photosView.removeAttribute("aria-disabled");

    if (photosViewNote) {
        photosViewNote.hidden = true;
    }
}


function updateCountdown() {

    const now = new Date().getTime();
    const difference = weddingDate - now;

    const daysElement = document.getElementById("days");
    const hoursElement = document.getElementById("hours");
    const minutesElement = document.getElementById("minutes");
    const secondsElement = document.getElementById("seconds");

    if (
        !daysElement ||
        !hoursElement ||
        !minutesElement ||
        !secondsElement
    ) {
        return;
    }

    if (difference <= 0) {

        document.getElementById("countdown").innerHTML =
            "<p>IL NOSTRO GIORNO È ARRIVATO!</p>";

        clearInterval(countdownInterval);
        return;
    }

    const days = Math.floor(
        difference / (1000 * 60 * 60 * 24)
    );

    const hours = Math.floor(
        (difference / (1000 * 60 * 60)) % 24
    );

    const minutes = Math.floor(
        (difference / (1000 * 60)) % 60
    );

    const seconds = Math.floor(
        (difference / 1000) % 60
    );

    daysElement.textContent = String(days).padStart(3, "0");
    hoursElement.textContent = String(hours).padStart(2, "0");
    minutesElement.textContent = String(minutes).padStart(2, "0");
    secondsElement.textContent = String(seconds).padStart(2, "0");
}

updateCountdown();

countdownInterval = setInterval(updateCountdown, 1000);


/* ========================================
   MODULO RSVP
   GESTIONE DEI CAMPI DINAMICI
======================================== */

const rsvpForm = document.getElementById("rsvpForm");

const dettagliPartecipazione =
    document.getElementById("dettagli-partecipazione");

const descrizioneContainer =
    document.getElementById("descrizione-container");

const adultiSelect = document.getElementById("adulti");
const bambiniSelect = document.getElementById("bambini");

const presenzaSi = document.getElementById("presenza-si");

const esigenzeNo = document.getElementById("esigenze-no");
const esigenzeSi = document.getElementById("esigenze-si");

const descrizioneInput =
    document.getElementById("descrizione");

const rsvpSubmit = document.getElementById("rsvp-submit");
const rsvpMessage = document.getElementById("rsvp-message");
const rsvpDialog = document.getElementById("rsvp-dialog");
const rsvpOpen = document.getElementById("rsvp-open");
const rsvpClose = document.getElementById("rsvp-close");
const rsvpThanks = document.getElementById("rsvp-thanks");

if (rsvpDialog && rsvpOpen && rsvpClose) {
    rsvpOpen.addEventListener("click", () => rsvpDialog.showModal());
    rsvpClose.addEventListener("click", () => rsvpDialog.close());

    // clic sullo sfondo scuro = chiude
    rsvpDialog.addEventListener("click", (event) => {
        if (event.target === rsvpDialog) rsvpDialog.close();
    });
}

const responseFrame =
    document.getElementById("rsvp-response-frame");


// Mostra o nasconde il campo delle esigenze alimentari
function aggiornaDescrizioneEsigenze() {

    const mostra = esigenzeSi && esigenzeSi.checked;

    if (descrizioneContainer) {
        descrizioneContainer.hidden = !mostra;
    }

    if (descrizioneInput) {
        descrizioneInput.disabled = !mostra;
        descrizioneInput.required = mostra;

        if (!mostra) {
            descrizioneInput.value = "";
        }
    }
}


// Mostra o nasconde i dettagli della partecipazione
function aggiornaDettagliPartecipazione() {

    const mostra = presenzaSi && presenzaSi.checked;

    if (dettagliPartecipazione) {
        dettagliPartecipazione.hidden = !mostra;
    }

    const campi = [
        adultiSelect,
        bambiniSelect,
        esigenzeNo,
        esigenzeSi
    ];

    campi.forEach((campo) => {
        if (campo) {
            campo.disabled = !mostra;
        }
    });

    // Se la persona non partecipa,
    // ripristina i valori iniziali
    if (!mostra) {

        if (adultiSelect) {
            adultiSelect.value = "";
        }

        if (bambiniSelect) {
            bambiniSelect.value = "0";
        }

        if (esigenzeNo) {
            esigenzeNo.checked = true;
        }

        if (esigenzeSi) {
            esigenzeSi.checked = false;
        }
    }

    aggiornaDescrizioneEsigenze();
}


// Ascolta le modifiche alla presenza
document.querySelectorAll('input[name="presenza"]').forEach(
    (campo) => {
        campo.addEventListener(
            "change",
            aggiornaDettagliPartecipazione
        );
    }
);


// Ascolta le modifiche alle esigenze alimentari
if (esigenzeNo) {
    esigenzeNo.addEventListener(
        "change",
        aggiornaDescrizioneEsigenze
    );
}

if (esigenzeSi) {
    esigenzeSi.addEventListener(
        "change",
        aggiornaDescrizioneEsigenze
    );
}


// Imposta lo stato iniziale del modulo
aggiornaDettagliPartecipazione();





/* ========================================
   INVIO RSVP A GOOGLE SHEETS
   CONFERMA REALE TRAMITE POSTMESSAGE
======================================== */

if (
    rsvpForm &&
    responseFrame &&
    rsvpSubmit &&
    rsvpMessage
) {

    let invioInCorso = false;
    let richiestaCorrente = "";
    let timeoutRisposta;


    // Avvio dell'invio
    rsvpForm.addEventListener("submit", () => {

        invioInCorso = true;

        // Genera un identificativo univoco
        richiestaCorrente = window.crypto?.randomUUID
            ? window.crypto.randomUUID()
            : Date.now() + "-" + Math.random().toString(36).slice(2);

        // Inserisce l'identificativo nel modulo
        let campoRequestId = rsvpForm.querySelector(
            'input[name="requestId"]'
        );

        if (!campoRequestId) {
            campoRequestId = document.createElement("input");
            campoRequestId.type = "hidden";
            campoRequestId.name = "requestId";
            rsvpForm.appendChild(campoRequestId);
        }

        campoRequestId.value = richiestaCorrente;

        rsvpSubmit.disabled = true;
        rsvpSubmit.textContent = "INVIO IN CORSO...";

        rsvpMessage.style.display = "block";
        rsvpMessage.textContent =
            "Stiamo registrando la tua risposta...";

        rsvpMessage.className = "";

        // Evita attese indefinite
        clearTimeout(timeoutRisposta);

        timeoutRisposta = setTimeout(() => {

            if (!invioInCorso) return;

            invioInCorso = false;

            rsvpSubmit.disabled = false;
            rsvpSubmit.textContent = "INVIA LA CONFERMA";

            rsvpMessage.style.display = "block";
            rsvpMessage.textContent =
                "Non abbiamo ricevuto conferma dal server. Controlla la connessione prima di riprovare.";

            rsvpMessage.className = "error";

        }, 30000);

    });


    // Ricezione della risposta effettiva da Apps Script
    window.addEventListener("message", (event) => {

        if (!invioInCorso) return;

        // Verifica la provenienza del messaggio
        if (
            !event.origin.endsWith("-script.googleusercontent.com")
        ) {
            return;
        }

        const risposta = event.data;

        if (
            !risposta ||
            risposta.type !== "rsvp-result" ||
            risposta.requestId !== richiestaCorrente
        ) {
            return;
        }

        clearTimeout(timeoutRisposta);

        invioInCorso = false;

        rsvpSubmit.disabled = false;
        rsvpSubmit.textContent = "INVIA LA CONFERMA";


        // Se Google conferma il salvataggio
        if (risposta.status === "success") {

            rsvpForm.style.display = "none";

            if (rsvpOpen) {
                rsvpOpen.style.display = "none";
            }

            if (rsvpThanks) {
                rsvpThanks.hidden = false;
            }

            rsvpMessage.style.display = "none";

            const successScreen =
                document.getElementById("rsvp-success");

            if (successScreen) {

                successScreen.hidden = false;

                const formContainer =
                    document.querySelector(".form-container");

                if (formContainer) {
                    formContainer.classList.add("rsvp-completed");
                }


            }

            rsvpForm.reset();
            aggiornaDettagliPartecipazione();

        } else {

            // Se Apps Script comunica un errore
            rsvpMessage.style.display = "block";

            rsvpMessage.textContent =
                risposta.message ||
                "Non è stato possibile registrare la risposta. Riprova.";

            rsvpMessage.className = "error";

        }

    });

/* ========================================
   MUSICA DI SOTTOFONDO
   Parte al primo tocco sulla busta (serve un gesto dell'utente).
======================================== */
(function () {
    var VOLUME = 0.35;          // volume finale (da 0 a 1)
    var DISSOLVENZA = 3000;     // millisecondi per arrivare al volume

    var musica = new Audio("assets-autunnali/valzer.mp3");
    musica.loop = true;
    musica.preload = "auto";
    musica.volume = 0;

    var bottone = document.getElementById("musica-toggle");
    var inRiproduzione = false;
    var avviata = false;

    function memorizza(valore) {
        try { localStorage.setItem("musicaSpenta", valore ? "1" : "0"); } catch (e) {}
    }
    function eraSpenta() {
        try { return localStorage.getItem("musicaSpenta") === "1"; } catch (e) { return false; }
    }

    function aggiornaBottone() {
        if (!bottone) { return; }
        bottone.classList.toggle("is-off", !inRiproduzione);
        bottone.setAttribute("aria-pressed", inRiproduzione ? "true" : "false");
        bottone.setAttribute("aria-label", inRiproduzione ? "Spegni la musica" : "Accendi la musica");
    }

    function salivolume() {
        var inizio = performance.now();
        function passo(ora) {
            if (!inRiproduzione) { return; }
            var t = Math.max(0, Math.min(1, (ora - inizio) / DISSOLVENZA));
            musica.volume = VOLUME * t;
            if (t < 1) { requestAnimationFrame(passo); }
        }
        requestAnimationFrame(passo);
    }

    function accendi() {
        inRiproduzione = true;
        aggiornaBottone();
        var promessa = musica.play();
        if (promessa && promessa.catch) {
            promessa.catch(function () { inRiproduzione = false; aggiornaBottone(); });
        }
        salivolume();
    }

    function spegni() {
        inRiproduzione = false;
        musica.pause();
        aggiornaBottone();
    }

    // primo tocco sulla busta: avvia la musica (se l'ospite non l'aveva spenta)
    var busta = document.querySelector("#cover .envelope");
    if (busta) {
        busta.addEventListener("click", function () {
            if (avviata) { return; }
            avviata = true;
            if (bottone) { bottone.hidden = false; }
            if (eraSpenta()) { inRiproduzione = false; aggiornaBottone(); }
            else { accendi(); }
        });
    }

    // bottone per spegnere e riaccendere
    if (bottone) {
        bottone.addEventListener("click", function () {
            if (inRiproduzione) { spegni(); memorizza(true); }
            else { accendi(); memorizza(false); }
        });
    }

    // se si cambia scheda o si blocca il telefono, la musica si ferma
    var riprendere = false;
    document.addEventListener("visibilitychange", function () {
        if (document.hidden) {
            riprendere = inRiproduzione;
            if (inRiproduzione) { musica.pause(); }
        } else if (riprendere) {
            musica.play().catch(function () {});
        }
    });
})();

}
