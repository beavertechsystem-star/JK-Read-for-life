const $=id=>document.getElementById(id);
const cn=['一','二','三','四','五','六'];
const themes=['生活能力・珍惜生命','情緒管理・環保節約','施者有福・築夢踏實','關懷弱勢・心動與行動','多元生活・尊重自然','尊重多元族群・生離死別'];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons=[
 '<path d="M10 45Q30 31 50 43Q70 31 90 45V52Q70 42 50 53Q30 42 10 52Z" fill="#e4ae55" stroke="#956128" stroke-width="2"/><path d="M50 42V18M50 29Q26 29 27 10Q48 10 50 29M50 23Q52 5 73 6Q74 24 50 23" fill="#72a569" stroke="#43865d" stroke-width="2"/>',
 '<path d="M10 45Q30 31 50 43Q70 31 90 45V52Q70 42 50 53Q30 42 10 52Z" fill="#e4ae55"/><path d="M50 37C13 15 37 2 50 17C65 2 87 15 50 37" fill="#df846c"/>',
 '<path d="M10 45Q30 31 50 43Q70 31 90 45V52Q70 42 50 53Q30 42 10 52Z" fill="#e4ae55"/><path d="M24 38V23L50 6L76 23V38Z" fill="#e2b578" stroke="#729377" stroke-width="2"/><path d="M44 38V27H56V38" fill="#698d83"/>',
 '<path d="M10 45Q30 31 50 43Q70 31 90 45V52Q70 42 50 53Q30 42 10 52Z" fill="#e4ae55"/><path d="M24 37L43 8L58 32L70 15L88 39Z" fill="#63a0a0"/><circle cx="72" cy="8" r="6" fill="#e3ae4b"/>',
 '<path d="M10 45Q30 31 50 43Q70 31 90 45V52Q70 42 50 53Q30 42 10 52Z" fill="#e4ae55"/><circle cx="50" cy="22" r="17" fill="#83b7bd" stroke="#528791" stroke-width="2"/><path d="M33 22H67M50 5Q35 22 50 39Q65 22 50 5" fill="none" stroke="#528791" stroke-width="2"/>',
 '<path d="M10 45Q30 31 50 43Q70 31 90 45V52Q70 42 50 53Q30 42 10 52Z" fill="#e4ae55"/><path d="M50 3L56 16L71 18L60 28L63 41L50 34L37 41L40 28L29 18L44 16Z" fill="#e2b54f" stroke="#be9238" stroke-width="2"/>'
];
const svg=(body,box='0 0 100 56')=>'<svg viewBox="'+box+'" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
$('gradeCards').innerHTML=cn.map((n,i)=>'<a class="grade-card c'+(i+1)+'" href="#grade/'+(i+1)+'"><strong>'+n+'年級</strong><small>'+themes[i]+'</small>'+svg(icons[i])+'</a>').join('');
const arts=[
 '<rect x="15" y="8" width="100" height="60" rx="3" fill="#f6e4be"/><path d="M30 37L63 15L96 37V64H30Z" fill="#d99669"/><path d="M22 38L63 9L104 38Z" fill="#b96655"/><rect x="56" y="43" width="15" height="21" fill="#f6e4be"/>',
 '<rect x="20" y="5" width="90" height="65" rx="3" fill="#fff9e8"/><path d="M29 20H100M29 29H100M29 38H100M29 47H100M29 56H85" stroke="#b0c8d1" stroke-width="2"/><path d="M34 15Q43 6 50 16T66 15" fill="none" stroke="#397d89" stroke-width="3"/>',
 '<path d="M16 47L44 19L55 40L77 10L85 36L113 19L94 50L64 60Z" fill="#d58c9c"/><path d="M44 19L64 60L55 40M77 10L64 60L85 36" fill="#eeb6a4" stroke="#b77783" stroke-width="1.5"/>',
 '<rect x="15" y="8" width="100" height="60" rx="3" fill="#f9efd3"/><path d="M16 44Q40 21 63 43Q86 22 114 38V67H16Z" fill="#8ab587"/><circle cx="92" cy="20" r="8" fill="#edbd58"/><path d="M25 59Q55 42 104 62" fill="none" stroke="#d59c68" stroke-width="5"/>'
];
$('galleryTypes').innerHTML=['閱讀小書','閱讀學習單','手作作品','走讀紀錄'].map((n,i)=>'<article class="type-card"><div class="type-art c'+(i+1)+'">'+svg(arts[i],'0 0 130 76')+'</div><strong>'+n+'</strong></article>').join('');
function teacher(view='home',book=''){
 const url=window.READING_CONFIG?.teacherUrl;
 if(!url||!/^https:\/\/script\.google\.com\//.test(url)){ $('noticeText').textContent='教師專區正在設定中，請稍後再試。';$('notice').showModal();return}
 const u=new URL(url);u.searchParams.set('view',view);if(book)u.searchParams.set('book',book);location.href=u.toString();
}
$('login').onclick=()=>teacher();$('closeNotice').onclick=()=>$('notice').close();
function route(){
 const hash=location.hash.slice(1), match=hash.match(/^grade\/([1-6])$/), book=hash.match(/^book\/(G[1-6]-\d+)$/);
 const home=!match&&!book&&hash!=='gallery';$('home').hidden=!home;$('sub').hidden=home;
 if(home){if(hash&&$(hash))requestAnimationFrame(()=>$(hash).scrollIntoView());else window.scrollTo(0,0);return}
 window.scrollTo(0,0);const sub=$('sub');
 if(match){const g=Number(match[1]);sub.innerHTML='<a class="outline" href="#grades">← 返回年級</a><h1>'+cn[g-1]+'年級閱讀生命</h1><p class="muted">'+themes[g-1]+'</p><div class="filters"><input id="q" placeholder="搜尋書名" aria-label="搜尋書名"></div><div class="book-grid" id="books"></div>';const draw=()=>{let q=$('q').value.trim();$('books').innerHTML=window.READING_BOOKS.filter(b=>b.grade===g&&b.title.includes(q)).map(b=>'<article class="book"><small>'+cn[g-1]+'年級</small><h3>'+esc(b.title)+'</h3><a class="outline" href="#book/'+esc(b.id)+'">查看書目 ›</a></article>').join('')||'<p>找不到符合的書目。</p>'};$('q').oninput=draw;draw();return}
 if(book){const b=window.READING_BOOKS.find(x=>x.id===book[1]);if(!b){location.hash='grades';return}sub.innerHTML='<a class="outline" href="#grade/'+b.grade+'">← 返回年級</a><h1>'+esc(b.title)+'</h1><p>'+cn[b.grade-1]+'年級 · '+themes[b.grade-1]+'</p><button class="primary" id="openBook">登入查看教學資源 ›</button>';$('openBook').onclick=()=>teacher('book',b.id);return}
 sub.innerHTML='<a class="outline" href="#home">← 返回首頁</a><h1>作品展示大廳</h1><p>依年級、學年度與書目欣賞閱讀生命作品。</p><p class="muted">校內作品僅供授權教師瀏覽。</p><button class="primary" id="openGallery">登入瀏覽作品 ›</button>';$('openGallery').onclick=()=>teacher('gallery');
}
window.addEventListener('hashchange',route);route();
