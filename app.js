const $=id=>document.getElementById(id);
const cn=['一','二','三','四','五','六'];
const themes=['生活能力・珍惜生命','情緒管理・環保節約','施者有福・築夢踏實','關懷弱勢・心動與行動','多元生活・尊重自然','尊重多元族群・生離死別'];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
$('gradeCards').innerHTML=cn.map((n,i)=>'<a class="grade-card c'+(i+1)+'" href="#grade/'+(i+1)+'"><strong>'+n+'年級</strong><small>'+themes[i]+'</small>'+ '<img class="grade-art" src="assets/grades/grade-'+(i+1)+'.svg?v=cutouts1" alt="" width="140" height="88">' +'</a>').join('');
const galleryArt=['reading-book','worksheet','handcraft','field-trip'];
$('galleryTypes').innerHTML=['閱讀小書','閱讀學習單','手作作品','走讀紀錄'].map((n,i)=>{const content='<div class="type-art c'+(i+1)+'"><img src="assets/gallery/'+galleryArt[i]+'.svg?v=cutouts2" alt="" width="220" height="100"></div><strong>'+n+'</strong>';return i===3?'<a class="type-card type-card-link" href="https://beavertechsystem-star.github.io/JK-HEART/" target="_blank" rel="noopener noreferrer" aria-label="開啟走讀課程網站（新分頁）">'+content+'</a>':'<article class="type-card">'+content+'</article>'}).join('');
function teacher(view='home',id=''){
 const url=window.READING_CONFIG?.teacherUrl;
 if(!url||!/^https:\/\/script\.google\.com\//.test(url)){ $('noticeText').textContent='教師專區正在設定中，請稍後再試。';$('notice').showModal();return}
 const u=new URL(url);u.searchParams.set('view',view);if(id){if(view==='grade')u.searchParams.set('grade',id);else u.searchParams.set('book',id)}location.href=u.toString();
}
$('login').onclick=()=>teacher();$('closeNotice').onclick=()=>$('notice').close();
function route(){
 const hash=location.hash.slice(1), match=hash.match(/^grade\/([1-6])$/), book=hash.match(/^book\/(G[1-6]-\d+)$/);
 const home=!match&&!book&&hash!=='gallery';$('home').hidden=!home;$('sub').hidden=home;
 if(home){if(hash&&$(hash))requestAnimationFrame(()=>$(hash).scrollIntoView());else window.scrollTo(0,0);return}
 window.scrollTo(0,0);const sub=$('sub');
 if(match){teacher('grade',Number(match[1]));return}
 if(book){const b=window.READING_BOOKS.find(x=>x.id===book[1]);if(!b){location.hash='grades';return}sub.innerHTML='<a class="outline" href="#grade/'+b.grade+'">← 返回年級</a><h1>'+esc(b.title)+'</h1><p>'+cn[b.grade-1]+'年級 · '+themes[b.grade-1]+'</p><button class="primary" id="openBook">登入查看教學資源 ›</button>';$('openBook').onclick=()=>teacher('book',b.id);return}
 sub.innerHTML='<a class="outline" href="#home">← 返回首頁</a><h1>作品展示大廳</h1><p>依年級、學年度與書目欣賞閱讀生命作品。</p><p class="muted">校內作品僅供授權教師瀏覽。</p><button class="primary" id="openGallery">登入瀏覽作品 ›</button>';$('openGallery').onclick=()=>teacher('gallery');
}
window.addEventListener('hashchange',route);route();
