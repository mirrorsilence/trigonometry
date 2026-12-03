(() => {
  const courses = [
    { id:'branch', name:'Главная ветвь', short:'Главная ветвь', file:'inverse.html', anchor:'inverse', goal:'Объяснять, зачем ограничивать синус и косинус перед обращением.', hint:'Выбери ветвь синуса и посмотри, сколько точек пересечения с горизонталью остаётся.', prompt:'Зачем выбирать главную ветвь, если синус уже задан на всей прямой?', options:['Чтобы каждому допустимому значению соответствовал ровно один угол','Чтобы синус перестал принимать отрицательные значения','Чтобы период стал равен π'], why:'Обратная функция должна возвращать единственный результат.' },
    { id:'arcs', name:'Обратные значения', short:'Обратные функции', file:'inverse.html', anchor:'inverse-identities', goal:'Вычислять обратные тригонометрические значения с учётом области определения и главных значений.', hint:'Отрази выбранную ветвь относительно y = x. Сравни координаты на двух графиках.', prompt:'Каково значение arccos(cos(4π/3))?', options:['2π/3','4π/3','−2π/3'], why:'Косинус равен −1/2, а главные значения arccos лежат в [0; π].' },
    { id:'roots', name:'Корни на окружности', short:'Простые уравнения', file:'equations.html', anchor:'equations', goal:'Решать простейшие тригонометрические уравнения и записывать серии корней.', hint:'Передвинь уровень a и проследи, как меняются корни на окружности. Затем смени номер периода.', prompt:'С каким шагом повторяются решения tg x = 1?', options:['π','π/2','Только 2π'], why:'Через π обе координаты на окружности меняют знак. Их отношение сохраняется.' },
    { id:'methods', name:'Методы решения', short:'Методы решения', file:'equations.html', anchor:'equation-methods', goal:'Сводить уравнения к простейшим заменой, разложением или делением после проверки.', hint:'Разбери пример с множителями и по очереди проверь серии корней.', prompt:'Что нужно проверить перед делением на cos² x?', options:['Случай cos x = 0','Случай sin x = 0','Только x = π'], why:'Деление на ноль исключило бы возможные решения исходного уравнения.' },
    { id:'intervals', name:'Интервалы и границы', short:'Неравенства', file:'inequalities.html', anchor:'inequalities', goal:'Находить интервалы решений и правильно включать или исключать их границы.', hint:'Поменяй знак ≥ на > и сравни точки на концах интервала.', prompt:'Входит ли точка равенства в решение sin x > 1/2?', options:['Нет, знак строгий','Да, всегда','Да, если это первый период'], why:'Строгое неравенство исключает точки равенства.' },
    { id:'periods', name:'Периоды и разрывы', short:'Разрывы и периоды', file:'inequalities.html', anchor:'ineq-controls', goal:'Повторять интервалы с правильным периодом и исключать точки разрыва тангенса и котангенса.', hint:'Выбери tg и знак ≥. Посмотри, почему правая граница ветви остаётся пустой.', prompt:'Почему x = π/2 не входит в решение tg x ≥ 1?', options:['Тангенс не определён','Это точка равенства','Тангенс равен нулю'], why:'В этой точке cos x = 0, а tg x = sin x / cos x.' }
  ];
  const byId = id => document.getElementById(id);
  const one = (id) => courses.find(topic => topic.id === id);
  const key = 'trigonometry-progress-v1';
  let progress = { lessons:{}, tasks:{}, reflections:{}, missions:{} };
  try { progress = { ...progress, ...JSON.parse(localStorage.getItem(key) || '{}') }; } catch {}
  const points = records => Object.values(records).filter(Boolean).length;
  const solved = () => points(progress.tasks);
  const studied = () => points(progress.lessons);
  const xp = () => studied()*20 + solved()*15 + Object.values(progress.reflections).filter(r=>r.saved).length*25 + points(progress.missions)*10;
  function save(group, id) {
    try {
      const stored = JSON.parse(localStorage.getItem(key) || '{}');
      progress = {...progress,...stored,[group]:{...stored[group],[id]:progress[group][id]}};
      localStorage.setItem(key, JSON.stringify(progress));
    } catch {}
    const score = byId('course-xp');
    if (score) score.textContent = xp() + ' XP';
  }
  const svgLogo = '<svg viewBox="0 0 36 36" width="34" height="34" aria-hidden="true"><path class="logo-tile" d="M18 2 33 10v16l-15 8L3 26V10Z"/><path class="logo-wave" d="M8 19c4-12 7-12 10 0s7 12 10 0"/></svg>';
  const sections = [
    ['map','◈','Карта','index.html'],['learn','▤','Уроки','index.html#learn'],['practice','✎','Задачи','practice.html'],
    ['sandbox','⬡','Песочница','sandbox.html'],['sheet','☰','Шпаргалки','sheet.html'],['feynman','✦','Фейнман','feynman.html'],
    ['goals','◎','Цели','goals.html']
  ];
  const icons = [
    'M-21 1 Q0 -16 21 1', 'M-23 3L20-13 M-21-7Q0 1 21 3',
    'M-21 1 Q-10-18 0 1T21 1', 'M-19-3H19 M-19 4H19',
    'M-23 0H23 M-6 0H11 M-6-4v8 M11-4v8', 'M-18 6Q-6 4-4-11 M4 10Q6-5 18-7'
  ];
  const orderOptions = (options, correctIndex) => options.map((_, i) => {
    const original = (i - correctIndex + options.length) % options.length;
    return [options[original], original === 0];
  });
  const lessonLink = t => t.file + '?' + new URLSearchParams({lesson:t.id}) + '#' + t.anchor;
  const href = window.location.pathname.split('/').pop() || 'index.html';
  const selectedLesson = one(new URLSearchParams(location.search).get('lesson'));
  const currentLesson = selectedLesson?.file === href ? selectedLesson : courses.find(topic => topic.file === href);
  function mountHeader() {
    const header = document.querySelector('header');
    if (!header) return;
    const section = href === 'index.html' ? location.hash === '#learn' ? 'learn' : 'map'
      : currentLesson ? 'learn' : href.replace('.html','');
    header.className = 'course-top';
    header.innerHTML = '<a class="course-logo" href="index.html">'+svgLogo+'<span><b>Тригонометрия</b><small>10.2А · 10 класс</small></span></a><nav class="course-tabs" aria-label="Разделы">'+
      sections.map(([id, icon, label, url]) => '<a '+(section===id?'aria-current="page" ':'')+'href="'+url+'" aria-label="'+label+'"><i aria-hidden="true">'+icon+'</i><span>'+label+'</span></a>').join('')+
      '</nav><a class="course-score" id="course-xp" href="goals.html">'+xp()+' XP</a>';
  }

  function drawMap() {
    const map = byId('course-map');
    if (!map) return;
    const compact = innerWidth < 520;
    const coords = compact ? [[94,48],[260,48],[260,164],[94,164],[94,280],[260,280]]
      : [[110,73],[289,73],[468,73],[468,217],[289,217],[110,217]];
    const paths = coords.slice(1).map(([x,y],i) => '<line x1="'+coords[i][0]+'" y1="'+coords[i][1]+'" x2="'+x+'" y2="'+y+'" class="island-trail"/>').join('');
    map.innerHTML = '<svg viewBox="'+(compact?'0 0 354 366':'0 0 578 304')+'" aria-label="Острова тригонометрии" role="group">'+ paths + courses.map((t,i) => {
      const [x,y] = coords[i];
      return '<a class="course-island '+(progress.lessons[t.id]?'done':'')+'" href="'+lessonLink(t)+'" data-island="'+t.id+'" aria-label="'+t.name+'"><g transform="translate('+x+' '+y+')"><g class="island-float">'+
        '<path class="island-left" d="M-65 0 0 34v15L-65 15Z"/><path class="island-right" d="M65 0 0 34v15L65 15Z"/>'+
        '<path class="island-face tone-'+i+'" d="M0-34 65 0 0 34-65 0Z"/><path class="island-icon" d="'+icons[i]+'"/>'+
        '<text class="island-num" x="0" y="22" text-anchor="middle">'+(progress.lessons[t.id]?'✓':i+1)+'</text>'+
        '<text class="island-title" x="0" y="74" text-anchor="middle">'+t.short+'</text></g></g></a>';
    }).join('')+'</svg>';
    const next = courses.find(t=>!progress.lessons[t.id]) || courses[0];
    const start = byId('course-start');
    start.href = lessonLink(next);
    start.textContent = studied() ? (studied()===courses.length?'Повторить урок':'Продолжить') : 'Начать урок';
    byId('course-summary').textContent = studied() + ' из ' + courses.length + ' островов · ' + solved() + ' задач решено';
    const preview = byId('course-map-preview');
    const show = id => {
      const t = one(id);
      preview.replaceChildren();
      const heading = document.createElement('strong');
      heading.textContent = t.name;
      const text = document.createElement('p');
      text.textContent = t.goal;
      preview.append(heading, text);
    };
    show(next.id);
    map.querySelectorAll('[data-island]').forEach(link => {
      link.addEventListener('pointerenter',()=>show(link.dataset.island));
      link.addEventListener('focus',()=>show(link.dataset.island));
    });
    byId('lesson-list').innerHTML = courses.map((t,i)=>'<article class="card lesson-card"><span class="course-chip">Урок '+(i+1)+(progress.lessons[t.id]?' · Пройден':'')+'</span><h3>'+t.name+'</h3><p>'+t.goal+'</p><a class="course-btn" href="'+lessonLink(t)+'">Открыть урок</a></article>').join('');
  }

  function checkQuestion(place, topic, index) {
    const form = document.createElement('form');
    form.innerHTML = '<fieldset><legend>'+topic.prompt+'</legend>'+orderOptions(topic.options,index%topic.options.length).map(([value,correct])=>
      '<label class="course-option"><input type="radio" name="answer" value="'+Number(correct)+'" required> '+value+'</label>').join('')+
      '</fieldset><button class="course-btn primary">Проверить ответ</button><p class="course-feedback" role="status"></p>';
    place.append(form);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const correct = new FormData(form).get('answer') === '1';
      const feedback = form.querySelector('[role=status]');
      feedback.textContent = (correct?'Верно. ':'Попробуй ещё. ') + topic.why;
      feedback.dataset.result = correct ? 'ok' : 'retry';
      if (correct) { progress.lessons[topic.id]=true; save('lessons',topic.id); }
    });
  }
  function mountLesson() {
    if (!currentLesson) return;
    const main = document.querySelector('main');
    const topic = currentLesson, index = courses.indexOf(topic);
    const steps = document.createElement('nav');
    steps.className = 'course-steps';
    steps.setAttribute('aria-label','Маршрут уроков');
    steps.innerHTML = courses.map((item,i)=>'<a class="course-chip" '+(item===topic?'aria-current="step" ':'')+'href="'+lessonLink(item)+'">'+(i+1)+' · '+item.short+'</a>').join('');
    const intro = document.createElement('div');
    intro.className = 'card lesson-overview';
    intro.innerHTML = '<span class="course-chip">Остров '+(index+1)+' / '+courses.length+'</span><h1>'+topic.name+'</h1><p>'+topic.goal+'</p><p class="muted">'+topic.hint+'</p>';
    main.prepend(steps,intro);
    const check = document.createElement('section');
    check.className = 'card lesson-check';
    check.innerHTML = '<h2>Проверь себя</h2>';
    checkQuestion(check,topic,index);
    check.insertAdjacentHTML('beforeend','<div class="course-actions"><a class="course-btn" href="feynman.html?goal='+topic.id+'">Объяснить по Фейнману</a>'+
      (courses[index+1]?'<a class="course-btn" href="'+lessonLink(courses[index+1])+'">Следующий остров</a>':'<a class="course-btn" href="goals.html">К целям</a>')+'</div>');
    main.append(check);
  }

  const exerciseTopic = ['branch','arcs','roots','methods','methods','methods','intervals','periods'];
  const alternatives = [
    ['π/2','3/2'], ['4π/3','π/3'], ['x = π/4 + πk','x = 2πk'],
    ['x = ±π/3 + 2πk','x = ±2π/3 + 2πk'], ['x = π/4 + πk','x = ±π/3 + 2πk'],
    ['x = π/4 + πk','x = π/4 + 2πk или x = arctg(3) + 2πk'],
    ['x ∈ [2π/3 + 2πk; 4π/3 + 2πk]','x ∈ (π/3 + 2πk; 2π/3 + 2πk)'],
    ['x ∈ [π/4 + πk; π/2 + πk]','x ∈ (π/4 + πk; π/2 + πk)']
  ];
  function mountPractice() {
    const list = byId('tasks');
    if (!list) return;
    const filters = document.createElement('div');
    filters.className = 'course-filters';
    filters.innerHTML = '<label>Цель <select id="task-topic"><option value="">Все темы</option>'+
      courses.map(t=>'<option value="'+t.id+'">'+t.name+'</option>').join('')+'</select></label>'+
      '<label>Источник <select id="task-source"><option value="">Все источники</option><option value="sh">Шаметов</option><option value="own">Дополнительные</option></select></label><p role="status"></p>';
    list.before(filters);
    [...list.children].forEach((card, i) => {
      const title = document.createElement('span');
      title.className = 'course-chip';
      title.textContent = progress.tasks[i] ? '✓ Решено' : one(exerciseTopic[i]).name;
      card.prepend(title);
      const form = document.createElement('form');
      form.innerHTML = '<label>Выбери ответ<select required><option value="">Выбери вариант</option>'+
        orderOptions([taskAnswers[i],...alternatives[i]],i%3).map(([value,correct])=>'<option value="'+Number(correct)+'">'+value+'</option>').join('')+
        '</select></label><button class="course-btn">Проверить</button><p class="course-feedback" role="status"></p>';
      card.querySelector('details').before(form);
      form.addEventListener('submit',event=>{
        event.preventDefault();
        const correct = form.querySelector('select').value==='1';
        form.querySelector('p').textContent = correct?'Верно.':'Пока неверно. Проверь период, область значений или границы. Можно раскрыть решение.';
        form.querySelector('p').dataset.result = correct?'ok':'retry';
        if(correct){progress.tasks[i]=true;title.textContent='✓ Решено';save('tasks',i);}
      });
    });
    const apply = () => {
      const topic = byId('task-topic').value, source = byId('task-source').value;
      let count=0;
      [...list.children].forEach((card,i)=>{
        const origin=i>=2&&i<=4?'sh':'own';
        card.hidden=!!((topic&&topic!==exerciseTopic[i])||(source&&source!==origin));
        if(!card.hidden)count++;
      });
      filters.querySelector('p').textContent='Найдено задач: '+count;
    };
    const from = new URLSearchParams(location.search).get('goal');
    if(one(from)) byId('task-topic').value=from;
    filters.addEventListener('change',apply);
    apply();
  }

  function mountFeynman() {
    const form = byId('feynman-form');
    if (!form) return;
    const select = byId('reflection-goal');
    select.innerHTML = courses.map(t=>'<option value="'+t.id+'">'+t.name+'</option>').join('');
    const start = new URLSearchParams(location.search).get('goal');
    if(one(start)) select.value=start;
    const fields = ['explain','gap','example','level'];
    function load() {
      const t = one(select.value), record = progress.reflections[t.id] || {};
      fields.forEach(field=>{form.elements[field].value=record[field] || '';});
      byId('reflection-question').textContent=t.prompt;
      byId('reflection-status').textContent=record.saved?'Рефлексия сохранена.':'';
    }
    function collect(submit) {
      const id=select.value;
      const entry=Object.fromEntries(fields.map(field=>[field,form.elements[field].value]));
      const saved = submit || !!progress.reflections[id]?.saved;
      progress.reflections[id]={...entry,saved};
      save('reflections',id);
    }
    form.addEventListener('input',event=>{
      if(event.target!==select){
        collect(false);
        byId('reflection-status').textContent='Черновик сохранён.';
      }
    });
    select.addEventListener('change',load);
    form.addEventListener('submit',event=>{
      event.preventDefault();collect(true);byId('reflection-status').textContent='Рефлексия сохранена.';
    });
    load();
  }
  function mountGoals() {
    const target = byId('learning-goals');
    if (!target) return;
    target.innerHTML = courses.map((t,i)=>{
      const lesson = !!progress.lessons[t.id], reflection = !!progress.reflections[t.id]?.saved;
      const tasks = exerciseTopic.map((id,j)=>id===t.id?j:null).filter(j=>j!==null);
      const solvedForGoal = tasks.filter(j=>progress.tasks[j]).length;
      const milestones=[lesson,reflection,solvedForGoal===tasks.length].filter(Boolean).length;
      return '<article class="card lesson-card"><span class="course-chip">Цель '+(i+1)+'</span><h2>'+t.name+'</h2><p>'+t.goal+'</p>'+
        '<progress max="3" value="'+milestones+'" aria-label="Выполнено этапов: '+milestones+' из 3"></progress>'+
        '<p class="muted">'+(lesson?'Урок пройден':'Урок открыт')+' · задачи '+solvedForGoal+'/'+tasks.length+' · '+(reflection?'рефлексия сохранена':'рефлексия ожидает')+'</p>'+
        '<div class="course-actions"><a class="course-btn" href="'+lessonLink(t)+'">Урок</a><a class="course-btn" href="practice.html?goal='+t.id+'">Задачи</a><a class="course-btn" href="feynman.html?goal='+t.id+'">Рефлексия</a></div></article>';
    }).join('');
  }

  function mountMission() {
    const panel = byId('sandbox-panel');
    if (!panel) return;
    const mission = document.createElement('div');
    mission.className = 'card mission';
    mission.innerHTML = '<h2>Миссия · два корня за оборот</h2><p>Выставь уравнение sin x = 1/2. Проверь оба угла из [0; 2π) и отметь каждый подходящий.</p><button class="course-btn" id="check-mission">Отметить угол</button><p role="status"></p>';
    panel.before(mission);
    const found = new Set();
    const feedback = mission.querySelector('p[role=status]');
    const report = () => feedback.textContent = progress.missions.roots ? '✓ Миссия выполнена' : 'Подходящих углов отмечено: '+found.size+' из 2';
    byId('check-mission').addEventListener('click',()=>{
      if (progress.missions.roots) return;
      const x=readMath(byId('sandbox-angle').value);
      const a=readMath(byId('sandbox-value').value);
      if(byId('sandbox-mode').value!=='eq'||byId('eq-kind').value!=='sin'||Math.abs(a-.5)>1e-8||!Number.isFinite(a)){
        feedback.textContent='Сначала выставь уравнение sin x = 1/2.';return;
      }
      const mark = [Math.PI/6,5*Math.PI/6].findIndex(root=>Math.abs(x-root)<1e-4);
      if(mark<0){feedback.textContent='Этот угол не подходит. Сверь его с окружностью.';return;}
      found.add(mark);
      if(found.size===2){progress.missions.roots=true;save('missions','roots');}
      report();
    });
    report();
  }

  if(href==='index.html' && location.hash==='#inverse') location.replace('inverse.html#inverse');
  mountHeader();
  drawMap();
  mountLesson();
  mountPractice();
  mountFeynman();
  mountGoals();
  mountMission();
  addEventListener('hashchange',mountHeader);
  matchMedia('(max-width: 519px)').addEventListener('change',drawMap);
})();
