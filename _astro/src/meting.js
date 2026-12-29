import APlayer from 'aplayer';
import '../../static/js/Meting.min.js';

window.APlayer = APlayer;

// Keep the original blog's Meting integration. Astro can temporarily detach
// and reattach the persistent player, so only dispose on an explicit switch.
class ArticleMusic extends window.MetingJSElement {
  connectedCallback() {
    if (this.started) return;
    this.started = true;
    super.connectedCallback();
  }
  disconnectedCallback() {}
  _loadPlayer(entries) {
    if (this.cancelled) return;
    if (!Array.isArray(entries) || !entries.length) {
      this.dispatchEvent(new Event('meting-error'));
      return;
    }
    super._loadPlayer(entries);
    this.dispatchEvent(new Event('ready'));
  }
  release() {
    this.cancelled = true;
    this.aplayer?.destroy();
    this.remove();
  }
}
if (!customElements.get('article-music')) customElements.define('article-music', ArticleMusic);

export function mountMusic(host, link, ready, fail) {
  const widget = document.createElement('article-music');
  widget.setAttribute('auto', link);
  widget.setAttribute('loop', 'none');
  widget.setAttribute('preload', 'none');
  widget.setAttribute('lrc-type', '0');
  const timer = setTimeout(fail, 12000);
  widget.addEventListener('meting-error', fail);
  widget.addEventListener('ready', () => {
    clearTimeout(timer);
    ready(widget.aplayer);
  }, {once: true});
  host.append(widget);
  return () => {
    clearTimeout(timer);
    widget.removeEventListener('meting-error', fail);
    widget.release();
  };
}
