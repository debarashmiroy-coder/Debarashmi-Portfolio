/* dc-lite.js — renders the page template in <template id="dc-tpl"> with the
   page's Component class (in <script type="text/x-dc">), using React 18. */
(function () {
  "use strict";
  var h = React.createElement;
  var EVENTS = {};
  ["click","dblclick","mousedown","mouseup","mousemove","mouseenter","mouseleave","mouseover","mouseout",
   "pointerdown","pointerup","pointermove","pointerenter","pointerleave","pointercancel",
   "touchstart","touchend","touchmove","keydown","keyup","keypress","focus","blur","change","input",
   "submit","scroll","wheel","load","error","play","pause","ended","timeupdate","loadeddata",
   "contextmenu","dragstart","drag","dragend","dragover","drop","animationend","transitionend"]
    .forEach(function (e) {
      var map = { dblclick: "DoubleClick", mousedown: "MouseDown", mouseup: "MouseUp", mousemove: "MouseMove",
        mouseenter: "MouseEnter", mouseleave: "MouseLeave", mouseover: "MouseOver", mouseout: "MouseOut",
        pointerdown: "PointerDown", pointerup: "PointerUp", pointermove: "PointerMove", pointerenter: "PointerEnter",
        pointerleave: "PointerLeave", pointercancel: "PointerCancel", touchstart: "TouchStart", touchend: "TouchEnd",
        touchmove: "TouchMove", keydown: "KeyDown", keyup: "KeyUp", keypress: "KeyPress", timeupdate: "TimeUpdate",
        loadeddata: "LoadedData", contextmenu: "ContextMenu", dragstart: "DragStart", dragend: "DragEnd",
        dragover: "DragOver", animationend: "AnimationEnd", transitionend: "TransitionEnd" };
      EVENTS["on" + e] = "on" + (map[e] || (e.charAt(0).toUpperCase() + e.slice(1)));
    });
  var ATTR = { "class": "className", "for": "htmlFor", tabindex: "tabIndex", colspan: "colSpan", rowspan: "rowSpan",
    maxlength: "maxLength", readonly: "readOnly", autoplay: "autoPlay", playsinline: "playsInline",
    srcset: "srcSet", crossorigin: "crossOrigin", frameborder: "frameBorder", allowfullscreen: "allowFullScreen",
    autocomplete: "autoComplete", contenteditable: "contentEditable", spellcheck: "spellCheck", datetime: "dateTime",
    novalidate: "noValidate", hreflang: "hrefLang", referrerpolicy: "referrerPolicy", inputmode: "inputMode",
    accesskey: "accessKey", cellpadding: "cellPadding", cellspacing: "cellSpacing", enctype: "encType",
    "accept-charset": "acceptCharset", "http-equiv": "httpEquiv", usemap: "useMap", srcdoc: "srcDoc",
    "xlink:href": "xlinkHref", "xml:space": "xmlSpace", "xmlns:xlink": "xmlnsXlink" };
  var BOOL = { autoplay: 1, muted: 1, loop: 1, playsinline: 1, controls: 1, disabled: 1, checked: 1, hidden: 1,
    open: 1, selected: 1, multiple: 1, required: 1, readonly: 1, allowfullscreen: 1, defer: 1, async: 1, novalidate: 1 };
  var HOLE = /\{\{\s*([\s\S]+?)\s*\}\}/g;
  var ONE = /^\s*\{\{\s*([\s\S]+?)\s*\}\}\s*$/;
  var cache = {};
  function compile(expr) {
    if (!cache[expr]) {
      try { cache[expr] = new Function("s", "with(s){return (" + expr + ");}"); }
      catch (e) { cache[expr] = function () { return undefined; }; }
    }
    return cache[expr];
  }
  function scopeOf(obj) {
    return new Proxy(obj, {
      has: function (t, k) { return typeof k === "string" && (k in t || !(k in window)); },
      get: function (t, k) { return k === Symbol.unscopables ? undefined : t[k]; }
    });
  }
  function ev(expr, sc) { try { return compile(expr)(sc); } catch (e) { return undefined; } }
  function interp(str, sc) {
    return str.replace(HOLE, function (_, x) { var v = ev(x, sc); return v == null ? "" : String(v); });
  }
  function splitStyle(s) {
    var out = [], cur = "", depth = 0, q = null;
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (q) { if (c === q) q = null; cur += c; continue; }
      if (c === '"' || c === "'") { q = c; cur += c; continue; }
      if (c === "(") depth++;
      if (c === ")") depth--;
      if (c === ";" && depth === 0) { out.push(cur); cur = ""; continue; }
      cur += c;
    }
    out.push(cur);
    return out;
  }
  function styleObj(s) {
    var o = {};
    splitStyle(s).forEach(function (d) {
      var i = d.indexOf(":"); if (i < 0) return;
      var k = d.slice(0, i).trim(), v = d.slice(i + 1).trim();
      if (!k) return;
      if (k.indexOf("--") !== 0) {
        k = k.toLowerCase();
        if (k.indexOf("-ms-") === 0) k = k.slice(1);
        k = k.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); });
      }
      o[k] = v;
    });
    return o;
  }
  function muteRef(el) { if (el) { el.muted = true; el.defaultMuted = true; if (el.autoplay) { var p = el.play && el.play(); if (p && p.catch) p.catch(function () {}); } } }

  function build(node, sc, key) {
    if (node.nodeType === 3) {
      var t = node.nodeValue;
      if (t.indexOf("{{") < 0) return t;
      var m = ONE.exec(t);
      if (m && t.trim() === t) { var v = ev(m[1], sc); return v == null || v === false ? null : (typeof v === "object" ? String(v) : v); }
      return interp(t, sc);
    }
    if (node.nodeType !== 1) return null;
    var tag = node.localName;
    if (tag === "sc-if") {
      var cond = ev((ONE.exec(node.getAttribute("value") || "") || [0, "false"])[1], sc);
      return cond ? h(React.Fragment, { key: key }, kids(node, sc)) : null;
    }
    if (tag === "sc-for") {
      var list = ev((ONE.exec(node.getAttribute("list") || "") || [0, "[]"])[1], sc) || [];
      var as = node.getAttribute("as") || "item";
      return h(React.Fragment, { key: key }, Array.prototype.map.call(list, function (item, i) {
        var o = Object.create(sc.__raw); o[as] = item; o[as + "Index"] = i;
        Object.defineProperty(o, "__raw", { value: o });
        return h(React.Fragment, { key: i }, kids(node, scopeOf(o)));
      }));
    }
    var props = { key: key };
    var isSvg = node.namespaceURI === "http://www.w3.org/2000/svg";
    var userRef = null;
    for (var i = 0; i < node.attributes.length; i++) {
      var a = node.attributes[i], name = a.name, val = a.value;
      if (name.indexOf("hint-") === 0) continue;
      var one = ONE.exec(val), v;
      if (one) {
        v = ev(one[1], sc);
        if (v === undefined && BOOL[name]) v = true;
      } else v = val.indexOf("{{") >= 0 ? interp(val, sc) : val;
      if (name === "ref") { userRef = v; continue; }
      if (EVENTS[name]) { if (typeof v === "function") props[EVENTS[name]] = v; continue; }
      if (name === "style") { props.style = typeof v === "string" ? styleObj(v) : v; continue; }
      if (BOOL[name] && !one) v = true;
      if (BOOL[name] && v === false) continue;
      if ((tag === "input" || tag === "textarea" || tag === "select") && (name === "value" || name === "checked")) {
        props[name === "value" ? "defaultValue" : "defaultChecked"] = v; continue;
      }
      if (name === "muted" && tag === "video") { props.muted = true; continue; }
      var rn = ATTR[name] || name;
      if (isSvg && name === "class") rn = "className";
      props[rn] = v;
    }
    if (tag === "video") {
      var ur = userRef;
      props.ref = function (el) { muteRef(el); if (ur) { if (typeof ur === "function") ur(el); else ur.current = el; } };
    } else if (userRef) props.ref = userRef;
    var ch = (tag === "template") ? [] : kids(node, sc);
    if (tag === "textarea") { props.defaultValue = node.textContent; ch = []; }
    if (tag === "style" || tag === "script") { props.dangerouslySetInnerHTML = { __html: node.textContent }; ch = []; }
    return ch.length ? h.apply(null, [tag, props].concat(ch)) : h(tag, props);
  }
  function kids(node, sc) {
    var out = [], c = node.content ? node.content.childNodes : node.childNodes;
    for (var i = 0; i < c.length; i++) { var r = build(c[i], sc, i); if (r !== null && r !== undefined) out.push(r); }
    return out;
  }

  var tpl = document.getElementById("dc-tpl");
  var src = document.querySelector('script[type="text/x-dc"]');
  var propsDef = {};
  try { propsDef = JSON.parse(src.getAttribute("data-props") || "{}"); } catch (e) {}
  var props = {};
  Object.keys(propsDef).forEach(function (k) { if (propsDef[k] && "default" in propsDef[k]) props[k] = propsDef[k]["default"]; });

  class DCLogic extends React.Component {
    render() {
      var vals = (this.renderVals ? this.renderVals() : {}) || {};
      var o = Object.assign({ yes: true }, vals);
      Object.defineProperty(o, "__raw", { value: o });
      return h(React.Fragment, null, kids(tpl, scopeOf(o)));
    }
  }
  var Component = new Function("DCLogic", "React", "ReactDOM", src.textContent + "\n;return typeof Component!=='undefined'?Component:null;")(DCLogic, React, ReactDOM);
  var mount = document.getElementById("dc-root");
  ReactDOM.createRoot(mount).render(h(Component || DCLogic, props));
})();
