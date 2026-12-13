"use strict";
/* Tidebound Reliquary — an original roguelike deckbuilder.
   A Lantern Keeper dives through a flooded cathedral, playing prayer-cards
   against drowned guardians. All art is inline SVG/CSS; all sound is WebAudio.
   No network requests, no external assets. Seeded RNG: ?seed=12345
   Screenshot states: ?shot=map|combat|reward|boss&seed=20261213 */

/* ============================== RNG ============================== */
function hashSeed(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
let rng=mulberry32(1);
function rnd(){return rng();}
function ri(a,b){return a+Math.floor(rng()*(b-a+1));}
function pick(arr){return arr[Math.floor(rng()*arr.length)];}
function shuffle(arr){for(let i=arr.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}return arr;}
function chance(p){return rng()<p;}

/* ============================== CARDS ============================== */
/* fx fields: dmg,hits,block,draw,gainE,vuln,weak,brine,str,heal,aoe,exhaust,
   powerBlock (block each turn), blockBonus (extra block from cards), dmgFromBlock */
const CARDS={
 "lantern-strike":{name:"Lantern Strike",cost:1,type:"Attack",rarity:"Common",motif:"candle",hue:38,fx:{dmg:6},up:{dmg:9},text:"Deal 6 damage.",upText:"Deal 9 damage."},
 "wax-ward":{name:"Wax Ward",cost:1,type:"Skill",rarity:"Common",motif:"candle",hue:45,fx:{block:5},up:{block:8},text:"Gain 5 Block.",upText:"Gain 8 Block."},
 "tide-lash":{name:"Tide Lash",cost:1,type:"Attack",rarity:"Common",motif:"wave",hue:190,fx:{dmg:4,hits:2},up:{dmg:5,hits:2},text:"Deal 4 damage twice.",upText:"Deal 5 damage twice."},
 "bell-toll":{name:"Bell Toll",cost:2,type:"Attack",rarity:"Common",motif:"bell",hue:42,fx:{dmg:11},up:{dmg:15},text:"Deal 11 damage.",upText:"Deal 15 damage."},
 "brine-dart":{name:"Brine Dart",cost:0,type:"Attack",rarity:"Common",motif:"tide",hue:165,fx:{dmg:3,brine:2},up:{dmg:4,brine:3},text:"Deal 3 damage. Apply 2 Brine.",upText:"Deal 4 damage. Apply 3 Brine."},
 "moth-veil":{name:"Moth Veil",cost:1,type:"Skill",rarity:"Common",motif:"moth",hue:270,fx:{block:4,weak:1},up:{block:6,weak:2},text:"Gain 4 Block. Apply 1 Weak.",upText:"Gain 6 Block. Apply 2 Weak."},
 "pilgrim-step":{name:"Pilgrim Step",cost:0,type:"Skill",rarity:"Common",motif:"key",hue:95,fx:{draw:2,exhaust:1},up:{draw:3,exhaust:1},text:"Draw 2 cards. Exhaust.",upText:"Draw 3 cards. Exhaust."},
 "undertow":{name:"Undertow",cost:1,type:"Attack",rarity:"Common",motif:"wave",hue:205,fx:{dmg:7,weak:1},up:{dmg:10,weak:2},text:"Deal 7 damage. Apply 1 Weak.",upText:"Deal 10 damage. Apply 2 Weak."},
 "waxen-armor":{name:"Waxen Armor",cost:1,type:"Skill",rarity:"Common",motif:"anchor",hue:30,fx:{block:6,draw:1},up:{block:9,draw:1},text:"Gain 6 Block. Draw 1 card.",upText:"Gain 9 Block. Draw 1 card."},
 "tide-mend":{name:"Tide Mend",cost:1,type:"Skill",rarity:"Common",motif:"tide",hue:150,fx:{heal:4,exhaust:1},up:{heal:7,exhaust:1},text:"Heal 4 HP. Exhaust.",upText:"Heal 7 HP. Exhaust."},
 "anchor-drop":{name:"Anchor Drop",cost:2,type:"Attack",rarity:"Uncommon",motif:"anchor",hue:215,fx:{dmg:14,vuln:1},up:{dmg:18,vuln:2},text:"Deal 14 damage. Apply 1 Vulnerable.",upText:"Deal 18 damage. Apply 2 Vulnerable."},
 "choir-hymn":{name:"Choir Hymn",cost:1,type:"Skill",rarity:"Uncommon",motif:"choir",hue:320,fx:{block:7,draw:1},up:{block:10,draw:1},text:"Gain 7 Block. Draw 1 card.",upText:"Gain 10 Block. Draw 1 card."},
 "key-of-vents":{name:"Key of Vents",cost:0,type:"Skill",rarity:"Uncommon",motif:"key",hue:55,fx:{gainE:1,draw:1,exhaust:1},up:{gainE:2,draw:1,exhaust:1},text:"Gain 1 Energy. Draw 1. Exhaust.",upText:"Gain 2 Energy. Draw 1. Exhaust."},
 "riptide":{name:"Riptide",cost:1,type:"Attack",rarity:"Uncommon",motif:"wave",hue:185,fx:{dmg:7,aoe:1},up:{dmg:10,aoe:1},text:"Deal 7 damage to ALL enemies.",upText:"Deal 10 damage to ALL enemies."},
 "salt-rite":{name:"Salt Rite",cost:1,type:"Skill",rarity:"Uncommon",motif:"tide",hue:140,fx:{brine:3,aoe:1},up:{brine:5,aoe:1},text:"Apply 3 Brine to ALL enemies.",upText:"Apply 5 Brine to ALL enemies."},
 "gilded-anchor":{name:"Gilded Anchor",cost:2,type:"Skill",rarity:"Uncommon",motif:"anchor",hue:48,fx:{block:16},up:{block:22},text:"Gain 16 Block.",upText:"Gain 22 Block."},
 "echo-bell":{name:"Echo Bell",cost:1,type:"Attack",rarity:"Uncommon",motif:"bell",hue:35,fx:{dmg:5,draw:1},up:{dmg:8,draw:1},text:"Deal 5 damage. Draw 1 card.",upText:"Deal 8 damage. Draw 1 card."},
 "iron-choir":{name:"Iron Choir",cost:1,type:"Power",rarity:"Uncommon",motif:"choir",hue:285,fx:{blockBonus:2},up:{blockBonus:3},text:"Cards that grant Block grant 2 more.",upText:"Cards that grant Block grant 3 more."},
 "first-light":{name:"First Light",cost:1,type:"Skill",rarity:"Uncommon",motif:"candle",hue:50,fx:{gainE:2,exhaust:1},up:{gainE:3,exhaust:1},text:"Gain 2 Energy. Exhaust.",upText:"Gain 3 Energy. Exhaust."},
 "sanctuary":{name:"Sanctuary",cost:2,type:"Skill",rarity:"Uncommon",motif:"choir",hue:120,fx:{block:12,heal:3},up:{block:16,heal:5},text:"Gain 12 Block. Heal 3 HP.",upText:"Gain 16 Block. Heal 5 HP."},
 "glass-key":{name:"Glass Key",cost:1,type:"Attack",rarity:"Uncommon",motif:"key",hue:175,fx:{dmg:9,vuln:1},up:{dmg:13,vuln:2},text:"Deal 9 damage. Apply 1 Vulnerable.",upText:"Deal 13 damage. Apply 2 Vulnerable."},
 "candle-vigil":{name:"Candle Vigil",cost:1,type:"Power",rarity:"Uncommon",motif:"candle",hue:25,fx:{str:2},up:{str:3},text:"Gain 2 Strength.",upText:"Gain 3 Strength."},
 "drowned-prayer":{name:"Drowned Prayer",cost:2,type:"Skill",rarity:"Rare",motif:"choir",hue:200,fx:{heal:8,block:8,exhaust:1},up:{heal:12,block:12,exhaust:1},text:"Heal 8 HP. Gain 8 Block. Exhaust.",upText:"Heal 12 HP. Gain 12 Block. Exhaust."},
 "serpent-coil":{name:"Serpent Coil",cost:2,type:"Attack",rarity:"Rare",motif:"wave",hue:160,fx:{dmg:8,hits:3},up:{dmg:11,hits:3},text:"Deal 8 damage 3 times.",upText:"Deal 11 damage 3 times."},
 "reliquary-heart":{name:"Reliquary Heart",cost:2,type:"Power",rarity:"Rare",motif:"bell",hue:350,fx:{powerBlock:4},up:{powerBlock:6},text:"At the start of your turn, gain 4 Block.",upText:"At the start of your turn, gain 6 Block."},
 "floodgate":{name:"Floodgate",cost:3,type:"Attack",rarity:"Rare",motif:"wave",hue:220,fx:{dmg:18,aoe:1,vuln:2},up:{dmg:24,aoe:1,vuln:2},text:"Deal 18 damage to ALL. Apply 2 Vulnerable.",upText:"Deal 24 damage to ALL. Apply 2 Vulnerable."},
 "moth-oracle-gift":{name:"Oracle's Gift",cost:1,type:"Skill",rarity:"Rare",motif:"moth",hue:300,fx:{draw:3,gainE:1,exhaust:1},up:{draw:3,gainE:2,exhaust:1},text:"Draw 3 cards. Gain 1 Energy. Exhaust.",upText:"Draw 3 cards. Gain 2 Energy. Exhaust."},
 "brinestorm":{name:"Brinestorm",cost:2,type:"Attack",rarity:"Rare",motif:"tide",hue:130,fx:{dmg:6,aoe:1,brine:4},up:{dmg:9,aoe:1,brine:6},text:"Deal 6 to ALL. Apply 4 Brine to ALL.",upText:"Deal 9 to ALL. Apply 6 Brine to ALL."},
 "keepers-wrath":{name:"Keeper's Wrath",cost:2,type:"Attack",rarity:"Rare",motif:"anchor",hue:15,fx:{dmg:10,dmgFromBlock:1},up:{dmg:14,dmgFromBlock:1},text:"Deal 10 damage + half your Block.",upText:"Deal 14 damage + half your Block."},
 "cathedral-fall":{name:"Cathedral Fall",cost:3,type:"Attack",rarity:"Rare",motif:"bell",hue:265,fx:{dmg:30,exhaust:1},up:{dmg:40,exhaust:1},text:"Deal 30 damage. Exhaust.",upText:"Deal 40 damage. Exhaust."}
};
const CARD_IDS=Object.keys(CARDS);
function cardFx(c){const d=CARDS[c.id];return c.up?Object.assign({},d.fx,d.up):d.fx;}
function cardName(c){return CARDS[c.id].name+(c.up?"+":"");}
function mkCard(id,up){return{id:id,up:!!up,uid:Math.floor(rng()*1e9)};}
function starterDeck(){const d=[];for(let i=0;i<4;i++)d.push(mkCard("lantern-strike"));for(let i=0;i<4;i++)d.push(mkCard("wax-ward"));d.push(mkCard("tide-lash"));d.push(mkCard("bell-toll"));return d;}
function randomCardId(rareBoost){const r=rng()-(rareBoost||0);const pool=CARD_IDS.filter(id=>{const rar=CARDS[id].rarity;return r<0.06?rar==="Rare":r<0.42?rar==="Uncommon":rar==="Common";});return pick(pool.length?pool:CARD_IDS);}

/* ============================== RELICS & POTIONS ============================== */
const RELICS={
 "brass-lantern":{name:"Brass Lantern",icon:"lantern",desc:"Start each combat with 6 Block."},
 "tide-pearl":{name:"Tide Pearl",icon:"pearl",desc:"Gain 1 extra Energy on your first turn."},
 "moth-wing":{name:"Moth Wing",icon:"moth",desc:"Draw 1 extra card on your first turn."},
 "coral-heart":{name:"Coral Heart",icon:"heart",desc:"Heal 8 HP after defeating an Elite."},
 "anchor-charm":{name:"Anchor Charm",icon:"anchor",desc:"+12 Max HP when obtained. Heal 12."},
 "choir-bell":{name:"Choir Bell",icon:"bell",desc:"Start each combat with 1 Strength."},
 "salt-crown":{name:"Salt Crown",icon:"crown",desc:"Enemies start combat with 2 Brine."},
 "gilded-key":{name:"Gilded Key",icon:"key",desc:"Gain 25% more Gold from battles."},
 "wax-seal":{name:"Wax Seal",icon:"candle",desc:"Gain 2 Block at the start of your turn."},
 "drowned-compass":{name:"Drowned Compass",icon:"compass",desc:"Resting heals 50% more HP."},
 "serpent-scale":{name:"Serpent Scale",icon:"scale",desc:"Take 1 less damage from every hit."},
 "bell-clapper":{name:"Bell Clapper",icon:"bell",desc:"Your Attacks deal 1 extra damage."}
};
const POTIONS={
 "ember-draught":{name:"Ember Draught",desc:"Deal 12 damage to a random enemy.",color:"#ff8c42"},
 "brine-flask":{name:"Brine Flask",desc:"Apply 5 Brine to ALL enemies.",color:"#3fd0a7"},
 "wax-tonic":{name:"Wax Tonic",desc:"Gain 12 Block.",color:"#ffd166"},
 "tide-elixir":{name:"Tide Elixir",desc:"Gain 2 Energy and draw 2 cards.",color:"#4cc9f0"}
};

/* ============================== ENEMIES ============================== */
const ENEMIES={
 acolyte:{name:"Drowned Acolyte",hp:[28,36],kind:"acolyte",hue:190,moves:[{k:"atk",v:6,label:"Chanting Strike"},{k:"weak",v:1,label:"Dampening Psalm"},{k:"atk",v:9,label:"Drowning Grasp"}]},
 bellringer:{name:"Hooded Bell-Ringer",hp:[44,52],kind:"bellringer",hue:42,moves:[{k:"atk",v:8,label:"Bell Swing"},{k:"buff",v:2,label:"Toll the Deep"},{k:"atk",v:12,label:"Funeral Peal"}]},
 coral:{name:"Coral Knight",hp:[50,58],kind:"coral",hue:350,moves:[{k:"atk",v:10,label:"Coral Lance"},{k:"defend",v:12,label:"Reef Bulwark"},{k:"atk",v:7,hits:2,label:"Twin Tides"}]},
 moth:{name:"Moth Oracle",hp:[38,46],kind:"moth",hue:285,moves:[{k:"debuff",v:1,label:"Dust of Doubt"},{k:"atk",v:7,label:"Wing Buffet"},{k:"heal",v:10,label:"Moonlit Mend"}]},
 serpent:{name:"Tide Serpent",hp:[56,66],kind:"serpent",hue:160,moves:[{k:"atk",v:9,label:"Coil Snap"},{k:"weak",v:2,label:"Venomous Mist"},{k:"atk",v:14,label:"Devouring Wave"}]},
 wraith:{name:"Choir Wraith",hp:[32,40],kind:"wraith",hue:230,moves:[{k:"atk",v:5,hits:2,label:"Spectral Harmony"},{k:"vuln",v:1,label:"Shattering Note"},{k:"atk",v:11,label:"Crescendo"}]},
 husk:{name:"Barnacle Husk",hp:[60,72],kind:"husk",hue:95,moves:[{k:"defend",v:14,label:"Shell Up"},{k:"atk",v:11,label:"Barnacle Slam"},{k:"buff",v:1,label:"Calcify"}]},
 cantor:{name:"The Drowned Cantor",hp:[165,165],kind:"cantor",hue:265,boss:true,moves:[{k:"atk",v:14,label:"Requiem Verse"},{k:"buff",v:2,label:"Raise the Choir"},{k:"atk",v:8,hits:3,label:"Triple Peal"},{k:"heal",v:14,label:"Drink the Deep"},{k:"debuff",v:1,label:"Silence the Light"}]}
};
function mkEnemy(key){const d=ENEMIES[key];const hp=ri(d.hp[0],d.hp[1]);return{key:key,name:d.name,kind:d.kind,hue:d.hue,boss:!!d.boss,hp:hp,maxhp:hp,block:0,str:0,vuln:0,weak:0,brine:0,moveIdx:ri(0,d.moves.length-1),intent:null,dead:false};}

/* ============================== MAP ============================== */
const NODE_TYPES={battle:{icon:"⚔",label:"Battle",color:"#e07a5f"},elite:{icon:"★",label:"Elite",color:"#f2cc8f"},rest:{icon:"☾",label:"Rest",color:"#81b29a"},shop:{icon:"⚖",label:"Shop",color:"#f4d35e"},event:{icon:"?",label:"Event",color:"#b8a9e8"},treasure:{icon:"◆",label:"Treasure",color:"#ffd166"},boss:{icon:"♛",label:"The Cantor",color:"#ef476f"}};
function genMap(){
 const rows=12,nodes=[];
 for(let r=0;r<rows;r++){
  const count=r===0?3:ri(2,4);const row=[];
  for(let i=0;i<count;i++){
   let type="battle";const roll=rng();
   if(r===0)type="battle";
   else if(r===5)type=chance(0.6)?"treasure":"event";
   else if(r===10)type=chance(0.7)?"rest":"shop";
   else if(roll<0.48)type="battle";else if(roll<0.62)type="elite";else if(roll<0.72)type="event";
   else if(roll<0.82)type="rest";else if(roll<0.92)type="shop";else type="treasure";
   const node={id:r+"-"+i,row:r,col:i,cols:count,type:type,x:(i+1)/(count+1),next:[],visited:false};
   row.push(node);nodes.push(node);
  }
  nodes["row"+r]=row;
 }
 const boss={id:"boss",row:rows,col:0,cols:1,type:"boss",x:0.5,next:[],visited:false};
 nodes.push(boss);nodes["row"+rows]=[boss];
 for(let r=0;r<rows;r++){
  const cur=nodes["row"+r],nxt=nodes["row"+(r+1)];
  cur.forEach(n=>{
   const sorted=nxt.slice().sort((a,b)=>Math.abs(a.x-n.x)-Math.abs(b.x-n.x));
   n.next=[sorted[0].id];
   if(sorted[1]&&chance(0.55))n.next.push(sorted[1].id);
  });
  nxt.forEach(n=>{if(!cur.some(c=>c.next.includes(n.id))){const near=cur.slice().sort((a,b)=>Math.abs(a.x-n.x)-Math.abs(b.x-n.x))[0];near.next.push(n.id);}});
 }
 return nodes;
}
function nodeById(id){return G.map.find(n=>n.id===id);}

/* ============================== STATE ============================== */
let G=null;
function newRun(seedStr){
 rng=mulberry32(hashSeed(String(seedStr)));
 G={seed:String(seedStr),screen:"title",hp:72,maxhp:72,gold:99,floor:0,deck:starterDeck(),
    relics:[],potions:["ember-draught",null],map:genMap(),current:null,combat:null,reward:null,
    shop:null,event:null,modal:null,selected:-1,log:[],startTime:Date.now(),
    stats:{cardsPlayed:0,damageDealt:0,damageTaken:0,combatsWon:0,elitesWon:0,goldEarned:0}};
 return G;
}
function hasRelic(id){return G.relics.includes(id);}
function gainRelic(id){if(hasRelic(id))return false;G.relics.push(id);
 if(id==="anchor-charm"){G.maxhp+=12;G.hp=Math.min(G.maxhp,G.hp+12);}return true;}
function gainGold(n){if(hasRelic("gilded-key"))n=Math.round(n*1.25);G.gold+=n;G.stats.goldEarned+=n;return n;}
function heal(n){G.hp=Math.min(G.maxhp,G.hp+n);}
function logMsg(m){G.log.unshift(m);if(G.log.length>6)G.log.pop();}

/* ============================== COMBAT ============================== */
function encounterFor(type,row){
 if(type==="boss")return["cantor"];
 if(type==="elite")return pick([["bellringer","acolyte"],["coral","wraith"],["serpent"],["moth","bellringer"]]);
 if(row<=2)return pick([["acolyte"],["acolyte","wraith"],["husk"]]);
 if(row<=6)return pick([["bellringer","acolyte"],["coral"],["moth","wraith"],["serpent"],["husk","acolyte"]]);
 return pick([["coral","moth"],["serpent","wraith"],["bellringer","coral"],["husk","moth"]]);
}
function startCombat(node){
 const keys=encounterFor(node.type,node.row);
 G.combat={nodeId:node.id,nodeType:node.type,enemies:keys.map(mkEnemy),
   drawPile:shuffle(G.deck.slice()),hand:[],discard:[],exhaustPile:[],
   energy:3,maxEnergy:3,block:0,str:0,weak:0,vuln:0,powerBlock:0,blockBonus:0,
   turn:0,over:false,banner:"",firstCardPlayed:false};
 if(hasRelic("brass-lantern"))G.combat.block+=6;
 if(hasRelic("choir-bell"))G.combat.str+=1;
 if(hasRelic("salt-crown"))G.combat.enemies.forEach(e=>e.brine+=2);
 G.combat.enemies.forEach(rollIntent);
 G.screen="combat";G.selected=-1;
 startPlayerTurn(true);
 logMsg(node.type==="boss"?"The Drowned Cantor rises from the nave…":"Guardians stir in the flooded dark.");
}
function rollIntent(e){const d=ENEMIES[e.key];e.intent=d.moves[e.moveIdx%d.moves.length];e.moveIdx++;}
function drawCards(n){const c=G.combat;for(let i=0;i<n;i++){
 if(c.drawPile.length===0){if(c.discard.length===0)break;c.drawPile=shuffle(c.discard);c.discard=[];}
 if(c.hand.length>=10){c.discard.push(c.drawPile.pop());}else c.hand.push(c.drawPile.pop());}}
function startPlayerTurn(first){
 const c=G.combat;c.turn++;
 if(!first)c.block=0;
 c.energy=c.maxEnergy+((first&&hasRelic("tide-pearl"))?1:0);
 if(c.powerBlock)c.block+=c.powerBlock;
 if(hasRelic("wax-seal"))c.block+=2;
 drawCards(5+((first&&hasRelic("moth-wing"))?1:0));
 c.banner=c.turn===1?"Your Turn":"Turn "+c.turn;
}
function aliveEnemies(){return G.combat.enemies.filter(e=>!e.dead);}
function needsTarget(card){const fx=cardFx(card);return CARDS[card.id].type==="Attack"&&!fx.aoe;}
function calcDamage(base,enemy){
 const c=G.combat;let d=base+c.str+(hasRelic("bell-clapper")?1:0);
 if(c.weak>0)d=Math.floor(d*0.75);
 if(enemy&&enemy.vuln>0)d=Math.floor(d*1.5);
 return Math.max(0,d);
}
function damageEnemy(e,amount,fxFloat){
 if(e.dead)return;const blocked=Math.min(e.block,amount);e.block-=blocked;
 const dealt=amount-blocked;e.hp-=dealt;G.stats.damageDealt+=dealt;
 if(fxFloat)floatText(e,blocked>0&&dealt===0?"Blocked":"-"+dealt,dealt>0?"dmg":"blocked");
 if(e.hp<=0){e.hp=0;e.dead=true;logMsg(e.name+" dissolves into brine.");sfx("die");}
}
function damagePlayer(amount){
 const c=G.combat;let d=amount;
 if(c.vuln>0)d=Math.floor(d*1.5);
 if(hasRelic("serpent-scale"))d=Math.max(0,d-1);
 const blocked=Math.min(c.block,d);c.block-=blocked;const dealt=d-blocked;
 G.hp-=dealt;G.stats.damageTaken+=dealt;
 floatText(null,dealt>0?"-"+dealt:"Blocked",dealt>0?"hurt":"blocked");
 if(dealt>0){shake();sfx("hurt");}
 if(G.hp<=0){G.hp=0;c.over=true;G.screen="defeat";sfx("lose");}
}
function playCard(idx,targetIdx){
 const c=G.combat;if(!c||c.over)return false;
 const card=c.hand[idx];if(!card)return false;
 const def=CARDS[card.id];if(def.cost>c.energy){logMsg("Not enough Energy.");return false;}
 const fx=cardFx(card);
 let target=null;
 if(needsTarget(card)){
  target=c.enemies[targetIdx];
  if(!target||target.dead){G.selected=idx;render();return false;}
 }
 c.energy-=def.cost;c.hand.splice(idx,1);G.selected=-1;G.stats.cardsPlayed++;
 sfx(def.type==="Attack"?"slash":def.type==="Power"?"power":"card");
 const targets=fx.aoe?aliveEnemies():(target?[target]:[]);
 if(fx.dmg){const hits=fx.hits||1;for(let h=0;h<hits;h++)targets.forEach(e=>{
   let base=fx.dmg+(fx.dmgFromBlock?Math.floor(c.block/2):0);
   damageEnemy(e,calcDamage(base,e),true);});}
 if(fx.block)c.block+=fx.block+c.blockBonus;
 if(fx.draw)drawCards(fx.draw);
 if(fx.gainE)c.energy+=fx.gainE;
 if(fx.heal)heal(fx.heal);
 if(fx.str)c.str+=fx.str;
 if(fx.powerBlock)c.powerBlock+=fx.powerBlock;
 if(fx.blockBonus)c.blockBonus+=fx.blockBonus;
 const statusTargets=fx.aoe?aliveEnemies():(target?[target]:aliveEnemies().slice(0,1));
 if(fx.vuln)statusTargets.forEach(e=>e.vuln+=fx.vuln);
 if(fx.weak&&(def.type!=="Skill"||target||fx.aoe))statusTargets.forEach(e=>e.weak+=fx.weak);
 if(fx.weak&&def.type==="Skill"&&!target&&!fx.aoe&&aliveEnemies().length)aliveEnemies()[0].weak+=fx.weak;
 if(fx.brine)statusTargets.forEach(e=>e.brine+=fx.brine);
 if(def.type==="Power"||fx.exhaust)c.exhaustPile.push(card);else c.discard.push(card);
 logMsg("Played "+cardName(card)+".");
 checkCombatEnd();render();return true;
}
function endTurn(){
 const c=G.combat;if(!c||c.over)return;
 c.discard.push.apply(c.discard,c.hand);c.hand=[];G.selected=-1;
 sfx("turn");
 aliveEnemies().forEach(e=>{
  if(e.brine>0){e.hp-=e.brine;G.stats.damageDealt+=e.brine;floatText(e,"Brine -"+e.brine,"brine");e.brine=Math.max(0,e.brine-1);
   if(e.hp<=0){e.hp=0;e.dead=true;logMsg(e.name+" dissolves into brine.");}}
 });
 if(checkCombatEnd()){render();return;}
 aliveEnemies().forEach(e=>{
  if(G.hp<=0)return;
  const m=e.intent;if(!m)return;
  if(m.k==="atk"){const hits=m.hits||1;for(let h=0;h<hits;h++){let d=m.v+e.str;if(e.weak>0)d=Math.floor(d*0.75);damagePlayer(d);if(G.hp<=0)break;}}
  else if(m.k==="defend"){e.block+=m.v;floatText(e,"+"+m.v+" Block","blocked");}
  else if(m.k==="buff"){e.str+=m.v;floatText(e,"+"+m.v+" Strength","buff");}
  else if(m.k==="heal"){e.hp=Math.min(e.maxhp,e.hp+m.v);floatText(e,"+"+m.v+" HP","heal");}
  else if(m.k==="weak"){c.weak+=m.v;logMsg(e.name+" weakens you.");}
  else if(m.k==="vuln"){c.vuln+=m.v;logMsg(e.name+" exposes you.");}
  else if(m.k==="debuff"){c.weak+=m.v;c.vuln+=m.v;logMsg(e.name+" curses you: Weak + Vulnerable.");}
  if(e.vuln>0)e.vuln--;if(e.weak>0)e.weak--;
  rollIntent(e);
 });
 if(G.hp<=0){render();return;}
 if(c.weak>0)c.weak--;if(c.vuln>0)c.vuln--;
 startPlayerTurn(false);render();
}
function checkCombatEnd(){
 const c=G.combat;if(!c||c.over)return false;
 if(aliveEnemies().length>0)return false;
 c.over=true;G.stats.combatsWon++;
 const node=nodeById(c.nodeId);
 if(c.nodeType==="boss"){G.screen="victory";sfx("win");return true;}
 if(c.nodeType==="elite"){G.stats.elitesWon++;if(hasRelic("coral-heart"))heal(8);}
 const gold=gainGold(c.nodeType==="elite"?ri(35,55):ri(15,30));
 const choices=[];const seen=new Set();
 while(choices.length<3){const id=randomCardId(c.nodeType==="elite"?0.12:0);if(!seen.has(id)){seen.add(id);choices.push(mkCard(id));}}
 let relicChoices=null;
 if(c.nodeType==="elite"){const pool=Object.keys(RELICS).filter(r=>!hasRelic(r));shuffle(pool);relicChoices=pool.slice(0,3);}
 const potion=chance(0.4)?pick(Object.keys(POTIONS)):null;
 G.reward={gold:gold,cards:choices,relicChoices:relicChoices,potion:potion,nodeType:c.nodeType,takenCard:false,takenRelic:false};
 G.screen="reward";sfx("win");return true;
}
function usePotion(slot){
 const id=G.potions[slot];if(!id||!G.combat||G.combat.over)return;
 G.potions[slot]=null;const c=G.combat;sfx("potion");
 if(id==="ember-draught"){const es=aliveEnemies();if(es.length)damageEnemy(pick(es),12,true);}
 else if(id==="brine-flask")aliveEnemies().forEach(e=>e.brine+=5);
 else if(id==="wax-tonic")c.block+=12;
 else if(id==="tide-elixir"){c.energy+=2;drawCards(2);}
 logMsg("Used "+POTIONS[id].name+".");checkCombatEnd();render();
}

/* ============================== NODES / SCREENS ============================== */
function availableNext(){
 if(!G.current)return G.map.filter(n=>n.row===0);
 const cur=nodeById(G.current);return cur?cur.next.map(nodeById).filter(Boolean):[];
}
function enterNode(id){
 const node=nodeById(id);if(!node)return;
 if(!availableNext().some(n=>n.id===id))return;
 node.visited=true;G.current=id;G.floor=node.row+1;sfx("step");
 if(node.type==="battle"||node.type==="elite"||node.type==="boss")startCombat(node);
 else if(node.type==="rest")G.screen="rest";
 else if(node.type==="shop")openShop();
 else if(node.type==="treasure")openTreasure();
 else if(node.type==="event")openEvent();
 render();
}
function openShop(){
 const cards=[];for(let i=0;i<4;i++){const id=randomCardId(0.05);const rar=CARDS[id].rarity;
  cards.push({card:mkCard(id),price:rar==="Rare"?ri(140,175):rar==="Uncommon"?ri(65,90):ri(40,60),sold:false});}
 const pool=Object.keys(RELICS).filter(r=>!hasRelic(r));shuffle(pool);
 const relics=pool.slice(0,2).map(id=>({id:id,price:ri(130,170),sold:false}));
 G.shop={cards:cards,relics:relics,potion:{id:pick(Object.keys(POTIONS)),price:45,sold:false},removePrice:75,removed:false};
 G.screen="shop";
}
function openTreasure(){
 const pool=Object.keys(RELICS).filter(r=>!hasRelic(r));
 const relic=pool.length?pick(pool):null;const gold=gainGold(ri(40,70));
 if(relic)gainRelic(relic);
 G.reward={gold:gold,cards:[],relicChoices:null,treasureRelic:relic,potion:null,nodeType:"treasure",takenCard:true,takenRelic:true};
 G.screen="reward";sfx("win");
}
const EVENTS=[
 {title:"The Sunken Confessional",art:"choir",text:"A brass grille breathes warm air from below. A voice offers absolution — for a memory, or for gold.",
  choices:[{label:"Confess (lose 6 HP, gain a Rare card)",fx:()=>{G.hp=Math.max(1,G.hp-6);G.deck.push(mkCard(randomCardId(0.9)));return "The voice takes its tithe. A prayer you never learned is now yours.";}},
           {label:"Leave 40 Gold in the slot (heal 14 HP)",fx:()=>{if(G.gold<40)return "You do not have 40 Gold.";G.gold-=40;heal(14);return "Warm light spills through the grille. Your wounds close.";}},
           {label:"Walk away",fx:()=>{return "The voice sighs, and the water closes over it.";}}]},
 {title:"Moth-Lit Shrine",art:"moth",text:"A thousand pale moths orbit a candle that has burned for a century. Their wings spell a price.",
  choices:[{label:"Offer a card (remove a random card, gain 60 Gold)",fx:()=>{if(G.deck.length>5)G.deck.splice(ri(0,G.deck.length-1),1);gainGold(60);return "The moths carry your prayer away, and drop bright coins.";}},
           {label:"Study the flame (upgrade a random card)",fx:()=>{const c=pick(G.deck.filter(x=>!x.up));if(c)c.up=true;return "The flame rewrites one of your prayers in gold.";}},
           {label:"Walk away",fx:()=>{return "The moths part, briefly, like a curtain.";}}]},
 {title:"The Drowned Vault",art:"key",text:"A vault door, ajar. Inside: a relic on a pedestal, and something breathing in the dark beside it.",
  choices:[{label:"Take the relic (gain a relic, lose 10 HP)",fx:()=>{const pool=Object.keys(RELICS).filter(r=>!hasRelic(r));if(pool.length)gainRelic(pick(pool));G.hp=Math.max(1,G.hp-10);return "Cold fingers rake your arm as you seize the relic.";}},
           {label:"Take only the coins (gain 55 Gold)",fx:()=>{gainGold(55);return "You scoop the coins and back away slowly.";}},
           {label:"Seal the door and leave",fx:()=>{heal(5);return "The breathing fades. You rest a moment in the quiet.";}}]}
];
function openEvent(){G.event={def:pick(EVENTS),result:null};G.screen="event";}
function scoreRun(){return G.floor*100+G.stats.combatsWon*150+G.stats.elitesWon*300+G.stats.damageDealt*2+G.deck.length*25+G.relics.length*200+(G.screen==="victory"?2000:0);}

/* ============================== SVG ART ============================== */
function motifSVG(motif,hue,size,plain){
 const s=size||120,c1="hsl("+hue+",70%,62%)",c2="hsl("+hue+",85%,38%)",c3="hsl("+((hue+40)%360)+",80%,75%)";
 const paths={
  wave:'<path d="M10 70 Q35 40 60 70 T110 70" fill="none" stroke="'+c1+'" stroke-width="7" stroke-linecap="round"/><path d="M10 90 Q35 62 60 90 T110 90" fill="none" stroke="'+c3+'" stroke-width="6" stroke-linecap="round" opacity=".7"/><circle cx="88" cy="34" r="13" fill="'+c3+'"/>',
  bell:'<path d="M60 18 a30 34 0 0 1 30 34 l6 22 H24 l6-22 a30 34 0 0 1 30-34z" fill="'+c1+'"/><rect x="52" y="10" width="16" height="12" rx="5" fill="'+c2+'"/><circle cx="60" cy="86" r="9" fill="'+c2+'"/><path d="M18 60 a48 48 0 0 1 10-26 M102 60 a48 48 0 0 0-10-26" stroke="'+c3+'" stroke-width="5" fill="none" stroke-linecap="round"/>',
  candle:'<rect x="48" y="52" width="24" height="46" rx="4" fill="#f3e5c3"/><path d="M60 14 q14 18 0 34 q-14-16 0-34z" fill="'+c1+'"/><circle cx="60" cy="34" r="6" fill="#fff3c4"/><ellipse cx="60" cy="102" rx="26" ry="6" fill="'+c2+'" opacity=".55"/>',
  anchor:'<circle cx="60" cy="22" r="10" fill="none" stroke="'+c1+'" stroke-width="7"/><path d="M60 32 V96 M34 48 H86 M22 74 q4 26 38 26 q34 0 38-26" fill="none" stroke="'+c1+'" stroke-width="8" stroke-linecap="round"/><path d="M22 74 l-6-16 M22 74 l16-4 M98 74 l6-16 M98 74 l-16-4" stroke="'+c3+'" stroke-width="6" stroke-linecap="round"/>',
  moth:'<ellipse cx="34" cy="52" rx="28" ry="17" fill="'+c1+'" transform="rotate(-28 34 52)"/><ellipse cx="86" cy="52" rx="28" ry="17" fill="'+c1+'" transform="rotate(28 86 52)"/><ellipse cx="40" cy="80" rx="20" ry="12" fill="'+c3+'" transform="rotate(24 40 80)"/><ellipse cx="80" cy="80" rx="20" ry="12" fill="'+c3+'" transform="rotate(-24 80 80)"/><ellipse cx="60" cy="62" rx="8" ry="26" fill="'+c2+'"/><circle cx="60" cy="34" r="9" fill="'+c2+'"/><path d="M54 28 q-14-16-24-16 M66 28 q14-16 24-16" stroke="'+c3+'" stroke-width="4" fill="none" stroke-linecap="round"/>',
  key:'<circle cx="42" cy="60" r="24" fill="none" stroke="'+c1+'" stroke-width="9"/><path d="M62 60 H108 M92 60 v18 M106 60 v24" stroke="'+c1+'" stroke-width="9" stroke-linecap="round"/><circle cx="42" cy="60" r="8" fill="'+c3+'"/>',
  tide:'<path d="M60 12 q34 42 34 66 a34 30 0 1 1-68 0 q0-24 34-66z" fill="'+c1+'" opacity=".9"/><path d="M42 78 q10-12 20 0 q10 12 18 2" stroke="#eafffa" stroke-width="6" fill="none" stroke-linecap="round"/>',
  choir:'<circle cx="60" cy="30" r="13" fill="'+c3+'"/><path d="M28 104 q6-44 32-44 q26 0 32 44z" fill="'+c1+'"/><circle cx="24" cy="46" r="9" fill="'+c3+'" opacity=".8"/><circle cx="96" cy="46" r="9" fill="'+c3+'" opacity=".8"/><path d="M6 104 q4-32 20-36 M114 104 q-4-32-20-36" stroke="'+c2+'" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M44 20 a20 14 0 0 1 32 0" stroke="#ffe9a8" stroke-width="4" fill="none"/>',
  heart:'<path d="M60 102 C20 72 14 44 30 28 q14-14 30 2 q16-16 30-2 q16 16-30 74z" fill="'+c1+'"/><path d="M38 36 q-10 8-6 22" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".65"/><path d="M28 66 q16-10 32 0 q16 10 32 0" stroke="'+c2+'" stroke-width="5" fill="none" opacity=".7"/>',
  crown:'<path d="M18 84 L26 38 L48 62 L60 30 L72 62 L94 38 L102 84z" fill="'+c1+'"/><rect x="18" y="84" width="84" height="14" rx="4" fill="'+c2+'"/><circle cx="26" cy="32" r="7" fill="'+c3+'"/><circle cx="60" cy="24" r="8" fill="'+c3+'"/><circle cx="94" cy="32" r="7" fill="'+c3+'"/><circle cx="60" cy="70" r="8" fill="#ef476f"/>',
  compass:'<circle cx="60" cy="60" r="42" fill="rgba(255,255,255,.14)" stroke="'+c1+'" stroke-width="7"/><path d="M60 26 L70 60 L60 94 L50 60z" fill="'+c1+'"/><path d="M26 60 L60 50 L94 60 L60 70z" fill="'+c3+'" opacity=".8"/><circle cx="60" cy="60" r="7" fill="'+c2+'"/>',
  scale:'<path d="M30 100 q6-40 30-56 q24 16 30 56 q-30 12-60 0z" fill="'+c1+'"/><path d="M42 92 q4-28 18-38 q14 10 18 38 M60 54 v44" stroke="'+c2+'" stroke-width="5" fill="none" opacity=".75"/><path d="M34 78 q26 10 52 0" stroke="'+c3+'" stroke-width="5" fill="none"/>',
  lantern:'<path d="M46 16 h28 M60 16 v10" stroke="'+c2+'" stroke-width="6" stroke-linecap="round"/><path d="M40 34 h40 l6 58 H34z" fill="'+c2+'"/><rect x="44" y="42" width="32" height="42" rx="6" fill="#ffe9a8"/><path d="M60 50 q10 12 0 24 q-10-12 0-24z" fill="'+c1+'"/><rect x="32" y="92" width="56" height="9" rx="4" fill="'+c2+'"/>'
 };
 const scene=plain?"":'<circle cx="60" cy="54" r="43" fill="rgba(255,255,255,.07)"/>'
  +'<circle cx="60" cy="54" r="43" fill="none" stroke="rgba(255,255,255,.20)" stroke-width="2"/>'
  +'<path d="M60 54 L14 8 M60 54 L60 2 M60 54 L106 8 M60 54 L8 54 M60 54 L112 54" stroke="rgba(255,255,255,.07)" stroke-width="6"/>'
  +(plain?"":'<circle cx="22" cy="26" r="4" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.6"/>'
  +'<circle cx="98" cy="34" r="5.5" fill="none" stroke="rgba(255,255,255,.32)" stroke-width="1.6"/>'
  +'<circle cx="88" cy="16" r="3" fill="none" stroke="rgba(255,255,255,.36)" stroke-width="1.4"/>'
  +'<path d="M0 106 Q15 96 30 106 T60 106 T90 106 T120 106 V120 H0z" fill="rgba(4,34,48,.30)"/>'
  +'<path d="M0 106 Q15 96 30 106 T60 106 T90 106 T120 106" fill="none" stroke="rgba(190,250,240,.38)" stroke-width="2.5"/>');
 return '<svg viewBox="0 0 120 120" width="'+s+'" height="'+s+'" aria-hidden="true">'+scene+(paths[motif]||paths.wave)+"</svg>";
}
function enemySVG(kind,hue,big){
 const s=big?300:190,c1="hsl("+hue+",55%,55%)",c2="hsl("+hue+",60%,30%)",c3="hsl("+((hue+50)%360)+",75%,70%)",dark="hsl("+hue+",45%,16%)";
 const eyes='<circle cx="88" cy="78" r="5" fill="#ffe9a8"/><circle cx="112" cy="78" r="5" fill="#ffe9a8"/>';
 const bodies={
  acolyte:'<path d="M100 30 q44 26 40 78 l14 92 H46 l14-92 q-4-52 40-78z" fill="'+c2+'"/><path d="M100 44 q30 18 27 54 q-27 16-54 0 q-3-36 27-54z" fill="'+dark+'"/>'+eyes+'<path d="M62 150 q38 22 76 0 l6 50 H56z" fill="'+c1+'" opacity=".55"/><circle cx="100" cy="132" r="11" fill="#ffe9a8"/>',
  bellringer:'<path d="M100 24 q48 30 44 86 l12 90 H44 l12-90 q-4-56 44-86z" fill="'+c2+'"/><path d="M100 40 q32 20 29 58 q-29 18-58 0 q-3-38 29-58z" fill="'+dark+'"/>'+eyes+'<path d="M138 96 q30 8 30 40 l8 34 h-76 l8-34 q0-32 30-40z" fill="'+c1+'"/><circle cx="138" cy="178" r="10" fill="'+c3+'"/><path d="M56 140 h88" stroke="'+c3+'" stroke-width="7" stroke-linecap="round"/>',
  coral:'<path d="M100 36 l34 20 8 64 16 80 H42 l16-80 8-64z" fill="'+c2+'"/><path d="M66 56 q-30-34-14-52 M134 56 q30-34 14-52 M100 40 q0-34 16-44" stroke="'+c1+'" stroke-width="11" fill="none" stroke-linecap="round"/><rect x="72" y="58" width="56" height="52" rx="16" fill="'+dark+'"/>'+eyes+'<path d="M58 150 h84 l8 50 H50z" fill="'+c1+'" opacity=".7"/><path d="M150 110 l34-58 M184 52 l-8 22 M184 52 l-22 4" stroke="'+c3+'" stroke-width="8" stroke-linecap="round"/>',
  moth:'<ellipse cx="42" cy="96" rx="44" ry="26" fill="'+c1+'" opacity=".85" transform="rotate(-30 42 96)"/><ellipse cx="158" cy="96" rx="44" ry="26" fill="'+c1+'" opacity=".85" transform="rotate(30 158 96)"/><ellipse cx="52" cy="152" rx="32" ry="18" fill="'+c3+'" opacity=".7" transform="rotate(26 52 152)"/><ellipse cx="148" cy="152" rx="32" ry="18" fill="'+c3+'" opacity=".7" transform="rotate(-26 148 152)"/><path d="M100 44 q30 14 28 56 l10 100 H62 l10-100 q-2-42 28-56z" fill="'+c2+'"/><circle cx="100" cy="72" r="26" fill="'+dark+'"/>'+eyes+'<path d="M88 50 q-22-30-40-32 M112 50 q22-30 40-32" stroke="'+c3+'" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="100" cy="140" r="13" fill="#ffe9a8"/>',
  serpent:'<path d="M30 196 q30-70 86-64 q52 6 44-44 q-6-38-44-40" fill="none" stroke="'+c2+'" stroke-width="42" stroke-linecap="round"/><path d="M30 196 q30-70 86-64 q52 6 44-44" fill="none" stroke="'+c1+'" stroke-width="24" stroke-linecap="round"/><ellipse cx="112" cy="46" rx="34" ry="26" fill="'+c1+'"/><circle cx="100" cy="40" r="6" fill="#ffe9a8"/><path d="M138 52 q22 4 30-8 M142 62 q18 10 30 4" stroke="#ff6b81" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M64 150 l-16-30 M104 138 l-6-34 M146 116 l6-32" stroke="'+c3+'" stroke-width="9" stroke-linecap="round"/>',
  wraith:'<path d="M100 28 q46 24 42 84 l10 66 q-16-14-26 0 q-12-16-26 0 q-14-16-26 0 q-10-14-26 0 l10-66 q-4-60 42-84z" fill="'+c1+'" opacity=".82"/><circle cx="100" cy="76" r="30" fill="'+dark+'" opacity=".85"/>'+eyes+'<ellipse cx="100" cy="100" rx="9" ry="14" fill="#0b1026"/><path d="M52 132 q-30 10-38 38 M148 132 q30 10 38 38" stroke="'+c3+'" stroke-width="11" fill="none" stroke-linecap="round"/>',
  husk:'<path d="M34 200 q-8-96 66-118 q74 22 66 118z" fill="'+c2+'"/><circle cx="66" cy="128" r="22" fill="'+c1+'"/><circle cx="126" cy="104" r="27" fill="'+c1+'"/><circle cx="104" cy="156" r="19" fill="'+c3+'" opacity=".8"/><circle cx="58" cy="172" r="14" fill="'+c3+'" opacity=".7"/><circle cx="88" cy="140" r="6" fill="#ffe9a8"/><circle cx="118" cy="140" r="6" fill="#ffe9a8"/><path d="M78 176 q22 12 44 0" stroke="'+dark+'" stroke-width="7" fill="none" stroke-linecap="round"/>',
  cantor:'<path d="M100 14 q54 34 50 98 l14 88 H36 l14-88 q-4-64 50-98z" fill="'+c2+'"/><path d="M100 32 q36 22 33 64 q-33 20-66 0 q-3-42 33-64z" fill="'+dark+'"/><circle cx="86" cy="76" r="6" fill="#ffe9a8"/><circle cx="114" cy="76" r="6" fill="#ffe9a8"/><ellipse cx="100" cy="104" rx="10" ry="16" fill="#0b1026"/><path d="M58 30 a52 34 0 0 1 84 0" stroke="#ffd166" stroke-width="7" fill="none"/><circle cx="58" cy="30" r="7" fill="#ffd166"/><circle cx="142" cy="30" r="7" fill="#ffd166"/><path d="M44 150 q56 30 112 0 l8 50 H36z" fill="'+c1+'" opacity=".6"/><path d="M146 108 q34 10 34 46 l8 36 h-84 l8-36 q0-36 34-46z" fill="#c9a227"/><circle cx="146" cy="196" r="10" fill="#ffe9a8"/><path d="M30 90 q-22 40-8 84 M170 90 q22 40 8 84" stroke="'+c3+'" stroke-width="8" fill="none" opacity=".7"/>'
 };
 const halo='<defs><radialGradient id="halo'+hue+'" cx="50%" cy="46%" r="55%">'
  +'<stop offset="0%" stop-color="hsl('+hue+',85%,72%)" stop-opacity=".38"/>'
  +'<stop offset="55%" stop-color="hsl('+hue+',80%,60%)" stop-opacity=".16"/>'
  +'<stop offset="100%" stop-color="hsl('+hue+',80%,55%)" stop-opacity="0"/></radialGradient></defs>'
  +'<circle cx="100" cy="104" r="98" fill="url(#halo'+hue+')"/>'
  +'<circle cx="34" cy="66" r="4" fill="none" stroke="rgba(190,250,240,.6)" stroke-width="1.6"/>'
  +'<circle cx="168" cy="150" r="5.5" fill="none" stroke="rgba(190,250,240,.5)" stroke-width="1.6"/>'
  +'<ellipse cx="100" cy="205" rx="80" ry="11" fill="rgba(0,0,0,.55)"/>'
  +'<ellipse cx="100" cy="203" rx="56" ry="7" fill="hsl('+hue+',70%,55%)" opacity=".28"/>';
 return '<svg viewBox="0 0 200 215" width="'+s+'" height="'+Math.round(s*1.075)+'" aria-hidden="true">'+halo+(bodies[kind]||bodies.acolyte)+"</svg>";
}
function relicIcon(icon,size){
 const map={lantern:"lantern",pearl:"tide",moth:"moth",heart:"heart",anchor:"anchor",bell:"bell",crown:"crown",key:"key",candle:"candle",compass:"compass",scale:"scale"};
 const hues={lantern:42,pearl:190,moth:285,heart:350,anchor:215,bell:42,crown:48,key:55,candle:35,compass:160,scale:150};
 return motifSVG(map[icon]||"bell",hues[icon]||42,size||30,true);
}
function intentBadge(e){
 const m=e.intent;if(!m)return"";
 let icon="⚔",txt="",cls="atk";
 if(m.k==="atk"){icon="⚔";txt="Intent: Attack "+(m.v+e.str)+(m.hits?"×"+m.hits:"");}
 else if(m.k==="defend"){icon="⛨";txt="Intent: Defend +"+m.v+" Block";cls="def";}
 else if(m.k==="buff"){icon="↗";txt="Intent: Buff +"+m.v+" Strength";cls="buff";}
 else if(m.k==="heal"){icon="♥";txt="Intent: Heal +"+m.v+" HP";cls="heal";}
 else{icon="✦";txt="Intent: "+(m.k==="weak"?"Apply Weak":m.k==="vuln"?"Apply Vulnerable":"Curse");cls="debuff";}
 return '<div class="intent '+cls+'" title="'+txt+' — '+m.label+'"><span class="intent-icon">'+icon+'</span>'+txt+'<span class="intent-label">· '+m.label+"</span></div>";
}
function statusChips(o,isPlayer){
 const chips=[];
 if(o.block>0)chips.push('<span class="chip block" title="Block: absorbs damage">⛨ '+o.block+"</span>");
 if(o.str>0)chips.push('<span class="chip str" title="Strength: +damage on attacks">💪 '+o.str+"</span>");
 if(o.vuln>0)chips.push('<span class="chip vuln" title="Vulnerable: takes 50% more attack damage">◎ Vuln '+o.vuln+"</span>");
 if(o.weak>0)chips.push('<span class="chip weak" title="Weak: deals 25% less attack damage">◌ Weak '+o.weak+"</span>");
 if(!isPlayer&&o.brine>0)chips.push('<span class="chip brine" title="Brine: takes this much damage each turn, then -1">≋ Brine '+o.brine+"</span>");
 return chips.length?'<div class="chips">'+chips.join("")+"</div>":"";
}

/* ============================== SOUND ============================== */
let audioCtx=null;
function sfx(kind){
 if(typeof window==="undefined")return;
 try{
  audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
  const t=audioCtx.currentTime,o=audioCtx.createOscillator(),g=audioCtx.createGain();
  const notes={card:[520,0.08,"sine"],slash:[180,0.12,"sawtooth"],power:[330,0.25,"triangle"],hurt:[110,0.2,"sawtooth"],die:[90,0.4,"triangle"],turn:[440,0.1,"sine"],win:[660,0.35,"triangle"],lose:[80,0.7,"sine"],step:[300,0.07,"sine"],potion:[580,0.15,"sine"],coin:[880,0.12,"square"]};
  const n=notes[kind]||notes.card;o.type=n[2];o.frequency.setValueAtTime(n[0],t);
  o.frequency.exponentialRampToValueAtTime(Math.max(40,n[0]*(kind==="win"?1.5:0.6)),t+n[1]);
  g.gain.setValueAtTime(0.08,t);g.gain.exponentialRampToValueAtTime(0.001,t+n[1]);
  o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+n[1]+0.02);
 }catch(e){/* audio unavailable */}
}

/* ============================== FX ============================== */
function floatText(enemy,text,cls){
 if(typeof document==="undefined")return;
 const host=document.getElementById(enemy?"enemy-"+G.combat.enemies.indexOf(enemy):"player-panel");
 if(!host)return;const el=document.createElement("div");
 el.className="float-text "+(cls||"");el.textContent=text;
 el.style.left=(30+Math.random()*40)+"%";host.appendChild(el);
 setTimeout(()=>el.remove(),1150);
}
function shake(){if(typeof document==="undefined")return;const a=document.getElementById("app");
 if(a){a.classList.remove("shake");void a.offsetWidth;a.classList.add("shake");}}

/* ============================== RENDER ============================== */
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");}
function cardHTML(card,opts){
 opts=opts||{};const d=CARDS[card.id];
 const playable=opts.playable&&d.cost<=(G.combat?G.combat.energy:99);
 const cls=["card","rarity-"+d.rarity.toLowerCase(),"type-"+d.type.toLowerCase(),
   card.up?"upgraded":"",opts.selected?"selected":"",playable?"playable":"",opts.small?"small":""].join(" ");
 const artBg="radial-gradient(circle at 50% 30%, hsl("+d.hue+",75%,72%), hsl("+d.hue+",70%,38%) 70%, hsl("+d.hue+",65%,24%))";
 return '<div class="'+cls+'" '+(opts.onclick?'onclick="'+opts.onclick+'"':"")+' title="'+esc(d.name)+" — "+esc(card.up?d.upText:d.text)+'">'
  +'<div class="card-cost" title="Energy cost">'+d.cost+'</div><div class="rarity-gem" title="'+d.rarity+'"></div>'
  +(card.up?'<div class="up-ribbon">★ UPGRADED</div>':"")
  +'<div class="card-name">'+esc(cardName(card))+"</div>"
  +'<div class="card-art" style="background:'+artBg+'">'+motifSVG(d.motif,d.hue,opts.small?62:80)+"</div>"
  +'<div class="card-type">'+d.type+" · "+d.rarity+"</div>"
  +'<div class="card-text">'+esc(card.up?d.upText:d.text)+"</div></div>";
}
function hudHTML(){
 const relics=G.relics.map(id=>'<span class="relic" title="'+esc(RELICS[id].name)+": "+esc(RELICS[id].desc)+'">'+relicIcon(RELICS[id].icon,30)+"</span>").join("");
 const potions=G.potions.map((p,i)=>p
   ?'<button class="potion" title="'+esc(POTIONS[p].name)+": "+esc(POTIONS[p].desc)+'" onclick="usePotion('+i+')" style="--pc:'+POTIONS[p].color+'">⬟</button>'
   :'<span class="potion empty" title="Empty potion slot">⬟</span>').join("");
 return '<header id="hud"><div class="hud-left"><span class="logo">≋ TIDEBOUND RELIQUARY</span>'
  +'<span class="hud-stat hp" title="Health">♥ HP '+G.hp+" / "+G.maxhp+"</span>"
  +'<span class="hud-stat gold" title="Gold">◉ Gold '+G.gold+"</span>"
  +'<span class="hud-stat" title="Floor">Floor '+(G.floor||"—")+" / 13</span>"
  +'<span class="hud-stat seed" title="Run seed">Seed '+esc(G.seed)+"</span></div>"
  +'<div class="hud-mid"><span class="relic-label">Relics ('+G.relics.length+')</span>'+(relics||'<span class="dim">none yet</span>')+"</div>"
  +'<div class="hud-right"><span class="potions">'+potions+"</span>"
  +'<button class="hud-btn" onclick="openModal(\'deck\')" title="View deck (D)">🂠 Deck '+G.deck.length+"</button>"
  +'<button class="hud-btn" onclick="showMap()" title="View map (M)">Map</button>'
  +'<button class="hud-btn" onclick="openModal(\'help\')">?</button></div></header>';
}
function backdropSVG(){
 const r=mulberry32(20261213);let bubbles="",arches="",spokes="";
 for(let i=0;i<52;i++){const x=Math.round(r()*1280),y=Math.round(r()*800),rad=(2+r()*7).toFixed(1),o=(0.10+r()*0.28).toFixed(2);
  bubbles+='<circle cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="none" stroke="rgba(185,246,236,'+o+')" stroke-width="1.5"/>';}
 for(let i=0;i<5;i++){const x=30+i*300;
  arches+='<path d="M'+x+' 800 V310 Q'+(x+115)+' 115 '+(x+230)+' 310 V800" fill="none" stroke="rgba(127,231,220,.09)" stroke-width="30"/>'
   +'<path d="M'+x+' 800 V310 Q'+(x+115)+' 115 '+(x+230)+' 310 V800" fill="none" stroke="rgba(212,175,55,.10)" stroke-width="3"/>';}
 for(let i=0;i<12;i++){const a=i*Math.PI/6;
  spokes+='<line x1="640" y1="118" x2="'+Math.round(640+118*Math.cos(a))+'" y2="'+Math.round(118+118*Math.sin(a))+'" stroke="rgba(160,240,230,.16)" stroke-width="5"/>';}
 const rays='<polygon points="470,-20 600,-20 380,800 180,800" fill="rgba(170,245,235,.055)"/>'
  +'<polygon points="640,-20 730,-20 760,800 560,800" fill="rgba(255,240,190,.05)"/>'
  +'<polygon points="790,-20 920,-20 1140,800 940,800" fill="rgba(170,245,235,.05)"/>';
 const rose='<circle cx="640" cy="118" r="122" fill="rgba(30,110,125,.16)"/>'
  +'<circle cx="640" cy="118" r="122" fill="none" stroke="rgba(212,175,55,.22)" stroke-width="5"/>'
  +'<circle cx="640" cy="118" r="82" fill="none" stroke="rgba(160,240,230,.18)" stroke-width="4"/>'+spokes
  +'<circle cx="640" cy="118" r="30" fill="rgba(255,233,168,.14)" stroke="rgba(212,175,55,.3)" stroke-width="4"/>';
 return '<div id="backdrop" aria-hidden="true"><svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">'
  +rays+rose+arches+bubbles+"</svg></div>";
}
function render(){
 if(typeof document==="undefined")return;
 const app=document.getElementById("app");if(!app)return;
 let body="";
 if(G.screen==="title")body=titleHTML();
 else if(G.screen==="map")body=mapHTML();
 else if(G.screen==="combat")body=combatHTML();
 else if(G.screen==="reward")body=rewardHTML();
 else if(G.screen==="shop")body=shopHTML();
 else if(G.screen==="rest")body=restHTML();
 else if(G.screen==="event")body=eventHTML();
 else if(G.screen==="victory")body=endHTML(true);
 else if(G.screen==="defeat")body=endHTML(false);
 app.innerHTML=backdropSVG()+(G.screen==="title"?"":hudHTML())+'<main id="stage">'+body+"</main>"+modalHTML();
}
function titleHTML(){
 return '<section class="title-screen"><div class="title-art">'+enemySVG("cantor",265,false)+"</div>"
  +'<div class="title-copy"><div class="kicker">A SUNKEN CATHEDRAL DECKBUILDER</div>'
  +"<h1>Tidebound<br>Reliquary</h1>"
  +'<p class="tagline">You are the <b>Lantern Keeper</b>. Dive the flooded nave, play prayer-cards against drowned guardians, and silence <b>The Drowned Cantor</b> before your light goes out.</p>'
  +'<div class="title-stats"><span>♥ 72 HP</span><span>Energy 3 / turn</span><span>🂠 10-card deck</span><span>♛ 13 floors</span><span>Seed '+esc(G.seed)+"</span></div>"
  +'<button class="big-btn" onclick="beginDive()">Begin the Dive ↓</button>'
  +'<div class="howto"><h3>How to play</h3><ul>'
  +"<li>Choose a glowing room on the map — battles, elites, rests, shops, events, treasure, and the boss at the top.</li>"
  +"<li>In combat, click a card (or press 1–9). Attacks then need a target: click an enemy. Skills and Powers play immediately.</li>"
  +"<li>Watch enemy <b>intents</b> above their heads. Block with ⛨, stack <b>Brine ≋</b>, exploit <b>Vulnerable ◎</b>.</li>"
  +"<li>Win cards, relics and gold. Rest to heal or upgrade. Keys: <b>E</b> end turn · <b>M</b> map · <b>D</b> deck · <b>Esc</b> close.</li>"
  +"</ul></div></div></section>";
}
function mapHTML(){
 const W=860,H=560,rows=13,avail=availableNext().map(n=>n.id);
 const pos=n=>({x:60+n.x*(W-120),y:H-34-(n.row/(rows-1))*(H-78)});
 let lines="";
 G.map.forEach(n=>{n.next.forEach(nid=>{const t=nodeById(nid);if(!t)return;const a=pos(n),b=pos(t);
  const traced=n.visited&&(t.visited||G.current===t.id);
  lines+='<line x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'" class="map-line'+(traced?" traced":"")+'"/>';});});
 const nodes=G.map.map(n=>{const p=pos(n);const t=NODE_TYPES[n.type];
  const isAvail=avail.includes(n.id),isCur=G.current===n.id;
  const cls="map-node"+(isAvail?" available":"")+(isCur?" current":"")+(n.visited?" visited":"")+(n.type==="boss"?" boss-node":"");
  return '<g class="'+cls+'" '+(isAvail?'onclick="enterNode(\''+n.id+'\')"':"")+' transform="translate('+p.x+","+p.y+')">'
   +(isAvail?'<circle r="26" class="avail-ring"/>':"")
   +'<circle r="'+(n.type==="boss"?27:19)+'" fill="'+(n.visited?"#123a3f":"#0d2b33")+'" stroke="'+t.color+'"/>'
   +'<text y="6" text-anchor="middle" fill="'+t.color+'">'+t.icon+"</text>"
   +(isCur?'<circle r="26" class="pulse-ring"/><text class="map-you-label" y="42" text-anchor="middle">▲ YOU ARE HERE</text>':"")
   +(n.type==="boss"?'<text class="map-boss-label" y="-38" text-anchor="middle">♛ BOSS — The Drowned Cantor</text>':"")
   +"<title>"+t.label+" — Floor "+(n.row+1)+"</title></g>";}).join("");
 const floorLabels=Array.from({length:rows},(_,r)=>'<text class="map-floor-label" x="16" y="'+(pos({row:r,x:0}).y+4)+'">F'+(r+1)+"</text>").join("");
 const legend=Object.keys(NODE_TYPES).map(k=>'<span><b style="color:'+NODE_TYPES[k].color+'">'+NODE_TYPES[k].icon+"</b> "+NODE_TYPES[k].label+"</span>").join("");
 return '<section class="map-screen"><div class="panel map-panel"><h2>The Flooded Nave</h2>'
  +'<p class="sub">Choose a glowing room. Every path climbs to <b style="color:#ef476f">♛ The Drowned Cantor</b> — the run ends there, one way or another.</p>'
  +'<svg class="map-svg" viewBox="0 0 '+W+" "+H+'">'+floorLabels+lines+nodes+"</svg>"
  +'<div class="legend">'+legend+"</div></div>"
  +'<aside class="panel side-panel"><h3>Expedition</h3>'
  +'<div class="stat-grid"><span>♥ HP</span><b>'+G.hp+" / "+G.maxhp+'</b><span>◉ Gold</span><b>'+G.gold+'</b><span>🂠 Deck</span><b>'+G.deck.length+' cards</b><span>Relics</span><b>'+G.relics.length+'</b><span>Floor</span><b>'+(G.floor||"—")+" / 13</b></div>"
  +"<h3>Your Deck</h3>"+deckSummaryHTML()
  +"<h3>Relics</h3>"+(G.relics.length?G.relics.map(id=>'<div class="relic-row">'+relicIcon(RELICS[id].icon,26)+"<div><b>"+esc(RELICS[id].name)+"</b><small>"+esc(RELICS[id].desc)+"</small></div></div>").join(""):'<p class="dim">Defeat Elites and open treasure to claim relics.</p>')
  +"</aside></section>";
}
function deckSummaryHTML(){
 const counts={};G.deck.forEach(c=>{const k=cardName(c);counts[k]=(counts[k]||0)+1;});
 return '<div class="deck-summary">'+Object.keys(counts).sort().map(k=>'<span>'+esc(k)+(counts[k]>1?" ×"+counts[k]:"")+"</span>").join("")+"</div>";
}
function combatHTML(){
 const c=G.combat;const boss=c.enemies.some(e=>e.boss);
 const enemies=c.enemies.map((e,i)=>{
  if(e.dead)return '<div class="enemy dead" id="enemy-'+i+'"><div class="ghost">✦</div><div class="enemy-name">'+esc(e.name)+'</div><div class="dim">dissolved</div></div>';
  const pct=Math.max(0,Math.round(e.hp/e.maxhp*100));
  const targetable=G.selected>=0&&needsTarget(c.hand[G.selected]);
  return '<div class="enemy'+(e.boss?" boss":"")+(targetable?" targetable":"")+'" id="enemy-'+i+'" onclick="clickEnemy('+i+')">'
   +intentBadge(e)+'<div class="enemy-art">'+enemySVG(e.kind,e.hue,e.boss)+"</div>"
   +'<div class="enemy-name">'+esc(e.name)+"</div>"
   +'<div class="hpbar"><div class="hpfill" style="width:'+pct+'%"></div><span>♥ HP '+e.hp+" / "+e.maxhp+"</span></div>"
   +statusChips(e,false)+"</div>";}).join("");
 const bolt='<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path d="M13 2 L4 14 h6 l-2 8 9-12 h-6z" fill="#fff7d6" stroke="#8a5a00" stroke-width="1.2"/></svg>';
 const orbs=Array.from({length:Math.max(c.maxEnergy,c.energy)},(_,i)=>'<span class="orb'+(i<c.energy?" full":"")+'">'+bolt+"</span>").join("");
 const hand=c.hand.map((card,i)=>{
  const n=c.hand.length,mid=(n-1)/2,rot=(i-mid)*3,lift=Math.abs(i-mid)*5;
  return '<div class="hand-slot" style="transform:rotate('+rot+"deg) translateY("+lift+'px)">'
   +cardHTML(card,{playable:true,selected:G.selected===i,onclick:"clickCard("+i+")"})
   +'<div class="key-hint">'+(i+1)+"</div></div>";}).join("");
 const playerChips=statusChips({block:c.block,str:c.str,vuln:c.vuln,weak:c.weak},true);
 return '<section class="combat'+(boss?" boss-fight":"")+'">'
  +'<div class="combat-top"><div class="turn-banner">'+(boss?"♛ BOSS — ":"")+esc(c.banner||"Your Turn")+" · Turn "+c.turn+"</div>"
  +'<div class="combat-log">'+G.log.slice(0,3).map(esc).join("<br>")+"</div></div>"
  +'<div class="enemies">'+enemies+"</div>"
  +'<div class="combat-bottom">'
  +'<div class="pile draw" onclick="openModal(\'draw\')" title="Draw pile — click to view"><div class="pile-art">≋</div><b>'+c.drawPile.length+"</b><small>Draw</small></div>"
  +'<div id="player-panel"><div class="player-face">'+motifSVG("candle",42,54)+'</div><div class="player-info"><b>Lantern Keeper</b>'
  +'<div class="hpbar player"><div class="hpfill" style="width:'+Math.round(G.hp/G.maxhp*100)+'%"></div><span>♥ '+G.hp+" / "+G.maxhp+"</span></div>"
  +(playerChips||'<div class="chips"><span class="chip dim-chip">no statuses</span></div>')+"</div></div>"
  +'<div class="energy-box"><div class="orbs">'+orbs+'</div><div class="energy-label">ENERGY '+c.energy+" / "+c.maxEnergy+"</div></div>"
  +'<div class="hand">'+hand+"</div>"
  +'<div class="combat-actions"><button class="end-turn" onclick="endTurn()">End Turn ⏎</button>'
  +'<div class="pile-row"><div class="pile small-pile" onclick="openModal(\'discard\')" title="Discard pile"><b>'+c.discard.length+'</b><small>Discard</small></div>'
  +'<div class="pile small-pile" onclick="openModal(\'exhaust\')" title="Exhaust pile"><b>'+c.exhaustPile.length+'</b><small>Exhaust</small></div></div></div>'
  +"</div>"
  +(G.selected>=0?'<div class="target-prompt">Choose a target for '+esc(cardName(c.hand[G.selected]))+" — click an enemy (Esc to cancel)</div>":"")
  +"</section>";
}
function rewardHTML(){
 const r=G.reward;
 const cards=r.cards.length?'<h3>'+(r.takenCard?"Card claimed":"Choose 1 of 3 cards for your deck")+"</h3>"
  +'<div class="choice-row">'+r.cards.map((card,i)=>cardHTML(card,{onclick:r.takenCard?"":"takeRewardCard("+i+")"})).join("")+"</div>"
  +(r.takenCard?"":'<button class="ghost-btn" onclick="skipRewardCard()">Skip card</button>'):"";
 const relics=r.relicChoices?'<h3>'+(r.takenRelic?"Relic claimed":"Choose 1 of 3 relics")+"</h3>"
  +'<div class="choice-row">'+r.relicChoices.map(id=>'<div class="relic-choice" onclick="'+(r.takenRelic?"":"takeRewardRelic('"+id+"')")+'">'+relicIcon(RELICS[id].icon,64)+"<b>"+esc(RELICS[id].name)+"</b><small>"+esc(RELICS[id].desc)+"</small></div>").join("")+"</div>":"";
 const treasure=r.treasureRelic?'<div class="treasure-relic">'+relicIcon(RELICS[r.treasureRelic].icon,72)+"<div><b>"+esc(RELICS[r.treasureRelic].name)+"</b><small>"+esc(RELICS[r.treasureRelic].desc)+"</small></div></div>":"";
 const potion=r.potion?'<p class="reward-line">⬟ Potion found: <b>'+esc(POTIONS[r.potion].name)+"</b> — "+esc(POTIONS[r.potion].desc)
  +' <button class="ghost-btn" onclick="takeRewardPotion()">Take potion</button></p>':"";
 const done=(!r.cards.length||r.takenCard)&&(!r.relicChoices||r.takenRelic);
 return '<section class="center-screen"><div class="panel wide"><div class="kicker">'
  +(r.nodeType==="treasure"?"TREASURE":r.nodeType==="elite"?"ELITE SLAIN":"VICTORY")+"</div>"
  +"<h2>"+(r.nodeType==="treasure"?"The reliquary opens…":"The guardians dissolve")+"</h2>"
  +'<p class="reward-line">◉ <b>+'+r.gold+" Gold</b> &nbsp;·&nbsp; ♥ "+G.hp+" / "+G.maxhp+" HP</p>"
  +treasure+relics+cards+potion
  +'<button class="big-btn" '+(done?"":'disabled title="Choose your rewards first"')+' onclick="backToMap()">'+(done?"Continue the Dive →":"Choose your rewards to continue")+'</button>'
  +"</div></section>";
}
function shopHTML(){
 const s=G.shop;
 const cards=s.cards.map((it,i)=>'<div class="shop-item">'+cardHTML(it.card,{small:true})
  +'<button class="buy-btn" '+(it.sold||G.gold<it.price?"disabled":"")+' onclick="buyCard('+i+')">'+(it.sold?"SOLD":"◉ "+it.price)+"</button></div>").join("");
 const relics=s.relics.map((it,i)=>'<div class="shop-item relic-shop">'+relicIcon(RELICS[it.id].icon,58)
  +"<b>"+esc(RELICS[it.id].name)+"</b><small>"+esc(RELICS[it.id].desc)+"</small>"
  +'<button class="buy-btn" '+(it.sold||G.gold<it.price?"disabled":"")+' onclick="buyRelic('+i+')">'+(it.sold?"SOLD":"◉ "+it.price)+"</button></div>").join("");
 return '<section class="center-screen"><div class="panel wide"><div class="kicker">THE DROWNED MARKET</div>'
  +"<h2>“Everything here was someone's, once.”</h2>"
  +'<p class="reward-line">◉ You have <b>'+G.gold+" Gold</b></p>"
  +'<div class="shop-row">'+cards+"</div>"
  +'<div class="shop-row">'+relics
  +'<div class="shop-item relic-shop"><div class="potion-big" style="--pc:'+POTIONS[s.potion.id].color+'">⬟</div><b>'+esc(POTIONS[s.potion.id].name)+"</b><small>"+esc(POTIONS[s.potion.id].desc)+"</small>"
  +'<button class="buy-btn" '+(s.potion.sold||G.gold<s.potion.price?"disabled":"")+' onclick="buyPotion()">'+(s.potion.sold?"SOLD":"◉ "+s.potion.price)+"</button></div>"
  +'<div class="shop-item relic-shop"><div class="potion-big">✂</div><b>Forget a Prayer</b><small>Remove a card from your deck.</small>'
  +'<button class="buy-btn" '+(s.removed||G.gold<s.removePrice?"disabled":"")+' onclick="openModal(\'remove\')">'+(s.removed?"DONE":"◉ "+s.removePrice)+"</button></div>"
  +'</div><button class="big-btn" onclick="backToMap()">Leave the Market →</button></div></section>';
}
function restHTML(){
 const healAmt=Math.round(G.maxhp*0.3*(hasRelic("drowned-compass")?1.5:1));
 const upgradable=G.deck.map((c,i)=>({c:c,i:i})).filter(x=>!x.c.up);
 return '<section class="center-screen"><div class="panel wide"><div class="kicker">A DRY ALCOVE</div>'
  +"<h2>Rest by the last dry candle</h2>"
  +'<p class="sub">♥ '+G.hp+" / "+G.maxhp+" HP · The water, for once, is still.</p>"
  +'<div class="rest-row"><button class="rest-choice" onclick="restHeal('+healAmt+')"><span class="rest-icon">☾</span><b>Rest</b><small>Heal '+healAmt+" HP</small></button>"
  +'<div class="rest-choice static"><span class="rest-icon">✦</span><b>Smith a Prayer</b><small>Upgrade a card below</small></div></div>'
  +'<div class="mini-deck">'+upgradable.map(x=>cardHTML(x.c,{small:true,onclick:"restUpgrade("+x.i+")"})).join("")+"</div>"
  +"</div></section>";
}
function eventHTML(){
 const ev=G.event;
 return '<section class="center-screen"><div class="panel wide event-panel"><div class="event-art">'+motifSVG(ev.def.art,265,110)+"</div>"
  +'<div class="kicker">EVENT</div><h2>'+esc(ev.def.title)+"</h2><p class=\"sub\">"+esc(ev.def.text)+"</p>"
  +(ev.result?'<p class="event-result">'+esc(ev.result)+'</p><button class="big-btn" onclick="backToMap()">Continue →</button>'
    :'<div class="event-choices">'+ev.def.choices.map((ch,i)=>'<button class="event-choice" onclick="chooseEvent('+i+')">'+esc(ch.label)+"</button>").join("")+"</div>")
  +"</div></section>";
}
function endHTML(won){
 const mins=Math.max(1,Math.round((Date.now()-G.startTime)/60000));
 return '<section class="center-screen"><div class="panel wide end-panel"><div class="end-art">'+enemySVG(won?"moth":"cantor",won?285:265,false)+"</div>"
  +'<div class="kicker">'+(won?"THE BELL FALLS SILENT":"THE LIGHT GOES OUT")+"</div>"
  +"<h2>"+(won?"Victory — Dawn Through the Nave":"Defeat — The Deep Keeps You")+"</h2>"
  +'<p class="sub">'+(won?"The Drowned Cantor dissolves into a thousand pale moths. Somewhere above, a real bell rings.":"Your lantern sinks, still lit, into the black water. The choir sings on without you.")+"</p>"
  +'<div class="stat-grid end-stats"><span>Floors reached</span><b>'+G.floor+" / 13</b><span>Combats won</span><b>"+G.stats.combatsWon
  +"</b><span>Elites slain</span><b>"+G.stats.elitesWon+"</b><span>Cards played</span><b>"+G.stats.cardsPlayed
  +"</b><span>Damage dealt</span><b>"+G.stats.damageDealt+"</b><span>Damage taken</span><b>"+G.stats.damageTaken
  +"</b><span>Deck size</span><b>"+G.deck.length+"</b><span>Relics</span><b>"+G.relics.length
  +"</b><span>Time</span><b>"+mins+" min</b><span>Seed</span><b>"+esc(G.seed)+"</b></div>"
  +'<div class="score">SCORE '+scoreRun()+"</div>"
  +'<button class="big-btn" onclick="restartRun()">Dive Again (new seed)</button></div></section>';
}
function modalHTML(){
 if(!G.modal)return"";
 let title="",content="";
 if(G.modal==="help"){title="How to Play";
  content='<ul class="help-list"><li>Click a card or press <b>1–9</b>. Attacks need a target — click an enemy. Skills/Powers play at once.</li>'
  +"<li><b>Energy</b> refills each turn. Unspent cards are discarded; draw 5 fresh.</li>"
  +"<li><b>⛨ Block</b> absorbs damage, then fades at your next turn. <b>◎ Vulnerable</b>: +50% attack damage taken. <b>◌ Weak</b>: −25% attack damage dealt. <b>≋ Brine</b>: damage every turn, then −1. <b>💪 Strength</b>: +damage on every hit.</li>"
  +"<li>Enemy <b>intents</b> show their next move: ⚔ attack, ⛨ defend, ↗ buff, ♥ heal, ✦ curse.</li>"
  +"<li>Keys: <b>E</b>/Space end turn · <b>M</b> map · <b>D</b> deck · <b>Esc</b> close/cancel.</li></ul>";}
 else{
  const piles={deck:G.deck,draw:G.combat?G.combat.drawPile:[],discard:G.combat?G.combat.discard:[],exhaust:G.combat?G.combat.exhaustPile:[],remove:G.deck};
  const titles={deck:"Your Deck",draw:"Draw Pile",discard:"Discard Pile",exhaust:"Exhaust Pile",remove:"Remove a Card ("+(G.shop?G.shop.removePrice:75)+" Gold)"};
  title=(titles[G.modal]||"Cards")+" ("+(piles[G.modal]||[]).length+")";
  const list=(piles[G.modal]||[]).slice();
  if(G.modal==="deck"||G.modal==="remove")list.sort((a,b)=>CARDS[a.id].cost-CARDS[b.id].cost||cardName(a).localeCompare(cardName(b)));
  content=list.length?'<div class="mini-deck">'+list.map(card=>{
    const idx=G.deck.indexOf(card);
    return cardHTML(card,{small:true,onclick:G.modal==="remove"?"removeCardAt("+idx+")":""});
   }).join("")+"</div>":'<p class="dim">Empty.</p>';
 }
 return '<div class="modal-backdrop" onclick="if(event.target===this)closeModal()"><div class="modal"><div class="modal-head"><h3>'
  +esc(title)+'</h3><button class="hud-btn" onclick="closeModal()">✕ Esc</button></div>'+content+"</div></div>";
}

/* ============================== ACTIONS (global) ============================== */
function beginDive(){G.screen="map";sfx("step");render();}
function showMap(){if(["combat","title","victory","defeat","reward"].includes(G.screen))return;G.screen="map";render();}
function backToMap(){G.screen="map";G.reward=null;G.shop=null;G.event=null;render();}
function restartRun(){const seed=String(Math.floor(Math.random()*90000000)+10000000);newRun(seed);G.screen="map";render();}
function clickCard(i){const c=G.combat;if(!c)return;const card=c.hand[i];if(!card)return;
 if(CARDS[card.id].cost>c.energy){logMsg("Not enough Energy for "+cardName(card)+".");render();return;}
 if(needsTarget(card)){G.selected=(G.selected===i?-1:i);render();}
 else playCard(i,-1);}
function clickEnemy(i){if(G.selected>=0)playCard(G.selected,i);}
function takeRewardCard(i){if(G.reward.takenCard)return;G.deck.push(G.reward.cards[i]);G.reward.takenCard=true;sfx("card");render();}
function skipRewardCard(){G.reward.takenCard=true;render();}
function takeRewardRelic(id){if(G.reward.takenRelic)return;gainRelic(id);G.reward.takenRelic=true;sfx("power");render();}
function takeRewardPotion(){const slot=G.potions.indexOf(null);
 if(slot<0){logMsg("Potion slots full.");}else{G.potions[slot]=G.reward.potion;G.reward.potion=null;sfx("potion");}render();}
function buyCard(i){const it=G.shop.cards[i];if(it.sold||G.gold<it.price)return;G.gold-=it.price;it.sold=true;G.deck.push(it.card);sfx("coin");render();}
function buyRelic(i){const it=G.shop.relics[i];if(it.sold||G.gold<it.price)return;G.gold-=it.price;it.sold=true;gainRelic(it.id);sfx("coin");render();}
function buyPotion(){const p=G.shop.potion;const slot=G.potions.indexOf(null);
 if(p.sold||G.gold<p.price||slot<0)return;G.gold-=p.price;p.sold=true;G.potions[slot]=p.id;sfx("coin");render();}
function removeCardAt(i){if(!G.shop||G.shop.removed||G.gold<G.shop.removePrice)return;
 G.gold-=G.shop.removePrice;G.shop.removed=true;G.deck.splice(i,1);G.modal=null;sfx("coin");render();}
function restHeal(n){heal(n);sfx("potion");backToMap();}
function restUpgrade(i){if(G.deck[i])G.deck[i].up=true;sfx("power");backToMap();}
function chooseEvent(i){G.event.result=G.event.def.choices[i].fx();sfx("card");render();}
function openModal(m){G.modal=m;render();}
function closeModal(){G.modal=null;render();}

/* ============================== SCREENSHOT STATES ============================== */
function setupShot(shot,seed){
 newRun(seed);
 G.relics=["brass-lantern","tide-pearl","moth-wing","salt-crown"];
 G.potions=["ember-draught","tide-elixir"];
 if(shot==="map"){
  G.hp=54;G.gold=187;G.floor=7;
  ["lantern-strike","riptide","choir-hymn","anchor-drop","candle-vigil"].forEach(id=>G.deck.push(mkCard(id,id==="riptide")));
  G.relics.push("choir-bell");
  /* trace a plausible path to row 6 */
  let cur=G.map.filter(n=>n.row===0)[1];cur.visited=true;G.current=cur.id;
  for(let r=0;r<6;r++){const nxt=nodeById(cur.next[0]);if(!nxt)break;nxt.visited=true;G.current=nxt.id;cur=nxt;}
  G.floor=cur.row+1;G.screen="map";
 }else if(shot==="combat"||shot==="boss"){
  const boss=shot==="boss";
  G.hp=boss?41:58;G.gold=boss?264:187;G.floor=boss?13:8;
  if(boss)G.relics.push("choir-bell","coral-heart","bell-clapper","serpent-scale");
  ["riptide","anchor-drop","choir-hymn","candle-vigil","serpent-coil","floodgate","gilded-anchor","brinestorm"].forEach(id=>G.deck.push(mkCard(id,id==="anchor-drop"||id==="choir-hymn")));
  const node={id:"shot",row:boss?12:7,type:boss?"boss":"elite",visited:true,next:[]};
  G.map.push(node);G.current="shot";
  startCombat(node);
  const c=G.combat;
  if(!boss){ /* force the two most readable guardians */
   c.enemies=[mkEnemy("bellringer"),mkEnemy("coral")];
   c.enemies[0].hp=34;c.enemies[0].brine=3;c.enemies[0].vuln=2;c.enemies[0].intent={k:"atk",v:12,label:"Funeral Peal"};
   c.enemies[1].hp=47;c.enemies[1].block=12;c.enemies[1].str=1;c.enemies[1].intent={k:"atk",v:7,hits:2,label:"Twin Tides"};
   c.hand=[mkCard("anchor-drop",true),mkCard("riptide"),mkCard("choir-hymn",true),mkCard("brine-dart"),mkCard("candle-vigil")];
  }else{
   c.enemies[0].hp=118;c.enemies[0].brine=5;c.enemies[0].vuln=2;c.enemies[0].str=2;
   c.enemies[0].intent={k:"atk",v:8,hits:3,label:"Triple Peal"};
   c.hand=[mkCard("serpent-coil"),mkCard("floodgate"),mkCard("keepers-wrath",true),mkCard("drowned-prayer"),mkCard("moth-oracle-gift")];
  }
  c.energy=3;c.block=boss?14:9;c.str=2;c.turn=boss?6:3;c.banner=boss?"Your Turn":"Your Turn";
  c.drawPile=c.drawPile.slice(0,9);
  c.discard=[mkCard("lantern-strike"),mkCard("wax-ward"),mkCard("tide-lash")];
  c.exhaustPile=[mkCard("pilgrim-step")];
  G.log=[boss?"The Cantor raises the choir — Triple Peal incoming!":"Funeral Peal incoming — block or finish the Bell-Ringer.",
         "Brine eats at the guardians each turn.","Played Choir Hymn+."];
  G.screen="combat";
 }else if(shot==="reward"){
  G.hp=49;G.gold=231;G.floor=9;
  ["riptide","anchor-drop","choir-hymn","candle-vigil","gilded-anchor"].forEach(id=>G.deck.push(mkCard(id)));
  G.reward={gold:48,nodeType:"elite",takenCard:false,takenRelic:false,potion:"brine-flask",
   cards:[mkCard("serpent-coil"),mkCard("reliquary-heart"),mkCard("brinestorm")],
   relicChoices:["coral-heart","bell-clapper","wax-seal"]};
  G.screen="reward";
 }
 render();
}

/* ============================== BOOT ============================== */
function boot(){
 const params=new URLSearchParams(window.location.search);
 const seed=params.get("seed")||String(Math.floor(Math.random()*90000000)+10000000);
 const shot=params.get("shot");
 if(shot&&["map","combat","reward","boss"].includes(shot)){setupShot(shot,seed);return;}
 newRun(seed);render();
 document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){if(G.modal)closeModal();else{G.selected=-1;render();}return;}
  if(G.modal)return;
  const k=e.key.toLowerCase();
  if(G.screen==="combat"&&["1","2","3","4","5","6","7","8","9"].includes(k))clickCard(Number(k)-1);
  else if(G.screen==="combat"&&(k==="e"||k===" ")){e.preventDefault();endTurn();}
  else if(k==="m")showMap();
  else if(k==="d")openModal("deck");
 });
}
if(typeof document!=="undefined"){
 ["beginDive","showMap","backToMap","restartRun","clickCard","clickEnemy","endTurn","usePotion",
  "enterNode","takeRewardCard","skipRewardCard","takeRewardRelic","takeRewardPotion",
  "buyCard","buyRelic","buyPotion","removeCardAt","restHeal","restUpgrade","chooseEvent",
  "openModal","closeModal"].forEach(fn=>{window[fn]=eval(fn);});
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
}
if(typeof module!=="undefined"&&module.exports){
 module.exports={CARDS,RELICS,POTIONS,ENEMIES,EVENTS,newRun,startCombat,playCard,endTurn,genMap,
  starterDeck,cardFx,cardName,calcDamage,setupShot,scoreRun,enterNode,availableNext,nodeById,
  usePotion,takeRewardCard,takeRewardRelic,buyCard,buyRelic,buyPotion,removeCardAt,restHeal,
  restUpgrade,chooseEvent,backToMap,gainRelic,gainGold,heal,hasRelic,drawCards,aliveEnemies,
  get G(){return G;},set G(v){G=v;}};
}
