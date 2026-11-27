/* ==========================================================
   Complex UI: custom behaviour
   1. Working search bar (highlights matches and scrolls to the first one)
   2. Close the mobile menu after a link is chosen
   3. Respect "reduced motion" for the carousel
   ========================================================== */
(function () {
  'use strict';

  var form = document.getElementById('searchForm');
  var input = document.getElementById('searchInput');
  var status = document.getElementById('searchStatus');

  // Remove highlights from a previous search
  function clearHighlights() {
    document.querySelectorAll('mark.search-hit').forEach(function (mark) {
      var parent = mark.parentNode;
      parent.replaceChild(document.createTextNode(mark.textContent), mark);
      parent.normalize();
    });
  }

  // Wrap every occurrence of `term` inside `el` in a <mark>
  function highlight(el, term) {
    var regex = new RegExp('(' + term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
    var hits = [];
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach(function (node) {
      if (!regex.test(node.nodeValue)) return;
      regex.lastIndex = 0;
      var span = document.createElement('span');
      span.innerHTML = node.nodeValue
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(regex, '<mark class="search-hit">$1</mark>');
      while (span.firstChild) {
        var child = span.firstChild;
        if (child.nodeName === 'MARK') hits.push(child);
        node.parentNode.insertBefore(child, node);
      }
      node.parentNode.removeChild(node);
    });
    return hits;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var term = input.value.trim();
    clearHighlights();
    if (!term) return;

    // Only search text marked with data-search (headings, captions, descriptions)
    var hits = [];
    document.querySelectorAll('[data-search]').forEach(function (el) {
      hits = hits.concat(highlight(el, term));
    });

    if (hits.length) {
      // Prefer a match that is currently visible; if the first match is in a hidden
      // carousel slide, bring that slide into view first.
      var target = hits.find(function (h) { return h.getClientRects().length > 0; }) || hits[0];
      var slide = target.closest('.carousel-item');
      var delay = 0;
      if (slide && !slide.classList.contains('active')) {
        var slides = Array.prototype.slice.call(slide.parentNode.children);
        bootstrap.Carousel.getOrCreateInstance(slide.closest('.carousel')).to(slides.indexOf(slide));
        delay = 900;
      }
      setTimeout(function () { target.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, delay);
      status.textContent = hits.length + ' result' + (hits.length > 1 ? 's' : '') + ' found for "' + term + '".';
    } else {
      status.textContent = 'No results found for "' + term + '".';
      input.setCustomValidity('No results found');
      input.reportValidity();
    }
  });

  // Clear the "no results" validation message as soon as the user types again
  input.addEventListener('input', function () { input.setCustomValidity(''); });

  // Close the hamburger menu after choosing a link (mobile)
  var menu = document.getElementById('navMenu');
  menu.addEventListener('click', function (event) {
    if (event.target.closest('a.nav-link') && menu.classList.contains('show')) {
      bootstrap.Collapse.getOrCreateInstance(menu).hide();
    }
  });

  // Stop the carousel auto-advancing for people who prefer reduced motion
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    bootstrap.Carousel.getOrCreateInstance(document.getElementById('heroCarousel')).pause();
  }
})();
