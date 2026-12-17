export const externalLinkAttributes = 'target="_blank" rel="noopener noreferrer"';

export function pageHeader(prefix = '../', current = '') {
  const item = (label, href, id) => '<a ' + (current === id ? 'aria-current="page" ' : '') +
    'href="' + href + '">' + label + '</a>';
  return '<!-- SITE_HEADER_START --><a class="skip-link" href="#main">Skip to content</a><header class="site-header shell' + (current === 'home' ? ' archive-header' : '') + '">' +
    '<a class="brand" href="/"><img class="brand-mark" src="/assets/garage-emblem.svg" alt="" width="44" height="44"><span>Garage<br>Alchemy</span></a>' +
    '<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Toggle navigation"><span class="nav-toggle-bar" aria-hidden="true"></span><span class="nav-toggle-bar" aria-hidden="true"></span></button>' +
    '<nav id="site-nav" aria-label="Main navigation">' + item('Home', '/', 'home') + item('AI Workshop', '/ai/', 'ai') +
    item('Marketplace', '/marketplace/', 'marketplace') + item('Projects', '/#workbench', 'projects') +
    item('Community', '/#closing', 'community') + '</nav>' +
    '<a class="header-link" href="https://discord.gg/PFENZwaqZy" ' + externalLinkAttributes + '>Join Discord ↗</a></header><!-- SITE_HEADER_END -->';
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
    '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' +
    '<link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Instrument+Serif:ital@1&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet">' +
    '<link rel="stylesheet" href="../site-assets/site.css?v=20261217"><link rel="stylesheet" href="css/marketplace.css?v=20261217">' +
    '<script defer src="/site-assets/home-navigation.js?v=20261217"></script>' +
    '</head><body class="interior-page">' + pageHeader('../', 'marketplace') +
    '<main id="main" class="shell"><div class="reading-page">' + content + '</div></main>' +
    pageFooter('../') + '</body></html>\n';
}
