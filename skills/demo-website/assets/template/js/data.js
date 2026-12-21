/* Demodaten. Alles hier ist erfunden und als Demo erkennbar. Echte Personen nur mit Einverständnis und so geschrieben, wie sie es wollen.
   Fotos: Unsplash- oder Wikimedia-Links direkt einbinden (Hotlink), nicht herunterladen. */
window.DEMO = {
  product: 'Projektname',
  link: 'projekt.example',
  /* Hinweis, der wahr bleiben muss (z. B. 'Beispieldaten. Die Meldung an Städte ist noch nicht verfügbar.'). Steht in der Kopfleiste
     UND auf dem Einstieg der App, denn am echten Handy ist die Kopfleiste ausgeblendet. Leer lassen, wenn der Nutzer keinen will. */
  hinweis: '',
  /* Rollen: lead gibt frei und veröffentlicht direkt, member braucht eine Freigabe durch seine Leitung (appr) */
  people: [
    { id: 'alex', name: 'Alex K.', role: 'member', roleLabel: 'Mitglied', team: 'Team Nord', appr: 'jo', photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop&q=70' },
    { id: 'jo', name: 'Jo M.', role: 'lead', roleLabel: 'Teamleitung', team: 'Team Nord', photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&q=70' },
    { id: 'sam', name: 'Sam R.', role: 'guest', roleLabel: 'Gast', team: '', photo: '' }
  ],
  bbox: [5.8, 47.2, 15.1, 55.1],
  cities: [['Berlin', 13.40, 52.52], ['Hamburg', 9.99, 53.55], ['München', 11.58, 48.14], ['Köln', 6.96, 50.94], ['Leipzig', 12.37, 51.34], ['Bremen', 8.80, 53.08]],
  items: [
    { id: 'a1', title: 'Spendenlauf', city: 'Hamburg', lon: 9.99, lat: 53.55, date: '2027-05-09', by: 'jo', status: 'live', img: 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?w=600&q=70' },
    { id: 'a2', title: 'Kuchenstand', city: 'Bremen', lon: 8.80, lat: 53.08, date: '2027-05-16', by: 'jo', status: 'live', help: true, img: 'https://images.unsplash.com/photo-1486427944299-d1955d23e34d?w=600&q=70' },
    { id: 'a3', title: 'Infostand', city: 'Köln', lon: 6.96, lat: 50.94, date: '2027-05-23', by: 'jo', status: 'live', img: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=600&q=70' },
    { id: 'a4', title: 'Flohmarkt', city: 'Leipzig', lon: 12.37, lat: 51.34, date: '2027-06-06', by: 'jo', status: 'live', img: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=600&q=70' }
  ],
  kinds: ['Stand', 'Lauf', 'Workshop', 'Fest']
};
