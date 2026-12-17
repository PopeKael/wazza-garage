export const externalLinkAttributes = 'target="_blank" rel="noopener noreferrer"';

export function pageHeader(prefix = '../', current = '') {
  const item = (label, href, id) => '<a ' + (current === id ? 'aria-current="page" ' : '') +
    'href="' + href + '">' + label + '</a>';
  return '<a class="skip-link" href="#main">Skip to content</a><header class="site-header shell">' +
    '<a class="brand" href="/"><img class="brand-mark" src="' + prefix + 'assets/garage-emblem.svg" alt="" width="44" height="44"><span>Garage<br>Alchemy</span></a>' +
    '<nav aria-label="Main navigation">' + item('Explore', prefix + '#explore', 'explore') +
    item('Marketplace', prefix + 'marketplace/', 'marketplace') + item('Projects', prefix + '#projects', 'projects') +
    item('Community', prefix + '#community', 'community') + '</nav>' +
    '<a class="header-link" href="https://discord.gg/PFENZwaqZy" ' + externalLinkAttributes + '>Join Discord ↗</a></header>';
}

export function pageFooter(prefix = '../') {
  return '<footer class="site-footer shell"><a href="/">Garage Alchemy</a>' +
    '<span>No smoke. No mirrors.</span><a href="' + prefix + 'marketplace/">AI Marketplace</a></footer>';
}

export function readingPage(title, description, canonical, content) {
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' + title + ' | Garage Alchemy</title><meta name="description" content="' + description + '">' +
    '<link rel="canonical" href="https://garage.dia.net.au/marketplace/' + canonical + '">' +
    '<link rel="icon" href="../assets/garage-emblem.svg" type="image/svg+xml">' +
    '<link rel="stylesheet" href="../site-assets/site.css"><link rel="stylesheet" href="css/marketplace.css">' +
    '</head><body class="interior-page">' + pageHeader('../', 'marketplace') +
    '<main id="main" class="shell"><div class="reading-page">' + content + '</div></main>' +
    pageFooter('../') + '</body></html>\n';
}
