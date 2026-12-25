// El mentiroso: pantalla de la TV y control del celular
JUEGO('mentira', {
  tv: function (T) {
    var jug = T.jug, nodo = T.nodo, ficha = T.ficha;
    return {
      titulo: 'El mentiroso', panel: true, reloj: ['escribir', 'votar'],
      pintar: function (E) {
        var f = E.fase, o = T.panel({ cat: E.categoria, preg: E.pregunta.replace(/_+/, '______'), inst: f === 'escribir' ? 'Inventa en tu celular una respuesta falsa que parezca verdadera' : f === 'votar' ? '¿Cuál es la verdadera? Vota en tu celular' : f === 'suspenso' ? (E.redoble ? 'Y la verdad es…' : '¿Quién cayó?') : '' });
        if (f !== 'escribir') E.ops.forEach(function (x) {
          var d = nodo('div', 'caja op' + (f === 'suspenso' ? (x.i === E.actual ? ' ahora' : x.dicha ? ' nada' : '') : f === 'revelar' ? (x.verdad ? ' si' : x.votos.length ? '' : ' nada') : ''), x.texto);
          if (f === 'revelar' || x.votos) { var q = nodo('small'); q.appendChild(document.createTextNode(f === 'suspenso' && !x.dicha ? '' : x.verdad ? '¡La verdad! ' : x.de != null ? 'Mentira de ' + jug(x.de).nombre + '. ' : 'Mentira del juego. ')); x.votos.forEach(function (v) { q.appendChild(ficha(v)); }); d.appendChild(q); }
          o.appendChild(d);
        });
      },
      suena: function (a, b) {
        if (b.fase === 'suspenso' && (a.fase !== 'suspenso' || a.paso !== b.paso)) { if (b.redoble) SON.redoble(); else if (b.paso % 2) SON.mentira(); else SON.senala(); }
        if (a.fase !== b.fase) { if (b.fase === 'escribir' || b.fase === 'votar') SON.pregunta(); else if (b.fase === 'revelar') SON.verdad(); }
      }
    };
  },
  control: function (K) {
    var el = K.el, di = K.di, vibra = K.vibra, pon = K.pon, centro = K.centro, foto = K.foto, boton = K.boton, nom = K.nom;
    return {
      clave: function (E) { return [E.miMentira, E.miVoto].join('|'); },
      pinta: function () {
        var E = K.E(), f = E.fase;
        var preg=el('h2',E.pregunta.replace(/_+/,'______'));
        if(f==='escribir'){
          if(E.miMentira)return pon(centro(foto(),el('h2','Tu mentira: “'+E.miMentira+'”'),el('p','Esperando a los demás…')));
          var fo=el('form'),i=el('input'),b=el('button','Enviar mentira'),er=el('p');i.id='mentira';i.maxLength=40;i.placeholder='Tu respuesta falsa';i.autocomplete='off';er.id='error';er.setAttribute('role','alert');
          fo.appendChild(i);fo.appendChild(er);fo.appendChild(b);fo.onsubmit=function(e){e.preventDefault();er.textContent='';di({t:'mentira',texto:i.value})};
          vibra(60);return pon(el('p',E.categoria),preg,el('p','Inventa algo que los demás se crean.'),fo)}
        if(f==='votar'){
          if(E.miVoto>=0)return pon(centro(foto(),el('h2','Votaste: “'+E.ops[E.miVoto].texto+'”'),el('p','Esperando a los demás…')));
          vibra(60);var d=el('div');E.ops.forEach(function(o){if(!o.mia)d.appendChild(boton(o.texto,function(){di({t:'voto',i:o.i})},'voto'))});
          return pon(preg,el('p','¿Cuál es la verdadera?'),d)}
        if(f==='suspenso')return pon(centro(foto(),el('h2',E.miVoto>=0?'Votaste: “'+E.ops[E.miVoto].texto+'”':'No alcanzaste a votar'),el('p','¡Mira la TV!')));
        if(f==='revelar'){var g=(E.gana||{})[E.yo]||0,bien=E.ops.some(function(o){return o.verdad&&o.votos.indexOf(E.yo)>=0}),cayo=[];E.ops.forEach(function(o){if(o.de===E.yo)cayo=o.votos.map(nom)});
          if(g)vibra([60,50,120]);
          return pon(centro(foto({triste:!g}),el('h1',g?'+'+g+(g===1?' punto':' puntos'):'Nada esta vez'),el('p',bien?'Encontraste la verdad.':'La verdad era: '+E.ops.filter(function(o){return o.verdad})[0].texto+'.'),cayo.length?el('p','Engañaste a '+cayo.join(', ')+'.'):null,E.manda?boton('Seguir',function(){di({t:'seguir'})}):null))}
      }
    };
  }
});
