const sportKey=document.body.dataset.sport;
const sport=window.PYRO_SPORTS_ROOMS[sportKey];
if(!sport){document.getElementById('roomTitle').textContent='Room not found';throw new Error('Unknown sports room: '+sportKey)}
document.title=sport.name+' — Pyrovolts Sports Room';
document.getElementById('roomTitle').textContent=sport.name;
document.getElementById('roomIcon').textContent=sport.icon;
document.getElementById('roomDesc').textContent=sport.desc;
const noteTypes=[
  ['Field note',(_,fact)=>fact],
  ['What to watch', (topic,fact)=>`During a match, watch for how ${topic.toLowerCase()} appears in play. ${fact}`],
  ['How it works',(_,fact)=>`The key idea: ${fact}`],
  ['Why it matters',(topic,fact)=>`${topic} can affect tactics and decisions during a game. ${fact}`],
  ['Rules & context',(topic,fact)=>`${fact} Details for ${topic.toLowerCase()} can vary by league, age group, or competition, so check the current rulebook.`],
  ['Training lens',(topic,fact)=>`Players may practice skills connected to ${topic.toLowerCase()}. ${fact}`],
  ['Strategy lens',(topic,fact)=>`Teams can plan around ${topic.toLowerCase()}. ${fact}`],
  ['Game example',(topic,fact)=>`When watching a real match, look for an example of ${topic.toLowerCase()}. ${fact}`],
  ['Remember',(topic,fact)=>`Quick reminder about ${topic.toLowerCase()}: ${fact}`],
  ['Question to explore',(topic,fact)=>`Ask: how does ${topic.toLowerCase()} change what a player or team can do? ${fact}`]
];
const allNotes=sport.notes.flatMap(([topic,fact])=>noteTypes.map(([kind,makeText])=>({topic,kind,text:makeText(topic,fact)})));
document.getElementById('noteMetric').textContent=String(allNotes.length);
const noteGrid=document.getElementById('notes');
const filter=document.getElementById('filter');
const kind=document.getElementById('kind');
function renderNotes(){const q=filter.value.trim().toLowerCase(),type=kind.value;const found=allNotes.filter(n=>(!q||(n.topic+' '+n.kind+' '+n.text).toLowerCase().includes(q))&&(!type||n.kind===type));document.getElementById('count').textContent=`Showing ${found.length} of ${allNotes.length} room notes`;noteGrid.innerHTML=found.length?found.map(n=>`<article class="note"><small>NOTE ${String(allNotes.indexOf(n)+1).padStart(3,'0')} · ${n.kind.toUpperCase()}</small><h3>${n.topic}</h3><p>${n.text}</p></article>`).join(''):'<div class="empty">No notes match that search. Try another keyword.</div>'}
filter.addEventListener('input',renderNotes);kind.addEventListener('change',renderNotes);renderNotes();
document.getElementById('sources').innerHTML=sport.sources.map(([name,url])=>`<a href="${url}" target="_blank" rel="noopener">${name} <span>↗</span></a>`).join('');
const messages=document.getElementById('messages');
async function askSports(q){q=q.trim();if(!q)return;const user=document.createElement('div');user.className='msg user';user.textContent=q;messages.append(user);const matching=allNotes.filter(n=>(n.topic+' '+n.text).toLowerCase().includes(q.toLowerCase()));const answer=document.createElement('div');answer.className='msg';if(matching.length){answer.textContent='From this room: '+matching.slice(0,3).map(n=>n.topic+' — '+n.text).join(' ');messages.append(answer);messages.scrollTop=messages.scrollHeight;return}answer.textContent='Looking for a related encyclopedia page…';messages.append(answer);messages.scrollTop=messages.scrollHeight;try{const url='https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch='+encodeURIComponent(q+' '+sport.name)+'&format=json&utf8=1&srlimit=3&origin=*';const response=await fetch(url);if(!response.ok)throw new Error('Reference search unavailable');const data=await response.json();const hits=data.query?.search||[];if(!hits.length){answer.textContent='I did not find a close encyclopedia match. Try the topic links below.';return}answer.replaceChildren();const intro=document.createElement('b');intro.textContent='Related reference pages';answer.append(intro,document.createElement('br'));hits.forEach((hit,index)=>{if(index)answer.append(document.createElement('br'));const a=document.createElement('a');a.href='https://en.wikipedia.org/wiki/'+encodeURIComponent(hit.title.replaceAll(' ','_'));a.target='_blank';a.rel='noopener';a.textContent=hit.title;answer.append(a);const snippet=document.createElement('span');snippet.textContent=' — '+hit.snippet.replace(/<[^>]*>/g,'');answer.append(snippet)})}catch{answer.textContent='Live lookup could not connect. Check your internet or use one of the sports links below.'}messages.scrollTop=messages.scrollHeight}
document.getElementById('ask').addEventListener('submit',e=>{e.preventDefault();const input=document.getElementById('question');const q=input.value;input.value='';askSports(q)});
document.getElementById('todayLink').href='https://www.espn.com/scoreboard';
