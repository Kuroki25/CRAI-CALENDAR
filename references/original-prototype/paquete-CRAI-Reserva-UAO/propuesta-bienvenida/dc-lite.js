/*
 * Intérprete mínimo de las plantillas de la propuesta de bienvenida.
 * Soporta lo que usan Main y Movil: {{ ruta }} en textos y atributos, <sc-for>, <sc-if>,
 * eventos onClick / onChange y una clase Component con renderVals() y setState().
 */
(function () {
  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {} }
    setState(s) { this.state = { ...this.state, ...(typeof s === 'function' ? s(this.state) : s) }; this._render && this._render() }
    forceUpdate() { this._render && this._render() }
  }
  window.DCLogic = DCLogic;
  const RE = /\{\{\s*([\w.$]+)\s*\}\}/g, SOLO = /^\s*\{\{\s*([\w.$]+)\s*\}\}\s*$/;
  const val = (sc, p) => p === 'true' ? true : p === 'false' ? false : /^-?\d+(\.\d+)?$/.test(p) ? +p : p.split('.').reduce((o, k) => o == null ? undefined : o[k], sc);
  function proc(node, sc) {
    if (node.nodeType === 3) { if (node.nodeValue.includes('{{')) node.nodeValue = node.nodeValue.replace(RE, (_, p) => { const v = val(sc, p); return v == null ? '' : String(v) }); return }
    if (node.nodeType !== 1 && node.nodeType !== 11) return;
    if (node.nodeType === 1) {
      const tag = node.tagName.toLowerCase();
      if (tag === 'sc-for' || tag === 'sc-if') {
        const frag = document.createDocumentFragment();
        if (tag === 'sc-for') {
          const m = SOLO.exec(node.getAttribute('list') || ''), as = node.getAttribute('as') || 'item', list = (m && val(sc, m[1])) || [];
          list.forEach((it, i) => { const c = document.createDocumentFragment(); [...node.childNodes].forEach(ch => c.appendChild(ch.cloneNode(true))); proc(c, { ...sc, [as]: it, $index: i }); frag.appendChild(c) });
        } else {
          const m = SOLO.exec(node.getAttribute('value') || '');
          if (m && val(sc, m[1])) { [...node.childNodes].forEach(ch => frag.appendChild(ch.cloneNode(true))); proc(frag, sc) }
        }
        node.replaceWith(frag); return;
      }
      for (const a of [...node.attributes]) {
        if (a.name.startsWith('hint-')) { node.removeAttribute(a.name); continue }
        if (!a.value.includes('{{')) continue;
        const m = SOLO.exec(a.value);
        if (m) {
          const v = val(sc, m[1]);
          if (/^on/i.test(a.name)) { node.removeAttribute(a.name); if (typeof v === 'function') node.addEventListener(a.name.slice(2).toLowerCase(), v); continue }
          if (a.name === 'checked') { node.removeAttribute('checked'); node.checked = !!v; continue }
          if (a.name.startsWith('aria-')) { node.setAttribute(a.name, String(!!v === v ? v : (v ?? ''))); continue }
          if (v === false || v == null) node.removeAttribute(a.name); else node.setAttribute(a.name, v === true ? '' : String(v));
        } else node.setAttribute(a.name, a.value.replace(RE, (_, p) => { const v = val(sc, p); return v == null ? '' : String(v) }));
      }
    }
    [...node.childNodes].forEach(ch => proc(ch, sc));
  }
  window.dcMontar = function (tpl, destino, Comp) {
    const c = new Comp({});
    c._render = () => { const v = c.renderVals(); const f = tpl.content.cloneNode(true); proc(f, v); destino.replaceChildren(f) };
    c._render();
  };
})();
