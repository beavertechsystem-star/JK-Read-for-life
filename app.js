const $=id=>document.getElementById(id);
const cn=['一','二','三','四','五','六'];
const themes=['生活能力・珍惜生命','情緒管理・環保節約','施者有福・築夢踏實','關懷弱勢・心動與行動','多元生活・尊重自然','尊重多元族群・生離死別'];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
$('gradeCards').innerHTML=cn.map((n,i)=>'<a class="grade-card c'+(i+1)+'" href="#grade/'+(i+1)+'"><strong>'+n+'年級</strong><small>'+themes[i]+'</small>'+ '<img class="grade-art" src="assets/grades/grade-'+(i+1)+'.svg?v=cutouts1" alt="" width="140" height="88">' +'</a>').join('');
const galleryArt=['reading-book','worksheet','handcraft','field-trip'];
$('galleryTypes').innerHTML=['閱讀小書','閱讀學習單','手作作品','建功心・社區情'].map((n,i)=>{const art='<div class="type-art c'+(i+1)+'"><img src="assets/gallery/'+galleryArt[i]+'.svg?v=cutouts2" alt="" width="220" height="100"></div>';const content=art+'<strong>'+n+'</strong>';return i===3?'<a class="type-card type-card-link community-card" href="https://beavertechsystem-star.github.io/JK-HEART/" target="_blank" rel="noopener noreferrer" aria-label="前往建功心・社區情：閱讀生命與社區走讀成果（新分頁）">'+art+'<span class="community-kicker">校本課程另一分支</span><strong>建功心・社區情</strong><span class="community-tagline">閱讀生命 × 社區走讀</span><span class="community-cta">前往成果展示大廳 ↗</span></a>':'<article class="type-card">'+content+'</article>'}).join('');
function teacher(view='home',id=''){
 const url=window.READING_CONFIG?.teacherUrl;
 if(!url||!/^https:\/\/script\.google\.com\//.test(url)){ $('noticeText').textContent='教師專區正在設定中，請稍後再試。';$('notice').showModal();return}
 const u=new URL(url);u.searchParams.set('view',view);if(id){if(view==='grade')u.searchParams.set('grade',id);else u.searchParams.set('book',id)}location.href=u.toString();
}
$('login').onclick=()=>teacher();$('closeNotice').onclick=()=>$('notice').close();
function route(){
 const hash=location.hash.slice(1), match=hash.match(/^grade\/([1-6])$/), book=hash.match(/^book\/(G[1-6]-\d+)$/);
 const home=!match&&!book&&hash!=='gallery';
 $('home').hidden=!home;$('sub').hidden=home;
 if(home){if(hash&&$(hash))requestAnimationFrame(()=>$(hash).scrollIntoView());else window.scrollTo(0,0);return}
 window.scrollTo(0,0);const sub=$('sub');
 if(match){renderGrade(Number(match[1]));return}
 if(book){const b=window.READING_BOOKS.find(x=>x.id===book[1]);if(!b){location.hash='grades';return}location.hash='grade/'+b.grade;return}
 sub.innerHTML='<a class="outline" href="#home">← 返回首頁</a><h1>作品展示大廳</h1><p>依年級、學年度與書目欣賞閱讀生命作品。</p><p class="muted">校內作品僅供授權教師瀏覽。</p><button class="primary" id="openGallery">登入瀏覽作品 ›</button>';
 $('openGallery').onclick=()=>teacher('gallery');
}
function renderGrade(g){
 const books=window.READING_BOOKS.filter(b=>b.grade===g);
 sub.innerHTML='<a class="outline" href="#grades">← 返回年級</a><h1>'+cn[g-1]+'年級閱讀生命</h1><p class="grade-theme">'+themes[g-1]+' · '+books.length+' 本書 · '+books.reduce((n,b)=>n+b.materials.length,0)+' 份教材</p><label class="public-search"><span class="sr-only">搜尋書名</span><input id="bookSearch" type="search" placeholder="搜尋書名" autocomplete="off"></label><div id="publicBooks" class="public-book-grid"></div>';
 const container=$('publicBooks'),input=$('bookSearch');
 function draw(){const q=input.value.trim().toLocaleLowerCase();const list=books.filter(b=>!q||b.title.toLocaleLowerCase().includes(q));
 container.innerHTML=list.map(b=>'<article class="public-book-card"><div class="public-book-main">'+(b.coverId?'<img class="public-cover" loading="lazy" alt="《'+esc(b.title)+'》書籍封面" src="https://drive.google.com/thumbnail?id='+encodeURIComponent(b.coverId)+'&sz=w400">':'<div class="public-cover placeholder-cover"><span>閱讀生命</span><strong>'+esc(b.title)+'</strong><small>封面待補</small></div>')+'<div class="public-book-info"><span class="grade-chip">'+g+' 年級</span><h2>'+esc(b.title)+'</h2><p>'+b.materials.length+' 份可下載教材</p></div></div><div class="public-materials">'+(b.materials.length?b.materials.map(m=>'<a class="public-material-row" href="'+esc(m.url)+'" target="_blank" rel="noopener noreferrer"><span class="material-kind">'+esc(m.type)+'</span><span class="material-title">'+esc(m.name)+'</span><span class="material-open">檢視／下載 ↗</span></a>').join(''):'<p class="public-empty">教材整理中</p>')+'</div></article>').join('')||'<p class="public-empty">沒有符合的書名。</p>'}
 input.addEventListener('input',draw);draw();
}
window.addEventListener('hashchange',route);route();

(function loadPageViews(){
 const output=$('pageViews'), endpoint=window.READING_CONFIG?.counterUrl;
 if(!output||!endpoint)return;
 window.readingLifeCount=data=>{
  const value=Number(data?.count);
  if(Number.isFinite(value)&&value>=0)output.textContent=value.toLocaleString('en-US');
 };
 const request=document.createElement('script');
 const url=new URL(endpoint);
 url.searchParams.set('action','pageView');
 url.searchParams.set('callback','readingLifeCount');
 url.searchParams.set('_',String(Date.now()));
 request.src=url.toString();
 request.onerror=()=>{output.textContent='—'};
 document.body.appendChild(request);
})();
