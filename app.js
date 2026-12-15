(async()=>{
const $=id=>document.getElementById(id); let chapters=[];
const prefs={get(k,d){try{return localStorage.getItem(k)||d}catch{return d}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
let size=Math.min(36,Math.max(22,Number(prefs.get('to-leo-size',27))||27));
function applyPrefs(){document.documentElement.style.setProperty('--reader-size',size+'px');$('smaller').disabled=size<=22;$('larger').disabled=size>=36;prefs.set('to-leo-size',size)}
$('smaller').onclick=()=>{size=Math.max(22,size-2);applyPrefs()};$('larger').onclick=()=>{size=Math.min(36,size+2);applyPrefs()};applyPrefs();

// Load user-provided font files locally; save to browser storage when permitted.
const customFonts=[{key:'narration',family:'Simple Handmade Reader',name:'Simple Handmade'},{key:'dialogue',family:'Please Write Me A Song Reader',name:'Please write me a song'}];
for(const config of customFonts){
  const input=$('font-'+config.key), status=$('status-'+config.key), key='to-leo-personal-font-'+config.key;
  let active=null;
  async function loadFont(data,save){
    const face=new FontFace(config.family,'url('+JSON.stringify(data)+')',{weight:'400',style:'normal'});
    await face.load();
    if(active)document.fonts.delete(active);document.fonts.add(face);active=face;
    status.classList.add('ready');status.textContent=config.name+' loaded.';
    if(save){try{localStorage.setItem(key,data);status.textContent+=' Saved on this device.'}catch(e){status.textContent+=' Select again after reopening if needed.'}}
    progress();
  }
  input.addEventListener('change',async()=>{const file=input.files&&input.files[0];if(!file)return;status.classList.remove('ready');if(!/\.(ttf|otf|woff2?)$/i.test(file.name)){status.textContent='Please extract the ZIP and select a font file.';return}if(file.size>3000000){status.textContent='Please select a font file under 3 MB.';return}try{const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)});await loadFont(data,true)}catch(e){status.textContent='Could not load this font. Please try the original TTF or OTF file.'}});
  try{const data=localStorage.getItem(key);if(data&&data.startsWith('data:'))loadFont(data,false).catch(()=>{status.textContent='Saved font could not load; please select it again.'})}catch(e){}
}

const envelope=$('envelope'), polaroid=$('polaroid');
envelope.onclick=()=>{if(envelope.classList.contains('open'))return;envelope.classList.add('open');envelope.setAttribute('aria-expanded','true');const reveal=()=>{envelope.hidden=true;polaroid.hidden=false;$('hint').textContent='Tap the photo to put it back';if(!$('app').classList.contains('reader-mode'))polaroid.focus({preventScroll:true})};if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)reveal();else setTimeout(reveal,480)};
polaroid.onclick=()=>{polaroid.hidden=true;envelope.classList.remove('open');envelope.setAttribute('aria-expanded','false');envelope.hidden=false;$('hint').textContent='Tap to open the envelope';envelope.focus({preventScroll:true})};
try {
  const response=await fetch('chapters.json',{cache:'no-cache'});
  if(!response.ok)throw new Error('Chapter index unavailable');
  chapters=await response.json();
  if(!Array.isArray(chapters)||chapters.some((c,i)=>!c.id||!c.file||!c.title||c.n!==i+1))throw new Error('Invalid chapter index');
} catch(error) {
  $('chapter-list').textContent='Could not load chapters. Please refresh the page.';
  return;
}
for(const c of chapters){const li=document.createElement('li'),a=document.createElement('a');a.className='chapter-link';a.href='#'+c.id;const n=document.createElement('span');n.className='chapter-number';n.textContent=String(c.n).padStart(2,'0');const wrap=document.createElement('span');const l=document.createElement('span');l.className='chapter-label';l.textContent='Chapter '+c.n;const title=document.createElement('span');title.className='chapter-name';title.textContent=c.title;wrap.append(l,title);const arrow=document.createElement('span');arrow.className='arrow';arrow.textContent='›';arrow.setAttribute('aria-hidden','true');a.append(n,wrap,arrow);li.append(a);$('chapter-list').append(li)}
// English glosses for the original French dialogue, keyed by chapter and exact quoted text.
const frenchTranslations={
  "chapter-4": {
    "C'est vrai, je parle français, mais je ne m'attendais pas à ce que ça t'impressionne autant.": "It's true, I speak French, but I wasn't expecting you to be this impressed.",
    "Bonjour.": "Hello.",
    "Merci.": "Thank you.",
    "Tu veux encore du jus d'orange?": "Would you like some more orange juice?"
  },
  "chapter-5": {
    "Does he call you ma chérie?": "Does he call you 'my darling'?"
  },
  "chapter-6": {
    "Qu'est-ce que tu fredonnes ?": "What are you humming?",
    "Rien.": "Nothing.",
    "Ça ressemble pas à rien, ça.": "Doesn't sound like nothing."
  },
  "chapter-8": {
    "On peut lui montrer le planning des commandes.": "We can show her the order schedule."
  },
  "chapter-10": {
    "Léo, tu as fini la préparation?": "Léo, have you finished the prep?",
    "Oui, c'est fait.": "Yes, it's done.",
    "Elle travaille, Papa. Ne la distrais pas trop.": "She's working, Dad. Don't distract her too much.",
    "Surtout Madame Dubois.": "Especially Mrs. Dubois.",
    "Léo, je serai dans le bureau si tu as besoin de moi.": "Léo, I'll be in the office if you need me.",
    "D'accord.": "Okay."
  },
  "chapter-11": {
    "Bonjour, Monsieur Renard.": "Hello, Mr. Renard.",
    "Bonne nuit, Monsieur Renard. Sweet dreams.": "Good night, Mr. Renard. Sweet dreams."
  },
  "chapter-14": {
    "Je lui montre les photos de l'ouverture.": "I'm showing her the photos from when we opened.",
    "Ah, tu les as retrouvées.": "Oh, you found them.",
    "Presque toutes. Tu te souviens de celle-ci?": "Almost all of them. Do you remember this one?",
    "Oui. Le vieux four qui tombait toujours en panne.": "Yes. The old oven that kept breaking down.",
    "Il fonctionnait très bien quand on l'a acheté.": "It worked perfectly well when we bought it.",
    "Pendant combien de temps? Deux semaines?": "For how long? Two weeks?",
    "Dad, tu peux venir deux minutes? J'ai besoin de vérifier les commandes de demain.": "Dad, can you come over for a minute? I need to check tomorrow's orders.",
    "Oui, j'arrive.": "Yes, I'm coming.",
    "Tu ne les ranges pas?": "Aren't you putting them away?",
    "Dans un instant.": "In a minute.",
    "On avait du courage, à l'époque.": "We were brave back then.",
    "Ou pas beaucoup de bon sens.": "Or we didn't have much common sense.",
    "Un peu des deux.": "A bit of both.",
    "Ellie a fait du bon travail avec les photos.": "Ellie did a good job with the photos.",
    "Oui.": "Yes.",
    "C'est bien qu'on en ait des copies maintenant.": "It's good that we have copies now.",
    "C'est pour demain?": "Is that for tomorrow?",
    "Oui. Ellie veut qu'on laisse les clients essayer tout seuls.": "Yes. Ellie wants us to let the customers try it on their own.",
    "Très bien. On verra ce que ça donne.": "Very good. We'll see how it goes.",
    "Ne reste pas trop longtemps, Léo.": "Don't stay too long, Léo.",
    "D'accord. Je monte bientôt.": "Okay. I'll be upstairs soon."
  },
  "chapter-15": {
    "Salut, Papa.": "Hi, Dad.",
    "Salut. T'as bien dormi?": "Hi. Did you sleep well?",
    "Oui. Et toi?": "Yes. And you?",
    "Pas assez.": "Not enough.",
    "Regarde ça. Il fait trop froid ici, ce matin.": "Look at that. It's too cold in here this morning.",
    "Encore du jazz?": "Jazz again?",
    "Tu préfères le silence?": "Would you prefer silence?",
    "Non, mais tu pourrais changer un peu.": "No, but you could change it up a bit.",
    "Remets le jazz.": "Put the jazz back on.",
    "Léo, t'as vérifié les commandes de ce matin?": "Léo, have you checked this morning's orders?",
    "Oui. Deux gâteaux à neuf heures et trois commandes de viennoiseries.": "Yes. Two cakes at nine and three pastry orders.",
    "Parfait.": "Perfect.",
    "Prends ton temps, Léo. T'es pas obligé d'aller aussi vite que ton père.": "Take your time, Léo. You don't have to go as fast as your father.",
    "Je t'entends, tu sais.": "I can hear you, you know.",
    "Tant mieux.": "Good.",
    "Léo?": "Léo?",
    "Tu peux préparer celui-là? Il vient le chercher à dix heures.": "Can you get this one ready? He's picking it up at ten.",
    "Oui.": "Yes.",
    "Il nous reste combien de tartes au citron?": "How many lemon tarts do we have left?",
    "Sept, je crois.": "Seven, I think.",
    "Faudra en refaire pour cet après-midi.": "We'll need to make more for this afternoon.",
    "D'accord.": "Okay.",
    "Alors?": "Well?",
    "Ça marche plutôt bien.": "It's working pretty well.",
    "Des soucis?": "Any problems?",
    "Quelques-uns. Ça nous laisse commander pour lundi dans certains cas.": "A few. It lets us place orders for Monday in some cases.",
    "Mais on est fermés le lundi.": "But we're closed on Mondays.",
    "Je sais, Papa.": "I know, Dad.",
    "Faut corriger ça.": "We need to fix that.",
    "C'est noté.": "Noted.",
    "Et les paiements?": "And the payments?",
    "Pas encore. On laisse ça désactivé pour l'instant.": "Not yet. We're leaving that disabled for now.",
    "Autant prendre notre temps.": "Might as well take our time.",
    "Tu te souviens? Quand t'étais petit, tu voulais conduire des trains.": "Do you remember? When you were little, you wanted to drive trains.",
    "Pas vraiment.": "Not really.",
    "Si, si. Pendant au moins six mois. Après, tu voulais être musicien.": "You did, you did. For at least six months. Then you wanted to be a musician.",
    "Et alors?": "So?",
    "Moi aussi, j'avais plein d'envies quand j'avais ton âge.": "I had lots of things I wanted to do when I was your age, too.",
    "Comme quoi?": "Like what?",
    "Voyager. Faire des études d'art. Vivre ailleurs quelque temps. Rien d'extraordinaire.": "Travel. Study art. Live somewhere else for a while. Nothing extraordinary.",
    "Pourquoi tu l'as pas fait?": "Why didn't you do it?",
    "La vie, tu sais.": "Life, you know.",
    "Tu peux pas obliger quelqu'un à rester avec toi, Léo.": "You can't make someone stay with you, Léo.",
    "Mais t'aurais pu lui parler.": "But you could've talked to her.",
    "On a parlé, mon grand. Beaucoup.": "We did talk, son. A lot.",
    "Ce qui s'est passé entre ta mère et moi, c'est entre nous. Et surtout, c'est pas de ta faute.": "What happened between your mother and me is between us. And above all, it's not your fault.",
    "Tu bosses aujourd'hui?": "Are you working today?",
    "Un peu. Et toi?": "A little. And you?",
    "Je voulais faire quelques essais en cuisine.": "I wanted to try a few things in the kitchen.",
    "Mets pas le bazar partout.": "Don't make a mess everywhere.",
    "Promis.": "I promise.",
    "Ça sent bon.": "Smells good.",
    "Tu veux goûter?": "Want to try some?",
    "C'est bon.": "It's good.",
    "Mais?": "But?",
    "Le fond est un peu trop épais. Et peut-être un peu moins de miel.": "The pastry base is a bit too thick. And maybe a little less honey.",
    "Essaie plutôt celui-là.": "Try this one instead.",
    "Ah oui, c'est mieux.": "Oh yes, that's better.",
    "Et ça?": "And this one?",
    "Pistache et fleur d'oranger.": "Pistachio and orange blossom.",
    "T'as mis combien de fleur d'oranger?": "How much orange blossom did you put in?",
    "C'est bien dosé. Par contre, la crème pourrait être un peu plus ferme.": "That's just the right amount. The cream could be a little firmer, though.",
    "Ouais, je me disais la même chose.": "Yeah, I was thinking the same thing.",
    "Tu t'es bien amusé, aujourd'hui.": "You've had fun today.",
    "Papa?": "Dad?",
    "Faudrait que je te parle d'un truc.": "There's something I need to talk to you about.",
    "Vas-y, je t'écoute.": "Go ahead, I'm listening.",
    "J'aimerais qu'on propose quelques nouveautés à la boutique. Pas changer toute la carte, hein. Deux ou trois desserts de temps en temps, en petites quantités.": "I'd like us to offer a few new things at the bakery. Not change the whole menu, mind you. Just two or three desserts from time to time, in small batches.",
    "Je parle pas de nos produits de saison habituels. J'aimerais essayer mes propres recettes. On les propose pendant quelques semaines. Si ça plaît aux clients, tant mieux. Sinon, on essaie autre chose.": "I'm not talking about our usual seasonal products. I'd like to try my own recipes. We offer them for a few weeks. If the customers like them, great. If not, we try something else.",
    "Comme les tartes que tu viens de faire?": "Like the tarts you've just made?",
    "Tu sais bien, Léo, que chaque fois qu'on ajoute un produit, ça demande du boulot. Faut acheter les ingrédients, calculer les coûts, organiser la production. C'est pas juste une question de recette.": "You know, Léo, every time we add a product, it takes work. We have to buy ingredients, calculate costs and organize production. It's not just about the recipe.",
    "Je sais.": "I know.",
    "Et on en a déjà assez, du boulot.": "And we've already got enough work as it is.",
    "Justement. Je veux pas rajouter dix produits à la carte. On commence avec deux, en petites quantités. Je m'occupe des recettes, des coûts et de la préparation.": "Exactly. I don't want to add ten products to the menu. We start with two, in small batches. I'll handle the recipes, costs and preparation.",
    "Et tu comptes faire tout ça quand?": "And when are you planning to do all that?",
    "Je peux revoir un peu comment on s'organise dans la semaine. Mais j'ai pas envie de passer tous mes lundis ici non plus.": "I can rethink how we organize things during the week. But I don't want to spend every Monday here either.",
    "Ah, quand même!": "Well, that's a relief!",
    "Tu bosses trop, Léo.": "You work too much, Léo.",
    "C'est toi qui me dis ça?": "You're telling me that?",
    "Justement. Je sais de quoi je parle.": "Exactly. I know what I'm talking about.",
    "Ça te tient tant à cœur que ça?": "Does it really mean that much to you?",
    "Oui. J'aime ce qu'on fait ici, Papa. Mais j'aimerais bien faire autre chose de temps en temps. Essayer mes idées sans avoir l'impression de perdre mon temps.": "Yes. I love what we do here, Dad. But I'd like to do something different every now and then. Try my ideas without feeling like I'm wasting my time.",
    "T'as vraiment cette impression-là?": "Do you really feel that way?",
    "Parfois.": "Sometimes.",
    "Tu pouvais m'en parler, tu sais.": "You could've talked to me about it, you know.",
    "Ouais. J'aurais dû.": "Yeah. I should've.",
    "Quand ta mère et moi, on a ouvert cette boutique, on pouvait essayer un peu tout ce qu'on voulait. On avait pas beaucoup de clients. Pas grand-chose à perdre non plus.": "When your mother and I opened this bakery, we could try pretty much whatever we wanted. We didn't have many customers. We didn't have much to lose, either.",
    "Maintenant, on a des salariés, des commandes, des factures à payer. Moi, je pense surtout à ce qui pourrait nous mettre dans la merde.": "Now we have employees, orders and bills to pay. I'm mostly thinking about what could land us in deep shit.",
    "Je veux pas prendre de risques pour rien. Je voudrais juste qu'on essaie.": "I don't want to take unnecessary risks. I just want us to try.",
    "Bon. D'accord.": "All right. Okay.",
    "Sérieux?": "Seriously?",
    "Oui. Deux produits pour commencer. Tu finis tes recettes, tu fais tes calculs, et on commence par une petite quantité. On verra ce que les clients en pensent.": "Yes. Two products to start with. Finish your recipes, do your calculations, and we'll start with a small batch. We'll see what the customers think.",
    "Ça marche.": "Sounds good.",
    "Mais je veux voir les chiffres avant, hein.": "But I want to see the numbers first, okay?",
    "Bien sûr.": "Of course.",
    "Et les fonds de tarte, un peu moins épais.": "And make the tart shells a little thinner.",
    "Allez, viens. Fais-moi goûter l'autre tarte.": "Come on, let me try the other tart.",
    "Tu montes?": "Are you coming upstairs?",
    "Dans deux minutes.": "In two minutes.",
    "Te remets pas à bosser, hein.": "Don't start working again, okay?",
    "Non, t'inquiète.": "No, don't worry.",
    "Allez, à demain, mon grand.": "All right, see you tomorrow, son.",
    "À demain, Papa.": "See you tomorrow, Dad."
  }
};
const translationStyle=document.createElement('style');
translationStyle.textContent='.translation-controls{display:flex;justify-content:flex-end;margin:-6px 0 14px}.translation-controls button{height:auto;min-height:34px;padding:5px 10px;font:500 13px/1.4 system-ui,sans-serif;color:#513a2b}.story .bubble .translation{display:block;margin-top:.42em;padding-top:.38em;border-top:1px solid #79583936;color:#654b39;font-family:system-ui,sans-serif;font-size:max(13px,.55em);font-weight:400;font-style:italic;line-height:1.45;white-space:normal}.hide-translations .story .bubble .translation{display:none}';
document.head.append(translationStyle);
const translationControls=document.createElement('div');
translationControls.className='controls translation-controls';
const translationToggle=document.createElement('button');
translationToggle.type='button';
translationToggle.setAttribute('aria-label','English translations');
translationToggle.setAttribute('aria-controls','story');
translationControls.append(translationToggle);
document.querySelector('.reader-top').after(translationControls);
let showTranslations=prefs.get('to-leo-show-translations','true')!=='false';
function applyTranslationPreference(){
 $('app').classList.toggle('hide-translations',!showTranslations);
 translationToggle.textContent=showTranslations?'Hide translations':'Show translations';
 translationToggle.setAttribute('aria-pressed',String(showTranslations));
 prefs.set('to-leo-show-translations',String(showTranslations));
}
translationToggle.onclick=()=>{showTranslations=!showTranslations;applyTranslationPreference();progress()};
applyTranslationPreference();
function appendInline(el,text){for(const part of text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)){if(part.startsWith('**')&&part.endsWith('**')&&part.length>4){const b=document.createElement('strong');b.textContent=part.slice(2,-2);el.append(b)}else if(part.startsWith('*')&&part.endsWith('*')&&part.length>2){const i=document.createElement('em');i.textContent=part.slice(1,-1);el.append(i)}else el.append(document.createTextNode(part))}}
function addParagraph(raw,story=$('story'),translations={}){const text=raw.trim();if(!text)return;if(text==='***'||text==='* * *'){const p=document.createElement('p');p.className='scene';p.textContent='· ♡ ·';p.setAttribute('aria-label','Scene break');story.append(p);return}const tag=text.match(/^([ELFADOMPXUCSRGNHBI]T?)\|/);if(!tag){const p=document.createElement('p');appendInline(p,text);story.append(p);return}const code=tag[1],content=text.slice(tag[0].length),speaker={E:'ellie',L:'leo',F:'fiora',A:'aiden',D:'dad',O:'owner',M:'mama',P:'papa',X:'lucas',U:'unknown',C:'colleague',S:'sophie',R:'dubois',G:'gabriel',N:'nathan',H:'camille',B:'nina',I:'isabelle'}[code[0]];for(const part of content.split(/("[^"]*")/g)){if(!part.trim())continue;const p=document.createElement('p');if(part.startsWith('"')&&part.endsWith('"')){p.className='bubble '+speaker+(code.endsWith('T')?' message':'');p.setAttribute('aria-label',({ellie:'Ellie',leo:'Leo',fiora:'Fiora',aiden:'Aiden',dad:"Leo's father",owner:'Shop owner',mama:'Mama',papa:'Papa',lucas:'Lucas',unknown:'Unknown number',colleague:'Other speaker',sophie:'Sophie',dubois:'Madame Dubois',gabriel:'Gabriel',nathan:'Nathan',camille:'Camille',nina:'Nina',isabelle:'Isabelle'}[speaker])+(code.endsWith('T')?' text message: ':' says: ')+part.slice(1,-1));appendInline(p,part);const quote=part.slice(1,-1);if(Object.prototype.hasOwnProperty.call(translations,quote)){const gloss=document.createElement('span');gloss.className='translation';gloss.lang='en';gloss.textContent=translations[quote];p.append(gloss)}}else{appendInline(p,part.trim())}story.append(p)}}
function renderLoaded(){const c=chapters.find(c=>'#'+c.id===location.hash);$('app').classList.toggle('reader-mode',!!c);$('progress').hidden=!c;document.title=c?c.title+' — To Leo,':'To Leo, — With love, Ellie';if(c){$('reader-label').textContent='Chapter '+String(c.n).padStart(2,'0');$('reader-title').textContent=c.title;$('story').replaceChildren();let target=$('story');for(const text of c.text.split(/\n\s*\n/)){if(text.trim()==='— Ellie —'){target=$('story');const heading=document.createElement('h2');heading.className='pov-heading';heading.textContent='— Ellie —';target.append(heading);continue}if(text.trim()==='— Léo —'){const section=document.createElement('section'),heading=document.createElement('h2');section.className='leo-pov';section.setAttribute('aria-label',"Léo's narration");heading.className='pov-heading';heading.textContent='— Léo —';section.append(heading);target.append(section);target=section;continue}addParagraph(text,target,c.translations||frenchTranslations[c.id]||{})}$('chapter-nav').replaceChildren();for(const [idx,cls,label] of [[c.n-2,'prev','← Previous'],[c.n,'next','Next chapter →']]){const target=chapters[idx];if(!target)continue;const a=document.createElement('a');a.href='#'+target.id;a.className=cls;a.textContent=label;$('chapter-nav').append(a)}if(c.n===chapters.length){const a=document.createElement('a');a.href='#home';a.className='next';a.textContent='All chapters →';$('chapter-nav').append(a)}}window.scrollTo(0,0);if(c)$('reader-title').focus({preventScroll:true});progress()}
let renderVersion=0;
async function render(){
 const version=++renderVersion, c=chapters.find(c=>'#'+c.id===location.hash);
 if(!c||typeof c.text==='string'){renderLoaded();return}
 $('app').classList.add('reader-mode');$('progress').hidden=false;
 document.title=c.title+' — To Leo,';
 $('reader-label').textContent='Chapter '+String(c.n).padStart(2,'0');$('reader-title').textContent=c.title;
 $('story').textContent='Loading chapter…';$('chapter-nav').replaceChildren();window.scrollTo(0,0);
 try{
  const response=await fetch(c.file,{cache:'no-cache'});
  if(!response.ok)throw new Error('Chapter unavailable');
  const chapter=await response.json();
  if(chapter.id!==c.id||typeof chapter.text!=='string')throw new Error('Invalid chapter');
  c.text=chapter.text;
  c.translations={...(frenchTranslations[c.id]||{}),...(chapter.translations||{})};
  if(version===renderVersion)renderLoaded();
 }catch(error){
  if(version!==renderVersion)return;
  $('story').textContent='Could not load this chapter. ';
  const retry=document.createElement('button');retry.type='button';retry.textContent='Try again';retry.onclick=render;
  $('story').append(retry);progress();
 }
}
function progress(){const max=document.documentElement.scrollHeight-innerHeight;$('progress').style.width=(max>0?Math.min(100,Math.max(0,scrollY/max*100)):0)+'%'}window.addEventListener('hashchange',render);window.addEventListener('scroll',progress,{passive:true});window.addEventListener('resize',progress);render();
})();
