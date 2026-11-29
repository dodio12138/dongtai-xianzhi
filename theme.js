// 主题切换：白天 / 夜间 / 护眼，记在本机浏览器；未选时跟随系统
(function () {
  const K = "dongtai-theme";
  let t = null;
  try { t = localStorage.getItem(K); } catch (e) {}
  if (t) document.documentElement.dataset.theme = t;
  window.gjThemeBar = function (host) {
    const box = document.createElement("span"); box.className = "gj-theme"; box.title = "显示模式";
    const opts = [["light", "白天"], ["dark", "夜间"], ["eye", "护眼"]];
    const cur = () => document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    opts.forEach(([v, n]) => {
      const b = document.createElement("button"); b.textContent = n; b.dataset.t = v;
      b.onclick = () => { document.documentElement.dataset.theme = v; try { localStorage.setItem(K, v); } catch (e) {} sync(); };
      box.appendChild(b);
    });
    function sync() { box.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.t === cur())); }
    sync(); host.appendChild(box);
  };
})();

// 自绘下拉：替换系统弹出的选项列表，外观与全站一致；原 <select> 保留（隐藏）以兼容原有逻辑
(function () {
  function enhance(sel) {
    if (sel.dataset.gj) return; sel.dataset.gj = 1;
    const box = document.createElement("span"); box.className = "gj-sel"; if (sel.id) box.dataset.for = sel.id;
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "gj-sel-btn";
    const list = document.createElement("div"); list.className = "gj-sel-list"; list.hidden = true;
    sel.after(box); box.append(btn, list); sel.classList.add("gj-sel-native");
    const label = () => { const o = sel.options[sel.selectedIndex]; btn.textContent = sel.dataset.label || (o ? o.text : ""); };   // data-label：收起时的简短显示（如只显示卷与当前篇名）
    label();
    new MutationObserver(label).observe(sel, { childList: true, subtree: true, attributes: true });
    sel.addEventListener("change", label);
    const desc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value");
    Object.defineProperty(sel, "value", { get() { return desc.get.call(this); }, set(v) { desc.set.call(this, v); label(); } });
    function close() { list.hidden = true; box.classList.remove("open"); }
    function open() {
      list.innerHTML = "";
      [...sel.options].forEach((o, i) => {
        if (o.hidden) return;
        const it = document.createElement("div"); it.className = "gj-sel-it" + (i === sel.selectedIndex ? " on" : ""); it.textContent = o.text;
        it.onclick = () => { sel.selectedIndex = i; label(); close(); sel.dispatchEvent(new Event("change", { bubbles: true })); };
        list.appendChild(it);
      });
      document.dispatchEvent(new CustomEvent("gj-sel-open", { detail: box }));
      list.hidden = false; box.classList.add("open");
      const on = list.querySelector(".on"); if (on) on.scrollIntoView({ block: "nearest" });
    }
    document.addEventListener("gj-sel-open", e => { if (e.detail !== box) close(); });
    btn.onclick = e => { e.stopPropagation(); list.hidden ? open() : close(); };
    document.addEventListener("click", e => { if (!box.contains(e.target)) close(); });
    btn.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  }
  function all() { document.querySelectorAll("select").forEach(enhance); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", all); else all();
  window.gjEnhanceSelects = all;
})();
