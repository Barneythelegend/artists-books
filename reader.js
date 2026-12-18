(() => {
  const exhibit = window.bookExhibit;
  const pages = exhibit.pages;
  const get = (id) => document.getElementById(id);
  const book = get('book');
  const stage = book.parentElement;
  const mobile = matchMedia('(max-width: 680px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = readPageFromAddress();
  let animation = null;
  const preloadedImages = new Set();
  let touchStart = null;
  let ignoreClickUntil = 0;

  function readPageFromAddress() {
    const match = location.hash.match(/^#page-(\d+)$/);
    const index = match ? Number(match[1]) - 1 : 0;
    return Math.min(Math.max(index, 0), pages.length - 1);
  }

  function visiblePages(index) {
    const last = pages.length - 1;
    if (mobile.matches || index === 0 || index === last) return [index];
    const left = index % 2 === 0 ? index - 1 : index;
    return left + 1 < last ? [left, left + 1] : [left];
  }

  function imageFallback(label) {
    const fallback = document.createElement('span');
    fallback.className = 'page-missing';
    fallback.textContent = label + '影像暫缺';
    return fallback;
  }

  function makeImage(path, alt) {
    const image = document.createElement('img');
    image.alt = alt;
    image.draggable = false;
    image.addEventListener('error', () => image.replaceWith(imageFallback(alt)));
    image.src = path;
    return image;
  }

  function makePage(index, side, interactive = false) {
    const entry = pages[index];
    const element = document.createElement(interactive ? 'button' : 'div');
    element.className = 'page page--' + side;
    if (interactive) {
      element.type = 'button';
      element.dataset.pageIndex = index;
      element.setAttribute('aria-label', entry.label + '的創作筆記');
      element.setAttribute('aria-pressed', String(index === selected));
    }
    element.append(entry.image
      ? makeImage(entry.image, entry.alt || entry.label)
      : imageFallback(entry.label));
    return element;
  }

  function setText(id, value) {
    const element = get(id);
    element.textContent = value || '';
    element.hidden = !value;
  }

  function renderNotes(visible) {
    const entry = pages[selected];
    setText('note-position', entry.label);
    setText('note-title', entry.title);
    setText('note-story', entry.story);

    const annotations = get('annotations');
    annotations.replaceChildren();
    for (const annotation of entry.annotations || []) {
      if (!annotation.text) continue;
      const item = document.createElement('li');
      if (annotation.label) {
        const label = document.createElement('strong');
        label.textContent = annotation.label;
        item.append(label);
      }
      const body = document.createElement('span');
      body.textContent = annotation.text;
      item.append(body);
      annotations.append(item);
    }
    annotations.hidden = !annotations.childElementCount;
    get('current-note').scrollTop = 0;

    const tabs = get('note-tabs');
    if (tabs.childElementCount !== visible.length ||
        visible.some((index, i) => Number(tabs.children[i].dataset.pageIndex) !== index)) {
      tabs.replaceChildren(...visible.map((index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'note-tab';
        button.dataset.pageIndex = index;
        button.textContent = pages[index].label;
        return button;
      }));
    }
    tabs.hidden = visible.length === 1;

    for (const button of [...tabs.children, ...book.querySelectorAll('button[data-page-index]')]) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.pageIndex) === selected));
    }
  }

  function bookOffset(visible) {
    if (mobile.matches || pages.length === 1) return 0;
    if (visible[0] === 0) return -25;
    if (visible[0] === pages.length - 1) return 25;
    return 0;
  }

  function renderBook(visible) {
    const offset = bookOffset(visible);
    const sides = offset < 0 ? ['right'] : offset > 0 ? ['left'] : ['single'];
    if (visible.length === 2) sides.splice(0, 1, 'left', 'right');

    book.classList.toggle('book--front', offset < 0);
    book.classList.toggle('book--back', offset > 0);
    book.replaceChildren(...visible.map((index, i) => makePage(index, sides[i], true)));

    // Warm the image cache for the neighboring openings before the next turn.
    const neighbors = [visible[0] - 1, visible.at(-1) + 1]
      .filter((index) => index >= 0 && index < pages.length)
      .flatMap(visiblePages);
    for (const index of neighbors) {
      const path = pages[index].image;
      if (!path || preloadedImages.has(path)) continue;
      preloadedImages.add(path);
      const preload = new Image();
      preload.src = path;
    }
  }

  function renderControls(visible) {
    get('counter').textContent = visible.map((index) => index + 1).join('–') + ' / ' + pages.length;
    get('prev').disabled = visible[0] === 0;
    get('next').disabled = visible.at(-1) === pages.length - 1;
    for (const button of get('index-pages').querySelectorAll('button')) {
      if (Number(button.dataset.pageIndex) === selected) {
        button.setAttribute('aria-current', 'page');
      } else {
        button.removeAttribute('aria-current');
      }
    }
  }

  function stopAnimation() {
    animation?.cancel();
    animation = null;
  }

  function animateTurn(previous, visible, forward) {
    if (reducedMotion.matches || typeof book.animate !== 'function') return;
    const singlePage = mobile.matches;
    const frontSide = forward ? 'right' : 'left';
    const backSide = forward ? 'left' : 'right';
    const outgoing = forward ? previous.at(-1) : previous[0];
    const incoming = forward ? visible[0] : visible.at(-1);
    const leaf = document.createElement('div');
    leaf.className = 'page-turn page-turn--' + (forward ? 'forward' : 'backward');
    leaf.classList.toggle('page-turn--single', singlePage);
    leaf.setAttribute('aria-hidden', 'true');

    // On desktop the landing face is carried by the moving leaf until it reaches the other side.
    const landing = singlePage ? null : book.querySelector('.page--' + backSide);
    landing?.classList.add('page--landing');
    let stationary = null;
    if (!singlePage && previous.length === 2) {
      stationary = makePage(forward ? previous[0] : previous[1], backSide);
      stationary.classList.add('stationary-page');
      stationary.setAttribute('aria-hidden', 'true');
      book.append(stationary);
    }

    const front = makePage(outgoing, frontSide);
    front.classList.add('turn-face');
    const back = makePage(incoming, backSide);
    back.classList.add('turn-face', 'turn-face--back');
    leaf.append(front, back);
    book.append(leaf);

    const direction = forward ? -1 : 1;
    const options = { duration: singlePage ? 430 : 670, easing: 'cubic-bezier(.37,.06,.3,1)' };
    const turn = leaf.animate(
      singlePage
        ? [{ transform: 'rotateY(0deg)', opacity: 1 }, { transform: 'rotateY(' + direction * 90 + 'deg)', opacity: 0 }]
        : [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(' + direction * 180 + 'deg)' }],
      options,
    );
    const previousOffset = bookOffset(previous);
    const targetOffset = bookOffset(visible);
    const slide = previousOffset === targetOffset ? null : book.animate([
      { transform: 'translateX(' + previousOffset + '%)' },
      { transform: 'translateX(' + targetOffset + '%)' },
    ], options);

    const cleanup = () => {
      leaf.remove();
      stationary?.remove();
      landing?.classList.remove('page--landing');
    };
    const active = {
      cancel() {
        turn.cancel();
        slide?.cancel();
        cleanup();
      },
    };
    animation = active;
    Promise.allSettled(slide ? [turn.finished, slide.finished] : [turn.finished]).then(() => {
      cleanup();
      if (animation === active) animation = null;
    });
  }

  function showPage(index, { animate = false, updateAddress = true } = {}) {
    if (index < 0 || index >= pages.length || index === selected) return;
    const previous = visiblePages(selected);
    const forward = index > selected;
    selected = index;
    const visible = visiblePages(index);
    if (previous[0] !== visible[0]) {
      stopAnimation();
      renderBook(visible);
      if (animate) animateTurn(previous, visible, forward);
    }
    renderNotes(visible);
    renderControls(visible);
    if (updateAddress) history.replaceState(null, '', '#page-' + (index + 1));
  }

  function move(direction) {
    const visible = visiblePages(selected);
    const target = direction > 0 ? visible.at(-1) + 1 : visible[0] - 1;
    showPage(target, { animate: true });
  }

  function selectFromButton(event) {
    const button = event.target.closest('button[data-page-index]');
    if (button && performance.now() >= ignoreClickUntil) showPage(Number(button.dataset.pageIndex));
  }

  function initializeIndex() {
    const indexDialog = get('index-dialog');
    const list = get('index-pages');
    pages.forEach((entry, index) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'control';
      button.dataset.pageIndex = index;
      const itemTitle = entry.title ? entry.label + ' · ' + entry.title : entry.label;
      button.textContent = entry.indexLabel || itemTitle;
      item.append(button);
      list.append(item);
    });
    get('open-index').addEventListener('click', () => {
      indexDialog.showModal();
      list.querySelector('[aria-current="page"]')?.focus();
    });
    list.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-page-index]');
      if (!button) return;
      indexDialog.close();
      showPage(Number(button.dataset.pageIndex));
      get('open-index').focus();
    });
  }

  function renderEnlargement(showSpread) {
    const entry = pages[selected];
    const spread = exhibit.spreads?.[entry.spread];
    const source = showSpread && spread ? spread : entry;
    get('image-modes').hidden = !spread;
    get('view-page').setAttribute('aria-pressed', String(!showSpread));
    get('view-spread').setAttribute('aria-pressed', String(showSpread));
    setText('image-title', showSpread ? '跨頁 ' + entry.spread + '｜原掃描' : entry.label + '｜放大');
    get('image-content').replaceChildren(makeImage(source.detail || source.image, source.alt || entry.label));
  }

  get('enlarge').addEventListener('click', () => {
    renderEnlargement(false);
    get('image-dialog').showModal();
  });
  get('view-page').addEventListener('click', () => renderEnlargement(false));
  get('view-spread').addEventListener('click', () => renderEnlargement(true));

  get('prev').addEventListener('click', () => move(-1));
  get('next').addEventListener('click', () => move(1));
  get('note-tabs').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-page-index]');
    if (button) showPage(Number(button.dataset.pageIndex));
  });
  book.addEventListener('click', selectFromButton);

  document.addEventListener('keydown', (event) => {
    if (document.querySelector('dialog[open]') || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    }
  });

  stage.addEventListener('touchstart', (event) => {
    const touch = event.touches[0];
    touchStart = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  }, { passive: true });

  stage.addEventListener('touchend', (event) => {
    if (!touchStart || event.touches.length) {
      touchStart = null;
      return;
    }
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStart.x;
    const dy = touch.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) < 45 || Math.abs(dx) < 1.4 * Math.abs(dy)) return;
    ignoreClickUntil = performance.now() + 350;
    move(dx < 0 ? 1 : -1);
  }, { passive: true });

  stage.addEventListener('touchcancel', () => { touchStart = null; });
  window.addEventListener('hashchange', () => showPage(readPageFromAddress(), { updateAddress: false }));
  mobile.addEventListener('change', () => {
    stopAnimation();
    const visible = visiblePages(selected);
    renderBook(visible);
    renderNotes(visible);
    renderControls(visible);
  });

  setText('book-title', exhibit.title);
  setText('open-index', exhibit.indexButton || '目錄');
  setText('index-title', exhibit.indexTitle || '書頁目錄');
  document.title = exhibit.title + '｜線上閱讀';
  initializeIndex();
  const visible = visiblePages(selected);
  renderBook(visible);
  renderNotes(visible);
  renderControls(visible);
})();
