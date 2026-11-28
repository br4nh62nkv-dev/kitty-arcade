(function(){'use strict';let book,record;const M=MazeLessons;
function progress(){return book||(book=new ClassicLibrary.Book(M.KEY,M.LESSONS.map(l=>l.id),{getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)}));}
function best(){return record||(record=new ClassicActivities.Best(M.BEST));}
function install({A,start,state}){const d=document.getElementById('mazeLessons'),grid=document.getElementById('mazeLessonGrid');let selected='fish';
 function refresh(){const scroll=grid.scrollTop;grid.replaceChildren();for(const lesson of M.LESSONS){const b=document.createElement('button'),cv=document.createElement('canvas'),label=document.createElement('b');b.type='button';b.dataset.mazeLesson=lesson.id;b.setAttribute('aria-pressed',String(selected===lesson.id));cv.width=180;cv.height=150;MazeLessonArt.preview(cv,lesson);label.textContent=lesson.name+(progress().value.cleared.includes(lesson.id)?' · Done':'');b.append(cv,label);b.onclick=()=>{selected=lesson.id;refresh();grid.querySelector('[data-maze-lesson="'+selected+'"]').focus({preventScroll:true});};grid.append(b);}grid.scrollTop=scroll;document.getElementById('mazeLessonNote').textContent=progress().protected||progress().blocked||best().protected||best().blocked?'Play for this visit. Your earlier records stay safe.':M.LESSONS.find(l=>l.id===selected).hint;}
 const dialog=ClassicActivities.dialog({A,id:'mazeLessons',button:'mazePracticeOpen',onOpen:()=>{const current=state();if(current.mode==='practice'&&M.LESSONS.some(l=>l.id===current.id))selected=current.id;refresh();}});document.getElementById('mazeLessonBack').onclick=()=>dialog.close(true);document.getElementById('mazeLessonPlay').onclick=()=>dialog.play(()=>start(selected));
 window.MazeCat={snapshot:()=>({...state(),book:progress().snapshot(),practiceBest:best().snapshot(),dialog:dialog.open(),bitmap:A.canvas.width*A.canvas.height})};
}
window.MazeActivities={progress,best,install};
})();
