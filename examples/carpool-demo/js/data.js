/* Demodaten. Verein, Gegner, Orte, Personen und Kinder sind erfunden.
   Kinder erscheinen nur mit Vornamen und ohne Foto. Fotos der Erwachsenen: Unsplash (Hotlink, nicht heruntergeladen). */
(() => {
  const U = (id, w = 200) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${w}&fit=crop&q=70`;
  const IMG = (id) => `https://images.unsplash.com/photo-${id}?w=1200&q=70`;
  window.DEMO = {
    club: 'SV Blau-Weiß',
    team: 'U13',
    link: 'mitfahrt.sv-blau-weiss.example',
    meetPoint: 'Vereinsheim, Parkplatz',
    hero: IMG('1551958219-acbc608c6377'),
    /* Rollen: parent bietet Plätze an und fragt für das eigene Kind an. coach teilt ein und bestätigt. */
    people: [
      { id: 'sandra', name: 'Sandra K.', role: 'parent', car: 'Opel Zafira', photo: U('1580489944761-15a19d654956'), login: true },
      { id: 'thomas', name: 'Thomas B.', role: 'parent', car: '', photo: U('1507003211169-0a1dd7228f2d'), login: true },
      { id: 'aylin', name: 'Aylin D.', role: 'parent', car: 'VW Touran', photo: U('1438761681033-6461ffad8d80'), login: true },
      { id: 'markus', name: 'Markus W.', role: 'coach', photo: U('1472099645785-5658abf4ff4e'), login: true },
      { id: 'frank', name: 'Frank M.', role: 'parent', car: 'Skoda Octavia', photo: U('1500648767791-00dcc994a43e') },
      { id: 'claudia', name: 'Claudia S.', role: 'parent', car: 'Ford Galaxy', photo: U('1494790108377-be9c29b29330') },
      { id: 'eltern', name: 'Eltern', role: 'parent', photo: '' }
    ],
    kids: [
      { id: 'lena', name: 'Lena', parent: 'sandra' },
      { id: 'jonas', name: 'Jonas', parent: 'thomas' },
      { id: 'emre', name: 'Emre', parent: 'aylin' },
      { id: 'paul', name: 'Paul', parent: 'frank' },
      { id: 'mia', name: 'Mia', parent: 'claudia' },
      { id: 'ben', name: 'Ben', parent: 'eltern' },
      { id: 'noah', name: 'Noah', parent: 'eltern' },
      { id: 'finn', name: 'Finn', parent: 'eltern' },
      { id: 'leon', name: 'Leon', parent: 'eltern' },
      { id: 'hanna', name: 'Hanna', parent: 'eltern' },
      { id: 'luis', name: 'Luis', parent: 'eltern' },
      { id: 'matteo', name: 'Matteo', parent: 'eltern' }
    ],
    /* Auswärtsspiele. rides: wer fährt und wie viele Plätze frei sind (ohne eigene Kinder).
       reqs: Anfragen für ein Kind. ride = eingeteilt bei, status angefragt | bestätigt, self = fährt selbst */
    games: [
      { id: 'g1', date: '2027-01-09', dep: '08:15', kick: '09:30', comp: 'Hallenturnier', opp: 'Hallencup der SG Lindental', place: 'Sporthalle Schulzentrum, Lindental', km: 22, min: 25,
        img: IMG('1529900748604-07564a03e7a6'), confirmed: '2026-12-18',
        rides: [{ driver: 'claudia', seats: 3, legs: 'both' }, { driver: 'frank', seats: 3, legs: 'both' }],
        reqs: [
          { kid: 'jonas', ride: 'claudia', status: 'bestätigt', legs: 'both' }, { kid: 'ben', ride: 'claudia', status: 'bestätigt', legs: 'both' },
          { kid: 'noah', ride: 'claudia', status: 'bestätigt', legs: 'both' }, { kid: 'lena', ride: 'frank', status: 'bestätigt', legs: 'both' },
          { kid: 'finn', ride: 'frank', status: 'bestätigt', legs: 'both' }, { kid: 'leon', ride: 'frank', status: 'bestätigt', legs: 'both' },
          { kid: 'emre', self: true }, { kid: 'hanna', self: true }, { kid: 'luis', self: true }, { kid: 'matteo', self: true }
        ] },
      { id: 'g2', date: '2027-01-30', dep: '09:00', kick: '10:30', comp: 'Testspiel', opp: 'TSV Eichenau', place: 'Sportpark Eichenau, Kunstrasen 2', km: 34, min: 35,
        img: IMG('1431324155629-1a6deb1dec8d'), confirmed: null,
        rides: [{ driver: 'sandra', seats: 3, legs: 'both' }, { driver: 'frank', seats: 2, legs: 'both' }, { driver: 'claudia', seats: 3, legs: 'hin' }],
        reqs: [
          { kid: 'finn', wish: 'sandra', ride: 'sandra', status: 'angefragt', legs: 'both' },
          { kid: 'ben', wish: 'frank', ride: 'frank', status: 'angefragt', legs: 'both' },
          { kid: 'noah', ride: null, status: 'angefragt', legs: 'both' },
          { kid: 'leon', ride: null, status: 'angefragt', legs: 'both' },
          { kid: 'hanna', self: true }
        ] },
      { id: 'g3', date: '2027-02-27', dep: '12:30', kick: '14:00', comp: 'Meisterschaft', opp: 'FC Rot-Weiß Hohenbach', place: 'Waldstadion Hohenbach', km: 48, min: 50,
        img: IMG('1459865264687-595d652de67e'), confirmed: null,
        rides: [{ driver: 'claudia', seats: 2, legs: 'both' }],
        reqs: [] }
    ]
  };
})();
