// Manettes USB génériques (puce 0079:0006) : remises dans l'ordre standard du navigateur.
// Relevé réel : haut 0, droite 1, bas 2, gauche 3 ; croix = axe 9 ; stick droit = axes 2 et 5.
// Pas de touche Start sur ce modèle : Select (8) sert de pause.
const GENERIC=/0079.*0006/;
function fixPad(p){
  if(p.mapping==='standard'||!GENERIC.test(p.id)||p.buttons.length<12)return p;
  const h=p.axes.length>9?p.axes[9]:9,at=(...v)=>v.some(x=>Math.abs(h-x)<.08),b=n=>p.buttons[n],d=on=>({pressed:on,value:on?1:0});
  return{id:p.id,index:p.index,mapping:'standard',vibrationActuator:p.vibrationActuator,axes:[p.axes[0]||0,p.axes[1]||0,p.axes[2]||0,p.axes[5]||0],
    buttons:[b(2),b(1),b(3),b(0),b(4),b(5),b(6),b(7),b(9),b(8),b(10),b(11),d(at(-1,1,-.714)),d(at(.143,-.143,.429)),d(at(.714,.429,1)),d(at(-.429,-.714,-.143))]};
}
