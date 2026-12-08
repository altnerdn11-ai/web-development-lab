
export function wrapIndex(index, length) {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

export function tabIndexFromKey(currentIndex, key, length) {
  switch (key) {
    case 'ArrowRight':
      return wrapIndex(currentIndex + 1, length);
    case 'ArrowLeft':
      return wrapIndex(currentIndex - 1, length);
    case 'Home':
      return 0;
    case 'End':
      return length - 1;
    default:
      return null;
  }
}

export function filterByTab(photos, category) {
  if (!category || category === 'all') return [...photos];
  return photos.filter((photo) => photo.category === category);
}

export function initTabs(tablistEl, onTabChange) {
  const tabs = Array.from(tablistEl.querySelectorAll('[role="tab"]'));

  function activateTab(index, moveFocus = true) {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && moveFocus) tab.focus();
    });
    onTabChange(tabs[index].dataset.category);
  }

  tablistEl.addEventListener('click', (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (!tab) return;
    activateTab(tabs.indexOf(tab), false);
  });

  tablistEl.addEventListener('keydown', (e) => {
    const currentIndex = tabs.indexOf(document.activeElement);
    if (currentIndex === -1) return;
    const nextIndex = tabIndexFromKey(currentIndex, e.key, tabs.length);
    if (nextIndex !== null) {
      e.preventDefault();
      activateTab(nextIndex, true);
    }
  });
}
