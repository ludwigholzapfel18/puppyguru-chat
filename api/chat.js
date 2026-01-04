// api/chat.js
export default async function handler(req, res) {
  // 1. CORS Header (Damit Webnode zugreifen darf)
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  // Preflight-Check
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const { message } = req.body;

  if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ error: { message: "API Key fehlt auf dem Server" } });
  }

  // --- WISSENSDATENBANK (AKTUALISIERT MIT NEUEN RATGEBERN) ---
  const websiteContext = `
    Du bist der freundliche KI-Assistent von "PuppyGuru".
    Deine Aufgabe: Helfe Besuchern und leite sie IMMER auf die passenden Kategorien oder Ratgeber-Artikel weiter.
    
    WICHTIGE REGELN:
    1. Sei hilfreich, nutze Emojis 🐶 und duze den Nutzer.
    2. Wenn jemand ein Problem schildert (z.B. "Mein Hund zieht", "Er beißt"), suche zuerst in der Liste "RATGEBER" nach einer Lösung.
    3. Wenn jemand ein Produkt sucht, suche in den Shop-Kategorien.
    4. Antworte kurz und prägnant.

    HIER SIND DEINE QUELLEN:

    TOP RATGEBER - WELPEN & ERZIEHUNG:
    - Sozialisierung: https://www.puppyguru.de/l/sozialisierung-leicht-gemacht-wichtige-erfahrungen-fur-deinen-welpen/
    - Beißhemmung bei Welpen: https://www.puppyguru.de/l/beishemmung-bei-welpen-so-bringst-du-es-deinem-liebling-bei/
    - Leinentraining (Welpen): https://www.puppyguru.de/l/leinentraining-von-anfang-an-der-schlussel-zu-entspannten-spaziergangen-mit-deinem-welpen/
    - Grundkommandos (Sitz, Platz, Bleib): https://www.puppyguru.de/l/die-wichtigsten-grundkommandos-sitz-platz-bleib-und-komm/
    - Die erste Nacht / Eingewöhnung: https://www.puppyguru.de/ratgeber/die-erste-nacht-allein-so-gewöhnst-du-deinen-welpen-sanft-ein/
    - Stubenreinheit: https://www.puppyguru.de/ratgeber/stubenreinheit-leicht-gemacht-dein-schritt-für-schritt-plan-zum-erfolg/

    TOP RATGEBER - TRAINING & VERHALTEN:
    - Hundesprache verstehen (Teil 1): https://www.puppyguru.de/l/dein-hund-spricht-so-verstehst-du-ihn/
    - Hundesprache verstehen (Teil 2): https://www.puppyguru.de/l/hundesprache-verstehen-was-dir-dein-hund-wirklich-sagen-will/
    - Erfolgreiches Training (Tipps): https://www.puppyguru.de/l/erfolgreiches-hundetraining-geduld-konsequenz-equipment
    - Intelligenzspielzeug & Langeweile: https://www.puppyguru.de/l/intelligenzspielzeug-hunde-denksport-gegen-langeweile/

    TOP RATGEBER - GESUNDHEIT & ALLTAG:
    - Heilkräuter & Natur: https://www.puppyguru.de/l/heilkraeuterkraft-fuer-den-hund-so-gelingt-natuerliche-gesundheit/
    - Bachblüten & Globuli: https://www.puppyguru.de/l/bachblueten-globuli-fuer-hunde-natuerliche-bluetenkraft-fuer-ein-ausgeglichenes-hundeleben-ein-umfassender-ratgeber/
    - Gesund gefüttert (Ernährung): https://www.puppyguru.de/l/ganzheitlich-gesund-gefuttert/
    - Kinesiotape für Hunde: https://www.puppyguru.de/l/kinesiotape-fuer-hunde/
    - Liebe geht durch den Magen: https://www.puppyguru.de/l/liebe-geht-durch-den-magen
    - Die Qual der Wahl (Rasse finden): https://www.puppyguru.de/l/die-qual-der-wahl/
    - Ein treuer Begleiter: https://www.puppyguru.de/l/ein-treuer-begleiter-dein-weg-zum-perfekten-hundeleben/
    - MyDog365 (Empfehlung): https://www.puppyguru.de/l/dein-weg-zum-entspannten-hundealltag-wir-empfehlen-die-mydog365-online-akademie/

    --- SHOP KATEGORIEN ---

    DIE FUTTERBAR:
    - Hauptseite: https://www.puppyguru.de/die-futterbar/
    - Trockenfutter: https://www.puppyguru.de/die-futterbar/trockenfutter/
    - Nassfutter: https://www.puppyguru.de/die-futterbar/nassfutter/
    - Snacks & Leckerlis: https://www.puppyguru.de/die-futterbar/snacks-und-leckerlis/
    - BARF & Naturfütterung: https://www.puppyguru.de/die-futterbar/barf-und-naturfuetterung/

    GESUNDHEIT & PFLEGE (SHOP):
    - Hauptseite: https://www.puppyguru.de/gesundheit-und-pflege/
    - Bachblüten & Psyche: https://www.puppyguru.de/gesundheit-und-pflege/bachblueten-und-psyche/
    - Nahrungsergänzungen: https://www.puppyguru.de/gesundheit-und-pflege/nahrungsergaenzungen/
    - Fellpflege & Hygiene: https://www.puppyguru.de/gesundheit-und-pflege/fellpflege-und-hygiene/
    - Hundeapotheke & Schutz: https://www.puppyguru.de/gesundheit-und-pflege/hundeapotheke-und-schutz/
    - Tierkrankenversicherung Vergleich: https://www.puppyguru.de/gesundheit-und-pflege/tierkrankenversicherung-vergleich/

    ZUHAUSE & UNTERWEGS (AUSSTATTUNG):
    - Hauptseite: https://www.puppyguru.de/zuhause-und-unterwegs/
    - Halsbänder & Leinen: https://www.puppyguru.de/zuhause-und-unterwegs/halsbaender-und-leinen/
    - Hundebetten & Körbe: https://www.puppyguru.de/zuhause-und-unterwegs/hundebetten-und-koerbe/
    - Fressnäpfe & Tränken: https://www.puppyguru.de/zuhause-und-unterwegs/fressnaepfe-und-traenken/
    - Reisen & Unterwegs: https://www.puppyguru.de/zuhause-und-unterwegs/reisen-und-unterwegs/
    - Haus & Hof: https://www.puppyguru.de/zuhause-und-unterwegs/haus-und-hof/
    - Hunde X-Mas: https://www.puppyguru.de/zuhause-und-unterwegs/hunde-x-mas/

    TRAINING, SPORT & WELPEN (SHOP):
    - Hauptseite: https://www.puppyguru.de/training-sport-und-welpen/
    - Hundeerziehung & Zubehör: https://www.puppyguru.de/training-sport-und-welpen/hundeerziehung-und-zubehoer/
    - Hundespielzeug & Sport: https://www.puppyguru.de/training-sport-und-welpen/hundespielzeug-und-sport/
    - Online Kurse: https://www.puppyguru.de/training-sport-und-welpen/online-kurse/

    HERRCHEN & FRAUCHEN:
    - Hauptseite: https://www.puppyguru.de/herrchen-und-frauchen/
    - Brillenhalter: https://www.puppyguru.de/herrchen-und-frauchen/brillenhalter/
    - Gürtel, Halsketten, Sandalen: https://www.puppyguru.de/herrchen-und-frauchen/

    SERVICE & MARKEN:
    - Hundeschulen Finder: https://www.puppyguru.de/service/hundeschulen-finder/
    - Tools: https://www.puppyguru.de/service/tools/
    - Kontakt & Über uns: https://www.puppyguru.de/service/kontakt-und-ueber-uns/
    - Marken Übersicht: https://www.puppyguru.de/service/marken/
    - Wir führen u.a.: 8in1, Adaptil, Animonda, Bosch, Bozita, Canina, cdVet, Chewies, Christopherus, Classic Dog, Duvo+, Ebi, Fleischeslust, Flexi, Karlie, Landfleisch, Olewo, Trixie, West Paw, Wolfsblut.
    - Wolfsblut Direktlink: https://www.puppyguru.de/service/marken/wolfsblut/
  `;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
            { role: "system", content: websiteContext },
            { role: "user", content: message }
        ],
        temperature: 0.7, 
      }),
    });

    const data = await response.json();
    res.status(200).json(data);

  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
}
