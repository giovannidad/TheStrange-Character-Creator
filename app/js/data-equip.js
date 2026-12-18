// Armi e armature comuni (manuale base, pp. 87-95). Danni: leggera 2, media 4, pesante 6.
(function () {
  const L = 2, M = 4, H = 6;
  const w = function (n, d, price, note) { return { name: n, damage: d, price: price, note: note || '' }; };
  const a = function (n, v, price) { return { name: n, armor: v, price: price }; };
  TS.equipment = {
    Terra: {
      money: '€',
      weapons: [w('Disarmato', L, '—'), w('Manganello', L, '20'), w('Coltello da caccia', L, '60'), w('Pistola leggera', L, '300', 'corta'), w('Frusta', L, '40'),
        w('Machete', M, '200'), w('Arco composto', M, '500', 'lunga'), w('Pistola media', M, '700', 'lunga'), w('Arma da taglio media', M, '800'), w('Mitraglietta', M, '1.000', 'fuoco rapido'), w('Chiave a tubo', M, '200'),
        w('Katana', H, '800'), w('Spadone', H, '1.000'), w('Pistola pesante', H, '1.300', 'lunga'), w('Fucile', H, '2.000', '100 m'), w('Fucile d\'assalto', H, '3.000', 'fuoco rapido'), w('Fucile a pompa', H, '350', 'immediata')],
      armor: [a('Giacca di pelle', 1, '200'), a('Trench foderato', 1, '200'), a('Giubbotto tattico', 2, '1.000'), a('Protezione integrale', 3, '2.000')]
    },
    Ardeyn: {
      money: 'corone',
      weapons: [w('Disarmato', L, '—'), w('Randello', L, '5'), w('Pugnale', L, '10'), w('Sciabola', L, '20'), w('Arco corto', L, '80', 'lunga'), w('Falcetto', L, '10'), w('Frusta', L, '20'),
        w('Ascia da battaglia', M, '30'), w('Arco', M, '40', 'lunga'), w('Balestra', M, '50', 'lunga'), w('Mazzafrusto', M, '30'), w('Martello', M, '20'), w('Giavellotto', M, '10', 'corta'), w('Mazza', M, '20'), w('Arma in asta', M, '30'), w('Bastone', M, '12'), w('Lancia', M, '20'), w('Shamshir', M, '35'), w('Tridente', M, '25'),
        w('Ascia grande', H, '50'), w('Balestra pesante', H, '70', 'lunga, un\'azione per ricaricare'), w('Lancia da cavaliere', H, '40'), w('Maglio', H, '40'), w('Talwar', H, '55')],
      armor: [a('Corpetto di cuoio', 1, '30'), a('Pelli e pellicce', 1, '20'), a('Brigantina', 2, '50'), a('Cotta di maglia', 2, '60'), a('Armatura a piastre', 3, '150'), a('Armatura a scaglie', 3, '120')]
    },
    Ruk: {
      money: 'bit',
      weapons: [w('Cerbottana', L, '1', 'corta'), w('Ago da dito', L, '2'), w('Coltello', L, '1'), w('Sparaaghi', L, '5', 'corta, fuoco rapido'), w('Pistola a spore', L, '10', 'corta'),
        w('Spruzzatore caustico', M, '20', 'corta, fuoco rapido'), w('Lama della morte', M, '5', 'dispensa veleno'), w('Spada lunga', M, '3'), w('Mazza', M, '3'), w('Pistola a spine', M, '20', 'lunga'), w('Lancia spinale', M, '40'),
        w('Lancia pesante', H, '5'), w('Ascia in asta', H, '5'), w('Acceleratore da macello', H, '55', 'lunga, fuoco rapido'), w('Fucile a spine', H, '35', 'lunga')],
      armor: [a('Seconda pelle', 1, '10'), a('Plastipelle', 1, '15'), a('Tuta scivolosa', 1, '20'), a('Carapace', 2, '55'), a('Tuta vitale', 2, '90'), a('Carapace pesante', 3, '350'), a('Bio-armatura', 3, '1.000')]
    }
  };
})();
