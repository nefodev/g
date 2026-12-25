// Sumo: pantalla de la TV y control del celular
JUEGO('sumo', {
  tv: function (T) {
    var c = T.c, jug = T.jug, rayos = T.rayos, dohyo = T.dohyo, nombre = T.nombre, W, H, F = null, E;
    var suave = {}, chK = 0, vistos = {}, chispas = [], tenia = {}, tSub = 0;
    var barAnt='',barT=[],astillas=[];
    function verBarrera(cx,cy,RX,RY,r,t){var b=F.b||'',n=b.length;if(b===barAnt)return;
      var golpe=0,rompe=0;if(barAnt.length===n)for(var i=0;i<n;i++)if(b[i]<barAnt[i]){barT[i]=t;if(b[i]==='0'){rompe++;for(var k=0;k<7;k++){var a=(i+Math.random())/n*Math.PI*2;astillas.push({x:cx+Math.cos(a)*RX*r,y:cy+Math.sin(a)*RY*r,vx:Math.cos(a)*W*(.05+Math.random()*.12),vy:-H*(.15+Math.random()*.35),g:Math.random()*6,v:0})}}else golpe++}
      if(rompe)SON.quiebre();else if(golpe)SON.barrera();barAnt=b}
    function barrera(cx,cy,RX,RY,r,t,frente){ // cerco de paja y bambú: 3 = sano, 2 = trizado, 1 = por romperse
      var b=F.b||'',n=b.length,rx=RX*r,ry=RY*r,col={3:'#f6dfa4',2:'#eab45a',1:'#e07a3a'};
      for(var i=0;i<n;i++){var v=+b[i],a=i/n*Math.PI*2,z=(i+1)/n*Math.PI*2;if(!v||(Math.sin((a+z)/2)>0)!==frente)continue;
        var g=Math.max(0,1-(t-(barT[i]||-9))*3.5),al=H*(v===3?.052:v===2?.046:.036),sx=Math.sin(t*70)*g*H*.008,h=.025,k;
        c.save();c.translate(sx,g*H*.004);c.beginPath();c.ellipse(cx,cy,rx,ry,0,a+h,z-h);c.ellipse(cx,cy-al,rx,ry,0,z-h,a+h,true);c.closePath();
        c.fillStyle=g>.6?'#fff':col[v];c.fill();c.lineWidth=H*.005;c.strokeStyle=TINTA;c.lineJoin='round';c.stroke();
        c.lineWidth=H*.0035;c.strokeStyle='#a8622f';for(k=1;k<6;k++){var q=a+h+(z-a-2*h)*k/6;c.beginPath();c.moveTo(cx+Math.cos(q)*rx,cy+Math.sin(q)*ry-al*.12);c.lineTo(cx+Math.cos(q)*rx,cy+Math.sin(q)*ry-al*.88);c.stroke()}
        if(v<3){c.strokeStyle=TINTA;c.lineWidth=H*.005;for(k=0;k<(v===1?3:1);k++){var m=a+(z-a)*(v===1?.25+k*.25:.5),mx=cx+Math.cos(m)*rx,my=cy+Math.sin(m)*ry,e=H*.009;c.beginPath();c.moveTo(mx-e*.6,my-al);c.lineTo(mx+e*.7,my-al*.68);c.lineTo(mx-e*.5,my-al*.4);c.lineTo(mx+e*.4,my-al*.08);c.stroke()}}
        c.restore()}}
    function vuelan(dt){astillas=astillas.filter(function(z){z.v+=dt;if(z.v>.9)return false;z.x+=z.vx*dt;z.y+=z.vy*dt;z.vy+=H*1.6*dt;c.save();c.translate(z.x,z.y);c.rotate(z.g+z.v*9);c.fillStyle='#f6dfa4';c.strokeStyle=TINTA;c.lineWidth=H*.003;c.beginPath();c.rect(-H*.013,-H*.004,H*.026,H*.008);c.fill();c.stroke();c.restore();return true})}
    function sumo(t,dt){
      F.l.forEach(function(p){if(p[7]&&p[7]!==tenia[p[0]])SON.poder();tenia[p[0]]=p[7]});
      var cx=W/2,cy=H*.5,RX=Math.min(W*.4,H*.66),RY=RX*.5,r=Math.max(.01,F.r);rayos(cx,cy,t);
      if(F.a){c.fillStyle='rgba(42,20,32,.22)';c.beginPath();c.ellipse(cx,cy+H*.07,RX*1.06,RY*1.06,0,0,7);c.fill()}
      dohyo(cx,cy,RX*r,RY*r,H*.07);
      var k=1-Math.exp(-dt*22),s=RX*.115,atras=[],arriba=[];
      F.l.forEach(function(p){var q=suave[p[0]];if(!q||Math.abs(q.x-p[1])+Math.abs(q.y-p[2])>.9&&p[3])q=suave[p[0]]={x:p[1],y:p[2],cae:0,mx:0,rap:0,esc:1};
        if(p[3]){var ax=q.x,ay=q.y;q.x+=(p[1]-q.x)*k;q.y+=(p[2]-q.y)*k;q.rap+=(Math.min(1,Math.hypot(q.x-ax,q.y-ay)/Math.max(dt,.001)*2.5)-q.rap)*.2;q.mx+=(p[4]-q.mx)*.2;q.cae=0}
        else{q.cae+=dt;var d=Math.hypot(p[1],p[2])||1;q.x+=p[1]/d*dt*.6;q.y+=p[2]/d*dt*.6}
        q.p=p;(q.cae&&q.y<0?atras:arriba).push(q)});
      function uno(q){var p=q.p,x=cx+q.x*RX,y=cy+q.y*RY+s*.3,j=jug(p[0]);
        if(q.cae>1.1)return;
        if(q.cae)y+=q.cae*q.cae*H*1.1-q.cae*H*.25;
        else{c.fillStyle='rgba(42,20,32,.25)';c.beginPath();c.ellipse(x+s*.15,y,s*1.05,s*.42,0,0,7);c.fill()}
        var z=s*(q.esc+=((p[7]==='grande'?1.45:1)-q.esc)*.15);
        if(p[7]&&!q.cae){c.strokeStyle=COLOR_PODER[p[7]];c.lineWidth=H*.009;c.beginPath();c.ellipse(x,y,z*(1.2+Math.sin(t*9)*.08),z*(.5+Math.sin(t*9)*.03),0,0,7);c.stroke();
          if(p[7]==='rapido')for(var i=0;i<3;i++){c.lineWidth=H*.005;c.beginPath();c.moveTo(x-q.mx*z*1.3,y-z*(.4+i*.6));c.lineTo(x-q.mx*z*(1.9+(i%2)*.4),y-z*(.4+i*.6));c.stroke()}}
        luchador(c,x,y,z,COLORES[p[0]],{mira:q.mx,t:t,anda:q.rap,empuja:p[6],triste:q.cae>0,giro:q.cae*5*(q.x<0?-1:1)});
        if(!q.cae){nombre(j.nombre,x,y-z*2.75,H*.03);if(p[7])icono(c,p[7],x+z*1.25,y-z*2.1,s*.36)}}
      // quienes caen por atrás van detrás de la tarima
      if(atras.length){atras.forEach(uno);dohyo(cx,cy,RX*r,RY*r,H*.07)}
      verBarrera(cx,cy,RX,RY,r,t);barrera(cx,cy,RX,RY,r,t,false);
      (F.p||[]).forEach(function(o){if(!vistos[o[0]]){vistos[o[0]]=t;SON.aparece()}var e=Math.min(1,(t-vistos[o[0]])*3),x=cx+o[2]*RX,y=cy+o[3]*RY,b=Math.sin(t*4+o[0])*H*.006;c.fillStyle='rgba(42,20,32,.25)';c.beginPath();c.ellipse(x,y+s*.35,s*.6,s*.22,0,0,7);c.fill();icono(c,o[1],x,y-s*.45+b-(1-e)*(1-e)*H*.6,s*.62)});
      arriba.sort(function(a,b){return a.y-b.y}).forEach(uno);
      barrera(cx,cy,RX,RY,r,t,true);vuelan(dt);
      if(F.c&&F.c.k!==chK){if(chK||F.c.k===1)SON.golpe(F.c.v);if(chK||F.c.k===1)for(var i=0;i<9;i++)chispas.push({x:cx+F.c.x*RX,y:cy+F.c.y*RY-s,a:i*.7,v:0});chK=F.c.k}
      chispas=chispas.filter(function(z){z.v+=dt*3;if(z.v>1)return false;var d=s*(.6+z.v*1.6);c.strokeStyle='#fff6e3';c.lineWidth=H*.008*(1-z.v);c.beginPath();c.moveTo(z.x+Math.cos(z.a)*d,z.y+Math.sin(z.a)*d);c.lineTo(z.x+Math.cos(z.a)*d*1.35,z.y+Math.sin(z.a)*d*1.35);c.stroke();return true});
    }
    return {
      titulo: 'Sumo',
      fase: function (E) { if (E.fase === 'cuenta') { suave = {}; chK = 0; vistos = {}; barAnt = ''; barT = []; astillas = []; T.borraCuadro(); } },
      dibuja: function (t, dt) {
        W = T.W(); H = T.H(); E = T.E(); F = T.F(); var f = E.fase, r = T.resta(t);
        if (!F) return rayos(W / 2, H * .5, t), '';
        sumo(t, dt);
        if (f === 'cuenta') return r > .5 ? Math.ceil(r - .5) : '¡Listos!';
        if (f === 'pelea' && T.desde(t) < .9) return '¡Ya!';
        if (E.subita && f === 'pelea' && t - tSub < 1.3) return '¡Muerte súbita!';
        return f === 'finRonda' && E.ganan.length ? '¡' + jug(E.ganan[0]).nombre + ' aguantó!' : '';
      },
      suena: function (a, b) {
        if (a.vivos && b.ronda === a.ronda && b.vivos.length < a.vivos.length) SON.cae();
        if (b.subita && !a.subita) { SON.alarma(); tSub = T.ahora(); }
        if (a.fase !== b.fase) { if (b.fase === 'pelea') SON.gong(); else if (b.fase === 'finRonda') SON.ronda(); }
      }
    };
  },
  control: function (K) {
    var $ = K.$, el = K.el, di = K.di, vibra = K.vibra, pon = K.pon, centro = K.centro, foto = K.foto, E;
    var PODER={grande:'¡Eres gigante!',rapido:'¡Más rápido!',fuerte:'¡Empujas más fuerte!'},poderDe='',poderFin=0;
    function verPoder(){var p=E.fase==='pelea'&&E.poder,t=p?p.tipo:'',fin=p?Date.now()+p.resta*1000:0;if(t&&(t!==poderDe||fin>poderFin+800))vibra([30,40,30]);poderDe=t;poderFin=fin;if($('poder'))$('poder').textContent=t?PODER[t]:''}
    var dedo=null,px=0,py=0,ox=0,oy=0,sucio=false;
    function soltar(){dedo=null;if(px||py)di({t:'palanca',x:0,y:0});px=py=0;sucio=false}
    function control(){
      var d=el('div');d.id='pelea';var z=el('div'),ba=el('div'),pe=el('div'),b=el('button','¡Embiste!');z.id='zona';ba.id='base';pe.id='perilla';b.id='emb';pe.style.background=COLORES[E.yo];
      z.setAttribute('aria-label','Palanca: arrastra el dedo para moverte');var po=el('div');po.id='poder';po.setAttribute('role','status');z.appendChild(po);z.appendChild(ba);z.appendChild(pe);d.appendChild(z);d.appendChild(b);pon(d);
      function pos(x,y){ba.style.left=x+'px';ba.style.top=y+'px'}
      function mueve(e){var q=z.getBoundingClientRect(),x=e.clientX-q.left-ox,y=e.clientY-q.top-oy,l=Math.hypot(x,y),R=80;if(l>R){x*=R/l;y*=R/l}px=x/R;py=y/R;sucio=true;pe.style.left=ox+x+'px';pe.style.top=oy+y+'px'}
      z.onpointerdown=function(e){if(dedo!==null)return;dedo=e.pointerId;try{z.setPointerCapture(dedo)}catch(_){}var q=z.getBoundingClientRect();ox=e.clientX-q.left;oy=e.clientY-q.top;pos(ox,oy);mueve(e);e.preventDefault()};
      z.onpointermove=function(e){if(e.pointerId===dedo)mueve(e)};
      z.onpointerup=z.onpointercancel=function(e){if(e.pointerId!==dedo)return;dedo=null;px=py=0;di({t:'palanca',x:0,y:0});sucio=false;ba.style.left=ba.style.top=pe.style.left=pe.style.top='50%'};
      b.onpointerdown=function(e){e.preventDefault();if(b.disabled||K.E().fase!=='pelea')return;if(sucio){di({t:'palanca',x:px,y:py});sucio=false}di({t:'embiste'});vibra(40);b.disabled=true;setTimeout(function(){b.disabled=false},2000)};
    }
    setInterval(function () { if (sucio) { sucio = false; di({ t: 'palanca', x: Math.round(px * 100) / 100, y: Math.round(py * 100) / 100 }); } }, 33);
    function yo(l) { return !!l && l.indexOf(E.yo) >= 0; }
    return {
      siempre: function () { E = K.E(); verPoder(); },
      clave: function () { var v = yo(E.vivos); return [v && (E.fase === 'cuenta' || E.fase === 'pelea') ? 'control' : E.fase, v, yo(E.pelean), E.ronda].join(); },
      suelta: soltar,
      pinta: function (antes) {
        var f = E.fase;
        if (yo(E.vivos) && (f === 'cuenta' || f === 'pelea')) return control();
        if (!yo(E.pelean)) return pon(centro(foto(), el('h2', 'Entras en la próxima ronda')));
        if (yo(E.vivos)) { vibra([60, 50, 160]); return pon(centro(foto(), el('h1', '¡Aguantaste!'), el('p', '+3 puntos'))); }
        if (antes.indexOf('control') === 0) vibra(300);
        pon(centro(foto({ triste: 1 }), el('h1', '¡Te caíste!'), el('p', f === 'finRonda' ? 'Prepárate para la que viene.' : 'Mira la TV: ¿quién aguanta?')));
      }
    };
  }
});
