import './ui/styles/main.css';
import { initGate } from './app/gate';
import { refreshIcons } from './ui/icons';
import { initLightbox } from './ui/lightbox';
import { renderStaticPortfolio } from './ui/staticPortfolio';

const portfolio = document.querySelector<HTMLElement>('#static-portfolio');
if (portfolio) {
  renderStaticPortfolio(portfolio);
}

refreshIcons(document.body);
initLightbox();
initGate();
