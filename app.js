/* s99（2026-12-30）使っていない入口をしまう（OKU4 の1か所）。その前＝s98。その前＝
   s97（2026-12-16）検索の記入例を一般の言葉にした（公開ページに実在の店名・お名前を書かない・番人 v262）。その前＝
   s96（2026-12-16）申し送りの机：承認済みの方の本文はたたむ（承認待ちの方が先に見える）。その前＝
   s95（2026-12-16）b228〜b231 の同格化＋ギャバン24の束（右下は業務報告1つ・申し送りの机・タスクの base・予定と月の先取り・動く順・知らせの箱と44px）＋敵対監査の直し（下書きの指紋 dh・nd／gone・自動で開いた紙・⚠ の注記と根拠の確かめ・10件の切れ・送った本文・予定と月の読み直し・圏外の通知・メニューと知らせの箱）。版は sw.js の CACHE（cp-shell-v95）から読む */
/* b157 R7_pwa Codex gpt-6-astra */
/* b157 R4_sex Codex gpt-6-astra */
/* b162 R3_pwa Codex gpt-6-astra */
/* 個人コックピット PWA app.js（依存ゼロ・PCブラウザ版パリティ */
'use strict';

/* ---- CONFIG（既定値。URLはセットアップ画面から上書き可能） ---- */
const CONFIG = {
  GAS_URL: 'https://script.google.com/macros/s/AKfycby7wBMCZ8Wxlxd2dQX46TB0tdsf3fPJl90xcVxOPsndTVneOBNE0X5zaA6896tYRYXTrA/exec'
};
const LS = {
  KEY: 'cp_key',            // 合鍵（初回入力・端末ローカルのみ）
  URL: 'cp_url',            // GAS URL上書き
  HOME: 'cp_cache_home',    // 最終取得 home
  NOTIF: 'cp_cache_notifs', // 最終取得 notifs
  /* ✍️2026-08-23 s43 文体ラボの控え（Last-Known-Good）。
   *   STYLE=最後に作れた文（オフライン／クォータ死のとき「いつ時点の控えか」を添えて出す）
   *   STYLEST=最後に読めた手本の内訳（読む照会なので控えでよい）
   *   🔴書く照会（styleTeach / styleHarvest / styleRefresh）は控えで偽らない＝b109の線引き */
  STYLE: 'cp_cache_style',
  STYLEST: 'cp_cache_style_stat'
};

const $ = (id) => document.getElementById(id);
const gasUrl = () => localStorage.getItem(LS.URL) || CONFIG.GAS_URL;
/* b157/s56 R4_pwa ③ 直近に🔎で開いた提携先＝FABの会話取り込みに渡す文脈。表示に使わない・保存しない（localStorage に書かない） */
const CTX = { kanri: '', name: '' };

/* 🙈s99（2026-12-30 松原さん「現時点の使い方で不要な機能やボタンを非表示にする」）しまう入口＝ここの1か所。
 *   戻し方＝その1行を消して、sw.js の版を1つ上げて配る。消していない＝その他→設定の「しまった機能を開く」から今までどおり使える */
const OKU4 = {
  report: 1,   // 下のタブ「予定」（最後に開いた日 11/30・12月は0回）
  zangyo: 1,   // 業務報告の「残業報告」（10/20〜12/30 で送信0件）
  books: 1,    // その他の「読書」（同じ72日で記録0件・PC は 12/28 に奥へ）
  intel: 1     // その他の「学びのアーカイブ」（PC は 12/28 に奥へ）
};

/* 画面に出す版数＝配信されているsw.jsのCACHE名から読む（手書きだと更新し忘れてずれる） */
let APP_VER = '';
(function readVer() {
  fetch('sw.js?v=' + Date.now(), { cache: 'no-store' }).then(r => r.text()).then(t => {
    const m = t.match(/cp-shell-(v\d+)/);
    if (m) {
      APP_VER = 's' + m[1].slice(1);
      const u = document.getElementById('updatedAt');
      /* 🔴s45：以前は `u.textContent &&` があったので、**ホームが描けていない間は版が出なかった**。
         版が知りたいのは、まさに「うまく動かない」ときなので、空でも版だけは必ず出す。
         （2026-08-24 松原の「スマホに文体ラボが無い」の切り分けが、この1行に懸かっていた） */
      if (u && u.textContent.indexOf(' · ') < 0) u.textContent = u.textContent ? (u.textContent + ' · ' + APP_VER) : APP_VER;
    }
  }).catch(() => {});
})();

/* 📊計測のPWA同格化（2026-08-07 第2手の第2弾） */
const MET_LS = 'cp_met';
let MET = (() => { try { return JSON.parse(localStorage.getItem(MET_LS) || '{}') || {}; } catch (e) { return {}; } })();
function metSave() {
  try {
    let s = JSON.stringify(MET);
    if (s.length > 6000) { MET = { v: MET.v || {}, c: {}, e: MET.e || {} }; s = JSON.stringify(MET); }   // 肥大時はタップ内訳から捨てる
    localStorage.setItem(MET_LS, s);
  } catch (e) {}
}
function metPg() { const t = document.querySelector('.tab.active'); return 'pwa' + ((t && t.dataset.view) || 'home'); }
function metView(pg, ms) {
  try { MET.v = MET.v || {}; const o = MET.v[pg] = MET.v[pg] || { n: 0, ms: 0 };
    o.n++; o.ms += Math.max(0, Math.min(60000, Math.round(ms || 0))); metSave(); } catch (e) {}
}
function metClick(f) {
  try { MET.c = MET.c || {}; const k9 = metPg() + ':' + f; MET.c[k9] = (MET.c[k9] || 0) + 1; metSave(); } catch (e) {}
}
function metErr() {
  try { MET.e = MET.e || {}; const p = metPg(); MET.e[p] = (MET.e[p] || 0) + 1; metSave(); } catch (e) {}
}
function metTake() { const m = MET; MET = {}; metSave(); return (m.v || m.c || m.e) ? m : null; }
function metBack(m) {
  if (!m) return;
  try {
    const mv = m.v || {}; Object.keys(mv).forEach(p => { MET.v = MET.v || {}; const o = MET.v[p] = MET.v[p] || { n: 0, ms: 0 };
      o.n += (mv[p] && mv[p].n) || 0; o.ms += (mv[p] && mv[p].ms) || 0; });
    const mc = m.c || {}; Object.keys(mc).forEach(k9 => { MET.c = MET.c || {}; MET.c[k9] = (MET.c[k9] || 0) + (mc[k9] || 0); });
    const me = m.e || {}; Object.keys(me).forEach(p => { MET.e = MET.e || {}; MET.e[p] = (MET.e[p] || 0) + (me[p] || 0); });
    metSave();
  } catch (e) {}
}

/* ---- APIコア：body=JSON文字列 / Content-Type text/plain（プリフライト回避） ---- */
/* b157 R16_pwa_instant_A Codex gpt-6-astra */
let r16LastClick = null;
const r16Busy = new WeakMap();
/* ⚡s72（b180・2026-10-24 松原さん「押下後、即座に情報が反映される＝2秒以内」）：押下の起点を3つに。
 *   クリック（k:'c'）・入力欄の Enter（k:'k'＝日本語変換の確定は除く）・選択や日付の確定（k:'g'）。
 *   🔴ついでの不具合③：旧＝起点がクリックだけ＝Enter で送った登録は二度押しが止まらなかった（タスク追加の Enter 連打で二重登録の恐れ）。
 *   確認の窓（confirm／prompt）を閉じた時刻も覚える＝窓を出している間の秒数を「押してから」に数えない・窓の後の送信にも札を出す */
const sndMark = (element, k) => {
  if (!element) return;
  if (r16LastClick && r16LastClick.mo) { try { r16LastClick.mo.disconnect(); } catch (e) {} }
  const g = { element, at: Date.now(), k, sAt: 0 };
  /* 押してから「画面の情報が変わる」までを測る（札・エラー枠・押した要素そのものの変化は数えない） */
  try {
    const ours = m => m.type === 'childList' && [...m.addedNodes, ...m.removedNodes].length > 0 &&
      [...m.addedNodes, ...m.removedNodes].every(z => z.nodeType === 1 && z.classList && z.classList.contains('cpSnd'));
    g.mo = new MutationObserver(ms => {
      if (g.sAt) return;
      for (const m of ms) {
        if (ours(m)) continue;
        let n = m.target; if (n && n.nodeType !== 1) n = n.parentElement;
        if (!n || !n.closest || n.closest('.cpSnd,#errBox') || element.contains(n)) continue;
        g.sAt = Date.now(); try { g.mo.disconnect(); } catch (e) {} break;
      }
    });
    g.mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
    setTimeout(() => { try { g.mo.disconnect(); } catch (e) {} }, 30000);
  } catch (e) {}
  r16LastClick = g;
};
document.addEventListener('click', e => {
  if (!e.isTrusted) return;
  const target = e.target && (e.target.nodeType === 1 ? e.target : e.target.parentElement);
  if (!target) return;
  const element = target.closest('button, input[type="button"], input[type="submit"], a, [role="button"]') || target;
  sndMark(element, 'c');
}, true);
document.addEventListener('keydown', e => {
  if (!e.isTrusted || e.key !== 'Enter' || e.isComposing || e.keyCode === 229) return;
  const x = e.target;
  if (x && x.tagName && /^(INPUT|SELECT)$/.test(x.tagName)) sndMark(x, 'k');
}, true);
document.addEventListener('change', e => {
  if (!e.isTrusted) return;
  const x = e.target;
  if (x && x.tagName && /^(INPUT|SELECT|TEXTAREA)$/.test(x.tagName)) sndMark(x, 'g');
}, true);
['confirm', 'prompt'].forEach(n => {
  const f = window[n];
  if (typeof f !== 'function' || f._cpSnd) return;
  const w2 = function () { const r = f.apply(window, arguments); if (r16LastClick) r16LastClick.at2 = Date.now(); return r; };
  w2._cpSnd = 1; window[n] = w2;
});
const sndBase = g => g ? Math.max(g.at, g.at2 || 0) : 0;
function r16BeginBusy() {
  const click = r16LastClick;
  if (!click || Date.now() - sndBase(click) < 0 || Date.now() - sndBase(click) > 400) return () => {};
  const element = click.element;
  let state = r16Busy.get(element);
  if (!state) {
    state = {
      count: 0,
      aria: element.getAttribute('aria-busy'),
      opacity: element.style.getPropertyValue('opacity'),
      priority: element.style.getPropertyPriority('opacity'),
      button: element.tagName === 'BUTTON' || (element.tagName === 'INPUT' && /^(button|submit)$/i.test(element.type)),
      disabled: element.disabled
    };
    r16Busy.set(element, state);
    element.setAttribute('aria-busy', 'true');
    element.style.setProperty('opacity', '.6');
    if (state.button) element.disabled = true;
  }
  state.count++;
  return () => {
    if (--state.count) return;
    if (state.aria === null) element.removeAttribute('aria-busy');
    else element.setAttribute('aria-busy', state.aria);
    if (state.opacity) element.style.setProperty('opacity', state.opacity, state.priority);
    else element.style.removeProperty('opacity');
    if (state.button) element.disabled = state.disabled;
    r16Busy.delete(element);
  };
}
/* ⚡s72 書く口の名簿（PC の CPW と同じ考え）。a・b＝保存中… */
const SNDW = { taskSave: 'a', taskDelete: 'b', taskEvSave: 'a', notifReadAll: 'a', undo: 'a', msgLearnForget: 'b', bookSave: 'a', bookRead: 'a',
  nippoSheetSave: 'a', styleTeach: 'a', styleTeachMulti: 'a', moushiSkip: 'b',
  taskStatus: 'q', notifRead: 'q', intelStatus: 'q',
  approve: 'c', zangyoReport: 'c', shukkinReport: 'c', advSave: 'c', moushiSend: 'c', moushiRegen: 'd', pipeFb: 'c', pipeStep: 'c', receipt: 'c',
  keihiSend: 'c', calCreate: 'c', calMulti: 'c', schedEvSave: 'c', schedEvDelete: 'c', bookDelete: 'c', hansokuSend: 'c', nippoCoach: 'c', gyomuCalPut: 'c',
  kintaiFree: 'd', shokai: 'd',
  bookScan: 'f15', robinSyncLine: 'f20', gyomuCalPlan: 'f20', styleHarvest: 'f13', styleRefresh: 'f10' };
const SNDL = { a: '保存中…', b: '保存中…', c: '送信中…', d: '受け付けています…' };
const sndFly = new WeakMap();
/* ⚡s72 r2（敵対監査 致命-1）：下書き・プレビューは同じ欄・同じ口から本送信の前に何度も出る＝札も二度押しの止めも付けない（付けると Enter の本送信が「二度押し」で止まる） */
const sndDraft4 = (n, p) => (n === 'shukkinReport' && p.draft === true) || (n === 'zangyoReport' && !!(p.payload && p.payload.draft === true)) || (n === 'robinSyncLine' && p.dry === true);
/* 往復の秒数の控え（端末だけ・300件まで）。home の便の met に */
const LAT = 'cp_lat';
function latAdd(o) { try { let a = JSON.parse(localStorage.getItem(LAT) || '[]'); if (!Array.isArray(a)) a = []; a.push(o); if (a.length > 300) a = a.slice(-300); localStorage.setItem(LAT, JSON.stringify(a)); } catch (e) {} }
function latPeek() { try { const a = JSON.parse(localStorage.getItem(LAT) || '[]'); return Array.isArray(a) && a.length ? a.slice(0, 60) : null; } catch (e) { return null; } }
function latDrop(n) { try { const a = JSON.parse(localStorage.getItem(LAT) || '[]'); localStorage.setItem(LAT, JSON.stringify(Array.isArray(a) ? a.slice(n) : [])); } catch (e) {} }
function sndBdg(el, tx, cl) {
  let b = el._cpSb;
  if (!b || !b.isConnected) {
    b = document.createElement('span'); b.setAttribute('role', 'status'); b.setAttribute('aria-live', 'polite');
    try { el.insertAdjacentElement('afterend', b); } catch (e) { return null; }
    el._cpSb = b;
  }
  b.className = 'cpSnd' + (cl ? ' ' + cl : ''); b.textContent = tx; clearTimeout(b._h);
  return b;
}
function sndOff(b, ms) { if (!b) return; clearTimeout(b._h); b._h = setTimeout(() => { if (b.parentNode) b.parentNode.removeChild(b); }, ms); }
/* 押下から出た書く口に札を出し、二度押しを止める。返すのは終わりの関数（成 */
function sndBegin(payload) {
  const nm = String(payload && payload.api === 'pair' ? (payload.w && payload.w.api) || '' : (payload && payload.api) || '');
  const m = SNDW[nm], g = r16LastClick, now = Date.now(), b0 = sndBase(g);
  if (!m || !g || sndDraft4(nm, payload || {}) || now < b0 || now - b0 > 1500) return null;   // ⚡s72 r2：下書き・確認は素通し
  const el = g.element;
  let f = sndFly.get(el); if (!f) { f = {}; sndFly.set(el, f); }
  const p = f[nm];
  if (p && p.g !== g && now - p.t < 120000) { const er = new Error('いま送っています（二度押しは送りません）'); er.dup = true; throw er; }
  const me = { g, t: now }; f[nm] = me;
  const q = m === 'q', sec = m.charAt(0) === 'f' ? (+m.slice(1) || 30) : 0, own = /中…/.test(String(el.textContent || ''));
  const bd = (q || own) ? null : sndBdg(el, sec ? ('作成中…だいたい' + sec + '秒') : (SNDL[m] || '送信中…'), 'run');
  const iv = (bd && sec) ? setInterval(() => { if (bd.isConnected) bd.textContent = '作成中…' + Math.round((Date.now() - b0) / 1000) + '秒目（だいたい' + sec + '秒）'; }, 1000) : null;
  return (ok, why) => {
    clearInterval(iv); if (f[nm] === me) delete f[nm];
    if (ok === null) { if (bd && bd.parentNode) bd.parentNode.removeChild(bd); return; }
    latAdd({ a: nm.slice(0, 40), b: String(el.id || (el.tagName + '.' + String(el.className || '').split(' ')[0])).slice(0, 30), k: g.k, s: g.sAt ? Math.max(0, g.sAt - b0) : -1, r: Date.now() - b0, o: ok ? 1 : 0, t: b0 });
    if (el.isConnected && !(q && ok)) sndOff(sndBdg(el, ok ? '✓ 完了' : '✕ 失敗：' + String(why || '理由が返ってきませんでした').slice(0, 80), ok ? 'ok' : 'ng'), ok ? 1600 : 15000);
    else if (bd && bd.parentNode) bd.parentNode.removeChild(bd);
  };
}
async function api(payload, opt) {   // 📱s85 opt.quiet＝裏の読み（押した札を「送信中」にしない）
  const sndEnd = sndBegin(payload);   // ⚡s72：二度押しはここで止まる（例外 dup）＝送らない
  if (typeof scWr4 === 'function') scWr4(payload);   // 🧰s95：予定を足す・直す・消す口を送る前に、予定の週と日の控え（メモリ）を捨てる
  let sndOk = false, sndWhy = '';
  const finishBusy = (opt && opt.quiet) ? () => {} : r16BeginBusy();   // 📱s85 監査 minor-1：一覧の先読みで PJT の札が灰色・押せないままにならない
  try {
  const k = localStorage.getItem(LS.KEY);
  if (!k) { showSetup(); throw new Error('合鍵が未設定です'); }
  if (!(opt && opt.pre)) metClick(String(payload && payload.api || ''));   // 📊操作＝api名だけを数える（中身は見ない）。🧰s95：先読み（pre）は操作に数えない
  const M9 = (payload && payload.api === 'home') ? metTake() : null;   // 📊homeの便にだけ同乗＝往復ゼロ増
  const LT9 = (payload && payload.api === 'home') ? latPeek() : null;   // ⚡s72：往復の秒数も同じ便に（met.lt）
  const MT9 = (M9 || LT9) ? Object.assign({}, M9 || {}, LT9 ? { lt: LT9 } : {}) : null;
  let res;
  /* 🆕s62（2026-10-04 監査 M-3）：返事が来ないと「…中」のまま固まっていた＝90秒で打ち切って理由を出す。
   *   書き込み系はサーバ側で処理が続いている可能性がある＝押し直す前に結果を確かめる、と文に入れる */
  const ac9 = (typeof AbortController === 'function') ? new AbortController() : null;
  const tm9 = ac9 ? setTimeout(() => { try { ac9.abort(); } catch (eA) {} }, 90000) : null;
  try {
    res = await fetch(gasUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(Object.assign({ k }, payload, MT9 ? { met: MT9 } : {})),
      redirect: 'follow',
      signal: ac9 ? ac9.signal : undefined
    });
  } catch (e) {
    if (tm9) clearTimeout(tm9);
    metBack(M9);   // 📊届かなかった控えは戻す＝次のhomeで再同乗
    if (e && e.name === 'AbortError') throw new Error('時間切れ（90秒）でした。サーバ側で処理が続いている可能性があります＝保存や登録は、押し直す前に結果を確かめてください');
    setOffline(true);
    throw new Error('通信できません（オフラインまたはURL不正）: ' + e.message);
  }
  setOffline(!navigator.onLine);
  if (!res.ok) { if (tm9) clearTimeout(tm9); metBack(M9); throw new Error('サーバー応答エラー HTTP ' + res.status); }
  let j;
  try { j = await res.json(); }
  catch (e) { if (tm9) clearTimeout(tm9); metBack(M9); if (e && e.name === 'AbortError') throw new Error('時間切れ（90秒）でした。サーバ側で処理が続いている可能性があります＝保存や登録は、押し直す前に結果を確かめてください'); throw new Error('応答がJSONではありません（URL/デプロイ設定を確認）'); }
  if (tm9) clearTimeout(tm9);   // 🆕監査 minor-3：本文を読み終えるまでを90秒に含める
  if (!j.ok && !(payload && payload.api === 'shokai' && j.already === true)) {
    metBack(M9);
    if (j.error === 'auth') { showSetup('合鍵が一致しません。再入力してください。'); }
    if (j.error === 'unknown_api') {
      const eU = new Error('この機能はサーバー側が未開通です（GAS貼り替え＝doPost拡張の反映待ち）');
      eU.unknownApi = true;   // ⚡s72 r2：{api:'pair'} を知らないサーバ（b179）なら apiPair4 が書く口だけで送り直す
      throw eU;
    }
    const err = new Error(j.msg ? String(j.msg) : ('APIエラー: ' + (j.error || '不明')));   // 🆕s62 監査 m-5：人向けの理由（msg）は前置きを付けずに出す   // コックピットapi*は失敗時 msg で理由を返す＝黙殺しない
    err.data = j;   // 🆕s60（b165）：失敗の返事そのもの（日報の staleDate・url など）を呼び手が読めるように載せる＝今の呼び手は message だけ見るので変わらない
    throw err;
  }
  if (M9 && !(j.met && j.met.ok)) metBack(M9);   // 📊本体okでも計測だけ受け取れなかったなら控えは消さない
  if (LT9 && j.met && j.met.lt && j.met.lt.ok) latDrop(j.met.lt.n || 0);   // ⚡s72：受け取ったと言われた件数だけ消す
  sndOk = true;
  if (payload && payload.api === 'shokai' && j.ok) { try { ptReg4(payload.sfp); } catch (eP) {} }   // 🧰s95：机にその方が居れば「受付」にして追いかける
  return j;
  } catch (eS) { sndWhy = eS && eS.message; if (eS && eS.unknownApi && payload && payload.api === 'pair') sndOk = null; throw eS; } finally {
    finishBusy();
    if (sndEnd) { try { sndEnd(sndOk, sndWhy); } catch (e) {} }
  }
}
/* ⚡s72 r2（敵対監査 要修正1）：同乗（{api:'pair'}）。サーバがまだ pair を知らない（b179・unknown_api）ときは、書く口だけを送り直して一覧を取り直す
 *   ＝スマホを先に配信しても、タスクの追加・直す・消すは今までどおり動く（そのときは往復が2回）。送り直しは同じ押下の続き＝札も同じ */
async function apiPair4(w, r) {
  try { return await api({ api: 'pair', w, r }); }
  catch (e) {
    if (!(e && e.unknownApi)) throw e;
    if (r16LastClick) r16LastClick.at2 = Date.now();
    const wr = await api(w);
    let rr = null;
    try { rr = await api(r); } catch (e2) { rr = null; }
    return { ok: true, msg: wr && wr.msg, w: wr, r: rr };
  }
}

/* ---- エラー/オフライン表示 ---- */
function noticeText4(b, msg) {
  clearTimeout(showErr._t);
  clearTimeout(b._h);
  b.innerHTML = ''; b.appendChild(pnd('span', 'notice-text', String(msg || '').replace(/Failed to fetch/gi, '電波が届いていません')));
}
function showErr(msg) {
  try { metErr(); } catch (e) {}   // 📊エラー率＝削る回と品質監視の数字
  const b = $('errBox');
  if (!b) return;
  noticeText4(b, msg);
  b.classList.remove('hidden', 'ok');
  clearTimeout(showErr._t);
  showErr._t = setTimeout(() => b.classList.add('hidden'), 8000);
}
/* 🔴showOk は5箇所から呼ばれていたのに定義が無く、成功時に例外で */
/* ↩️「元に戻す」付きの成功表示（2026-08-05 第1手＝回復性）。切符が無ければ普通の表示 */
function showUndo(msg, token, after) {
  if (!token) { showOk(msg); return; }
  const b = $('errBox'); if (!b) return;
  b.classList.remove('hidden'); b.classList.add('ok');
  noticeText4(b, msg);
  const u = document.createElement('button'); u.className = 'chip'; u.style.marginLeft = '10px';
  u.textContent = '元に戻す';
  u.addEventListener('click', async () => {
    u.disabled = true; u.textContent = '戻しています…';
    try {
      const r = await api({ api: 'undo', token });
      if (r && r.ok) { showOk(r.msg || '戻しました'); if (after) after(); }
      else showErr((r && r.msg) || '戻せませんでした');
    } catch (e) { showErr(e.message); }
  });
  b.appendChild(u);
  clearTimeout(b._h); b._h = setTimeout(() => { b.classList.add('hidden'); b.classList.remove('ok'); }, 10000);
}
function showOk(msg) {
  const b = $('errBox');
  if (!b) return;
  noticeText4(b, msg);
  b.classList.remove('hidden');
  b.classList.add('ok');
  clearTimeout(showErr._t);
  showErr._t = setTimeout(() => { b.classList.add('hidden'); b.classList.remove('ok'); }, 3500);
}
function setOffline(off) {
  const b = $('offlineBanner');
  if (b) b.classList.toggle('hidden', !off);
}
window.addEventListener('online',  () => {
  setOffline(false);
  if (!$('view-notif').classList.contains('hidden') && notifRetry4) {
    loadNotifs();
    return;
  }
  // 🔴過去月を表示中に当月の数字で塗り替えない（月は変わらないのに計器だけ動く誤読の防止）
  const sel = document.getElementById('hmSel');
  if (sel && sel.value && typeof loadHomeMonth === 'function') loadHomeMonth(sel.value);
  else loadHome();
});
window.addEventListener('offline', () => setOffline(true));

/* ---- キャッシュ（最終取得データ） ---- */
/* 🧰s83（b193 T-32）端末の控えにお名前を残さない：HOME の予定の件名・通知の件名と本文は抜いた形（時刻・件数・札）だけを書く。
 *   描くのは控えですぐ（0秒は保つ）→ 往復の後に本物で描き直す。控えから描いた通知には承認のボタンを出さない（誰の分か見えないため）。
 *   起動時に1回、s82 までの控え（件名・本文・紹介登録の下書きの name ほか）を同じ形へ書き直す（piiSweep4） */
function piiLite4(key, d) {
  if (!d || typeof d !== 'object') return d;
  if (key === LS.HOME) return Object.assign({}, d, { sched: (d.sched || []).map(x => ({ id: (x && x.id) || '', t: (x && x.t) || '', title: '…', meet: (x && x.meet) || '', tag: (x && x.tag) || '', tagColor: (x && x.tagColor) || '', routine: !!(x && x.routine), lite: 1 })) });
  if (key === LS.STYLE) return { at: d.at || 0, ch: d.ch || '', n: String(d.text || '').length, lite: 1 };   // 🧰s83（監査A major-3）整えた文は端末に残さない
  if (key === LS.NOTIF) return Object.assign({}, d, { items: (d.items || []).map(x => ({ kind: (x && x.kind) || '', date: (x && x.date) || '', status: x ? x.status : '', needAction: false, refTs: '', ts: (x && x.ts) || '', title: '…', body: '', lite: 1 })) });
  return d;
}
/* 紹介登録の下書き（b157:shokai:<sfp>）に残すのは rid・sfp・区分・時刻・指紋 h だけ（PC の shkLite と同じ規則・お名前・予約申込日・Plaud・その他は画面のメモリだけ）
 *   📱s85（b198）：『CRMを選択』のページID（crm）も残す（題名＝お名前は残さない）。指紋 h にも PC と同じく「|crm:<ID>」を足す＝選び直したのに前の受付のまま、を防ぐ（b197 監査 major-3）
 *   ページIDを残す理由＝同じ受付番号の送り直しで選択が落ちると、届いていなかった1回目の代わりに新規の CRM が作られてしまうため */
function shkLite4(d) {
  const t = [d.name, d.apply, d.plaud, d.sonota].map(x => String(x == null ? '' : x)).join('|') + (d.crm ? '|crm:' + d.crm : '');
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  const o = { api: 'shokai', sfp: String(d.sfp || ''), type: d.type || '', sex: d.sex || '', flag: d.flag || '', wari: d.wari || '', h: d.h || h.toString(36), at: d.at || Date.now(), lite: 1 };
  if (d.rid) o.rid = String(d.rid);
  if (d.rebook === true) o.rebook = true;
  if (d.crm && /^[0-9a-f-]{32,36}$/i.test(String(d.crm))) o.crm = String(d.crm);   // 📱s85 ページIDだけ
  if (d.advNotion === true) o.advNotion = true;   // 🧹s86（b200 ⑩）受診アドバイザー対応あり（控えから送り直しても落とさない）
  return o;
}
function saveCache(key, data) {
  try { localStorage.setItem(key, JSON.stringify({ ts: Date.now(), data: piiLite4(key, data) })); } catch (e) {}
}
function cacheDay4(key) { try { return new Date(JSON.parse(localStorage.getItem(key)).ts + 9 * 3600e3).toISOString().slice(0, 10); } catch (e) { return ''; } }   // 🕰s98 控えを取った日
function readCache(key) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v && v.data; } catch (e) { return null; }
}
(function piiSweep4() {
  try {
    [LS.HOME, LS.NOTIF, LS.STYLE].forEach(k => { const raw = localStorage.getItem(k); if (!raw) return; const v = JSON.parse(raw); if (v && v.data) localStorage.setItem(k, JSON.stringify({ ts: v.ts, data: piiLite4(k, v.data) })); });
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (!k || k.indexOf('b157:shokai:') !== 0) continue;
      let d = null; try { d = JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { d = null; }
      if (d && typeof d === 'object') localStorage.setItem(k, JSON.stringify(shkLite4(d))); else localStorage.removeItem(k);
    }
    /* 🧰s83（監査A major-2）日報の書きかけ（npDraft）：前の日より古い書きかけは消す・箱（old）は書きかけの日の分だけ */
    const nd = JSON.parse(localStorage.getItem('npDraft') || 'null'), y9 = new Date(Date.now() + 9 * 3600e3 - 864e5).toISOString().slice(0, 10);
    if (nd && typeof nd === 'object') {
      /* 再監査 r2：書きかけの日付（シートの対象日＝「2026/11/10」「2026/11/3」の形）は YYYY-MM-DD（ゼロ埋め）にそろえてから比べる。読めない日付も消す */
      const p9 = String(nd.d || '').split(/[^0-9]+/), d9 = p9.length > 2 && p9[0].length === 4 ? p9[0] + '-' + ('0' + p9[1]).slice(-2) + '-' + ('0' + p9[2]).slice(-2) : '';
      if (!d9 || d9 < y9) localStorage.removeItem('npDraft');
      else { Object.keys(nd.old || {}).forEach(k => { if (k.indexOf(nd.d + '｜') !== 0) delete nd.old[k]; }); localStorage.setItem('npDraft', JSON.stringify(nd)); }
    }
  } catch (e) {}
})();

/* ---- タブ切替（🔴s45＝6タブ：ホーム／文体ラボ／パイプライン／報告／通知／その他）----
 * 切替は総当たり（data-view と #view-<name> を突き合わせる）＝タブを1つ足すのに
 * ここは1行も変えなくてよい。足りないのは index.html の <section class="view"> だけ。 */
document.querySelectorAll('.tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    const v = $('view-' + btn.dataset.view);
    if (v) v.classList.remove('hidden');
    rvBind();
    try { metView('pwa' + btn.dataset.view, 0) } catch (e) {}   // 📊タブ入場＝回数だけ（切替は即時なのでmsは0）
    if (btn.dataset.view === 'notif') loadNotifs();
    if (btn.dataset.view === 'home') loadHomeMonth();
    if (btn.dataset.view === 'pipe') plKindShow();   // 🔎入場時に選択中の一覧を読み込む
    /* 🗑s82（b192）文体ラボのタブを撤去＝入場の処理（空なら既定・手本を温める）は styleOpen4（右下の ✍️）へ移した */   // 🆕s71：入場＝手本を温める（読むだけ・Gemini は呼ばない）／✍️s73：空なら既定（LINE）へ
    if (btn.dataset.view === 'more' && !($('okBooks') && $('okBooks').classList.contains('hidden'))) loadBooks();    // 📖s47：入場＝読書を読み込む（主役を「更新」待ちにしない）
  });
});

/* s12 報告タブ再設計（松原指示・世界一のダッシュボードへ） */
(function () {
  const rep = document.getElementById('view-report');
  if (!rep) return;
  const cap = txt => { const d = document.createElement('div'); d.className = 'gcap'; d.textContent = txt; return d; };
  const frag = document.createDocumentFragment();
  frag.appendChild(cap('🔥 日本一への一手'));
  /* 🔴2026-08-20 b120で発見・同乗修正：'view-cal' は**実在しないid**だった（実体は index.html の `view-cal4`）。
   *   そのため「🗓カレンダー登録」だけ【🔥日本一への一手】に入らず、報告タブの最下部に取り残されていた。
   *   idの綴り違いは `if (s)` に黙って吸われる＝例外も出ない。並び替え台帳は実在idで書くこと。 */
  /* ✍️2026-08-24 s45：'view-style'（文体ラボ）は**この台帳から外した**。
   *   下段6つ目の独立タブへ昇格＝報告タブの中にはもう居ない（index.html で <section class="view"> に格上げ）。
   *   🔴外し忘れると getElementById が null を返し `if (s)` に黙って吸われる＝**例外も出ない幽霊**
   *   （b120の「'view-cal' という実在しないid」と同じ型）。台帳は実在idだけで書くこと。
   *   s43の経緯＝報告タブ内で🔥の先頭に置いていた。実装も配信も正しく届いていた（実機で「· s44」を確認）が、
   *   松原が探した場所と違った＝欠けていたのは機能ではなく**入口**だった。 */
  ['view-slotf', 'view-cal4'].forEach(id => { const s = document.getElementById(id); if (s) frag.appendChild(s); });
  /* 🗑s82（b192）'view-kintai'（勤怠報告）は台帳から外した＝右下の「業務報告」→「残業報告」のシートへ（器は #kintaiCard）。実在しない id を台帳に残さない */
  /* 🧹s86（b200・松原指示④⑤⑥）'view-nippo'・'view-shukkin'・'view-receipt' と「🛡 毎日の運用」の見出しも台帳から外した＝右下の 📔・🌅・🧾 のシートへ（器は #fabPark） */
  rep.insertBefore(frag, rep.firstChild);
  rep.querySelectorAll(':scope > div[id^="view-"]').forEach(sec => {
    /* ✍️s45：s43にあった `if (sec.id === 'view-style') return;`（文体ラボだけ畳まない）は**削除**した。
     *   文体ラボは報告タブの子ではなくなった＝この querySelectorAll は最初から拾わないので、
     *   残しても永久に真にならない死んだ条件になる（番人が見張る「効かない指定」を自分で増やさない）。
     *   「主役の器は開いたまま」の思想は、タブそのものになったことで構造的に満たされている。 */
    const h = sec.querySelector('.sec-title');
    if (!h) return;
    const chev = document.createElement('span');
    chev.className = 'accv';
    chev.textContent = '▾';
    h.appendChild(chev);
    h.classList.add('acch');
    sec.classList.add('accsec', 'cls');   // 既定=閉（状態は保持しない＝毎回スマートな初期観）
    h.addEventListener('click', () => sec.classList.toggle('cls'));
  });
})();

/* ==== 月ユーティリティ（ホーム/アーカイブの月セレクタ共通） ==== */
function ymNow() {
  const d = new Date();
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2);
}
function ymShift(ym, n) {
  const m = String(ym || '').match(/^(\d{4})-(\d{2})$/);
  if (!m) return ymNow();
  const d = new Date(+m[1], +m[2] - 1 + n, 1);
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2);
}
function ymLabel(ym) {
  const m = String(ym || '').match(/^(\d{4})-(\d{2})$/);
  return m ? m[1] + '年' + (+m[2]) + '月' : '–';
}

/* ==== ホーム計器 ==== */
const yen = n => (n == null ? '–' : '¥' + Number(n).toLocaleString('ja-JP'));
let hmYm = ymNow();   // ホームの表示月

function setSkeleton(on) {
  ['pjtN', 'uriShoshin', 'uriSaishin', 'uriGokei'].forEach(id => {
    const e = $(id);
    if (e) e.classList.toggle('skel', !!on);
  });
}

function renderGauges(d) {
  // PJT紹介
  const r = d.refer || {};
  $('pjtN').textContent = r.pjt != null ? r.pjt : '–';
  $('pjtGoal').textContent = r.goal != null ? r.goal : 20;
  $('pjtBar').style.width = Math.min(100, (r.pjt || 0) / (r.goal || 20) * 100) + '%';
  $('pjtDetail').textContent = r.err
    ? '読取エラー: ' + r.err
    : `総数${r.total ?? '–'}｜自然${r.shizen ?? '–'}・スタッフ${r.staff ?? '–'}・巻き込み${r.maki ?? '–'}%`;
  // 売上報酬
  const u = d.uri || {};
  $('uriShoshin').textContent = yen(u.shoshin);
  $('uriSaishin').textContent = yen(u.saishin);
  $('uriGokei').textContent  = yen(u.gokei);
  // 注記＝初診/再診の受診数と単価（松原指定 2026-07-27）。単価=売上÷件数の四捨五入
  const uf = (label, total, cnt) => cnt
    ? `${label}：受診${cnt}名/単価${Math.round((total || 0) / cnt).toLocaleString('ja-JP')}円`
    : `${label}：受診0名`;
  $('uriDetail').textContent = u.err
    ? '読取エラー: ' + u.err
    : uf('初診', u.shoshin, u.shoshinN) + '　' + uf('再診', u.saishin, u.saishinN);
}

/* 🆕b179 r3／s71（2026-10-22 敵対監査 major-3 の続き）：毎朝の処理（cpDailyTick）の生存証明が36時間より古ければ、HOME の上に赤い帯（PC と同じ文）。
 *   中身は {api:'home'} の dly に同乗＝往復は増えない。部品は既存の .result.ng だけ（新しい CSS は0）。直ったら（stale でなくなったら）帯を外す */
function dlyBand4(dly) {
  const v = $('view-home');
  if (!v) return;
  let b = $('dlyBand4');
  if (!(dly && dly.stale)) { if (b && b.parentNode) b.parentNode.removeChild(b); return; }
  if (!b) { b = document.createElement('div'); b.id = 'dlyBand4'; b.className = 'result ng'; b.setAttribute('role', 'alert'); v.insertBefore(b, v.firstChild); }
  b.textContent = '🔴 毎朝の処理が止まっています（最後の生存証明＝' + (dly.last || 'なし') + '）＝GAS のエディタで cpInstallDaily を1回実行してください（設置したら翌朝7時台に消えます）';
}
/* 🧹s89（b205・2026-12-06 松原さん「ボード内の文体ラボはなくしてくれ。ただしいつでも復活できるように」）＝右下の ✍️ はサーバの印（home の styleLab）があるときだけ出す。
 *   印が無い（畳んでいる・古い控え）＝出さない。出しているシートが文体ラボなら閉じる。中身（#sec-style・st* の束）は消していない＝ボード側の切替を戻せば、配り直さなくても出る */
function stLab4(on) {
  document.body.classList.toggle('st-on', !!on);
  if (on) return;
  try { const s9 = $('chatSheet'); if (s9 && !s9.classList.contains('hidden') && sheetMode4 === 'style') sheetClose(); } catch (e9) {}
}
function renderHome(d, gaugesOnly = false) {
  try { stLab4(d && d.styleLab); } catch (eS9) {}
  try { dlyBand4(d && d.dly); } catch (eD) {}
  if (hmYm === ymNow()) renderGauges(d);
  const today = todayYmd();
  if (!d.old4) { DLB4 = !!d.schedErr; if (!d.schedErr) dlSet4(today, d.sched || []); dlDraw4(); }   // 🕰s98：別の日を見ていても文字盤は今日
  if (!gaugesOnly && !d.old4 && !document.querySelector('#schedList .evp') && scYmd4() === today && scDayKey4 === today && !scPending4) scHome4(d, today);
  setBadge(d.notifUnread || 0);
  if (hmYm === ymNow()) $('updatedAt').textContent = (d.updated ? '更新 ' + d.updated : '') + (APP_VER ? ' · ' + APP_VER : '');
  pqmWarm4();
}
function scHome4(d, today) {
  scDayKey4 = today;
  const ul = $('schedList');
  ul.innerHTML = '';
  const sched = d.sched || [];
  // 🔴読めなかったことを「無い」と混同しない（予定があるのに"なし"と出す事故の防止）
  if (d.schedErr) ul.innerHTML = '<li class="muted">⚠️ 予定を読めませんでした：' + esc(d.schedErr) + '</li>';
  else if (!sched.length) ul.innerHTML = '<li class="muted">今日の予定はありません</li>';
  // 🔴描き方は schedLi4 に一本化（Meetボタンを片方だけ出す食い違いを作らない・2026-08-02）
  sched.forEach(s => ul.appendChild(schedLi4(s)));
  lastSched = sched;
  scReady4 = !d.schedErr;
  schedApply(schedOpen());
  scFillLinks4(today);
}

const LS_SCHED = 'cp_sched_open';
const todayYmd = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
let scOpen4 = false;
try { scOpen4 = localStorage.getItem(LS_SCHED) === '1'; } catch (e) {}
let lastSched = [], scReady4 = false, scPending4 = 0, scSeq4 = 0;
let _scv4 = 'day', scDayKey4 = todayYmd(), scWeekKey4 = '', scWeekSeq4 = 0;
/* 🧰s95：予定の週と日の控え（メモリだけ・下の scWkGet4／scDayGet4）。起動の前に宣言する（api の入口 scWr4 が使う） */
let SCW4 = {}, SCD4 = {}, SCG4 = 0, scPre4 = '';
const SC_TTL4 = 600000, SC_WR4 = /^(schedEvSave|schedEvDelete|calCreate|calMulti|taskEvSave|gyomuCalPut|undo)$/;

function schedOpen() { return scOpen4; }
function scLabel4(ymd) {
  const [y, m, d] = ymd.split('-').map(Number);
  return m + '/' + d + '（' + '日月火水木金土'[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] + '）';
}
function scUpcoming4(ymd) {
  const now = new Date(Date.now() + 9 * 3600e3);
  const today = now.toISOString().slice(0, 10);
  const cur = ymd === today ? now.getUTCHours() * 60 + now.getUTCMinutes() : -1;
  if (ymd < today || !scReady4 || ymd !== scDayKey4) return [];
  const rows = [];
  lastSched.forEach((s, i) => {
    const m = String(s.t || '').match(/^(\d{1,2}):(\d{2})/);
    if (!m) return;
    const at = +m[1] * 60 + +m[2];
    if (at > cur) rows.push({ s, at, time: m[0], i });
  });
  return rows.sort((a, b) => a.at - b.at);
}
function scPreview4(rows) {
  const box = $('scPreview');
  if (!box) return;
  box.innerHTML = '';
  for (const { s, time, i } of rows.slice(0, 3)) {
    const li = pnd('li');
    li.append(pnd('span', 't', time), pnd('span', 'title', s.title || ''));
    const row = $('schedList').children[i];
    const meet = row && row.querySelector('.mt');
    if (meet) li.appendChild(meet.cloneNode(true));
    box.appendChild(li);
  }
  box.classList.toggle('hidden', !rows.length);
}
function schedApply(open) {
  const b = $('schedList'), c = $('schedChev'), n = $('schedNext');
  if (!b) return;   // 旧キャッシュHTML対策のnullガード
  scOpen4 = open;
  const ymd = scYmd4(), today = ymd === todayYmd(), wk = open && _scv4 === 'week';
  const head = $('schedHead'), label = scLabel4(ymd), st = head && head.querySelector('.sched-title'), card = $('schedCard'), wkb = $('scWk');   // 古い殻の HTML（見出しの器が無い）でも止まらない
  if (st) st.textContent = today ? '今日のスケジュール' : label + 'のスケジュール';
  if (head) head.setAttribute('aria-expanded', String(open));
  if (card) card.classList.toggle('sc-closed', !open);
  b.classList.toggle('hidden', !open || wk);
  if (wkb) wkb.classList.toggle('hidden', !wk);
  if (c) c.style.transform = open ? '' : 'rotate(-90deg)';
  const rows = open ? [] : scUpcoming4(ymd);
  scPreview4(rows);
  dlDraw4();   // 🕰s98：予定が替わるたびに文字盤も（往復0）
  if (n) {
    n.classList.toggle('hidden', open);
    const next = rows.find(x => !x.s.routine) || rows[0];
    const allDay = !open && today && !next && lastSched.find(s => !s.routine && String(s.t).includes('終日'));
    if (open) n.textContent = '';
    else if (!scReady4 || ymd !== scDayKey4) n.textContent = b.textContent.trim();
    else if (!today) n.textContent = label + ' ' + lastSched.length + '件';
    else if (allDay) n.textContent = '次 終日 ' + String(allDay.title || '').slice(0, 18);
    else n.textContent = next ? '次 ' + next.time + ' ' + String(next.s.title || '').slice(0, 18) : '本日これ以降の予定なし';
  }
  clearTimeout(schedApply.timer);
  if (!open && today && rows.length) {
    const now = Date.now();
    const wait = rows[0].at * 60000 - (now + 9 * 3600e3) % 86400000;
    schedApply.timer = setTimeout(() => schedApply(schedOpen()), Math.max(1, wait + 50));
  }
}
if ($('schedHead')) {
  const schedTgl = () => {
    const open = $('schedHead').getAttribute('aria-expanded') !== 'true';
    if (_scv4 === 'week') {
      $('scD').value = open ? scWeekKey4 : scDayKey4;
      scCalLink4();
    }
    schedApply(open);
    try { localStorage.setItem(LS_SCHED, open ? '1' : '0'); } catch (e) {}
  };
  $('schedHead').addEventListener('click', schedTgl);
  $('schedHead').addEventListener('keydown', ev => {
    if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); schedTgl(); }
  });
}

async function loadHome(gaugesOnly = false) {
  const cached = readCache(LS.HOME);
  if (cached && cacheDay4(LS.HOME) !== todayYmd()) { cached.old4 = 1; cached.sched = []; }   // 🕰s98：前の日の控えを今日の予定として出さない（計器の数だけ使う）
  if (cached) renderHome(cached, gaugesOnly);
  if (!gaugesOnly) setTimeout(ptPre4, 600);   // 🧰s95 起動と同時に、患者様タブの机も裏で読み始める（1回だけ・下の scPre4Go は読めなかった時のもう1回）
  try {
    const d = await api({ api: 'home' });
    if (!d.schedErr) saveCache(LS.HOME, d);   // 🔴読めなかった中身を保存すると次回も"予定なし"が出続ける
    renderHome(d, gaugesOnly);
    if (!d.schedErr) SCD4[todayYmd()] = { items: d.sched || [], at: Date.now(), g: SCG4 };   // 🧰s95：今日へ戻る日送りは往復0（メモリだけ）
    scPre4Go();
  } catch (e) {
    DLB4 = true; dlDraw4();   // 🕰s98：「読んでいます」のままにしない
    if (!gaugesOnly && (!cached || cached.old4) && scYmd4() === todayYmd() && !scPending4 && !scReady4) {
      $('schedList').innerHTML = '<li class="muted">取得失敗</li>';
      schedApply(schedOpen());
    }
    showErr(e.message);
  } finally {
    setSkeleton(false);
  }
}

/* 🆕月セレクタ：当月=既存{api:'home'}経路そのまま／過去月={api:'homeMonth', ym}（計器のみ差替・リロードなし） */
async function loadHomeMonth(gaugesOnly = false) {
  const seq = (loadHomeMonth._seq = (loadHomeMonth._seq || 0) + 1);   // 連打ガード＝最後の要求だけ描画（古い応答の後着上書きを防止）
  hmSelSync();
  if (hmYm === ymNow()) { setSkeleton(true); await loadHome(gaugesOnly === true); return; }
  const ym0 = hmYm, mo = moGet4(ym0);
  if (mo && mo.d) {   // 🧰s95：控えがあれば往復0で描く。🩺s95 監査の直し：別の日に取った控えは、どの月でも裏で1回最新に（同じ日に取った物は取り直さない）
    renderGauges(mo.d);
    $('updatedAt').textContent = ymLabel(ym0) + 'の実績' + (mo.day !== todayYmd() ? '（' + mo.day.slice(5).replace('-', '/') + ' 時点）' : '');
    if (mo.day === todayYmd()) return;
    try { const d = await api({ api: 'homeMonth', ym: ym0 }, { quiet: 1 }); moPut4(ym0, d); if (seq === loadHomeMonth._seq && hmYm === ym0 && JSON.stringify(d) !== JSON.stringify(mo.d)) { renderGauges(d); $('updatedAt').textContent = ymLabel(ym0) + 'の実績'; } else if (seq === loadHomeMonth._seq) $('updatedAt').textContent = ymLabel(ym0) + 'の実績'; } catch (e) {}
    return;
  }
  setSkeleton(true);
  try {
    const d = await api({ api: 'homeMonth', ym: hmYm });
    moPut4(ym0, d);
    if (seq !== loadHomeMonth._seq) return;
    renderGauges(d);
    $('updatedAt').textContent = ymLabel(hmYm) + 'の実績';
  } catch (e) {
    if (seq !== loadHomeMonth._seq) return;
    showErr(e.message);
    hmYm = ymNow();   // エラー復元＝当月へ復帰（ブラウザ版hmFailと同等・古い月の計器を出しっぱなしにしない）
    hmSelSync();
    const cached = readCache(LS.HOME);
    if (cached) renderGauges(cached);
  } finally {
    if (seq === loadHomeMonth._seq) setSkeleton(false);
  }
}
/* 🧰s95（PC b229 と同じ考え）：月の数字の控え＝端末 cpMo4_<月>（中身は店の名前と数・報酬は差分と率だけ＝お客様のお名前は入らない）。今月は置かない（home の控えのまま） */
function moGet4(ym) { try { const v = JSON.parse(localStorage.getItem('cpMo4_' + ym) || 'null'); return v && v.d && !moBad4(v.d) ? v : null; } catch (e) { return null; } }   // 🩺s95：前の版が置いた失敗の形は使わない
function moBad4(d) { const f = d.refer || {}, u = d.uri || {}; return !!(f.err || f.missing || f.legacy || u.err || u.sfErr || u.mirStale); }   // 🩺s95 監査の直し（major）：取れなかった・古い写しの形は置かない
function moUri4(u) { if (!u || typeof u !== 'object') return u; const o = Object.assign({}, u); delete o.salary; delete o.salaryNet; delete o.salYear; return o; }   // 報酬の実額は端末に置かない（差分と率だけ）
function moPut4(ym, d) {
  if (!d || !d.ok || ym >= ymNow()) return;
  if (moBad4(d)) { try { localStorage.removeItem('cpMo4_' + ym); } catch (e) {} return; }
  d = Object.assign({}, d, { uri: moUri4(d.uri) });
  try { localStorage.setItem('cpMo4_' + ym, JSON.stringify({ day: todayYmd(), d: { ok: true, ym: d.ym, ymKey: d.ymKey, isCur: false, refer: d.refer, uri: d.uri } })); } catch (e) {}
}
function moPre4() { const ym = ymShift(ymNow(), -1), mo = moGet4(ym); if (mo && mo.day === todayYmd()) return; api({ api: 'homeMonth', ym }, { quiet: 1, pre: 1 }).then(d => moPut4(ym, d)).catch(() => {}); }
/* 月セレクタ＝プルダウン（2026-07-27 松原指示）。2024-01 */
function hmSelFill() {
  const sel = $('hmSel');
  if (!sel || sel.options.length) return;
  const cur = ymNow();
  for (let ym = cur; ym >= '2024-01'; ym = ymShift(ym, -1)) {
    const op = document.createElement('option');
    op.value = ym;
    op.textContent = ymLabel(ym) + (ym === cur ? '（当月）' : '');
    sel.appendChild(op);
  }
}
function hmSelSync() {
  hmSelFill();
  const sel = $('hmSel');
  if (sel) sel.value = hmYm;
}
if ($('hmSel')) {
  hmSelFill();
  $('hmSel').addEventListener('change', () => { hmYm = $('hmSel').value || ymNow(); loadHomeMonth(true); });
}

/* ==== 通知 ==== */
function setBadge(n) {
  const b = $('notifBadge');
  b.textContent = n > 99 ? '99+' : n;
  b.classList.toggle('hidden', !n);
}

let notifRetry4 = false, notifSeq4 = 0;
const notifSending4 = new Set();
function renderNotifs(d, cached = false) {
  const box = $('notifList');
  box.innerHTML = '';
  const items = d.items || [];
  const lite = cached || items.some(it => it.lite);
  $('btnReadAll').classList.toggle('hidden', lite);
  setBadge(d.unread || 0);
  if (d.nodb || d.missing) {
    box.innerHTML = '<div class="muted pad">⚠️ 通知の保管先が見つかりません（承認待ちが埋もれている可能性があります）</div>';
    return;
  }
  if (!items.length) { box.innerHTML = '<div class="muted pad">通知はありません</div>'; return; }
  items.forEach(it => {
    const div = document.createElement('div');
    // ステータス値はコックピット側と同じ日本語（未読/既読/完了）
    div.className = 'notif' + (it.status === '未読' || it.status === '' || it.status == null ? ' unread' : '');
    const actions = [];
    if (!lite && it.needAction && it.status !== '完了' && it.refTs && !notifSending4.has(String(it.refTs))) {
      actions.push(`<button class="btn btn-small btn-approve" data-act="approve" data-ref="${escAttr(it.refTs || '')}">承認</button>`);
    }
    if (!lite && (it.status === '未読' || it.status === '' || it.status == null)) {
      actions.push(`<button class="btn btn-small" data-act="read" data-ts="${escAttr(it.ts || '')}">既読</button>`);
    }
    div.innerHTML =
      `<div class="notif-head"><span>${esc(it.kind || '')}</span><span>${esc(it.date || '')}</span></div>` +
      (lite ? '<div class="notif-title skel" aria-busy="true"></div>' : `<div class="notif-title">${esc(it.title || '')}</div>`) +
      `<div class="notif-body">${esc(it.body || '')}</div>` +
      (actions.length ? `<div class="notif-actions">${actions.join('')}</div>` : '');
    box.appendChild(div);
  });
}

$('notifList').addEventListener('click', async ev => {
  const btn = ev.target.closest('button[data-act]');
  if (!btn) return;
  /* 🔒申し送り承認＝SF書込（外部反映）なので楽観化しない＝従来どおりサーバ確認 */
  if (btn.dataset.act === 'approve') {
    const title = btn.closest('.notif').querySelector('.notif-title').textContent;
    const ref = btn.dataset.ref;
    if (notifSending4.has(ref) || !window.confirm('「' + title + '」を承認して Salesforce へ送ります（取り消せません）')) return;
    btn.disabled = true;
    notifSending4.add(ref);
    try {
      const r = await api({ api: 'approve', refTs: btn.dataset.ref });
      showOk(String(r.msg || '送信済み').replace(/[\r\n]+/g, ' '));
      const result = document.querySelector('#errBox .notice-text');
      if (result) result.style.whiteSpace = 'nowrap';
      await loadNotifs(true);
    } catch (e) { btn.disabled = false; showErr(e.message); }
    finally { notifSending4.delete(ref); }
    return;
  }
  /* ⚡第4手のPWA同格化：既読は押した瞬間に薄くなる→失敗なら戻して理由を言う */
  const card = btn.closest('.notif');
  const pv = card ? card.style.opacity : '';
  if (card) card.style.opacity = '.45';
  btn.disabled = true;
  try {
    await api({ api: 'notifRead', ts: btn.dataset.ts });
    await loadNotifs(true);
  } catch (e) {
    if (card) card.style.opacity = pv;
    btn.disabled = false;
    showErr(e.message);
  }
});

/* ⚡s72（A）：押した瞬間に未読を全部薄くし「既読」ボタンを隠す。失敗＝元に戻して理由 */
$('btnReadAll').addEventListener('click', async () => {
  const sv = [...document.querySelectorAll('#notifList .notif.unread')].map(c => {
    const bs = [...c.querySelectorAll('button[data-act="read"]')];
    const o = [c, c.style.opacity, bs]; c.classList.remove('unread'); c.style.opacity = '.45'; bs.forEach(b => { b.hidden = true; }); return o;
  });
  try { await api({ api: 'notifReadAll' }); await loadNotifs(true); }
  catch (e) { if (!e.dup) sv.forEach(o => { o[0].classList.add('unread'); o[0].style.opacity = o[1]; o[2].forEach(b => { b.hidden = false; }); }); showErr(e.message); }
});

async function loadNotifs(force) {
  const seq = ++notifSeq4, cached = readCache(LS.NOTIF);
  const unavailable = () => {
    notifRetry4 = true;
    if (!cached || !(cached.items || []).length) {
      $('btnReadAll').classList.add('hidden');
      $('notifList').replaceChildren(pnd('div', 'muted pad', '電波が戻ったら自動で出します'));
    } else {   // 🩺s95 監査の直し：控え（骨組み）があっても黙らない＝一覧の上に1行（控えは端末に題名を置かないので骨組みのまま）
      const L = $('notifList');
      if (L && !L.querySelector('.nf-off4')) L.prepend(pnd('div', 'muted pad nf-off4', '電波が戻ったら自動で出します'));
    }
  };
  if (cached && !force) renderNotifs(cached, true);
  if (!navigator.onLine) { unavailable(); return; }
  notifRetry4 = false;
  try {
    const d = await api({ api: 'notifs' });
    if (seq !== notifSeq4) return;
    saveCache(LS.NOTIF, d);
    renderNotifs(d);
  } catch (e) {
    if (seq !== notifSeq4) return;
    if (!navigator.onLine || /Failed to fetch|通信できません/i.test(e.message)) unavailable();
    else if (!cached) $('notifList').innerHTML = '<div class="muted pad">取得失敗</div>';
    showErr(e.message);
  }
}

/* ==== 勤怠（自由記述・2026-07-23刷新）====
 * ボタン打刻を廃止し {api:'kintaiFree', text} を送信（GAS側は旧 {api:'kintai'} も後方互換で受ける）。
 * 応答msgには「◯月◯日の勤怠を記録（出勤…/退勤…/残業…）」が入る＝画面に残して音声入力の言い間違いを読み返しで検知 */
async function sendKintai() {
  const text = $('ktText').value.trim();
  const out = $('ktResult');
  if (!text) {
    out.className = 'result ng';
    out.textContent = '勤怠の内容を書いて（話して）から送信してください';
    return;
  }
  out.className = 'result';
  out.textContent = '送信中…（AIが日付・時刻を解析します）';
  $('btnKintaiSend').disabled = true;
  renderZangyo(null);   // 新しい報告の解析中は前回のテンプレを畳む
  try {
    const d = await api({ api: 'kintaiFree', text });
    out.className = 'result ok';
    out.textContent = '✅ ' + String(d.msg || '勤怠を記録しました').replace(/^(?:\s*✅\s*)+/, '');   // 確定内容はクリアせず画面に残す（読み返し用）
    $('ktText').value = '';
    renderZangyo(d.fields || null);   // 🆕残業ありならテンプレプレビュー＋承認ボタン表示
  } catch (e) {
    out.className = 'result ng';
    out.textContent = e.message;
  } finally {
    $('btnKintaiSend').disabled = false;
  }
}
$('btnKintaiSend').addEventListener('click', sendKintai);

/* ==== 🆕2026-07-23 残業報告テンプレ→Slack承認送信 ====
 * apiKintaiFree応答のfields（残業あり時のみ表示）→テンプレを完全再現プレビュー→✅タップで {api:'zangyoReport'}。
 * 送信本文はサーバ側で再構築（ここでの文字列は表示専用）。二重送信防止＝サーバのCP_ZHO_SENT＋ボタンdisabled */
let zhoFields = null;

function zhoText(f) {
  const yb = f.youbi || ['日', '月', '火', '水', '木', '金', '土'][new Date(String(f.date) + 'T00:00:00+09:00').getDay()] || '';
  const it = (f.items || []).map(x => '・' + x).join('\n');
  return '▼残業報告　※' + String(f.date || '').replace(/-/g, '/') + '（' + yb + '）\n' +
    '・残業時間\n　' + (f.zangyoStart || '') + '～' + (f.taikin || '') + '\n\n▼詳細\n' + it;
}

/* 🔴2026-07-31 松原指示：読むだけ→直せる欄へ。下書きはサーバから取る
 *   （覚えた言い回しが当たった状態で返る）。通信前でも手元の型をまず出す＝待たせない。 */
/* 🔴zhoAuto＝いま自動で入れた本文。遅れて届いた下書きが書きかけを消さないようにする。
 *   zhoBase＝下書きの合言葉（サーバが「下書きを見て直した」と確認できたときだけ覚える）。 */
let zhoAuto = '', zhoBase = '';

function zhoFill(t) { const e = $('ktZhoTxt'); if (e) { e.value = t || ''; zhoAuto = t || ''; } }

async function zhoDraft(force) {
  if (!zhoFields) return;
  try {
    const d = await api({ api: 'zangyoReport', payload: Object.assign({}, zhoFields, { draft: true }) });
    if (!(d && d.text)) return;
    zhoBase = d.base || '';
    const e = $('ktZhoTxt');
    if (force !== true && e && e.value !== zhoAuto) return;   // 松原が触っている＝消さない
    zhoFill(d.text);
  } catch (e) { /* 取れなければ手元の型のまま＝止めない */ }
}

function renderZangyo(f) {
  const box = $('ktZho'), none = $('ktZhoNone'), btn = $('btnZhoSend'), res = $('ktZhoRes');
  if (!box || !none || !btn) return;   // 旧キャッシュHTML対策のnullガード
  zhoFields = null;
  if (!f || f.zangyoNone || !f.zangyoAri || !f.zangyoStart || !f.taikin || !(f.items && f.items.length)) {
    box.classList.add('hidden');
    none.classList.toggle('hidden', !(f && f.zangyoNone));   // 残業なし＝プレビュー非表示＋注記のみ
    return;
  }
  zhoFields = f;
  zhoBase = '';
  zhoFill(zhoText(f));
  zhoDraft(true);
  if (res) { res.className = 'result'; res.textContent = f.sent ? 'この日付の残業報告は送信済みです' : ''; }
  btn.disabled = !!f.sent;
  btn.textContent = f.sent ? '送信済み' : '✅ Slackへ残業報告（@channel）';
  none.classList.add('hidden');
  box.classList.remove('hidden');
}

if ($('btnZhoSend')) $('btnZhoSend').addEventListener('click', async () => {   // 旧キャッシュindex.html（v3以前）とのSW更新すれ違いでも全体を壊さない
  if (!zhoFields) return;
  const btn = $('btnZhoSend'), res = $('ktZhoRes');
  btn.disabled = true;   // 二重送信防止（サーバ側CP_ZHO_SENTフラグと二段構え）
  res.className = 'result';
  res.textContent = '送信中…';
  try {
    const tx = ($('ktZhoTxt').value || '').trim();
    if (!tx) { res.className = 'result ng'; res.textContent = '本文が空です'; btn.disabled = false; return; }
    const d = await api({ api: 'zangyoReport', payload: Object.assign({}, zhoFields, { text: tx, base: zhoBase }) });
    res.className = 'result ok';
    res.textContent = '✅ ' + String(d.msg || 'Slackへ送信しました').replace(/^(?:\s*✅\s*)+/, '');
    btn.textContent = '送信済み';
  } catch (e) {
    res.className = 'result ng';
    res.textContent = e.message;
    btn.disabled = false;   // 失敗時のみ再試行可
  }
});

/* ==== 🆕2026-07-24 出勤時間報告（フレックス）→Slack承認送信 ====
 * 日付+出勤時刻→テンプレを完全再現プレビュー→✅タップで {api:'shukkinReport', date, time}。
 * 送信本文はサーバ側で再構築（ここでの文字列は表示専用）。二重送信防止＝サーバCP_SHUKKIN_SENT＋ボタンdisabled */
function skNorm(x) {
  x = String(x || '').trim()
    .replace(/[０-９：]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
    .replace(/時半/, ':30').replace(/時/, ':').replace(/分$/, '');
  if (/^\d{3,4}$/.test(x)) x = x.slice(0, -2) + ':' + x.slice(-2);
  if (/^\d{1,2}$/.test(x)) x += ':00';
  return /^([01]?\d|2[0-3]):[0-5]\d$/.test(x) ? x : null;
}

function skTpl(dt, t) {
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const tom = new Date(Date.now() + 33 * 3600e3).toISOString().slice(0, 10);
  const d = new Date(dt + 'T00:00:00+09:00');
  const yb = ['日', '月', '火', '水', '木', '金', '土'][d.getDay()] || '';
  const when = dt === today ? '本日' : (dt === tom ? '明日' : (d.getMonth() + 1) + '/' + d.getDate() + '（' + yb + '）は');
  // 🔴時刻は全角コロン（2026-07-27の根治）。半角のままだと🙋が :raising_hand: として保存され
  //   直前のコロンと「:30出勤です:」という偽の絵文字コードを作り、スマホのSlackで空白になる。
  //   v15で「画面の本文がそのまま送信される」ようになったため、ここがズレると実害になる。
  return '@channel\nおはようございます！\nいつも有り難うございます🍀\n\n▼共有\n' +
    when + String(t).replace(/^0/, '').replace(':', '：') + '出勤です🙋\n\nどうぞよろしくお願いいたします！';
}

/* 🔴skAuto＝いま自動で入れた本文。松原が触っていない時だけ入れ替える（2026-07-31 監査）。
 *   skBase＝下書きの合言葉。skKey＝いま表示中の日付+時刻。 */
let skAuto = '', skBase = '', skKey = '';

async function skDraft(dt, tm) {
  try {
    const d = await api({ api: 'shukkinReport', date: dt, time: tm, draft: true });
    if (!(d && d.text)) return;
    skBase = d.base || '';
    const e = $('skTxt');
    if (e && e.value === skAuto) { e.value = d.text; skAuto = d.text; }   // 触られていない時だけ
  } catch (e) { /* 取れなければ手元の型のまま＝止めない */ }
}

/* 🔴日付・時刻が変わったら本文を必ず作り直す（2026-07-31 監査）。
 *   以前は「欄が空のときだけ」入れていたので、9→9:30と打ち直しても本文は9:00のまま。
 *   それがそのまま@channelで全員に飛び、画面のトーストだけ9:30と言う事故になっていた。
 *   松原が手で直していた場合は勝手に消さず、送信を止めて「↩型に戻す」を促す。 */
function skPrev(force) {
  const box = $('skBox');
  if (!box) return;
  const dt = $('skDate').value, tm = skNorm($('skTime').value);
  if (!dt || !tm) { box.classList.add('hidden'); return; }
  const e = $('skTxt'), b = $('btnSkSend'), r = $('skRes');
  const key = dt + ' ' + tm;
  const changed = key !== skKey;
  const touched = !!(e && e.value && e.value !== skAuto);
  if (force === true || !e.value || (changed && !touched)) {
    skKey = key; skBase = '';
    if (e) { e.value = skTpl(dt, tm); skAuto = e.value; }
    skDraft(dt, tm);
    if (b) { b.disabled = false; b.textContent = '✅ Slackへ出勤時間報告（@channel）'; }
    if (r) { r.className = 'result'; r.textContent = ''; }
    box.classList.remove('hidden');
    return;
  }
  if (changed && touched) {
    skKey = key;
    if (b) { b.disabled = true; b.textContent = '⏸ 本文が古い日時のままです'; }
    if (r) { r.className = 'result ng';
      r.textContent = '⚠️ 日付か時刻を変えました。本文は直したままなので送れません。「↩ 型に戻す」で作り直してください'; }
  }
  box.classList.remove('hidden');
}

if ($('skDate')) {   // 旧キャッシュindex.htmlとのSW更新すれ違いでも全体を壊さないnullガード
  const d0 = $('skDate');
  if (!d0.value) d0.value = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  d0.addEventListener('change', skPrev);
}
if ($('skTime')) $('skTime').addEventListener('input', skPrev);
if ($('btnSkSend')) $('btnSkSend').addEventListener('click', async () => {
  const dt = $('skDate').value, tm = skNorm($('skTime').value);
  const btn = $('btnSkSend'), res = $('skRes');
  if (!dt || !tm) { res.className = 'result ng'; res.textContent = '日付と出勤時刻（例 9:30 / 930 / 9時半）を入れてください'; return; }
  btn.disabled = true;   // 二重送信防止（サーバ側CP_SHUKKIN_SENTフラグと二段構え）
  res.className = 'result';
  res.textContent = '送信中…';
  try {
    const tx = ($('skTxt').value || '').trim();
    if (!tx) { res.className = 'result ng'; res.textContent = '本文が空です'; btn.disabled = false; return; }
    const d = await api({ api: 'shukkinReport', date: dt, time: tm, text: tx, base: skBase });
    res.className = 'result ok';
    res.textContent = '✅ ' + (d.msg || 'Slackへ送信しました');
    btn.textContent = '送信済み';
  } catch (e) {
    res.className = 'result ng';
    res.textContent = e.message;
    btn.disabled = false;   // 失敗時のみ再試行可
  }
});

/* 📚2026-07-31 覚えた言い回し＝いつでも見て、いつでも忘れさせ */
/* 🔴箱は残業カードと出勤カードの両方にある。押した方の箱を開く（2026-07-31 監査）。 */
async function mlOpen(id) {
  const b = $(id || 'mlBox');
  if (!b) return;
  if (!b.classList.contains('hidden')) { b.classList.add('hidden'); return; }
  b.classList.remove('hidden');
  b.textContent = '読み込み中…';
  try {
    const d = await api({ api: 'msgLearnList' });
    b.textContent = '';
    const h = document.createElement('div');
    h.className = 'field-label';
    h.textContent = '覚えた言い回し（' + (d.rows || []).length + '件）';
    b.appendChild(h);
    if (!(d.rows || []).length) {
      const m = document.createElement('div');
      m.className = 'muted';
      m.style.fontSize = '12px';
      m.textContent = 'まだ何も覚えていません。文面を直して送るとここに貯まります';
      b.appendChild(m);
      return;
    }
    (d.rows || []).forEach(x => {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;gap:8px;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line)';
      const l = document.createElement('span');
      l.style.fontSize = '13px';
      // 🔴v16：種類が3つ（残業／出勤／申し送り）。2択のままだと申し送りが「出勤」と嘘の名前で並ぶ
      const KN = { zho: '残業', shukkin: '出勤', moushi: '申し送り' };
      l.textContent = (KN[x.kind] || x.kind) + '　' + x.a + ' → ' + (x.b || '（削除）');
      const bt = document.createElement('button');
      bt.className = 'chip';
      bt.textContent = '忘れる';
      /* ⚡s72（B）：押した瞬間に行を消す（読み直しの往復を無くす）。失敗＝行を戻して理由 */
      bt.addEventListener('click', async () => {
        if (bt.disabled) return;
        bt.disabled = true; row.style.display = 'none';
        try {
          const r = await api({ api: 'msgLearnForget', kind: x.kind, a: x.a });
          if (r && r.undo) showUndo(r.msg || '忘れました', r.undo, () => { b.classList.add('hidden'); mlOpen(b.id); });
          else showOk((r && r.msg) || '忘れました');
        } catch (e) { if (!e.dup) { row.style.display = 'flex'; bt.disabled = false; } l.textContent = '消せませんでした：' + e.message; }
      });
      row.appendChild(l); row.appendChild(bt); b.appendChild(row);
    });
  } catch (e) { b.textContent = '読めませんでした：' + e.message; }
}
if ($('zhoLearn')) $('zhoLearn').addEventListener('click', () => mlOpen('mlBox'));
if ($('skLearn')) $('skLearn').addEventListener('click', () => mlOpen('mlBox2'));
if ($('zhoReset')) $('zhoReset').addEventListener('click', () => { if (zhoFields) { zhoFill(zhoText(zhoFields)); zhoDraft(true); } });
if ($('skReset')) $('skReset').addEventListener('click', () => skPrev(true));

/* 🧠2026-07-24 第二の脳（Plaud×Obsidian×Not */
function brNode(tag, cls, txt) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
}

function brRenderSearch(box, r) {
  box.textContent = '';
  let any = false;
  (r.notion || []).forEach(tb => {
    any = true;
    const c = brNode('div', '');
    c.style.cssText = 'border:1px solid var(--line);border-radius:14px;padding:10px;margin-bottom:10px';
    c.appendChild(brNode('div', 'field-label', 'Notion｜' + tb.tab + '（' + tb.n + '件）'));
    (tb.hits || []).forEach(h => {
      const d = brNode('div', '');
      d.style.cssText = 'padding:6px 0;border-top:1px solid var(--line);font-size:13px;line-height:1.6';
      h.forEach(f => {
        const s = brNode('div', '');
        s.appendChild(brNode('b', '', f.k + '：'));
        s.appendChild(document.createTextNode(f.v));
        d.appendChild(s);
      });
      c.appendChild(d);
    });
    box.appendChild(c);
  });
  if (r.vaultErr) box.appendChild(brNode('div', 'muted', '🧠 ' + r.vaultErr));
  (r.vault || []).forEach(f0 => {
    any = true;
    const c = brNode('div', '');
    c.style.cssText = 'border:1px solid var(--line);border-radius:14px;padding:10px;margin-bottom:10px';
    c.appendChild(brNode('div', 'field-label', 'Obsidian｜' + f0.path));
    if (f0.body) {
      const p = brNode('pre', 'draft-pre', f0.body);
      c.appendChild(p);
    }
    box.appendChild(c);
  });
  if (!any) box.textContent = '「' + r.q + '」の該当なし（Notionミラー5DB＋rayly-brainを横断）';
}

if ($('btnBrSearch')) $('btnBrSearch').addEventListener('click', async () => {   // 旧キャッシュHTML対策のnullガード
  const q = $('brQ').value.trim(), box = $('brRes');
  if (!q) { box.textContent = '検索語を入れてください（例：提携先名・人名）'; return; }
  box.textContent = '検索中…（Notionミラー5DB＋rayly-brain横断）';
  try {
    const r = await api({ api: 'brainSearch', q });
    brRenderSearch(box, r);
  } catch (e) { box.textContent = e.message; }
});

if ($('btnBrBrief')) $('btnBrBrief').addEventListener('click', async () => {
  const q = $('brQ').value.trim(), box = $('brRes');
  if (!q) { box.textContent = 'ブリーフの相手名・案件名を入れてください'; return; }
  box.textContent = '⚡ ブリーフ生成中…（Notion+Obsidianの実データをGeminiが整形）';
  try {
    const r = await api({ api: 'brainBrief', q });
    box.textContent = '';
    const c = brNode('div', '');
    c.style.cssText = 'border:1px solid var(--accent);border-radius:14px;padding:12px';
    c.appendChild(brNode('div', 'field-label', '⚡ 商談ブリーフ｜' + r.q));
    c.appendChild(brNode('pre', 'draft-pre', r.brief));
    box.appendChild(c);
  } catch (e) { box.textContent = e.message; }
});

/* 🗑s67（2026-10-16 松原「不要なので削除」）＝📝 議事録取込の入口を外した（PC 版 b172 と同格）。サーバの plaudPull は残す＝戻すときは s66 から戻す */


/* 🔎2026-07-26 v6.0 パイプライン（患者CV × 提携先ラ */
/* b157 R7_pwa: Notion CRM drafts */
function regDraftControls(reg) {
  const root = pnd('div', 'edit-form');
  root.appendChild(pnd('h3', '', 'Notion CRM からつくる'));
  [
    ['adv', '🧑 受診アドバイザー対応のフィードバックをつくる'],
    ['moushi', '🩺 申し送りのドラフトをつくる']
  ].forEach(([kind, title]) => {
    const part = pnd('div');
    const generate = pnd('button', 'btn', title);
    generate.type = 'button';
    const editor = pnd('div');
    editor.style.display = 'none';
    const body = pnd('textarea');
    body.rows = 8;
    body.setAttribute('aria-label', title);
    const source = pnd('div', 'edit-note');
    const actions = pnd('div', 'edit-actions');
    const result = pnd('div', 'result');
    result.setAttribute('role', 'status');
    let busy = false, saved = false;
    let savedButton = null;
    const controls = [generate];
    const lock = on => {
      busy = on;
      controls.forEach(button => { button.disabled = on || (saved && button === savedButton); });
      body.readOnly = on;
    };
    const status = (text, failed) => {
      result.className = 'result' + (failed ? ' ng' : '');
      result.textContent = text;
    };
    generate.addEventListener('click', async () => {
      if (busy) return;
      lock(true);
      status('生成中…', false);
      try {
        const r = await api({ api: 'regDraft', kind, name: reg.name });
        if (!r || !r.ok) {
          status((r && r.msg) || (r && r.pending ? '生成中…' : '応答なし'), !(r && r.pending));
          return;
        }
        if (r.pending) { status(r.msg || '生成中…', false); return; }
        if (typeof r.text !== 'string' || !r.text.trim()) { status(r.msg || '応答なし', true); return; }
        body.value = r.text;
        source.textContent = r.src == null ? '' : String(r.src);
        editor.style.display = '';
        status(r.msg || '', false);
      } catch (e) {
        status(e.message, true);
      } finally {
        lock(false);
      }
    });
    if (kind === 'adv') {
      const save = pnd('button', 'btn btn-primary', 'Salesforce に保存');
      save.type = 'button';
      savedButton = save;
      controls.push(save);
      save.addEventListener('click', async () => {
        if (busy || saved) return;
        const text = body.value.trim();
        if (!text) { body.focus(); return; }
        lock(true);
        status('送信中…', false);
        try {
          const r = await api({ api: 'advSave', p: { name: reg.name, text, sfp: reg.sfp } });
          if (!r || !r.ok) { status((r && r.msg) || '応答なし', true); return; }
          saved = true;
          save.textContent = r.already ? '保存済み（今日）' : '保存しました';
          status(r.msg || '保存しました', false);
        } catch (e) {
          status(e.message, true);
        } finally {
          lock(false);
        }
      });
      actions.appendChild(save);
    }
    const copy = pnd('button', 'btn', '📋 コピー');
    copy.type = 'button';
    controls.push(copy);
    copy.addEventListener('click', async () => {
      if (busy) return;
      lock(true);
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(body.value);
        } else {
          body.focus();
          body.select();
          if (!document.execCommand('copy')) throw new Error('コピーに失敗');
        }
        status('コピーしました', false);
      } catch (e) {
        status('コピーに失敗: ' + e.message, true);
      } finally {
        lock(false);
      }
    });
    actions.appendChild(copy);
    editor.appendChild(body);
    editor.appendChild(source);
    editor.appendChild(actions);
    if (kind === 'moushi') editor.appendChild(pnd('div', 'edit-note', 'コピーして、PC の Reports「📝 申し送りドラフト」に貼って承認してください（スマホには貼る場所がありません）'));   // 🆕s62 監査 M-5：行き先を正直に
    part.appendChild(generate);
    part.appendChild(editor);
    part.appendChild(result);
    root.appendChild(part);
  });
  return root;
}

/* ==== 📝b173／s68（2026-10-16 松原指示）初診・申し送り空欄（今日以降）＝一覧→直す→送信（SF へ）。
 *   🆕b174／s69（2026-10-17 松原指示）：🤖自動生成を撤去→行ごとの開閉（▾）→承認待ちの下書き（{api:'moushiOpen'}＝Gemini を呼ばない・無ければ空の型）→「承認（SF送信）」。
 *   PC の「診療チームへの申し送り」上部と同じ実体（{api:'moushiBlank'}／{api:'moushiOpen'}／{api:'moushiSend'}）。
 *   🔴書きかけ（中身のある textarea）があるときは読み直さない。送信は確認つき・1回だけ（押している間と送れた後は押せない）。
 *   🔴送れたときは、その行を一覧から消す（鏡は次の更新で追いつく）。r2：すでに書かれていた（filled）ときは本文を残して送信だけ止める。
 *   🔴r2：直した本文があるときの🤖押し直しは確認してから／承認待ちの下書きを出したときは、その ts（pendTs）を送信に添える。 */
function msbWriting(host) {
  return [...host.querySelectorAll('textarea')].filter(t => {   // 🩺s95 監査の直し（critical）：机が自動で開いた紙で、出した本文のまま（何も打っていない）は書きかけに数えない／送れずに読み直す紙（gone）も数えない
    const cd = t.closest ? t.closest('.pcard') : null;
    return !(cd && cd.dataset && (cd.dataset.gone === '1' || (cd.dataset.auto === '1' && t.value === t.defaultValue)));
  }).some(t => String(t.value || '').trim() || (t.parentNode && t.parentNode.style && t.parentNode.style.display !== 'none'));   // 🛠s93 監査の直し：開いている行（空の作成中の欄も）は書きかけ
}
/* 🛠s93（b222・設計 第1弾 B2）：作成中の文＝サーバが組んだ部品（making の m1＋経過分＋m2）。受付から15分を超えたら late（通知センターの案内）に変える＝追いかけも止める（PC の mkc と同じ） */
function msbMkMsg(m) {
  const a = Date.now() - (+(m && m.since) || 0);
  return a > 900000 ? String((m && m.late) || '') : String((m && m.m1) || '') + Math.max(0, Math.floor(a / 60000)) + String((m && m.m2) || '');
}
async function msbLoad(force) {
  const host = $('msbHost');
  if (!host) return;
  if (msbWriting(host)) return;
  if (PTOK4 !== false) { await ptLoad4(host, force); if (PTOK4 !== false) return; }   // 🧰s95：机（ptDesk）が在るサーバでは机。無いサーバ（b226 まで）は下の今までの一覧
  if (force || !host.firstChild) host.replaceChildren(pnd('div', 'muted', '📝 初診・申し送り空欄を読込中…'));
  try {
    const r = await api({ api: 'moushiBlank' });
    if (msbWriting(host)) return;
    host.replaceChildren(msbCard(r));
  } catch (e) {
    if (msbWriting(host)) return;
    host.replaceChildren(pnd('div', 'muted', '📝 初診・申し送り空欄を読み込めませんでした：' + e.message));
  }
}
/* ════════ 🧰s95（PC の患者様ページ b228 と同じ1往復）申し送りの「机」 ════════
 *   口＝{api:'ptDesk'}（これから初診の方を受診が近い順・いまの段・承認待ちの下書きごと＝近い14名まで）。登録のあとの追いかけ＝{api:'ptLine'}（外部通信0）。
 *   開く・直す・再生成・承認は今までの行（msbRow）をそのまま使う＝判定を2つ作らない。下書きが載っている方は開くのに往復0。承認は1手＋確認・確認のあとは返事を待たずに次の方へ（送るのは1件ずつ順番）。
 *   🔒お名前と本文は画面のメモリ（PTD4）だけ＝端末の保存領域に置かない。口を知らないサーバ（unknown_api）なら PTOK4=false で今までの一覧へ。 */
let PTD4 = null, PTOK4 = null, PTP4 = 0, PTT4 = 0, MSQ4 = Promise.resolve();
const PTL4 = { wait: ['受付', ''], move: ['転記中', ''], make: ['作成中', ''], reg: ['下書きなし', ''], hold: ['確かめが要ります', 'ng'], pend: ['承認待ち', 'go'], send: ['送信中…', 'go'], done: ['承認済み', 'ok'], none: ['未登録', 'go'], stop: ['止まりました', 'ng'] };
function msq4(fn) { const p = MSQ4.then(fn, fn); MSQ4 = p.catch(() => {}); return p; }   // 申し送りの送信は1件ずつ順番に（サーバが1件ずつしか書けない）
function ptSt4(o) { return o && o.ok && !o.none ? 'pend' : o && o.making ? 'make' : o && o.ok ? 'reg' : 'hold'; }
/* 🩺s95 監査の直し（minor）：書きかけの紙がある間に届いた机は PTD4.nx に置くだけ（画面につながっている PTD4 を差し替えない＝次の方へ・人数・追いかけが止まらない）。
 *   紙を閉じた・↻・開き直したときに ptNx4 で描く。この画面で登録したばかりの方・送れなかった印（pv）・送った本文（sent）は引き継ぐ */
function ptMerge4(r) {
  const old = {}; ((PTD4 && PTD4.rows) || []).forEach(x => { old[x.id] = x; });
  r.rows = (r.rows || []).map(x => { const o = old[x.id]; if (!o) return x; if (o.q && o.q.me && x.st === 'none') return o; if (o.pv && !x.pv) x.pv = o.pv; if (o.sent && !x.sent) x.sent = o.sent; return x; });   // この画面で登録したばかりの方は、鏡が追いつくまで受付のまま
  return r;
}
function ptNx4(host) {
  if (!PTD4 || !PTD4.nx || !host || msbWriting(host)) return false;
  const r = PTD4.nx; PTD4.nx = null; PTD4 = ptMerge4(r);
  host.replaceChildren(ptCard4(r));
  return true;
}
async function ptLoad4(host, force) {
  if (PTD4 && PTD4.nx && ptNx4(host)) { if (!force) return; }
  else if (PTD4 && !host.querySelector('.ptd4')) host.replaceChildren(ptCard4(PTD4));   // 前に読んだ物を0秒で
  if (!PTD4 && (!PTP4 || !host.firstChild)) host.replaceChildren(pnd('div', 'muted', '📝 申し送りの机を読込中…'));   // 裏の先読み（ptPre4）の最中に開いたときも、押した瞬間に出す
  if (PTP4 || (!force && PTD4 && Date.now() - Math.max(PTD4.t || 0, (PTD4.nx && PTD4.nx.t) || 0) < 60000)) return;
  PTP4 = 1;
  try {
    const r = await api({ api: 'ptDesk' }, { quiet: 1 });
    if (!r || !Array.isArray(r.rows)) { PTOK4 = false; return; }   // 机の形で返ってこない（机を知らないサーバ・古い返事）＝今までの一覧で出す
    PTOK4 = true;
    r.t = Date.now();
    if (PTD4 && msbWriting(host)) { PTD4.nx = r; return; }   // 書きかけ・開いている行があるときは描き直さない（紙を閉じたとき・↻ で新しい机）
    PTD4 = ptMerge4(r);
    host.replaceChildren(ptCard4(r));
  } catch (e) {
    if (e && e.unknownApi) { PTOK4 = false; return; }
    if (msbWriting(host)) return;
    if (PTD4) showErr('申し送りの机を読み直せませんでした：' + e.message);
    else host.replaceChildren(pnd('div', 'muted', '📝 申し送りの机を読み込めませんでした：' + e.message + '（患者様タブを開き直すと読み直します）'));
  } finally { PTP4 = 0; }
}
/* 🧰s95 患者様タブを押す前に、机を裏で1回だけ読んでおく（読むだけ・画面のメモリだけ＝端末に置かない・操作に数えない）。ホームが出て手が空いたあと、この画面の間に1回（scPre4Go）。
 *   読んでいる最中にタブが開いていたら、届いたときにそこへ描く。読めなかったときに開いて待っていたら、ふつうの道（msbLoad）で読み直す */
async function ptPre4() {
  if (PTD4 || PTP4 || PTOK4 === false) return;
  PTP4 = 1;
  try {
    const r = await api({ api: 'ptDesk' }, { quiet: 1, pre: 1 });
    if (r && Array.isArray(r.rows)) { PTOK4 = true; r.t = Date.now(); PTD4 = r; }
  } catch (e) { if (e && e.unknownApi) PTOK4 = false; }
  PTP4 = 0;
  const host = $('msbHost'); if (!host || !host.firstChild) return;
  if (PTD4) host.replaceChildren(ptCard4(PTD4)); else msbLoad();
}
function ptCnt4(rows) { const c = { pend: 0, soon: 0, none: 0, cut: 0 }; rows.forEach(x => { const h = x.st === 'hold' && x.cut; if (x.st === 'pend' || h) { c.pend++; if (h) c.cut++; if (x.gap < 2) c.soon++; } if (x.st === 'none') c.none++; }); return c; }   // 🩺s95 監査の直し：10件で切れて開けない方（hold＋cut）も承認待ちに数える（PC b228 の ptN・サーバの cpPtCnt_ と同じ）
function ptPill4(x) {   // 🩺s95：送れなかった方は「送れませんでした」・作成中が15分を超えたら「時間がかかっています」（PC b228 の ptRow と同じ言葉）
  const lt = x.st === 'make' && x.q && Date.now() - x.q.ts > 9e5, L = x.pv ? ['送れませんでした', 'ng'] : lt ? ['時間がかかっています', 'ng'] : (PTL4[x.st] || ['—', '']);
  return pnd('span', 'ppill pt4' + (L[1] ? ' ' + L[1] : ''), L[0] + (x.st === 'make' && x.q && !lt && !x.pv ? ' ' + Math.max(0, Math.floor((Date.now() - x.q.ts) / 60000)) + '分' : ''));
}
function ptCard4(r) {
  const c = pnd('div', 'psec ptd4'), rows = r.rows || [];
  const h = pnd('div', 'psh', '📝 申し送りの机'), cnt = pnd('span', 'plc');
  const setCnt = () => { const k = ptCnt4(rows), s = [k.cut ? 'うち' + k.cut + '名は通知センターから' : '', k.soon ? '今日・明日 ' + k.soon + '名' : ''].filter(Boolean).join('・'); cnt.textContent = '　承認待ち ' + k.pend + '名' + (s ? '（' + s + '）' : '') + (k.none ? '・未登録 ' + k.none + '名' : '') + '　' + (r.at || ''); };
  r.cnt4 = setCnt; setCnt(); h.appendChild(cnt);
  const rb = pnd('button', 'pmini', '↻'); rb.type = 'button'; rb.setAttribute('aria-label', '取り直す');
  rb.addEventListener('click', ev => { ev.stopPropagation(); const host = $('msbHost'); if (host && msbWriting(host)) { cnt.textContent = '　書きかけ・開いている方があるので読み直していません（閉じたあとで）'; return; } msbLoad(true); });
  h.appendChild(rb);
  const chev = pnd('span', 'accv', '▾'); h.appendChild(chev);
  h.style.cursor = 'pointer'; h.setAttribute('role', 'button'); h.tabIndex = 0;
  let open = msbOpenGet();
  const paint = () => { Array.from(c.children).forEach(ch => { if (ch !== h && ch.style) ch.style.display = open ? '' : 'none'; }); chev.style.transform = open ? 'none' : 'rotate(-90deg)'; h.setAttribute('aria-expanded', open ? 'true' : 'false'); };
  const tgl = () => { open = !open; msbOpenSet(open); paint(); };
  h.addEventListener('click', tgl);
  h.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); tgl(); } });
  c.appendChild(h);
  if (r.msg) c.appendChild(pnd('div', 'muted', r.msg));
  if (!rows.length) c.appendChild(pnd('div', 'muted', 'これから初診の方はいません'));
  let d0 = '';
  rows.forEach(x => { x.t0 = x.t0 || r.t || Date.now(); if (x.day !== d0) { d0 = x.day; c.appendChild(pnd('div', 'ptday4', d0 || '—')); } c.appendChild(ptRow4(x)); });   // t0＝この方の下書き（x.o）を読んだ時刻（60秒より古ければ開くときに読み直す）
  paint();
  const f = rows.filter(x => x.st === 'pend' && x.o && x.o.ok && x.el && x.el.open4)[0];
  if (f) f.el.open4();   // いちばん近い承認待ちの方の紙を開いておく（下書きは届いている＝往復0）
  ptTick4();
  return c;
}
function ptRow4(x) {
  let c;
  const v = /^(pend|make|reg|hold|send)$/.test(x.st) || (x.st === 'stop' && x.o && x.o.ok && !x.o.none);
  if (v) c = msbRow({ id: x.id, name: x.name, first: x.time || '—', salon: x.salon, kubun: x.kubun }, (t) => ptGone4(x, t), x.o && x.o.ok ? x.o : null, {
    next: () => ptNext4(x),
    fresh: () => !!(x.o && x.t0 && Date.now() - x.t0 < 60000),   // 🩺s95 監査の直し（critical）：机で届いた下書きは60秒以内だけ使う（古ければ開くときに読み直す）
    pv: x.pv || null,
    fail: (m, vb) => { x.pv = [m, vb]; const h4 = c.querySelector('h4 .pt4'); if (h4) h4.replaceWith(ptPill4(x)); },   // 送れなかった＝札を「送れませんでした」に（送ろうとした文は画面のメモリだけ）
    clr: () => { if (!x.pv) return; x.pv = 0; const h4 = c.querySelector('h4 .pt4'); if (h4) h4.replaceWith(ptPill4(x)); },
    gone: () => { x.o = null; x.t0 = 0; ptSet4(x, 'hold'); const host = $('msbHost'); if (host) msbLoad(true); },   // ほかで承認・外した（gone）＝行を確かめが要りますにして机を読み直す
    shut: () => { const host = $('msbHost'); if (host) setTimeout(() => ptNx4(host), 0); }   // 紙を閉じた＝書きかけの間に届いた机（PTD4.nx）があれば描く
  });
  else {
    c = pnd('div', 'pcard');
    const hh = pnd('h4'); hh.appendChild(document.createTextNode((x.time || '—') + '　' + (x.name || '')));
    if (x.kubun) hh.appendChild(pnd('span', 'ppill' + (x.kubun === 'PJT' ? ' ok' : ''), x.kubun));
    c.appendChild(hh);
    if (x.salon) c.appendChild(pnd('div', 'pmeta', '紹介元 ' + x.salon));
  }
  const h4 = c.querySelector('h4'); if (h4) h4.appendChild(ptPill4(x));
  const nt = (m, bad) => { const d = pnd('div', 'edit-note' + (bad ? ' ptng4' : ''), m); d.style.whiteSpace = 'pre-line'; c.appendChild(d); };
  if (x.st === 'wait' || x.st === 'move') nt('受付 ' + ((x.q && x.q.at) || '') + '　分析シートへ転記しています（ふつうは1分以内）。終わると、申し送りの下書きづくりへ自動で進みます');
  else if (x.st === 'stop') nt('🔴 ' + ((x.q && x.q.at) || '') + ' の登録が止まりました：' + ((x.q && x.q.why) || '理由が記録されていません') + (x.reg ? '\n下の欄からやり直せます' : ''), true);
  else if (x.st === 'done') {   // 🩺s95（PC b228 と同じ）：送った本文（sent・Salesforce の写しが追いつくまではサーバの控え）を出す。どちらも無いときはサーバの1行（nb）
    if (x.sent) {   // 📱s96：済んだ方の長い本文で承認待ちの方が下へ押されないように、たたんでおく
      nt('承認済みです（Salesforce に送ってあります）');
      const dt = pnd('details'), bd = pnd('div', 'edit-note', String(x.sent)); bd.style.whiteSpace = 'pre-line';
      dt.appendChild(pnd('summary', 'muted', '送った本文を見る')); dt.appendChild(bd); c.appendChild(dt);
    }
    else nt(x.nb ? String(x.nb) : '承認済みです（Salesforce に送ってあります）');
  }
  else if (x.st === 'hold' && x.o && !x.o.ok && x.o.msg) nt(String(x.o.msg), true);
  if (!v && x.pv) { nt(String(x.pv[0] || ''), true); nt(String(x.pv[1] || '')); }   // 送れなかった方の理由と送ろうとした文（紙の無い行でも消さない）
  if (x.reg && !/^(wait|move|done|send)$/.test(x.st)) c.appendChild(regBox(x.reg, Object.assign({ noDraft: true }, (x.reg.sex === undefined && x.reg.sfp) ? { peek: () => api({ api: 'cvPeek', url: x.reg.sfp }) } : {})));
  x.el = c; c.dataset.pt = String(x.id || '').slice(0, 15);
  return c;
}
/* 段が変わった＝その方の行だけを作り直す（開閉の状態は引き継ぐ）・数を直す */
function ptSet4(x, st) {
  x.st = st;
  const old = x.el; if (!old || !old.isConnected) return;
  const nw = ptRow4(x); nw.style.display = old.style.display; old.replaceWith(nw);
  if (PTD4 && PTD4.cnt4) PTD4.cnt4();
  ptTick4();
}
function ptGone4(x, t) { x.st = 'done'; x.o = null; x.cut = 0; x.pv = 0; if (t) x.sent = String(t); if (PTD4 && PTD4.cnt4) PTD4.cnt4(); }   // 🩺s95：送った本文は画面のメモリにだけ（次の机で写しが追いつくまで使う）
/* 承認の確認のあと＝返事を待たずに、次の承認待ちの方（下書きが届いている方）を開いてそこへ */
function ptNext4(x) {
  if (!PTD4) return;
  const L = PTD4.rows, i = L.indexOf(x), nx = L.slice(i + 1).concat(L.slice(0, Math.max(0, i))).filter(y => y !== x && y.st === 'pend' && y.el && y.el.isConnected && y.el.open4)[0];
  if (!nx) return;
  nx.el.open4();
  try { nx.el.scrollIntoView({ block: 'start', behavior: 'instant' }); } catch (e) {}
}
/* 登録したあとの追いかけ＝転記中は8秒ごと（ptLine・外部通信0）・作成中は20秒ごと（moushiRegenPeek の mk:＝外部通信0・開いている行はその行が追う）。受付から20分で止める */
function ptTick4() {
  clearTimeout(PTT4);
  if (!PTD4) return;
  const L = PTD4.rows.filter(x => /^(wait|move|make)$/.test(x.st) && x.q && Date.now() - x.q.ts < 12e5 && x.el && x.el.isConnected);
  if (!L.length) return;
  PTT4 = setTimeout(() => {
    if (!document.hidden) L.forEach(x => {
      if (x.op || !x.el.isConnected) return;
      if (x.st === 'make') {
        const ta = x.el.querySelector('textarea'); if ((ta && ta.parentNode && ta.parentNode.style.display !== 'none') || !(x.o && x.o.making)) return;
        x.op = 1;
        api({ api: 'moushiRegenPeek', qts: String(x.o.making.since), pendTs: 'mk:' + x.id }, { quiet: 1, pre: 1 }).then(o => { x.op = 0; if (o && !o.wait) { x.o = o; x.t0 = Date.now(); ptSet4(x, ptSt4(o)); } }).catch(() => { x.op = 0; });
        return;
      }
      x.op = 1;
      api({ api: 'ptLine', id: x.id }, { quiet: 1, pre: 1 }).then(r => {
        x.op = 0; const q = r && r.q; if (!q || q.ts < x.q.ts - 6e4) return; q.me = x.q.me; x.q = q;
        if (q.st === 'ok') { x.op = 1; api({ api: 'moushiOpen', id: x.id }, { quiet: 1, pre: 1 }).then(o => { x.op = 0; x.o = o; x.t0 = Date.now(); ptSet4(x, ptSt4(o)); }).catch(e => { x.op = 0; x.o = { ok: false, msg: e.message }; ptSet4(x, 'hold'); }); }
        else if (q.st === 'stop') { x.reg = x.reg || x.rg; ptSet4(x, 'stop'); }
        else if (q.st && q.st !== x.st) ptSet4(x, q.st);
      }).catch(() => { x.op = 0; });
    });
    ptTick4();
  }, PTD4.rows.some(x => /^(wait|move)$/.test(x.st)) ? 8000 : 20000);
}
/* 登録（{api:'shokai'}）が受け付けられた＝机にその方が居れば「受付」にして追いかける（どこから登録しても同じ） */
function ptReg4(sfp) {
  const i15 = (String(sfp || '').match(/001[A-Za-z0-9]{12}/) || [''])[0]; if (!i15 || !PTD4) return;
  const x = PTD4.rows.filter(y => String(y.id || '').slice(0, 15) === i15)[0]; if (!x) return;
  x.q = { st: 'wait', ts: Date.now(), at: new Date(Date.now() + 324e5).toISOString().slice(11, 16), me: 1 };
  x.rg = x.reg; x.reg = x.rb = x.o = null;
  ptSet4(x, 'wait');
}
/* 🆕b179／s71（2026-10-22 松原さん）：承認待ちリストを開閉式に（見出しに件数・既定閉・その端末で覚える localStorage 'cpAcc_msbPwa'）。
 *   行（.pcard）はカードの直下のまま＝見出し以外の子を隠すだけ（書きかけの textarea も消えない）。▾は既存の .accv（閉じているときは -90°）。 */
function msbOpenGet() { try { return localStorage.getItem('cpAcc_msbPwa') === '1'; } catch (e) { return false; } }
function msbOpenSet(v) { try { localStorage.setItem('cpAcc_msbPwa', v ? '1' : '0'); } catch (e) {} }
function msbCard(r) {
  const c = pnd('div', 'psec');
  const rows = (r && r.rows) || [];
  const h = pnd('div', 'psh', '📝 承認待ちリスト（初診・申し送り空欄＝承認待ちの下書き）');
  const cnt = pnd('span', 'plc');
  const setCnt = () => { cnt.textContent = '　' + rows.length + '名　' + ((r && r.at) || ''); };
  setCnt();
  h.appendChild(cnt);
  const rb = pnd('button', 'pmini', '↻');
  rb.type = 'button';
  rb.setAttribute('aria-label', '取り直す');
  rb.addEventListener('click', (ev) => {
    if (ev && ev.stopPropagation) ev.stopPropagation();   // 🆕s71：↻ で開閉しない
    const host = $('msbHost');
    if (host && msbWriting(host)) { cnt.textContent = '　書きかけがあるので読み直していません（「やめる」のあとで）'; return; }
    msbLoad(true);
  });
  h.appendChild(rb);
  const chev = pnd('span', 'accv', '▾');
  h.appendChild(chev);
  h.style.cursor = 'pointer';
  h.setAttribute('role', 'button');
  h.tabIndex = 0;
  let open = msbOpenGet();
  const paint = () => {
    Array.from(c.children).forEach(ch => { if (ch !== h && ch.style) ch.style.display = open ? '' : 'none'; });
    chev.style.transform = open ? 'none' : 'rotate(-90deg)';
    h.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  const tgl = () => { open = !open; msbOpenSet(open); paint(); };
  h.addEventListener('click', tgl);
  h.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); tgl(); } });
  c.appendChild(h);
  if (r && r.msg) c.appendChild(pnd('div', 'muted', r.msg));
  if (!rows.length) { c.appendChild(pnd('div', 'muted', '申し送りが空欄の初診の方はいません')); paint(); return c; }
  rows.slice().forEach(x => c.appendChild(msbRow(x, () => {
    const i = rows.indexOf(x);
    if (i >= 0) rows.splice(i, 1);
    setCnt();
  })));
  paint();
  return c;
}
function msbRow(x, onGone, pre, hk) {   // 🧰s95：pre＝机で先に届いた下書き（開くのに往復0）／hk.next＝承認の確認のあと次の方へ
  const c = pnd('div', 'pcard');
  const hh = pnd('h4');
  hh.appendChild(document.createTextNode((x.first || '—') + '　' + (x.name || '')));
  if (x.kubun) hh.appendChild(pnd('span', 'ppill' + (x.kubun === 'PJT' ? ' ok' : ''), x.kubun));
  if (x.pending) hh.appendChild(pnd('span', 'ppill', '承認待ちあり'));
  c.appendChild(hh);
  if (x.salon) c.appendChild(pnd('div', 'pmeta', '紹介元 ' + x.salon));
  /* 🆕s69：開閉＝既存の ▾（.accv・閉じているときは -90°＝t */
  const tg = pnd('button', 'pmini hit44', '申し送りを開く ');
  tg.type = 'button';
  tg.setAttribute('aria-expanded', 'false');
  const chev = pnd('span', 'accv', '▾');
  chev.style.transform = 'rotate(-90deg)';
  tg.appendChild(chev);
  const ed = pnd('div', 'edit-form');
  ed.style.display = 'none';
  const body = pnd('textarea');
  body.rows = 10;
  body.setAttribute('aria-label', '申し送り from 法人営業');
  const note = pnd('div', 'edit-note');
  const acts = pnd('div', 'edit-actions');
  const send = pnd('button', 'btn btn-primary', '承認（SF送信）');
  send.type = 'button';
  const res = pnd('div', 'result');
  res.setAttribute('role', 'status');
  /* made＝出した下書き（直したかの判定）／pendTs＝承認待ちの下書き */
  let busy = false, done = false, made = '', pendTs = '', pre0 = pre && pre.ok ? pre : null;
  /* 🩺s95（b228 監査の直し 1・決まり 17 に追いつく）：dh0＝見せた下書きの指紋（送るときに返す＝サーバが今の下書きと照らす・清書が入ったら空）／gk0＝根拠の確かめがまだの1行（承認の確認の頭）／
   *   wnBox＝⚠ の入った注記（本文のすぐ上に赤で）／pvBox＝送れなかった理由と送ろうとした文（画面のメモリだけ）／auto＝机が自動で開いた紙（何も打っていない間は書きかけに数えない） */
  let dh0 = '', gk0 = '', autoNx = false;
  const DS = c.dataset || {};   // 印（auto＝机が開いた・gone＝送れずに止まった）
  const unAuto = () => { if (DS.auto) delete DS.auto; };
  c.addEventListener('input', unAuto);
  c.addEventListener('change', unAuto);
  const wnBox = pnd('div', 'edit-note ptng4'); wnBox.style.whiteSpace = 'pre-line'; wnBox.style.display = 'none';
  const pvBox = pnd('div', 'edit-note'); pvBox.style.whiteSpace = 'pre-line'; pvBox.style.display = 'none';
  const pvSet = (pv) => { pvBox.textContent = ''; if (!pv) { pvBox.style.display = 'none'; return; } const m = pnd('div', 'ptng4', String(pv[0] || '')); pvBox.appendChild(m); if (pv[1]) pvBox.appendChild(pnd('div', '', String(pv[1]))); pvBox.style.display = ''; };
  pvSet(hk && hk.pv);
  /* 🖋s81（b191・申し送り README §3-8）：plOn のときだけ清書を20秒おき・最長+4分追いかける（直していたら差し替えずに聞く・fail は止める・skip は本文そのまま） */
  let plOn = false, plSt = '', plTk = 0;
  /* 🛠s93（b222・設計 第1弾 B1〜B3）：mk＝作成中（サーバの making）／tpl＝下書きの無い行の空の型（サーバの tpl・空の編集欄を押したときだけ入れる＝手で書く道）。
   *   作成中と下書きの無い行は、空の型を本文に置かない（編集欄は空・案内はサーバの ph・空の型は押す／キーを打ったときだけ・作成中は入れない＝受付から15分を超えたらサーバが tpl を戻す）。承認は 下書きが無い（作成中も）ときは本文が出したまま＝空か空の型のまま の間 押せない
   *   （送るボタンの無効化＋押しても送らない・作成中は読み取り専用） */
  let mk = null, tpl = '', mkNo = null;   // 🧭s94 D3：mkNo＝作成中で再生成を断られた印（受付の時刻）。tpl は消さない＝断られた後も欄が空なら押す・キーで空の型が入る
  const blk = () => (!pendTs && body.value === made) || !!(mk && !tpl) || !!(mkNo && Date.now() - (+mkNo.since || 0) <= 900000);   // 作成中（15分以内）は書いた本文があっても送らない（再生成を断られて本文を残したとき）
  const sendUp = () => { if (!done) send.disabled = busy || blk(); };
  body.addEventListener('input', sendUp);
  const tplIn = () => { if (tpl && !body.value && !body.readOnly) { body.value = made = tpl; sendUp(); } };   // 監査の直し：focus では入れない＝開いた直後の本文は必ず空
  body.addEventListener('pointerdown', tplIn);
  body.addEventListener('keydown', tplIn);
  body.addEventListener('paste', tplIn);   // 🛠s93 再監査 L：貼り付けでも型が入る（focus・input・変換では入れない）。🧭s94 D2：ドロップは合図から外した（落とした中身が見出しの前に入りうる）
  const PLW = { wait: '清書待ち', done: '清書済み', fail: '清書できず', none: '清書なし（素材なし）' };   // 🧩s92（b221）：none＝登録に素材が無く書けることが無かった（失敗ではない・追いかけない）
  const plTag = pnd('span', 'ppill', ''); plTag.style.display = 'none';
  const plSet = (v) => { plSt = PLW[v] ? v : ''; plTag.textContent = PLW[plSt] || ''; plTag.style.display = plSt ? '' : 'none'; };
  const plBox = pnd('div', 'edit-note'); plBox.style.display = 'none'; plBox.setAttribute('role', 'status');
  note.style.whiteSpace = 'pre-line';
  /* 🔁s79（b188・2026-11-09 松原指示）＝「修正（再生成）」。押す→受付（moushiRegen・裏で完了）→10秒おきに結果を見る（moushiRegenPeek＝UrlFetch 0・最長4分）。
   *   作り直しを待つ間は 編集欄を読み取り専用・承認を押せない。新しい下書きが来たら編集欄と made を差し替える（pendTs が同じときだけ）。
   *   「↩ 前の下書きに戻す」は画面の中だけ（通知シートは新しいまま・前の本文は rv_queue の result に控え）。Salesforce には書かない。 */
  const rgBtn = pnd('button', 'btn', '修正（再生成）');
  rgBtn.type = 'button';
  rgBtn.style.display = 'none';
  const rgBack = pnd('button', 'btn', '↩ 前の下書きに戻す');
  rgBack.type = 'button';
  rgBack.style.display = 'none';
  const rgNo = pnd('div', 'edit-note');
  const rgBox = pnd('div', 'edit-form');
  rgBox.style.display = 'none';
  const rgHint = pnd('input');
  rgHint.type = 'text';
  rgHint.maxLength = 200;
  rgHint.placeholder = '直してほしいこと（空欄でもOK・200字まで）';
  rgHint.setAttribute('aria-label', '直してほしいこと（空欄でもOK・200字まで）');
  const rgGo = pnd('button', 'btn btn-primary', '再生成する');
  rgGo.type = 'button';
  rgBox.appendChild(rgHint);
  /* 📎s88（b204・2026-12-06 松原指示①）＝小窓に「素材を足す」（Plaud の共有URL・トーク履歴の .txt）。エンジンが対応（r.regenAdd）のときだけ出す。
   *   添付は1件ずつ取り消せる・合計6MBまで。足した素材は次の再生成にも引き継ぐ（外すときは印）。新しい下書きが来たら欄を空に戻す。PC 版 b204 と同じ作法。 */
  const rgAdd = pnd('div');
  rgAdd.style.display = 'none';
  const rgPl = pnd('input');
  rgPl.type = 'text';
  rgPl.maxLength = 1300;
  rgPl.placeholder = 'Plaud の共有URL（空欄でもOK・3本まで）';
  rgPl.setAttribute('aria-label', '足す Plaud の共有URL');
  const rgFile = pnd('input');
  rgFile.type = 'file';
  rgFile.accept = '.txt,text/plain';
  rgFile.multiple = true;
  rgFile.setAttribute('aria-label', '足すトーク履歴の .txt');
  const rgFiles = pnd('div');
  const rgClrL = pnd('label', 'edit-note');
  const rgClr = pnd('input');
  rgClr.type = 'checkbox';
  rgClr.style.cssText = 'width:auto;margin:0 6px 0 0';
  rgClrL.appendChild(rgClr);
  rgClrL.appendChild(document.createTextNode('前に足した素材を外す（今回足す分だけにする）'));
  let rgFs = [];
  const rgDraw = () => {
    rgFiles.textContent = '';
    rgFs.forEach((f, i) => {
      const d = pnd('div', 'edit-note', '📎 ' + f.name + '　');
      const xb = pnd('button', 'btn', '取消');
      xb.type = 'button';
      xb.addEventListener('click', () => { if (busy) return; rgFs.splice(i, 1); rgDraw(); });
      d.appendChild(xb);
      rgFiles.appendChild(d);
      rgFiles.appendChild(rlChips(f, '_r'));   // 🧭s94 B1：この添付の相手
    });
    if (rgFs.length) rgFiles.appendChild(pnd('div', 'edit-note', RL_N));
  };
  rgFile.addEventListener('change', () => {
    if (!busy) Array.prototype.slice.call(rgFile.files || []).forEach(f => { if (rgFs.length < 5) rgFs.push(f); });
    rgFile.value = '';
    rgDraw();
  });
  rgAdd.appendChild(pnd('div', 'edit-note', '📎 素材を足す（Plaud の共有URL・LINE のトーク履歴 .txt）＝登録時の素材に足して作り直します。足した素材は、この方の次の再生成でも使います'));
  rgAdd.appendChild(rgPl);
  const rgPlR = pnd('div');   // 🧭s94 B1：録音ごとの相手
  let rgPM = {};
  rgPl.addEventListener('input', () => rlPlaud(rgPlR, rgPl.value, rgPM));
  rgAdd.appendChild(rgPlR);
  rgAdd.appendChild(rgFile);
  rgAdd.appendChild(rgFiles);
  rgAdd.appendChild(rgClrL);
  rgBox.appendChild(rgAdd);
  rgBox.appendChild(rgGo);
  let rgPrev = null, rgNew = false;
  const status =(t, ng) => { res.className = 'result' + (ng ? ' ng' : ''); res.textContent = t; };
  const gone = (ms, t) => setTimeout(() => { if (c.parentNode) c.parentNode.removeChild(c); onGone(t); }, ms);
  const shut = () => { plTk++; mk = null; tpl = ''; mkNo = null; body.readOnly = false; plSet(''); plBox.style.display = 'none'; body.value = made = pendTs = ''; body.defaultValue = ''; dh0 = gk0 = ''; wnBox.style.display = 'none'; unAuto(); ed.style.display = 'none'; chev.style.transform = 'rotate(-90deg)'; tg.setAttribute('aria-expanded', 'false'); status('', false); if (hk && hk.shut) hk.shut(); };
  tg.addEventListener('click', async () => {
    if (busy || done) return;
    const au = autoNx; autoNx = false;   // 机が開いた（open4）か、手で開いたか
    if (ed.style.display !== 'none') {
      if (body.value.trim() && body.value !== made && !window.confirm('直した本文を捨てて閉じますか？')) return;
      shut();
      return;
    }
    busy = true;
    tg.disabled = true;
    if (au) DS.auto = '1'; else unAuto();
    status('読込中…', false);
    try {
      const p0 = pre0 && (!hk || !hk.fresh || hk.fresh()) ? pre0 : null;   // 🩺s95 監査の直し（critical）：机で届いた下書きは60秒以内だけ（古ければ読み直す＝PC で作り直した文を出す）
      const r = p0 || await api({ api: 'moushiOpen', id: x.id });   // 🧰s95：机で届いている下書きは往復0（1回だけ・閉じて開き直すと読み直す）
      pre0 = null;
      mkShow(r);   // 🛠s93（b222）：本文・作成中・空欄の案内・再生成まわり（PC の msbOpen と同じ決まり）
      ed.style.display = '';
      chev.style.transform = '';
      tg.setAttribute('aria-expanded', 'true');
      status('', false);
      if (mk && !tpl) mkGo();
    } catch (e) {
      status(e.message, true);
    } finally {
      busy = false;
      tg.disabled = done;
      sendUp();
    }
  });
  send.addEventListener('click', async () => {
    if (busy || done) return;
    if (blk()) { sendUp(); return; }   // 🛠s93（b222）：作成中・空の型のままは送らない（押せない状態の二重の守り）
    const text = body.value.trim();
    if (!text) { body.focus(); return; }
    if (plSt === 'wait' && !window.confirm('清書待ちです。今の本文（AI の聞き取りの文）で送りますか')) return;
    if (!window.confirm(gk0 + '「' + (x.name || '') + '」様の申し送りを Salesforce へ送ります。よろしいですか？\n（送ると申し送りシート・診療チームに出ます。ここからは取り消せません）')) return;   // 🩺s95：根拠の確かめがまだの方は頭に1行（止めはしない・PC と同じ）
    unAuto(); pvSet(null); if (hk && hk.clr) hk.clr();
    busy = true;
    send.disabled = true;
    tg.disabled = true;
    status('送信中…', false);
    if (hk && hk.next) try { hk.next(); } catch (eN) {}   // 🧰s95：返事を待たずに次の方へ（送るのは1件ずつ順番）
    try {
      const r = await msq4(() => api({ api: 'moushiSend', id: x.id, text, pendTs, dh: dh0 }));   // 🩺s95：見せた下書きの指紋を返す（古い下書きならサーバが nd で止める）
      done = true;
      body.value = '';
      status(r.msg || '送りました', false);
      gone(1500, text);
    } catch (e) {
      /* 🔴b173 r2（監査 minor-3）：すでに書かれていた（filled）ときは承認だけ止め、直した本文は残す（行も消さない） */
      if (e.data && e.data.filled) { done = true; send.textContent = '送れません'; status(e.message, true); }
      else if (e.data && e.data.nd) {   // 🩺s95：下書きが新しくなっていた＝この方だけ読み直して新しい文を出す・送ろうとした文は下に残す（送っていない）
        const pv = [e.message, String(e.data.vb || '')]; pvSet(pv); if (hk && hk.fail) hk.fail(pv[0], pv[1]);
        status(e.message, true);
        try { const o = await api({ api: 'moushiOpen', id: x.id }); mkShow(o); unAuto(); } catch (eO) { status(e.message + '（読み直せませんでした：' + eO.message + '）', true); }
      } else if (e.data && e.data.gone) {   // 🩺s95：ほかで承認・外した・作り直した＝送らずに止まった。この紙は送れない・机を読み直す
        done = true; send.textContent = '送れません'; DS.gone = '1';
        const pv = [e.message, String(e.data.vb || '')]; pvSet(pv); status(e.message, true);
        if (hk && hk.fail) hk.fail(pv[0], pv[1]);
        if (hk && hk.gone) setTimeout(() => hk.gone(), 0);
      }
      else status(e.message, true);
    } finally {
      busy = false;
      if (!done) { send.disabled = false; tg.disabled = false; }
    }
  });
  const rgIdle = () => { busy = false; send.disabled = false; tg.disabled = false; body.readOnly = false; rgBtn.disabled = false; rgGo.disabled = false; rgGo.textContent = '再生成する'; sendUp(); };
  const rgBad = (m) => { rgIdle(); status(m, true); };
  const rgPoll = (q, pts, hold, dl) => setTimeout(async () => {
    if (!c.isConnected) return;
    let v;
    try { v = await api({ api: 'moushiRegenPeek', qts: q, pendTs: pts }); }
    catch (e) {
      if (Date.now() > dl) rgBad('打ち切りました（前の下書きのままです）：' + e.message);
      else rgPoll(q, pts, hold, dl);
      return;
    }
    if (!c.isConnected) return;
    if (v.wait) {
      if (Date.now() > dl) rgBad('4分待っても終わりませんでした。前の下書きのままです（裏で終わったときは、開き直すと新しい下書きが出ます）');
      else rgPoll(q, pts, hold, dl);
      return;
    }
    if (v.failed) { rgBad(String(v.msg || '再生成できませんでした（前の下書きのままです）')); return; }
    /* 新規作成（pts 空）のときは、新しい承認待ち 'Q'+受付番号 が返っ */
    const vp = String(v.pendTs || '');
    if (pts ? vp !== pts : vp !== 'Q' + q) { rgBad('下書きの番号が変わったので置き換えませんでした（取り違え防止）'); return; }
    rgIdle();
    if (!pts) { pendTs = vp; rgNew = false; rgNo.textContent = ''; }   // 承認（SF送信）はこの新しい下書きを外す
    rgPrev = hold;
    made = body.value = String(v.text || ''); body.defaultValue = made;
    dh0 = String(v.dh || ''); gk0 = String(v.gk || ''); wnBox.style.display = 'none';   // 🩺s95：作り直した下書きの指紋・根拠の確かめ（PC と同じく ⚠ の注記は畳む）
    note.textContent = String(v.msg || '');
    note.style.color = v.bad ? 'var(--warn)' : '';
    rgBack.style.display = '';
    rgBox.style.display = 'none';
    rgHint.value = '';
    rgPl.value = ''; rgFs = []; rgDraw(); rgClr.checked = false;   // 📎s88
    rgPM = {}; rgPlR.textContent = '';   // 🧭s94
    status('新しい下書きにしました', false);
    mk = null; tpl = ''; mkNo = null; sendUp();   // 🛠s93（b222）／🧭s94 D3：下書きに差し替わったら断られた印も外して判定し直す
    plSet(v.polish);
    if (plOn && v.polish === 'wait') plGo(q, pts, Date.now() + 240000);
  }, 10000);
  const plGo = (q, pts, dl) => { const tk = ++plTk; const f = () => setTimeout(async () => {
    if (tk !== plTk || done || !c.isConnected) return;
    let v = null;
    try { v = await api({ api: 'moushiRegenPeek', qts: q, pendTs: pts }); } catch (e) {}
    if (tk !== plTk || done || !c.isConnected) return;
    if (!v || v.wait || v.polish === 'wait') { if (Date.now() < dl) f(); return; }
    if (!v.done || String(v.pendTs || '') !== pendTs) return;   // 取り違え防止
    plSet(v.polish);
    if (v.polish === 'done') {
      const nt = String(v.text || ''), nm = String(v.msg || '');
      const put = (keep) => { if (!keep) body.value = nt; made = nt; if (!keep) body.defaultValue = nt; note.textContent = nm; plBox.style.display = 'none'; };
      dh0 = '';   // 🩺s95：清書が入った＝指紋は外す（PC と同じ・サーバの今の下書きは清書の文）
      if (body.value === made) { put(); status('清書が入りました', false); return; }
      plBox.textContent = '清書が入りました（今の手直しを残す／清書に差し替える）';
      const k1 = pnd('button', 'btn', '今の手直しを残す'), k2 = pnd('button', 'btn', '清書に差し替える'); k1.type = k2.type = 'button';
      k1.addEventListener('click', () => put(true)); k2.addEventListener('click', () => put(false));
      plBox.appendChild(k1); plBox.appendChild(k2); plBox.style.display = '';
    } else if (v.polish === 'fail' || v.polish === 'none') note.textContent = String(v.msg || '');   // 🧩s92（b221）：none も文だけ出して止める
  }, 20000); f(); };
  /* 🛠s93（b222・設計 第1弾 B1〜B3）：開いた結果（moushiOpen）を編集欄に出す。作成中（making）と下書きの無い行（none）は本文を空に・作成中は読み取り専用。追いかけで描き直すときも同じ */
  /* 🛠s93 監査の直し：開いた結果を編集欄と再生成まわりに当てる（開いたとき・追いかけで出来たとき・再生成を断られたとき＝作成中のときの表示を残さない）。
   *   作成中（受付から15分以内）はサーバが regen を0にする＝修正（再生成）・素材を足すは出ない。15分を超えたら（late）tpl と regen が戻る＝手で書ける */
  const mkShow = (r) => {
    mk = r.making || null; mkNo = null;
    tpl = r.none ? String(r.tpl || '') : '';
    made = body.value = r.none ? '' : String(r.text || ''); body.defaultValue = made;   // 出した本文は書きかけに数えない（新しい版の読み直しの判定 swDirty）
    dh0 = String(r.dh || ''); gk0 = String(r.gk || '');
    wnBox.textContent = String(r.wn || ''); wnBox.style.display = r.wn ? '' : 'none';   // 🩺s95（決まり 17）：⚠ の入った注記は本文のすぐ上に赤で
    body.readOnly = !!(mk && !tpl);
    body.placeholder = String(r.ph || '');
    pendTs = String(r.pendTs || '');
    plOn = !!r.plOn; plSet(r.pl);
    /* 🔁s79（b188）：エンジンが対応（r.regen）した、ボードで登 */
    rgBtn.style.display = r.regen ? '' : 'none';
    rgAdd.style.display = (r.regen && r.regenAdd) ? '' : 'none';   // 📎s88（b204）：素材を足す口はエンジンが対応したときだけ
    /* 🔁s80（b189）：承認待ちの下書きが無い行も、エンジンが対応（r. */
    rgNew = !!(r.regen && r.regenNew && !pendTs);
    rgNo.textContent = rgNew ? '下書きを新しく作ります' + (r.addHint ? '（' + String(r.addHint) + '）' : '') : String(r.regenNo || '');   // 🧩s92（b221）：エンジン b162 の addOnly のときだけ「足した素材だけで作れます」を押す前に見せる
    rgBox.style.display = 'none';
    rgBack.style.display = 'none';
    rgPrev = null;
    note.textContent = String(r.msg || '');
    note.style.color = r.bad ? 'var(--warn)' : '';
  };
  /* 🛠s93（b222・設計 第1弾 B2）：作成中の追いかけ＝清書の追いかけ（plGo）と同じ作り（plTk の番号＝同時に1本・画面を閉じたら止まる）。15秒おき・受付から15分で止める。
   *   走っている間は受付の行の状態だけを見る（moushiRegenPeek に 'mk:'＋Id＝外部通信0）。終わったらサーバが開き直した結果（moushiOpen と同じ形）を返す＝それで描き直す。
   *   やり直しで新しい受付が作成中ならその受付を追う。下書きが出来なかったら案内と手で書く道（空欄を押すと空の型） */
  const mkGo = () => { const tk = ++plTk; const f = () => setTimeout(async () => {
    if (tk !== plTk || done || !c.isConnected || !mk) return;
    note.textContent = msbMkMsg(mk);
    let o = null;
    try { o = await api({ api: 'moushiRegenPeek', qts: String(mk.since), pendTs: 'mk:' + x.id }, { quiet: 1 }); }
    catch (e) {
      if (tk !== plTk || done || !c.isConnected) return;
      if (e && e.data) { note.textContent = e.message; return; }   // 照合で止まった（同じお名前の下書きが2件 等）＝言って止める
      if (Date.now() - (+mk.since || 0) < 1200000) f();   // 通信の失敗が続いても受付から20分で止める
      return;
    }
    if (tk !== plTk || done || !c.isConnected) return;
    if (!o || o.wait) { f(); return; }
    mkShow(o);   // 自動の差し替え＝focus しない（利用者が今いる欄を動かさない）
    if (pendTs) status('下書きが出来ました', false);
    sendUp();
    if (mk && !tpl) mkGo();
  }, 15000); f(); };
  rgBtn.addEventListener('click', () => {
    if (busy || done) return;
    unAuto();
    const o = rgBox.style.display === 'none';
    rgBox.style.display = o ? '' : 'none';
    if (o) rgHint.focus();
  });
  rgBack.addEventListener('click', () => {
    if (busy || done || rgPrev === null) return;
    body.value = rgPrev;
    rgPrev = null;
    rgBack.style.display = 'none';
  });
  rgGo.addEventListener('click', async () => {
    if (busy || done || (!pendTs && !rgNew)) return;
    if (body.value !== made && !window.confirm('直した本文を捨てて再生成しますか？')) return;
    unAuto();
    const addOn = rgAdd.style.display !== 'none';   // 📎s88
    if (addOn && rgFs.reduce((a, f) => a + f.size, 0) > 6291456) { status('添付が大きすぎます（合計6MBまで）。期間を絞って書き出してください', true); return; }
    busy = true; plTk++; mk = null; plBox.style.display = 'none';
    const hold = body.value, pts = pendTs;
    send.disabled = true;
    tg.disabled = true;
    body.readOnly = true;
    rgBtn.disabled = true;
    rgGo.disabled = true;
    rgGo.textContent = '受付中…';
    status('受け付けています…', false);
    try {
      let add = null;   // 📎s88：足す素材（Plaud の共有URL・トーク履歴の中身・前の分を外す印）
      if (addOn) {
        const talk = [];
        for (const f of rgFs) { const o = { name: f.name, text: await f.text() }; if (f._r) o.r = f._r; talk.push(o); }   // 🧭s94 B1：相手は選んだ添付だけ
        add = { pl: rgPl.value, talk: talk, clr: rgClr.checked ? 1 : 0 };
        if (Object.keys(rgPM).length) { const pq = rlPlr(rgPl.value, rgPM); if (pq) add.plr = pq; }   // 🧭s94 B1：選んだ録音だけ
      }
      const r = await api({ api: 'moushiRegen', id: x.id, pendTs: pts, hint: rgHint.value, add: add });
      rgGo.textContent = '再生成中…';
      status('再生成中…（1〜2分）' + (r.add ? '／足してある素材：' + ((r.add.pl || r.add.dv) ? 'Plaud ' + r.add.pl + '本・トーク履歴 ' + r.add.dv + '件' : 'なし') : ''), false);
      if (+r.plOn === 1) plOn = true;
      rgPoll(String(r.qts || ''), pts, hold, Date.now() + 240000);
    } catch (e) {
      if (e.data && e.data.open && e.data.open.making) { mkNo = e.data.open.making; if (mkNo && !(+mkNo.since > 0)) mkNo = Object.assign({}, mkNo, { since: Date.now() }); }   // 🧭s94 監査 info-4：since が数でなければ「いま」（15分の止めを効かせる＝安全側）／🛠s93 再監査 J：作成中で断られた＝描き直さない（本文・小窓の入力を残す）・承認は止める（🧭s94 D3：mk・tpl は触らない＝欄が空なら型が入る）
      rgBad(e.message);
    }
  });
  acts.appendChild(send);
  acts.appendChild(rgBtn);
  acts.appendChild(rgBack);
  ed.appendChild(plTag);
  ed.appendChild(body);
  ed.appendChild(note);
  ed.appendChild(acts);
  ed.appendChild(plBox);
  ed.appendChild(rgNo);
  ed.appendChild(rgBox);
  c.appendChild(pvBox);
  c.appendChild(tg);
  c.appendChild(wnBox);   // 🩺s95：⚠ の注記は本文の欄のすぐ上（編集欄の並び＝札・本文・注意書きは今のまま）
  c.appendChild(ed);
  c.appendChild(res);
  c.open4 = () => { if (ed.style.display === 'none' && !busy && !done) { autoNx = true; tg.click(); autoNx = false; } };   // 🩺s95：机が開いた紙＝印 auto（何も打っていない間は書きかけに数えない）   // 🧰s95：机が開く（往復0の下書きがあるときだけ呼ぶ）
  return c;
}

function pnd(t, c, x) {
  const e = document.createElement(t);
  if (c) e.className = c;
  if (x != null) e.textContent = x;
  return e;
}

function pipeOpen(host, btn, label, text) {
  const d = pnd('div', 'pbody', text);
  d.style.display = 'none';
  btn.addEventListener('click', () => {
    const o = d.style.display === 'none';
    d.style.display = o ? '' : 'none';
    btn.textContent = o ? '閉じる' : label;
  });
  host.appendChild(btn);
  host.appendChild(d);
}

/* 📱s85（b198・2026-11-23 GAS/スマホCRM選択_b198_2026-11-23/README.md）：『CRMを選択』の一覧＝{api:'crmList'}（Notion CRM の鏡・担当で絞った鏡・外部通信ゼロ）。
 *   🔴CRMQ.rows＝メモリだけ（題名に患者様のお名前が入る＝localStorage・sessionStorage・Cache に入れない）。
 *   2秒ルール＝PJT を押した瞬間に欄を出す・前回の中身（同じ起動の間の一覧）で即座に探せる・10分より古ければ裏で取り直す・失敗は15秒は撃ち直さない */
const CRMQ = { rows: null, at: 0, fly: null, ng: 0, err: false };
/* 🧭s94（b223・設計 第2弾 B1）：素材ごとの「相手」の選び方（PC と同じ4択・同じ約束）。既定は「自動」＝何も送らない＝登録の荷物・再生成の add は s93 と同じ。
 *   選んだときだけ、登録は plr＝[{u, r}]（Plaud の録音ごと）・再生成は talk[i].r と plr を送る。識別子（Drive のファイルID・URL の指紋）はサーバ（b223）が作る
 *   呼ぶ側は申告があるときだけ rlPlr を呼ぶ（何も選ばなければ部品に触れない＝荷物は s93 と同じ） */
const RL_V = ['', 'p', 'f', 's'], RL_L = ['自動', 'ご本人', 'ご家族', 'サロン様'], RL_N = '相手を選ぶと、ご本人の発言を申し送りの欄へ入れやすくなります';
function rlChips(o, k) {
  const d = pnd('div', 'chips');
  RL_V.forEach((v, i) => {
    const on = (o[k] || '') === v, c = pnd('button', 'chip' + (on ? ' on' : ''), RL_L[i]);
    c.type = 'button';
    c.setAttribute('aria-pressed', String(on));
    c.addEventListener('click', () => {
      if (v) o[k] = v; else delete o[k];
      Array.prototype.forEach.call(d.children, (n, j) => { n.className = 'chip' + (j === i ? ' on' : ''); n.setAttribute('aria-pressed', String(j === i)); });
    });
    d.appendChild(c);
  });
  return d;
}
function rlUrls(t) { return String(t || '').split(/[\s,、]+/).filter(u => /^https?:\/\//.test(u)); }
function rlPlaud(h, t, M) {
  h.textContent = '';
  const us = rlUrls(t);
  us.forEach((u, i) => { h.appendChild(pnd('div', 'edit-note', '録音' + (i + 1) + 'の相手')); h.appendChild(rlChips(M, u)); });
  if (us.length) h.appendChild(pnd('div', 'edit-note', RL_N));
}
function rlPlr(t, M) { const o = rlUrls(t).filter(u => M[u]).map(u => ({ u: u, r: M[u] })); return o.length ? o : null; }
function crmqLoad() {
  if (CRMQ.fly) return CRMQ.fly;
  if (CRMQ.rows && Date.now() - CRMQ.at < 600000) return Promise.resolve(true);
  if (CRMQ.err && Date.now() - CRMQ.ng < 15000) return Promise.resolve(!!CRMQ.rows);
  CRMQ.fly = api({ api: 'crmList' }, { quiet: 1 }).then(r => {
    if (!(r && r.ok && Array.isArray(r.rows))) throw new Error((r && r.msg) || '');
    CRMQ.rows = r.rows.map(x => ({ id: String((x && x.id) || ''), title: String((x && x.title) || ''), kaku: String((x && x.kaku) || ''), phase: String((x && x.phase) || '') })).filter(x => x.id);
    CRMQ.at = Date.now(); CRMQ.err = false;
    return true;
  }).catch(() => { CRMQ.err = true; CRMQ.ng = Date.now(); return !!CRMQ.rows; }).then(v => { CRMQ.fly = null; return v; });
  return CRMQ.fly;
}

/* b157 R16_pwa_instant_BC Codex gpt-6-astra */
function regBox(reg, opt) {
  const t = document.createDocumentFragment();
      /* 🔴b162 監査 critical-1／major-2：登録済み・受付 */
      const toggle = pnd('button', 'pmini', '📝 分析シートに登録');
      toggle.type = 'button';
      toggle.style.fontSize = '17px';
      toggle.style.lineHeight = '1.5';
      toggle.setAttribute('aria-expanded', 'false');
      const box = pnd('div');
      box.style.display = 'none';
      box.style.lineHeight = '1.5';
      const drafts = pnd('div');
      drafts.style.display = 'none';
      let built = false;
      toggle.addEventListener('click', () => {
        const open = box.style.display === 'none';
        if (open && !built) {
          built = true;
          const duplicate = pnd('div', 'result ng');
          duplicate.setAttribute('role', 'status');
          duplicate.style.display = 'none';
          box.appendChild(duplicate);
          // b172：門番に止められた人を「再予約（前回とは別の予約）」として送る口。出すのはサーバが rebook=true と答えたときだけ
          const rebookBtn = pnd('button', 'chip', '🔁 再予約として登録（前回の受付とは別の予約）');
          rebookBtn.type = 'button';
          rebookBtn.style.display = 'none';
          box.appendChild(rebookBtn);
          const source = pnd('div', 'muted');
          box.appendChild(source);
          let loading = !!(opt && opt.peek), peekFailed = false;
          const draftKey = 'b157:shokai:' + encodeURIComponent(reg.sfp || '');
          let saved = null, storageError = null;
          try {
            const raw = localStorage.getItem(draftKey);
            if (raw) {
              const draft = JSON.parse(raw);
              if (draft && draft.api === 'shokai' && typeof draft.sfp === 'string' &&
                  (!draft.rid || /^[a-z0-9]{1,40}$/i.test(draft.rid))) saved = draft;
            }
          } catch (e) { storageError = e; }
          let pending = saved && saved.rid ? saved : null;
          // b172 監査 major-1：控えから戻すのは「届いたか分からない送信」の写し（pending）だけ。断られた控えからは戻さない＝もう一度確かめさせる
          let rebook = !!(pending && pending.rebook === true);
          let sex = saved ? saved.sex : (reg.sex || ''), sexPicked = !!saved;
          const renderSource = () => {
            source.textContent = 'SFから：' + (loading ? 'Salesforce から読んでいます…' : (reg.name || '')) +
              '（予約申込日 ' + (loading ? 'Salesforce から読んでいます…' : String(reg.apply || '').replace(/-/g, '/')) + '）';
          };
          renderSource();
          const sexPick = pnd('div');
          sexPick.style.display = 'none';
          sexPick.appendChild(pnd('label', 'field-label', '性別（SFに未登録＝選ぶとSFへ書き込みます）'));
          const sexChips = pnd('div', 'chips');
          sexPick.appendChild(sexChips);
          ['男性', '女性', '不明'].forEach(value => {
            const chip = pnd('button', 'chip', value);
            chip.type = 'button';
            chip.dataset.sx = value;
            chip.setAttribute('aria-pressed', 'false');
            chip.addEventListener('click', () => {
              sexPick.querySelectorAll('.chip').forEach(item => {
                item.classList.toggle('on', item === chip);
                item.setAttribute('aria-pressed', String(item === chip));
              });
              sex = value === '不明' ? '' : value;
              sexPicked = true;
            });
            sexChips.appendChild(chip);
          });
          box.appendChild(sexPick);
          sexPick.style.display = !loading && !reg.sex ? '' : 'none';
          const field = (text, control) => {
            const label = pnd('label', 'field-label', text);
            label.style.fontSize = '13px';
            label.style.lineHeight = '1.5';
            control.style.fontSize = '17px';
            control.style.lineHeight = '1.5';
            label.appendChild(control);
            box.appendChild(label);
            return control;
          };
          const typeInput = pnd('select');
          ['AGA', 'FAGA', 'MD'].forEach(value => {
            const option = pnd('option', '', value);
            option.value = value;
            typeInput.appendChild(option);
          });
          field('種別', typeInput);
          if (saved) typeInput.value = saved.type;
          let flag = ({ '自然': 'shizen', 'スタッフ': 'staff', 'PJT': 'pjt' })[reg.kubun] || (['shizen', 'staff', 'pjt'].includes(reg.kubun) ? reg.kubun : '');
          if (saved) flag = saved.flag;
          /* 🏷s87（b201・2026-12-01）：分析シート登録の「割引の種類」＝SF 患者の割引の種類（PartnerDiscountType__c）の選択肢の値そのもの。
           *   PC の CP_WARI_KINDS・エンジンの RV_WARI_KINDS と同じ値・同じ順（番人 v216 が3か所の一致を見る）。旧「スタッフ区分」（注意事項の3択）は撤去。
           *   この登録フォームの中に置く（番人 v194／v203 はこの関数だけを切り出して走らせる） */
          const WARI_KINDS = ['提携先紹介', '提携先紹介（患者が永年20％）', '提携先紹介（患者が永年15％）', '提携先紹介（患者が永年10％）', '提携先紹介（患者が永年5％）', 'パートナー割', 'アンバサダー', 'アンバサダー契約店舗スタッフ', 'ダリア社様'];
          let wari = saved && WARI_KINDS.includes(saved.wari) ? saved.wari : '';   // 🏷s87 既定なし＝必ず選ぶ
          const heading = text => {
            const label = pnd('div', 'field-label', text);
            label.style.fontSize = '13px';
            label.style.lineHeight = '1.5';
            return label;
          };
          const chips = (options, selected, choose) => {
            const group = pnd('div', 'chips');
            options.forEach(([value, text]) => {
              const chip = pnd('button', 'chip' + (value === selected ? ' on' : ''), text);
              chip.type = 'button';
              chip.dataset.v = value;
              chip.style.fontSize = '17px';
              chip.style.lineHeight = '1.5';
              chip.setAttribute('aria-pressed', String(value === selected));
              chip.addEventListener('click', () => {
                group.querySelectorAll('.chip').forEach(item => {
                  const on = item === chip;
                  item.classList.toggle('on', on);
                  item.setAttribute('aria-pressed', String(on));
                });
                choose(value);
              });
              group.appendChild(chip);
            });
            return group;
          };
          const kindWrap = pnd('div');
          kindWrap.classList.toggle('hidden', !flag);
          box.appendChild(heading('区分'));
          box.appendChild(chips([['shizen', '自然'], ['staff', 'スタッフ'], ['pjt', 'PJT']], flag, value => {
            flag = value;
            kindWrap.classList.toggle('hidden', !flag);
            crmShow();   // 📱s85 PJT のときだけ『CRMを選択』
          }));
          kindWrap.appendChild(heading('割引の種類（SFへ書きます）'));
          const wariGroup = chips(WARI_KINDS.map(value => [value, value]), wari, value => { wari = value; });
          kindWrap.appendChild(wariGroup);
          box.appendChild(kindWrap);
          /* 📱s85（b198・2026-11-23）：PC b197 の『CRMを選択』をスマホにも（PJT のときだけ）。文言は PC と1字も違えない（番人 v203 が数える）。
           *   選ぶと送る中身に crm（ページID）が入り、サーバ（apiShokai）が受付文に「CRM選択：<ID>」の1行を足す。
           *   エンジンは題名にお名前が無い／題名の SF リンクが別の方／CV 済みで45日を過ぎたページを止める（何も書かない・結果は🔔通知センター）。選ばなければ今までどおり */
          let crm = '', crmT = '', crmLock = false;
          if (saved && saved.flag === 'pjt' && /^[0-9a-f-]{32,36}$/i.test(String(saved.crm || ''))) crm = String(saved.crm);
          const cw = pnd('div');
          cw.appendChild(heading('CRMを選択（任意・既存の Notion CRM を更新するとき）'));
          const cq = pnd('input');
          cq.type = 'text';
          cq.placeholder = 'お名前の一部で探す（選ばなければ今までどおり）';
          cq.setAttribute('aria-label', 'CRMを選択');
          cq.autocomplete = 'off';
          cq.style.fontSize = '17px';
          cq.style.lineHeight = '1.5';
          cw.appendChild(cq);
          const cs = pnd('div', 'muted');
          cs.setAttribute('role', 'status');
          cw.appendChild(cs);
          const cl = pnd('div', 'chips');
          cw.appendChild(cl);
          const crmDraw = () => {
            cl.textContent = '';
            cq.disabled = crmLock;
            if (crm) {
              if (!crmT && CRMQ.rows) { const r0 = CRMQ.rows.find(r => r.id.replace(/-/g, '') === crm.replace(/-/g, '')); if (r0) crmT = r0.title; }
              cs.textContent = '選択中：' + (crmT || '前に選んだページ') + '（このページを更新します・新規は作りません）';
              const x = pnd('button', 'pmini', '✕ 選択を外す');
              x.type = 'button';
              x.disabled = crmLock;
              x.addEventListener('click', () => { if (crmLock) return; crm = ''; crmT = ''; crmDraw(); });
              cl.appendChild(x);
              return;
            }
            cs.textContent = '';
            const q = String(cq.value || '').replace(/\s/g, '');
            if (!q) return;
            if (!CRMQ.rows) {
              if (!CRMQ.fly && CRMQ.err && Date.now() - CRMQ.ng < 15000) { cs.textContent = 'CRM の一覧を読めませんでした（選ばなければ今までどおり）'; return; }
              cs.textContent = '読み込んでいます…';
              crmqLoad().then(() => { if (cw.isConnected) crmDraw(); });
              return;
            }
            const hit = CRMQ.rows.filter(r => r.title.replace(/\s/g, '').indexOf(q) >= 0).slice(0, 8);
            if (!hit.length) { cs.textContent = '見つかりません（選ばなければ今までどおり）'; return; }
            hit.forEach(r => {
              const b2 = pnd('button', 'pmini', r.title + (r.kaku ? '｜' + r.kaku : '') + (r.phase ? '｜' + r.phase : ''));
              b2.type = 'button';
              b2.disabled = crmLock || loading || peekFailed;   // 📱s85 監査 minor-2：SF からお名前を読み終えるまで選べない（題名との照合を飛ばさない）
              b2.addEventListener('click', () => {
                if (crmLock || loading || peekFailed) return;
                const nm9 = String(reg.name || '').replace(/[\s　]/g, '').replace(/様/g, '');
                if (nm9 && r.title.replace(/[\s　]/g, '').replace(/様/g, '').indexOf(nm9) < 0 && !confirm('このページの題名に「' + reg.name + '」が入っていません。別の方のページかもしれません。\n（エンジンも題名にお名前が無いページは更新せずに止めます）\nそれでも選びますか？')) return;
                crm = r.id; crmT = r.title; cq.value = ''; crmDraw();
              });
              cl.appendChild(b2);
            });
          };
          const crmShow = () => {
            const on = flag === 'pjt';
            cw.classList.toggle('hidden', !on);
            if (!on) { crm = ''; crmT = ''; }
            else crmqLoad().then(() => { if (cw.isConnected && (crm || cq.value)) crmDraw(); });   // 先読み（前回の中身があれば待たない）
            crmDraw();
          };
          cq.addEventListener('input', crmDraw);
          box.appendChild(cw);
          crmShow();
          const plaudInput = pnd('textarea');
          plaudInput.rows = 2;
          field('Plaud URL', plaudInput);
          const plR = pnd('div'), plM = {};   // 🧭s94 B1：録音ごとの相手（既定は自動＝荷物に plr を載せない）
          box.appendChild(plR);
          plaudInput.addEventListener('input', () => rlPlaud(plR, plaudInput.value, plM));
          const sonotaInput = pnd('textarea');
          sonotaInput.rows = 2;
          field('その他', sonotaInput);
          if (saved) { plaudInput.value = saved.plaud || ''; sonotaInput.value = saved.sonota || ''; if (plaudInput.value) rlPlaud(plR, plaudInput.value, plM); }   // 🧰s83 T-32：控えに無い＝空
          /* 🧹s86（b200・2026-11-25 松原指示⑩）「受診アドバイザー対応あり」（既定は外れ）＝荷物の advNotion（true／false）。Notion CRM へ書くのはエンジン（advNotion を読む）。
           *   控え（pending）から送り直すときは控えの値＝送る値と画面の印を同じに（送っている間は止める） */
          const advWrap = pnd('label', 'edit-check');
          const advChk = document.createElement('input');
          advChk.type = 'checkbox';
          advChk.checked = !!(pending && pending.advNotion === true);
          advWrap.appendChild(advChk);
          advWrap.appendChild(document.createTextNode(' 受診アドバイザー対応あり'));
          box.appendChild(advWrap);
          const send = pnd('button', 'btn btn-primary', '分析シートに登録する');
          send.type = 'button';
          send.style.fontSize = '17px';
          send.style.lineHeight = '1.5';
          const result = pnd('div', 'result');
          result.setAttribute('role', 'status');
          let locked = null;
          const lockInputs = () => {
            if (locked) return;
            locked = Array.from(box.querySelectorAll('select, textarea, button, input[type="checkbox"]')).filter(item => item !== send)   // 🧹s86 受診アドバイザー対応ありも止める
              .filter(item => !(item.parentNode === wariGroup && !WARI_KINDS.includes(pending && pending.wari ? pending.wari : wari)))   // 🏷s87（監査 minor-1）：s86 の控え（割引の種類なし）から開いたときは割引の種類だけ選べるまま（送る値が決まったら止める）
              .map(item => ({ item, disabled: item.disabled }));
            locked.forEach(({ item }) => { item.disabled = true; });
            crmLock = true; crmDraw();   // 📱s85 送っている間・控えの送り直しは CRM の選択も止める（送る値と画面を同じに）
          };
          const unlockInputs = () => {
            if (!locked) return;
            locked.forEach(({ item, disabled }) => { item.disabled = disabled; });
            locked = null;
            crmLock = false; crmDraw();
          };
          const refresh = () => {
            renderSource();
            sexPick.style.display = !loading && !reg.sex ? '' : 'none';
            duplicate.textContent = rebook
              ? '🔁 再予約として登録します（前回の受付とは別の予約）。区分などを確かめて「分析シートに登録する」を押してください'
              : (reg.dup || '');
            duplicate.className = rebook ? 'result' : 'result ng';
            duplicate.style.display = reg.dup ? '' : 'none';
            rebookBtn.style.display = reg.dup && reg.rebook && !rebook ? '' : 'none';
            send.disabled = loading || peekFailed || (!!reg.dup && !rebook);
            crmDraw();   // 📱s85 お名前が届いたら候補を押せるように
          };
          rebookBtn.addEventListener('click', () => {
            if (!confirm('前回の受付とは別の新しい予約（キャンセル後の取り直しなど）として登録しますか？\n同じ予約をもう一度送るときは押さないでください。\n※SF の受診日が前回と同じままだと、分析シートは前回の行を使います（区分は分析シートで確かめてください）。')) return;
            rebook = true;
            refresh();
          });
          send.addEventListener('click', async () => {
            if (send.disabled || loading || peekFailed || (reg.dup && !rebook)) return;
            if (sexPick.style.display !== 'none' && !sexPicked) {
              result.className = 'result ng';
              result.textContent = '性別を選んでください（SFに未登録のため、選んだ性別をSFへ書き込みます）';
              return;
            }
            if (!flag) {
              result.className = 'result ng';
              result.textContent = '④⑤⑥の区分を1つ選んでください';
              return;
            }
            if (!WARI_KINDS.includes(wari)) {   // 🏷s87
              result.className = 'result ng';
              result.textContent = '割引の種類を1つ選んでください（SFの「割引の種類」へ書きます）';
              return;
            }
            const type = typeInput.value;
            const plaud = plaudInput.value.trim();
            const sonota = sonotaInput.value.trim();
            let sent = false;
            try {
              if (!pending) {
                const rid = 'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
                pending = { api:'shokai', name:reg.name, apply:reg.apply, type, sex, flag, wari, plaud, sonota, sfp:reg.sfp, rid, advNotion: !!advChk.checked };   // 🧹s86 ⑩
                if (rebook) pending.rebook = true;
                if (flag === 'pjt' && crm) pending.crm = crm;   // 📱s85『CRMを選択』（PJT のときだけ）
                const pq = Object.keys(plM).length ? rlPlr(plaud, plM) : null; if (pq) pending.plr = pq;   // 🧭s94 B1：選んだ録音だけ
              } else if (pending.lite) {
                /* 🧰s83 T-32：控え（rid と区分だけ）から送り直すときは、お名前・予約申込日は SF の照会、Plaud・その他は今の欄から足す（同じ受付番号） */
                pending = Object.assign({}, pending, { name: reg.name, apply: reg.apply, plaud, sonota });
                const pq = Object.keys(plM).length ? rlPlr(plaud, plM) : null; if (pq) pending.plr = pq; else delete pending.plr;   // 🧭s94 B1
                delete pending.lite; delete pending.h; delete pending.at;
              }
              if (!WARI_KINDS.includes(pending.wari)) { pending = Object.assign({}, pending, { wari }); unlockInputs(); }   // 🏷s87 s86 までの控え（旧スタッフ区分の形）から送り直すときも、いま選んだ割引の種類を載せる・下の lockInputs で割引のチップも止め直す（再監査 minor-B：画面と送る値を食い違わせない）
              localStorage.setItem(draftKey, JSON.stringify(shkLite4(pending)));
              send.disabled = true;
              lockInputs();
              result.className = 'result';
              result.textContent = '📝 端末に控えました。送っています…';
              sent = true;
              const response = await api(pending);
              if (!response.ok && !response.already) {
                const error = new Error(response.msg || '');
                error.data = response;
                throw error;
              }
              // Keep a successfully received record
              try { localStorage.removeItem(draftKey); } catch (e) {}
              box.replaceChildren(pnd('div', 'muted', '✅ 受け付けました（1分以内に分析シートへ・結果は🔔通知センター）'));
            } catch (e) {
              result.className = 'result ng';
              result.textContent = e.message;
              send.disabled = false;
              if (!sent || (e.data && e.data.ok === false)) {
                // A definite rejection allows editing;
                const draft = pending && Object.assign({}, pending);
                if (draft) { delete draft.rid; delete draft.rebook; }   // b172 監査 major-1：断られた再予約の印は控えに残さない
                pending = null;
                if (rebook) { rebook = false; refresh(); }   // もう一度送るなら「🔁 再予約として登録」から確かめ直す
                if (draft && sent) {
                  try { localStorage.setItem(draftKey, JSON.stringify(shkLite4(draft))); }
                  catch (storageFailure) { result.textContent += '\n' + storageFailure.message; }
                }
                unlockInputs();
                send.textContent = '分析シートに登録する';
              } else {
                send.textContent = 'もう一度送る（同じ受付番号）';
              }
            }
          });
          box.appendChild(send);
          box.appendChild(result);
          if (saved) {
            sexPick.querySelectorAll('.chip').forEach(item => {
              const on = item.dataset.sx === (sex || '不明');
              item.classList.toggle('on', on);
              item.setAttribute('aria-pressed', String(on));
            });
          }
          if (pending) {
            lockInputs();   // 🧰s83（監査A critical-1）lite でも区分・種別・性別は止める＝送る値（控え）と画面の札が必ず同じ
            if (pending.lite) {
              [plaudInput, sonotaInput].forEach(el => { el.disabled = false; });   // 控えに無い Plaud・その他だけ貼り直せる
              result.className = 'result'; result.textContent = '📝 前に送った受付があります（同じ受付番号で送り直します）。端末には Plaud・その他を残していないので、要るときはもう一度貼ってから送ってください';
            }
            send.textContent = 'もう一度送る（同じ受付番号）';
          }
          if (storageError) {
            result.className = 'result ng';
            result.textContent = storageError.message;
          }
          refresh();
          if (opt && opt.peek) {
            /* b171e 監査 major-4：照会は「開いたときに呼ぶ関数」で受け取り、ここ（開いた1回目）で初めて呼ぶ＝描いただけでは送らない */
            new Promise(ok => ok(opt.peek())).then(r => {
              if (!r || !r.ok) throw new Error(r && r.msg || '');
              Object.assign(reg, { sfp:r.sfp, name:r.name, apply:r.apply, sex:r.sex, dup:r.dup, rebook:r.rebook === true });
              if (!reg.rebook) rebook = false;   // b172：前回の受付が転記待ちに戻った等＝控えの再予約の印を捨てる
              loading = false;
              if (!saved) sex = reg.sex || '';
              refresh();
            }).catch(e => {
              loading = false;
              peekFailed = true;
              refresh();
              result.className = 'result ng';
              result.textContent = (e.data && e.data.msg) || e.message;
            });
          }
          if (!(opt && opt.noDraft)) drafts.appendChild(regDraftControls(reg));
        }
        box.style.display = open ? '' : 'none';
        drafts.style.display = open ? '' : 'none';
        toggle.setAttribute('aria-expanded', String(open));
      });
      t.appendChild(toggle);
      t.appendChild(box);
      t.appendChild(drafts);
  if (opt && opt.open) toggle.click();
  return t;
}

/* 🧰s82（b192①）nh＝行（plPatientRow）の中で開いたとき。名前・札・紹介元は行の見出しに出ている＝ここでは出さない（流入・次回来院だけ残す）＝PC の pipePatient(p,1) と同じ */
/* 🧹s86（b200・2026-11-25 松原指示⑧⑩）段の見せ方＝名前に ng の語を含む段を外し、残りを①から振り直す（サーバの段・データ・口は残す）。PC の cpVis と同じ規則 */
function cpVis4(a, ng) {
  const o = [];
  (a || []).forEach(s => {
    const n = String((s && s.n) || '');
    if (ng.some(w => n.indexOf(w) >= 0)) return;
    o.push(Object.assign({}, s, { n: '①②③④⑤⑥⑦⑧⑨⑩'.charAt(o.length) + ' ' + n.replace(/^[①-⑳] ?/, '') }));
  });
  return o;
}
const PAT_HIDE4 = ['予約申し込み', 'フィードバック実施'], LIFE_HIDE4 = ['日程調整', '新規商談', '提携申込', '販促物提供'];
function pipePatient(p, nh) {
  const c = pnd('div', 'pcard');
  const h = pnd('h4');
  h.appendChild(document.createTextNode(p.name));
  if (p.status) h.appendChild(pnd('span', 'ppill ok', p.status));
  if (!nh) c.appendChild(h);
  let m = nh ? '' : (p.partnerName ? ('紹介元 ' + p.partnerName + (p.kanri ? '（#' + p.kanri + '）' : '')) : '紹介元 —');
  if (p.source) m += (m ? '　/　' : '') + p.source;
  if (p.nextVisit) m += (m ? '　/　' : '') + '次回来院 ' + p.nextVisit;
  if (m) c.appendChild(pnd('div', 'pmeta', m));
  cpVis4(p.steps, PAT_HIDE4).forEach((s, i) => {   // 🧹s86 ⑩
    const row = pnd('div', 'pstep' + (i === 0 ? ' first' : ''));
    row.appendChild(pnd('span', 'pdot', s.done ? '✅' : '⬜'));
    const t = pnd('div', 'ptx');
    t.appendChild(pnd('div', 'pnm', s.n));
    if (s.sub) t.appendChild(pnd('div', 'psub', s.sub));
    if (s.body) {
      const lb = (s.bodyLabel || '内容') + 'を開く';
      pipeOpen(t, pnd('button', 'pmini', lb), lb, s.body);
    }
    if (s.isReg && s.reg) {
      t.appendChild(regBox(s.reg, Object.assign({ noDraft: true }, (s.reg.sex === undefined && s.reg.sfp) ? { peek: () => api({ api: 'cvPeek', url: s.reg.sfp }) } : {})));   /* s66：一覧から開くとき性別が無ければ1回だけ照会（2回目の照会は無くし */
    }
    if (s.crmd) {
      const toggle = pnd('button', 'pmini', '🧾 Notion CRM からつくる');
      toggle.type = 'button';
      toggle.style.fontSize = '17px';
      toggle.style.lineHeight = '1.5';
      toggle.setAttribute('aria-expanded', 'false');
      const box = pnd('div');
      box.style.display = 'none';
      let built = false;
      toggle.addEventListener('click', () => {
        const open = box.style.display === 'none';
        if (open && !built) {
          box.appendChild(regDraftControls(s.crmd));
          built = true;
        }
        box.style.display = open ? '' : 'none';
        toggle.setAttribute('aria-expanded', String(open));
      });
      t.appendChild(toggle);
      t.appendChild(box);
    }
    if (s.act2 === 'fblock') {
      const lk = pnd('button', 'pmini', '✉️ 受診後フィードバックメッセージを生成');
      lk.disabled = true;
      lk.style.opacity = '.45';
      lk.title = '医師記入欄が更新されると押せます';
      t.appendChild(lk);
    }
    if (s.act2 === 'fbdraft') {
      const fd = pnd('button', 'pmini go', '✉️ 受診後フィードバックメッセージを生成');
      const fdb = pnd('div', 'pbody');
      fdb.style.display = 'none';
      /* 🆕b179 r7（監査 minor-2）：同意の確認は本文の箱（fdb）の外の別の要素＝本文の箱を全部選んで写しても本文だけになる（fbSc4 と同じ形） */
      const fdp = pnd('div', 'note bad');
      fdp.style.display = 'none';
      const fdr = pnd('button', 'pmini', '↻ 作り直す');
      fdr.style.marginLeft = '6px';
      fdr.style.display = 'none';
      let done = false;
      const gen = async (force) => {
        if (!force && done) {
          const op = fdb.style.display === 'none';
          fdb.style.display = op ? '' : 'none';
          fdp.style.display = (op && fdp.textContent) ? '' : 'none';
          fdr.style.display = op ? '' : 'none';
          fd.textContent = op ? '閉じる' : '✉️ 受診後フィードバックメッセージを生成';
          return;
        }
        fd.disabled = true; fdr.disabled = true;
        fd.textContent = '生成中…';
        fdb.style.display = '';
        fdb.textContent = '紹介元スタイリスト様へお送りする文面を作成しています…';
        try {
          const x = await api({ api: 'fbDraft', id: p.id });
          fdp.textContent = x.pre || ''; fdp.style.display = x.pre ? '' : 'none';   // 🆕b179 r7：同意の確認は別の要素
          fdb.textContent = x.text || '';
          done = true;
          fd.textContent = '閉じる';
          fdr.style.display = '';
        } catch (e) {
          fdp.textContent = ''; fdp.style.display = 'none';
          fdb.textContent = e.message;
          fd.textContent = '✉️ 受診後フィードバックメッセージを生成';
        } finally { fd.disabled = false; fdr.disabled = false; }
      };
      fd.addEventListener('click', () => gen(false));
      fdr.addEventListener('click', () => { done = false; gen(true); });
      t.appendChild(fd); t.appendChild(fdr); t.appendChild(fdp); t.appendChild(fdb);
    }
    if (s.isFb) {
      const lw = document.createElement('label');
      lw.className = 'pchk';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      if (s.done) {
        cb.checked = true; cb.disabled = true;
        lw.appendChild(cb);
        lw.appendChild(document.createTextNode('実施済み' + (s.at ? '（' + s.at + '）' : '')));
      } else if (s.act === 'fb') {
        cb.addEventListener('change', () => { if (cb.checked) { cb.disabled = true; pipeFb(p.id, p.name, cb, lw); } });
        lw.appendChild(cb);
        lw.appendChild(document.createTextNode('実施した（チェックでSalesforceに記録）'));
      } else {
        cb.disabled = true;
        lw.appendChild(cb);
        lw.appendChild(document.createTextNode('状況を確認できません'));
      }
      t.appendChild(lw);
    }
    row.appendChild(t);
    if (s.at) row.appendChild(pnd('span', 'pat', s.at));
    c.appendChild(row);
  });
  const sec = pnd('div', 'psec');
  const cv = pnd('button', 'pmini', '📋 整理（CV要因）をNotionから読む');
  const cvb = pnd('div', 'pbody');
  cvb.style.display = 'none';
  cv.addEventListener('click', async () => {
    cv.disabled = true;
    cv.textContent = '読込中…';
    cvb.style.display = '';
    try {
      const x = await api({ api: 'pipeCv', name: p.name });
      cv.textContent = '整理（CV要因）／Notion CRM';
      cvb.textContent = x.text || '';
    } catch (e) {
      cv.textContent = '📋 整理（CV要因）をNotionから読む';
      cvb.textContent = e.message;
    } finally { cv.disabled = false; }
  });
  sec.appendChild(cv);
  sec.appendChild(cvb);
  c.appendChild(sec);
  return c;
}

async function pipeFb(id, name, cb, lw) {   // cb=チェックボックス / lw=ラベル
  try {
    const r = await api({ api: 'pipeFb', id, name });
    cb.checked = true;
    lw.lastChild.textContent = '実施済み';
    showErr(r.msg || '記録しました');
  } catch (e) {
    cb.checked = false;
    cb.disabled = false;
    showErr(e.message);
  }
}

async function pipeStep(id, kind, btn, lbl) {
  btn.disabled = true;
  btn.textContent = '記録中…';
  try {
    await api({ api: 'pipeStep', id, kind });
    btn.textContent = '✅ 記録済み';
  } catch (e) {
    btn.disabled = false;
    btn.textContent = lbl;
    showErr(e.message);
  }
}

/* 🧰s82（b192①）nh＝担当サロン様の行（plPartnerRow）の中で開いたとき。名前・#番号・札・稼働と最終活動は行の見出しに出ている＝ここでは出さない（担当だけ残す）＝PC の pipePartner(vv,1) と同じ */
function pipePartner(vv, nh) {
  CTX.kanri = String(vv.kanri || ''); CTX.name = String(vv.name || '');
  const c = pnd('div', 'pcard');
  const h = pnd('h4');
  h.appendChild(document.createTextNode(vv.name));
  if (vv.kanri) h.appendChild(pnd('span', 'ppill', '#' + vv.kanri));
  if (vv.status) h.appendChild(pnd('span', 'ppill ok', vv.status));
  if (vv.active) h.appendChild(pnd('span', 'ppill' + (vv.active.indexOf('休') >= 0 ? ' wa' : ''), vv.active));
  if (!nh) c.appendChild(h);
  c.appendChild(pnd('div', 'pmeta', '担当 ' + (vv.tanto || '—') + (!nh && vv.lastAct ? '　/　最終活動 ' + vv.lastAct : '')));
  const ls = pnd('div', 'psec');
  ls.appendChild(pnd('div', 'psh', '対応ステータス（新規提携の前後）'));
  /* 🗑s84（b194・松原指示）：⑥ 販促物提供の行と「✅ 提供済みにする」は画面から外す（PC の pipePartner と同じ・サーバの段と口は残す）。戻すときは filter を外し、s83 の控えのボタン4行を戻す */
  cpVis4(vv.life, LIFE_HIDE4).forEach((s, i) => {   // 🧹s86 ⑧（販促物提供は s84 から）
    const row = pnd('div', 'pstep' + (i === 0 ? ' first' : ''));
    row.appendChild(pnd('span', 'pdot', s.done ? '✅' : '⬜'));
    const t = pnd('div', 'ptx');
    t.appendChild(pnd('div', 'pnm', s.n));
    if (s.v) t.appendChild(pnd('div', 'psub', s.v));
    if (s.act === 'hansoku' && !vv._amb) {
      const hb = pnd('button', 'pmini go', '📮 依頼文を作る');
      hb.addEventListener('click', () => pipeHansoku(vv, t, hb));
      t.appendChild(hb);
    }
    row.appendChild(t);
    if (s.at) row.appendChild(pnd('span', 'pat', s.at));
    ls.appendChild(row);
  });
  c.appendChild(ls);
  if (vv.nextNote || vv.nextDate) {
    const na = pnd('div', 'psec');
    na.appendChild(pnd('div', 'psh', '次回アクション'));
    na.appendChild(pnd('div', 'psub', (vv.nextDate ? vv.nextDate + '　' : '') + (vv.nextNote || '')));
    c.appendChild(na);
  }
  const ad = pnd('div', 'psec');
  ad.appendChild(pnd('div', 'psh', '今後どのようなアプローチが求められるか'));
  const ab = pnd('button', 'pmini', '⚡ 提案を生成');
  const abr = pnd('button', 'pmini', '↻ 作り直す');
  abr.style.marginLeft = '6px';
  abr.style.display = 'none';
  const abd = pnd('div', 'pbody');
  abd.style.display = 'none';
  const advGen = async () => {
    ab.disabled = true; abr.disabled = true;
    ab.textContent = '生成中…';
    abd.style.display = '';
    abd.textContent = '実データを読み解いています…';
    try {
      const x = await api({ api: 'pipeAdvice', kanri: vv.kanri, recordId: vv.id });
      // 🧠b65：第二の脳（Obsidian+Notionミラー）の同乗をスマホでも明示（注入自体はサーバ共通＝自動反映）
      abd.textContent = (x.advice || '') +
        (x.brain ? '\n\n🧠 第二の脳の記憶 ' + x.brain + '件を参照（' + (x.brainSrcs || []).slice(0, 3).join('・') + '）' : '');
      abr.style.display = '';
    } catch (e) { abd.textContent = e.message; }
    finally { ab.disabled = false; abr.disabled = false; ab.textContent = '⚡ 提案を生成'; }
  };
  ab.addEventListener('click', advGen);
  abr.addEventListener('click', advGen);
  ad.appendChild(ab);
  ad.appendChild(abr);
  ad.appendChild(abd);
  c.appendChild(ad);
  if (vv.patients && vv.patients.length) {
    const ps = pnd('div', 'psec');
    ps.appendChild(pnd('div', 'psh', '紹介実績 ' + (vv.patientsTotal || vv.patients.length) + '件' +
      (vv.patientsTotal > vv.patients.length ? '（直近' + vv.patients.length + '件を表示）' : '') + '　名前をタップで進捗を開く'));
    vv.patients.forEach(p => {
      const bt = pnd('button', 'pmini', p.name + '（' + (p.status || '—') + '）');
      bt.style.marginRight = '6px';
      const wrap = pnd('div');
      wrap.style.display = 'none';
      bt.addEventListener('click', () => {
        const o = wrap.style.display === 'none';
        if (o && !wrap.hasChildNodes()) wrap.appendChild(pipePatient(p, 2));   // 🧰s82（b192①）ボタン（名前（状態））と重なる見出し・このカードと同じ紹介元を出さない（PC の pipePatient(p,2) と同じ）
        wrap.style.display = o ? '' : 'none';
      });
      ps.appendChild(bt);
      ps.appendChild(wrap);
    });
    c.appendChild(ps);
  }
  if (vv.acts && vv.acts.length) {
    const as = pnd('div', 'psec');
    as.appendChild(pnd('div', 'psh', '活動実績 ' + vv.acts.length + '件'));
    vv.acts.forEach(a => {
      const row = pnd('div', 'pstep');
      row.appendChild(pnd('span', 'pdot', '•'));
      const t = pnd('div', 'ptx');
      t.appendChild(pnd('div', 'pnm', a.s));
      if (a.b) t.appendChild(pnd('div', 'psub', a.b));
      row.appendChild(t);
      if (a.d) row.appendChild(pnd('span', 'pat', a.d));
      as.appendChild(row);
    });
    c.appendChild(as);
  }
  return c;
}

// 🔴2026-07-29：販促物はブラウザ版がv6.8（QR鮮度チェック→フォルダ生成→生成→依頼→発送案内）に
//   作り替わっており、PWAに残っていた旧v6.0の経路は「発送案内が永久に作れない」「同じサロンへ
//   2通目の依頼が飛ぶ」実害があった。スマホからは着手させず、ブラウザ版へ案内する。
async function pipeHansoku(vv, host, btn) {
  const box = pnd('div');
  box.style.marginTop = '8px';
  box.appendChild(pnd('div', 'pbody',
    '販促物の依頼は、ブラウザ版の「🔎 パイプライン検索」（担当サロン様ページ）からお願いします。\n' +
    'QRの鮮度確認・フォルダ生成・完了報告の追跡まで一続きになっており、\n' +
    'スマホから出すと発送案内が作れなくなります。'));
  host.appendChild(box);
  return;
}


/* 🆕2026-07-26 リスト行：既定は閉じた1行、ボタンでその場展開（リロードなし） */
function plPatientRow(p) {
  const c = pnd('div', 'pcard');
  const h = pnd('h4');
  h.appendChild(document.createTextNode(p.name));
  if (p.status) h.appendChild(pnd('span', 'ppill ok', p.status));
  if (p.kubun) h.appendChild(pnd('span', 'ppill' + (p.kubun === 'PJT' ? ' ok' : ''), p.kubun));
  c.appendChild(h);
  const s0 = (p.steps || [])[0], st = cpVis4(p.steps, PAT_HIDE4);   // 🧹s86 ⑩ 進捗は見せている段で数える（受診日時の1行は行の見出しに残す）
  let dn = 0;
  st.forEach(x => { if (x.done) dn++; });
  let m = p.partnerName ? ('紹介元 ' + p.partnerName + (p.kanri ? '（#' + p.kanri + '）' : '')) : '紹介元 —';
  m += '　/　進捗 ' + dn + '/' + st.length;
  if (s0 && s0.sub) m += '　/　' + s0.sub;
  c.appendChild(pnd('div', 'pmeta', m));
  const b = pnd('button', 'pmini hit44', 'この患者様の進捗を開く');
  const w = pnd('div');
  w.style.display = 'none';
  b.addEventListener('click', () => {
    const o = w.style.display === 'none';
    if (o && !w.hasChildNodes()) w.appendChild(pipePatient(p, 1));
    w.style.display = o ? '' : 'none';
    b.textContent = o ? '閉じる' : 'この患者様の進捗を開く';
  });
  c.appendChild(b);
  c.appendChild(w);
  return c;
}

/* 🧹s86（b200・2026-11-25 松原指示⑧）「この提携先の全体を開く」を押した瞬間に中身を出す（PC の salonJs の pdBind と同じ型）。
 *   ・先読み＝ボタンに指を置いた（pointerdown／touchstart）・Tab で来た（focus）ときに {api:'partnerDetail'} を1本だけ（同じ提携先は同時に1本）。一覧を描いただけでは取らない
 *   ・押した瞬間＝メモリ（PDC4・3分以内）に在ればそれ、無ければ行の情報（担当・次回アクション）の骨組みを即座に出し、届いたら差し替える
 *   ・🔴メモリだけ（患者様のお名前が入る＝localStorage に入れない） */
const PDC4 = {}, PDI4 = {}, PDB4 = {};
/* 🧹s86（b200・監査の直し）PC の pdQ／pdBatch／pdGet と同じ型。
 *   一覧の行を結ぶたびに id を待ち行列へ→描き終わった直後に {api:'partnerDetailBatch', ids} を1回だけ（quiet＝押した札を送信中にしない）。届いた中身は取った時刻つきでメモリへ。
 *   押した瞬間＝メモリに在れば「hh時mm分 時点」を添えて即描き、裏で個別の最新を1回取り直して差し替える。無ければ骨組み＋個別の取得（まとめの返事を待たない） */
let PDQ4 = [], PDT4 = 0;
const pdHm4 = t => { const d = new Date(t); return (d.toDateString() === new Date().toDateString() ? '' : (d.getMonth() + 1) + '/' + d.getDate() + ' ') + d.getHours() + '時' + ('0' + d.getMinutes()).slice(-2) + '分'; };   // 🔎s90 監査の直し F7：今日でない時刻は日付つき
const pdFresh4 = id => { const h = PDC4[id]; return !!(h && !h.b && Date.now() - h.at < 180000); };
function pdQ4(id) {
  const h = PDC4[id];
  if ((h && Date.now() - h.at < 600000) || PDB4[id] || PDI4[id]) return;
  PDQ4.push(id);
  if (!PDT4) PDT4 = setTimeout(pdBatch4, 0);
}
function pdBatch4() {
  PDT4 = 0;
  const ids = PDQ4.splice(0, 50); PDQ4 = [];
  if (!ids.length) return;
  ids.forEach(id => { PDB4[id] = 1; });
  api({ api: 'partnerDetailBatch', ids }, { quiet: 1 }).then(r => {
    const it = (r && r.items) || {};
    ids.forEach(id => { delete PDB4[id]; const v = it[id]; if (v && v.p && !(PDC4[id] && PDC4[id].at >= v.at)) PDC4[id] = { r: { ok: true, partner: v.p }, at: v.at, b: 1 }; });
  }, () => { ids.forEach(id => { delete PDB4[id]; }); });
}
/* 🧹s86（再監査 major）：pre＝押す前の先読み（サーバが予算を超えた日は skip）。押した側は skip を受けたら pre なしで取り直す */
function pdGet4(id, pre) {
  if (PDI4[id]) return pre ? PDI4[id] : PDI4[id].then(r => (r && r.skip) ? pdGet4(id) : r);
  PDI4[id] = api(pre ? { api: 'partnerDetail', recordId: id, pre: 1 } : { api: 'partnerDetail', recordId: id }, pre ? { quiet: 1 } : undefined)
    .then(r => { if (r && r.partner) PDC4[id] = { r, at: Date.now() }; return r; })
    .finally(() => { delete PDI4[id]; });
  return PDI4[id];
}
function pdShell4(it) {
  const c = pnd('div', 'pcard');
  /* 🧹s91（b218・松原さん「はい、無くす」）「対応ステータス…読み込み中…」の節を出さない＝一覧の行が持つ項目と📌の1行だけ（届いたら pdShow4 が描き直す） */
  c.appendChild(pnd('div', 'muted', '📌 一覧の内容（くわしい中身を取りにいっています）'));
  c.appendChild(pnd('div', 'pmeta', '担当 ' + (it.tanto || '—')));
  if (it.nextNote || it.nextDate) {
    const na = pnd('div', 'psec');
    na.appendChild(pnd('div', 'psh', '次回アクション'));
    na.appendChild(pnd('div', 'psub', (it.nextDate ? it.nextDate + '　' : '') + (it.nextNote || '')));
    c.appendChild(na);
  }
  return c;
}
function pdShow4(w, r, at) {
  w.textContent = '';
  if (r && r.partner) {
    if (at) { const n = pnd('div', 'muted', '📌 ' + pdHm4(at) + ' 時点の内容（最新を確かめています…）'); w.appendChild(n); w._n = n; w._sh = 3; } else { w._n = null; w._sh = 0; }
    w.appendChild(pipePartner(r.partner, 1)); return;
  }
  w.appendChild(pnd('div', 'muted', (r && r.msg) || '取得できませんでした（もう一度押すと取り直します）')); w._sh = 2;
}
function pdBind4(it, b, w) {
  const L0 = 'この提携先の全体を開く';
  const pre = () => { const h = PDC4[it.id]; if (!pdFresh4(it.id) && !(h && h.b) && !PDB4[it.id]) pdGet4(it.id, true).catch(() => {}); };   // 🧹s86 再監査：まとめの中身が手元に在る・まとめを待っている提携先には先読みしない
  pdQ4(it.id);   // 🧹s86 一覧を描き終わった直後に1回だけまとめて
  b.addEventListener('pointerdown', pre);
  b.addEventListener('touchstart', pre, { passive: true });
  b.addEventListener('focus', pre);
  b.addEventListener('click', () => {
    if (w.hasChildNodes() && w._sh !== 2) {
      const o = w.style.display === 'none';
      w.style.display = o ? '' : 'none';
      b.textContent = o ? '閉じる' : L0;
      return;
    }
    w.style.display = '';
    b.textContent = '閉じる';
    const h = PDC4[it.id];
    if (h) {
      if (pdFresh4(it.id)) { pdShow4(w, h.r); return; }
      const s0 = JSON.stringify(h.r.partner), at0 = h.at;
      pdShow4(w, h.r, at0);
      pdGet4(it.id).then(r => {
        if (w._sh !== 3) return;
        if (r && r.partner) { if (JSON.stringify(r.partner) === s0) { if (w._n) w._n.textContent = ''; w._sh = 0; } else pdShow4(w, r); }
      }, () => { if (w._sh === 3 && w._n) { w._n.textContent = '⚠️ 最新に更新できませんでした（' + pdHm4(at0) + ' 時点の内容）'; w._sh = 0; } });
      return;
    }
    w.textContent = '';
    w.appendChild(pdShell4(it));
    w._sh = 1;
    pdGet4(it.id).then(r => { if (w._sh === 1) pdShow4(w, r); }, e => { if (w._sh === 1) pdShow4(w, { msg: e.message }); });
  });
}
function plPartnerRow(it) {
  const c = pnd('div', 'pcard');
  const h = pnd('h4');
  h.appendChild(document.createTextNode(it.name));
  if (it.kanri) h.appendChild(pnd('span', 'ppill', '#' + it.kanri));
  if (it.status) h.appendChild(pnd('span', 'ppill ok', it.status));
  if (it.active) h.appendChild(pnd('span', 'ppill' + (it.active.indexOf('休') >= 0 ? ' wa' : ''), it.active));
  c.appendChild(h);
  const m = [];
  if (it.contract) m.push('契約 ' + it.contract);
  if (it.lastAct) m.push('最終活動 ' + it.lastAct);
  if (it.nextNote) m.push('次回 ' + (it.nextDate ? it.nextDate + ' ' : '') + it.nextNote);
  c.appendChild(pnd('div', 'pmeta', m.join('　/　') || '—'));
  const b = pnd('button', 'pmini hit44', 'この提携先の全体を開く');
  const w = pnd('div');
  w.style.display = 'none';
  pdBind4(it, b, w);   // 🧹s86 ⑧ 押してから通信しない（先読みとメモリ）
  c.appendChild(b);
  c.appendChild(w);
  return c;
}

async function plLoad(kind) {
  const host = $('pl' + kind + 'R');
  if (!host) return;
  if (kind === 'Patient') msbLoad(false);   // 📝b173／s68：患者様リストの上に「初診・申し送り空欄」（書きかけ中は読み直さない）
  const n = parseInt($('pl' + kind + 'N').value, 10) || 50;
  const ord = $('pl' + kind + 'O').value;
  host.textContent = '読込中…';
  try {
    let r, mvNo = '';
    try { r = await api({ api: kind === 'Partner' ? 'partnerList' : 'patientList', limit: n, order: ord }); }
    catch (e0) {
      /* 🧰s95：「動く順」（move・PC b231 と同時）を知らないサーバ（b230 まで）は「並び順を扱えません」と断る＝既定の並びで読み直し、そう言う（壊れない） */
      if (!(kind === 'Partner' && ord === 'move' && e0 && e0.data && /扱えません/.test(String(e0.data.msg || '')))) throw e0;
      r = await api({ api: 'partnerList', limit: n, order: 'contract' });
      mvNo = '「動く順」はサーバの次の版から使えます。いまは契約日の新しい順です';
    }
    host.textContent = '';
    if (mvNo) host.appendChild(pnd('div', 'muted', mvNo));
    const c9 = $('pl' + kind + 'Cnt');
    if (c9) c9.textContent = (r.total ? '全' + r.total + '件' : '') +
      ((r.items && r.total > r.items.length) ? '／表示' + r.items.length : '');
    if (r.atx) host.appendChild(pnd('div', 'muted', r.atx));
    if (r.fbErr) host.appendChild(pnd('div', 'muted', '⚠️ フィードバック実施の取得に失敗：' + r.fbErr));
    if (!r.items || !r.items.length) { host.appendChild(pnd('div', 'muted', '該当がありません')); return; }
    r.items.forEach(it => host.appendChild(kind === 'Partner' ? plPartnerRow(it) : plPatientRow(it)));
    /* 🆕b163（PC と同格）：②の索引が無い・古い＝裏で作らせ、できたら */
    if (kind !== 'Partner' && r.regIdxNeed && !window._riW) {
      window._riW = 1;
      const rn = pnd('div', 'muted', '📝 ① 分析シート登録の索引を作っています（10秒ほど）…');
      host.insertBefore(rn, host.firstChild);
      api({ api: 'regIdxWarm' })
        .then(x => {
          if (!(x && x.ok)) { rn.textContent = '⚠️ ' + ((x && x.msg) || '索引を作れませんでした'); return; }
          /* 🆕b164（監査 b163 minor-1）：開いている進捗（「閉じる」ボタン）があれば描き直さず、押せば更新するボタンを出す＝書きかけを消さない */
          if ([...host.querySelectorAll('button.pmini')].some(b => b.textContent === '閉じる')) {
            rn.textContent = '';
            const ub = pnd('button', 'pmini', '↻ 一覧を更新（①の登録の有無が分かりました）');
            ub.type = 'button';
            ub.addEventListener('click', () => plLoad(kind));
            rn.appendChild(ub);
          } else plLoad(kind);
        })
        .catch(e => { rn.textContent = '⚠️ 索引を作れませんでした：' + e.message; });
    }
  } catch (e) {
    // 🔴host自身にエラーを書くと「中身がある」と判定され、以後ずっと再読込されなくなる
    host.innerHTML = '';
    host.appendChild(pnd('div', 'muted', '読み込みに失敗しました：' + e.message + '（もう一度お試しください）'));
    host.dataset.err = '1';
  }
}

/* 一覧の切替＝プルダウン（2026-07-27 松原指示。タブ入場時と切替時に、空なら読み込む） */
/* b157 R16_pwa_instant_B Codex gpt-6-astra */
async function plRegOpen() {
  const input = $('plRegUrl'), button = $('plRegBtn'), host = $('plRegHost');
  if (!input || !button || !host || button.disabled) return;
  const url = input.value.trim();
  if (!url) { host.textContent = 'SF患者リンクを貼ってください'; return; }
  button.disabled = true;
  try {
    let sent = null;   // b171e：照会は regBox が開いたときに1回だけ呼ぶ（open:true＝ここで開く）
    const box = regBox({ sfp: url, name: '', apply: '', sex: '', kubun: '', done: false }, { peek: () => (sent = api({ api: 'cvPeek', url })), open: true });
    host.replaceChildren(box);
    await sent;
  } catch (e) {
    host.textContent = (e.data && e.data.msg) || e.message;
  } finally {
    button.disabled = false;
  }
}
if ($('plRegBtn')) $('plRegBtn').addEventListener('click', plRegOpen);

function plKindShow() {
  const sel = $('plKind');
  if (!sel) return;
  const kind = sel.value === 'Patient' ? 'Patient' : 'Partner';
  ['Partner', 'Patient'].forEach(k => {
    const w = $('pl' + k);
    if (w) w.classList.toggle('hidden', k !== kind);
  });
  const host = $('pl' + kind + 'R');
  if (host && (!host.firstChild || host.dataset.err === '1')) { delete host.dataset.err; plLoad(kind); }
}
if ($('plKind')) $('plKind').addEventListener('change', plKindShow);
['Partner', 'Patient'].forEach(kind => {
  ['N', 'O'].forEach(sfx => {
    const el = $('pl' + kind + sfx);
    if (el) el.addEventListener('change', () => plLoad(kind));
  });
});

/* ==== 🔎 即時候補 s77（2026-11-07 松原指示「入力した瞬間に表示＝VLOOKUP のように」・PC の b186 salonJs と同じ決まり） ==== */
/* ・サロン様の索引（管理番号・サロン名だけ）＝doPost の salonIndex を最初の1回だけ。端末に 'cpSalIdx1'（{rows, at, d}）で控え、次回は即表示・10分より古ければ裏で取り直す
 * ・1文字ごとに端末の中だけで候補（最大10件）＝サーバへ行かない。候補1件か管理番号の完全一致（続く番号が無いとき・あれば0.6秒止まってから）でその場で開く
 * ・開く＝見出しを即表示→0.2秒後にパイプライン（pipeSearch を管理番号で）。古い問い合わせは PQM.seq で捨てる。販促物はこれまでどおりブラウザ版へ案内（pipeHansoku）
 * ・サロン様の候補0件・2文字以上・変換中でない・0.7秒止まったら従来の横断検索（患者様名）。同じ語は2回撃たない
 * ・患者様のお名前は索引に入れない・端末に控えない（控えるのは管理番号とサロン名だけ）。3日以内の控えより3割超少ない索引は採らない */
/* 🔎s84（b194・2026-11-22 松原指示「すべての検索をパイプライン検索と同じ仕組みで最速に」）：患者様のお名前も打った瞬間に候補。
 *   索引＝{api:'patientIndex'}（鏡から [お名前, 紹介元サロン名]）。🔴PQM.pat＝メモリだけ（localStorage・sessionStorage・Cache に入れない＝b193 T-32・憲法3条）。
 *   候補1件（2文字以上）は0.2秒後にその場で開く（pipeGoM＝そのお名前で横断検索）・候補0件は今までどおり0.7秒止まってからサーバ */
const PQM = { idx: null, fetching: false, ft: 0, t: 0, k: '', last: '', sel: [], seq: 0, p: 0, pat: null, pf: false, pt: 0, sv: '' };
async function pqmPf() {
  if (PQM.pat || PQM.pf || Date.now() - PQM.pt < 60000) return;
  PQM.pf = true; PQM.pt = Date.now();
  let r = null;
  try { r = await api({ api: 'patientIndex' }); } catch (e) { r = null; }
  PQM.pf = false;
  if (!(r && r.ok && r.rows && r.rows.length)) return;
  PQM.pat = r.rows.map(x => [String(x[0]), String(x[1] || ''), pqmNk(x[0])]);
  const el = $('pipeQ'); if (el && el.value.trim()) pqmIn();
}
function pqmPo(r, fz) {
  if (!r) return;
  clearTimeout(PQM.t);
  if (!fz && PQM.last === r[0]) return;
  PQM.last = r[0]; PQM.k = ''; PQM.p = 0;
  const pr = $('pipeRes'); if (pr) pr.style.opacity = '';
  pipeGoM(r[0]);
}
function pqmNk(s) {
  s = String(s == null ? '' : s);
  try { s = s.normalize('NFKC'); } catch (e) {}
  s = s.toLowerCase().replace(/[\s　・･]/g, '').replace(/様$/, '');
  return s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 96));
}
const pqmPrep = (rows) => (rows || []).map(r => [String(r[0]), String(r[1]), pqmNk(r[1])]);
function pqmWarm4() {
  if (PQM.warmed || !navigator.onLine) return;
  PQM.warmed = true;
  const warm = () => {
    if (PQM.ft || !navigator.onLine) return;
    pqmIndex4(true);
  };
  requestAnimationFrame(() => {
    if (window.requestIdleCallback) window.requestIdleCallback(warm, { timeout: 1500 });
    else setTimeout(warm, 250);
  });
}
function pqmIndex4(quiet) {
  if (!PQM.idx) {
    try { const o = JSON.parse(localStorage.getItem('cpSalIdx1') || 'null'); if (o && o.rows && o.rows.length) PQM.idx = { rows: pqmPrep(o.rows), n: o.rows.length, at: o.at || 0, d: o.d || '' }; } catch (e) {}
  }
  if (!PQM.idx || Date.now() - (PQM.idx.at || 0) > 600000) pqmFetch(quiet);
}
function pqmLoad() {
  pqmIndex4(false);
  pqmPf();   // 🔎s84 患者様のお名前の索引（メモリだけ）
  pqmBn();   // 🔎s90（b217）索引の骨（メモリだけ）
}
/* 🔎s90（b217・2026-12-09 松原さん「この読み込み画面も一切なしで、0秒表示されるように」）＝PC の salonJs（PQB・pqBone・pqPre・cpPqRecent1）と同じ型。
 *   ・索引の骨＝{api:'pipeBones'}（提携先の鏡だけ・外部通信0）を検索欄に初めて触れたとき1回（10分より古ければ取り直す・失敗したら60秒は撃ち直さない）。
 *     🔴PQM.bones はメモリだけ（id＝Salesforce のレコードの Id は端末の保存領域に入れない）
 *   ・最近開いた社＝localStorage 'cpPqRecent1'（管理番号だけ・最大8件・新しい順）。骨が届いたら既存のまとめ読み pdQ4（partnerDetailBatch・1日300件の予算）へ
 *   ・候補が3件以下＝pdQ4（すぐ自動で開く場面は撃たない）。候補に指を置いた先読みは監査の直し F2 で撤去（Salesforce の照会を b216 より増やさない） */
const pqmZ = k => String(k).replace(/^0+/, '');
const pqmBo = k => (PQM.bones && PQM.bones[pqmZ(k)]) || null;
const pqmRl = () => { try { const a = JSON.parse(localStorage.getItem('cpPqRecent1') || '[]'); return Array.isArray(a) ? a.slice(0, 8).map(String) : []; } catch (e) { return []; } };
const pqmRc = k => { try { k = String(k); const a = pqmRl().filter(x => x !== k); a.unshift(k); localStorage.setItem('cpPqRecent1', JSON.stringify(a.slice(0, 8))); } catch (e) {} };
async function pqmBn() {
  if (PQM.bf || Date.now() - (PQM.bt || 0) < (PQM.bones ? 600000 : 60000)) return;
  PQM.bf = true; PQM.bt = Date.now();
  let r = null;
  try { r = await api({ api: 'pipeBones' }, { quiet: 1 }); } catch (e) { r = null; }
  PQM.bf = false;
  if (!(r && r.ok && r.rows && Object.keys(r.rows).length)) return;
  PQM.bones = r.rows;
  pqmRl().forEach(k => { const o = pqmBo(k); if (o && o.id) pdQ4(o.id); });
}
function pqmBone(r, bn) {
  const c = pnd('div', 'pcard'), h = pnd('h4');
  h.appendChild(document.createTextNode(r[1])); h.appendChild(pnd('span', 'ppill', '#' + r[0]));
  if (bn && bn.status) h.appendChild(pnd('span', 'ppill ok', bn.status));
  if (bn && bn.active) h.appendChild(pnd('span', 'ppill' + (bn.active.indexOf('休') >= 0 ? ' wa' : ''), bn.active));
  c.appendChild(h);
  if (!bn) return c;
  c.appendChild(pnd('div', 'pmeta', '担当 ' + (bn.tanto || '—') + (bn.last ? '　/　最終活動 ' + bn.last : '')));
  if (bn.contract) { const s = pnd('div', 'psec'); s.appendChild(pnd('div', 'psh', '契約締結日')); s.appendChild(pnd('div', 'psub', bn.contract)); c.appendChild(s); }
  if (bn.nextDate || bn.nextNote) { const a = pnd('div', 'psec'); a.appendChild(pnd('div', 'psh', '次回アクション')); a.appendChild(pnd('div', 'psub', (bn.nextDate ? bn.nextDate + '　' : '') + (bn.nextNote || ''))); c.appendChild(a); }
  return c;
}
async function pqmFetch() {
  const quiet = !!arguments[0];   // 🧰s95 裏の先読み（pqmWarm4）は札を出さない。引数の形は番人 v241／v242 が切り出す形のまま
  if (PQM.fetching) return;
  PQM.fetching = true; PQM.ft = Date.now();
  const old = PQM.idx;
  let r = null;
  try { r = await (quiet ? api({ api: 'salonIndex' }, { quiet: 1, pre: 1 }) : api({ api: 'salonIndex' })); } catch (e) { r = null; }   // 🧰s95 裏の先読みは札なし・操作に数えない
  PQM.fetching = false;
  const el = $('pipeQ');
  if (!(r && r.ok && r.rows && r.rows.length)) { if (!PQM.idx && el && el.value) pqmIn(); return; }
  if (old && r.rows.length < old.n * 0.7 && Date.now() - (old.at || 0) < 3 * 864e5) return;
  const o = { rows: r.rows.map(x => [String(x[0]), String(x[1])]), at: Date.now(), d: new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10) };
  PQM.idx = { rows: pqmPrep(o.rows), n: o.rows.length, at: o.at, d: o.d };
  try { localStorage.setItem('cpSalIdx1', JSON.stringify(o)); } catch (e) {}
  if (!old && el && el.value.trim()) pqmIn();
}
function pqmFind(q) {
  const nq = pqmNk(q), out = { c: [], n: 0, ex: null, p: [], pn: 0 };
  if (!nq) return out;
  const ex = [], pre = [], part = [], dg = /^[0-9]+$/.test(nq), zq = nq.replace(/^0+/, ''), m = nq.match(/^([0-9]+)[_-]?(.+)$/);
  for (const r of (PQM.idx ? PQM.idx.rows : [])) {
    if (dg) { const rz = r[0].replace(/^0+/, ''); if (zq && rz === zq) ex.push(r); else if (zq && rz.indexOf(zq) === 0) pre.push(r); continue; }   // 🧰s83（b193 T-15）先頭のゼロを剥いで比べる
    if (m && m[2].length >= 2 && Number(r[0]) === Number(m[1]) && r[2].indexOf(m[2]) >= 0) { ex.push(r); continue; }   // 番号＋名前は登録名が2文字以上を含むときだけ（b174 監査 r2 と同じ）
    if (r[2] === nq) ex.push(r); else if (r[2].indexOf(nq) === 0) pre.push(r); else if (r[2].indexOf(nq) > 0) part.push(r);
  }
  const all = ex.concat(pre, part);
  out.n = all.length; out.c = all.slice(0, 10); out.ex = (dg && ex.length === 1 && !pre.length) ? ex[0] : null;   // 🧰s83 T-15：続く番号がある間は自動で開かない（Enter で一致を開く）
  if (PQM.pat && !dg) {   // 🔎s84 患者様のお名前（メモリの索引）＝一致→前方→部分・数字だけの語は当てない
    const pe = [], pf = [], pa = [];
    for (const y of PQM.pat) { if (y[2] === nq) pe.push(y); else if (y[2].indexOf(nq) === 0) pf.push(y); else if (y[2].indexOf(nq) > 0) pa.push(y); }
    const ap = pe.concat(pf, pa); out.pn = ap.length; out.p = ap.slice(0, 10);
  }
  return out;
}
function pqmMsg(t) { const c = $('pqCand'); if (!c) return; c.textContent = ''; if (t) c.appendChild(pnd('div', 'muted', t)); }
function pqmDraw(f, q) {
  const c = $('pqCand'); if (!c) return;
  c.textContent = ''; PQM.sel = f ? f.c : [];
  if (!f) return;
  const L1 = pqmNk(q).length;   // 🧰s83（b193 T-17）1文字のお名前は「👤 患者様名で探す」か Enter で探す（自動では撃たない）
  if (!f.n && !f.pn) { if (L1 >= 2) { c.appendChild(pnd('div', 'muted', 'サロン様の候補はありません＝打ち終わると患者様名で探します')); return; } if (L1) c.appendChild(pnd('div', 'muted', 'サロン様の候補はありません＝1文字のお名前は下のボタンか Enter で探します')); }
  f.c.forEach(r => { const b = pnd('button', 'chip', r[0] + '　' + r[1]); b.type = 'button'; b.style.margin = '4px 6px 0 0'; b.addEventListener('click', () => pqmOpen(r, true)); c.appendChild(b); });   // 🔎s90 監査の直し F2：指を置いた先読み（partnerDetail の pre）は撃たない＝開く側の pipeSearch と二重に Salesforce を照会しない
  if (f.n <= 3 && !(f.n === 1 && !f.pn) && !f.ex) f.c.forEach(r => { const o = pqmBo(r[0]); if (o && o.id) pdQ4(o.id); });   // 🔎s90 候補が3件以下＝既存のまとめ読みへ（すぐ自動で開く場面＝1件に決まった・一致の候補は撃たない）
  if (f.n > f.c.length) c.appendChild(pnd('div', 'muted', 'ほか ' + (f.n - f.c.length) + '件＝もう少し入れると絞れます'));
  /* 🔎s84 監査A critical-1：お名前の候補は直近200件だけの先出し。打った語のサーバ検索を走らせたら（PQM.sv）チップは引っ込め、件数は下の結果（全件）だけ */
  if (f.pn && PQM.sv !== q) {
    f.p.forEach(r => { const b = pnd('button', 'chip', '👤 ' + r[0] + (r[1] ? '（' + r[1] + '）' : '')); b.type = 'button'; b.style.margin = '4px 6px 0 0'; b.addEventListener('click', () => pqmPo(r, 1)); c.appendChild(b); });
    c.appendChild(pnd('div', 'muted', '👤 直近200件の中の候補です（全件は打つのが止まると下に出ます）' + (f.pn > f.p.length ? '・ほか ' + (f.pn - f.p.length) + '件' : '')));
  }
  if (f.pn && PQM.sv === q) c.appendChild(pnd('div', 'muted', '👤 患者様は下の検索結果（全件）に出ます'));
  if (L1) { const pb = pnd('button', 'chip', '👤 患者様名で探す'); pb.type = 'button'; pb.style.margin = '4px 6px 0 0'; pb.addEventListener('click', () => { clearTimeout(PQM.t); PQM.last = ''; pqmPat(1); }); c.appendChild(pb); }
}
function pqmIn(ev) {
  const el = $('pipeQ'); if (!el) return;
  /* ↕s78（b187・b186 監査 r-minor-1）：索引が後から届いた呼び出し（ev 無し）でも変換中を見る＝変換の途中の読みで開かない */
  if (ev) PQM.cmp = ev.type === 'compositionend' ? false : !!ev.isComposing;
  const q = el.value.trim(), cmp = ev ? !!ev.isComposing : !!PQM.cmp;
  clearTimeout(PQM.t);
  if (PQM.p) { PQM.p = 0; PQM.k = ''; const r0 = $('pipeRes'); if (r0) r0.textContent = ''; }
  if (!q) { pqmDraw(null); const p0 = $('pipeRes'); if (p0) p0.style.opacity = ''; return; }   // r-minor-2：空にしたら薄い表示を戻す
  if (!PQM.pat) pqmPf();
  if (!PQM.idx) {
    if (!PQM.fetching && Date.now() - PQM.ft > 60000) pqmFetch();
    if (PQM.fetching && !PQM.pat) { pqmMsg(''); return; }   // 🧹s91（b218）索引の初回も文字を出さない（届いたら pqmFetch が撃ち直す）
    if (!PQM.pat) { pqmMsg(''); if (!cmp && pqmNk(q).length >= 2) PQM.t = setTimeout(pqmPat, 700); return; }
  }
  const f = pqmFind(q); pqmDraw(f, q);
  const pr = $('pipeRes'); if (pr) pr.style.opacity = (PQM.k && !f.c.some(r => r[0] === PQM.k)) ? '.45' : '';
  if (cmp) return;
  if (f.n === 1 && !f.pn) { pqmOpen(f.c[0]); return; }
  if (f.ex) { const x = f.ex; PQM.t = setTimeout(() => pqmOpen(x), 600); return; }
  /* 🔎s84 監査A critical-1・minor-2：お名前では自動で開かない。サロン様の候補が0件なら打った語のまま0.7秒後にサーバ（1回・古い答えは PQM.seq で捨てる）・サロン様の索引を読み込み中は撃たない */
  if (!f.n && !cmp && pqmNk(q).length >= 2 && (PQM.idx || !PQM.fetching)) PQM.t = setTimeout(pqmPat, 700);
}
function pqmKey(ev) {
  if (!ev || ev.key !== 'Enter' || ev.isComposing || ev.keyCode === 229) return;
  clearTimeout(PQM.t);
  if (PQM.sel.length) { pqmOpen(PQM.sel[0], true); return; }
  PQM.last = ''; pqmPat(1);
}
function pqmPat(fz) {
  const el = $('pipeQ'); if (!el) return;
  const q = el.value.trim();
  if (pqmNk(q).length < (fz ? 1 : 2) || q === PQM.last) return;
  PQM.last = q; PQM.k = ''; PQM.p = 0;
  const pr = $('pipeRes'); if (pr) pr.style.opacity = '';
  pipeGoM(q);
  PQM.sv = q; if (PQM.pat) pqmDraw(pqmFind(q), q);   // 🔎s84 チップを引っ込める
}
function pqmOpen(r, force) {
  if (!r) return;
  clearTimeout(PQM.t);
  if (!force && PQM.k === r[0]) return;
  PQM.k = r[0]; PQM.last = '';
  const b = $('pipeRes'); if (!b) return;
  b.textContent = ''; b.style.opacity = '';
  pqmRc(r[0]);
  const q9 = ++PQM.seq;
  /* 🔎s90（b217）選んだ瞬間に本物の中身＝①控え（PDC4）が在れば全部の中身（3分以内に個別で取った物は📌も出さず取り直さない）②無ければ骨 ③骨も無ければ題名だけ。
   *   「読み込んでいます」は出さない。裏の pipeSearch は今までどおり0.2秒後に1回・届いたら控えへ・同じなら📌の行を消すだけ・失敗なら古い中身を残して⚠️の1行 */
  const bn = pqmBo(r[0]), id = bn && bn.id, hm = id ? PDC4[id] : null, fr = !!(hm && pdFresh4(id)), s0 = hm ? JSON.stringify(hm.r.partner) : '';
  const A = pnd('div'); let n = null;
  if (hm) {
    if (!fr) { n = pnd('div', 'muted', '📌 ' + pdHm4(hm.at) + ' 時点の内容（最新を確かめています…）'); A.appendChild(n); }
    A.appendChild(pipePartner(JSON.parse(s0)));
  } else {
    if (bn) { n = pnd('div', 'muted', '📌 索引の内容（くわしい中身を取りにいっています）'); A.appendChild(n); }
    A.appendChild(pqmBone(r, bn));
  }
  b.appendChild(A);
  const bad = m => { if (n) { n.textContent = '⚠️ 最新に更新できませんでした（' + (hm ? pdHm4(hm.at) + ' 時点の内容' : '索引の内容のまま') + '）'; return; } A.appendChild(pnd('div', 'muted', m)); };
  if (fr) return;
  PQM.p = 1;
  PQM.t = setTimeout(async () => {
    PQM.p = 0;
    if (q9 !== PQM.seq) return;
    try {
      const x = await api({ api: 'pipeSearch', q: r[0] });
      if (q9 !== PQM.seq) return;
      const sx = x.partner ? JSON.stringify(x.partner) : '', i2 = (x.partner && x.partner.id) || id;
      if (sx && i2 && !x.ambiguous) { PDC4[i2] = { r: { ok: true, partner: JSON.parse(sx) }, at: Date.now() }; if (x.warn || x.fbErr) PDC4[i2].b = 1; }   // 🔎s90 監査の直し F3：あいまいは控えない・注意つきは次に必ず取り直す
      if (hm && sx === s0 && !x.warn && !x.fbErr && !x.ambiguous) { if (n && n.parentNode) n.parentNode.removeChild(n); return; }
      const w = pnd('div');
      if (x.warn) w.appendChild(pnd('div', 'muted', '⚠️ ' + x.warn));
      if (x.fbErr) w.appendChild(pnd('div', 'muted', '⚠️ フィードバック実施の取得に失敗：' + x.fbErr));
      if (x.partner) { x.partner._amb = !!x.ambiguous; w.appendChild(pipePartner(x.partner)); }
      else w.appendChild(pnd('div', 'muted', x.note || 'Salesforce にこの管理番号の提携先が見つかりませんでした'));
      if (A.parentNode) A.parentNode.replaceChild(w, A);
    } catch (e) { if (q9 === PQM.seq) bad(e.message); }
  }, 200);
}
if ($('pipeQ')) {
  const q0 = $('pipeQ');
  q0.addEventListener('focus', pqmLoad);
  q0.addEventListener('input', pqmIn);
  q0.addEventListener('compositionstart', () => { PQM.cmp = true; });
  q0.addEventListener('compositionend', pqmIn);
  q0.addEventListener('keydown', pqmKey);
}
/* ==== 🔎 即時候補 おわり ==== */

if ($('btnPipeReset')) $('btnPipeReset').addEventListener('click', () => {
  clearTimeout(PQM.t); PQM.p = 0; PQM.k = ''; PQM.last = ''; PQM.sel = []; PQM.seq++; pqmMsg('');
  const b = $('pipeRes'); if (b) { b.textContent = ''; b.style.opacity = ''; }
  const q = $('pipeQ'); if (q) { q.value = ''; q.focus(); }
});
/* 🔎s77：検索ボタン（btnPipeGo）は撤去（打つだけで出る）。横断検索（患者様名）の本体は pipeGoM＝打つのが止まったら・Enter で呼ぶ。
 *   index.html と app.js は同じ版（cp-shell-v77）で入れ替わる＝旧ボタンの配線は残さない（画面に無い部品を触るコードを増やさない＝v26） */
async function pipeGoM(q) {
  const b = $('pipeRes'); if (!b) return;
  if (!q) { b.textContent = '患者様名・提携サロン名・管理番号のいずれかを入れてください'; return; }
  b.textContent = '検索中…（Salesforceを横断）';
  const q9 = ++PQM.seq;
  try {
    const r = await api({ api: 'pipeSearch', q });
    if (q9 !== PQM.seq) return;   // 🔎s77：古い問い合わせは捨てる
    b.textContent = '';
    if (r.warn) b.appendChild(pnd('div', 'muted', '⚠️ ' + r.warn));
    if (r.fbErr) b.appendChild(pnd('div', 'muted', '⚠️ フィードバック実施の取得に失敗：' + r.fbErr));
    if (r.partner) { r.partner._amb = !!r.ambiguous; b.appendChild(pipePartner(r.partner)); }
    if (r.patients && r.patients.length) {
      const s = pnd('div', 'psec');
      s.appendChild(pnd('div', 'psh', '患者様 ' + r.patients.length + '件（コンバージョン前後の進捗）'));
      r.patients.forEach(p => s.appendChild(pipePatient(p)));
      b.appendChild(s);
    }
    if (r.note) b.appendChild(pnd('div', 'muted', r.note));
  } catch (e) { if (q9 === PQM.seq) b.textContent = e.message; }
}

/* ==== レシート ==== */
let rcB64 = null, rcName = null;
/* 🧹s86（b200・2026-11-25 松原指示④）📤 月次報告をSlackへ＝PC の Reports の krDraft／krSend と同じ口（{api:'keihiDraft'}／{api:'keihiSend'}）。
 *   下書き→本文を直す→「この内容で送信」を押すと「#経費精算 へ送る・取り消せない」の確認（PC b199 の krSend と同じ・監査 major-4）→ はいのときだけ送る。送れたら本文と送信ボタンを下ろす */
let krFiles4 = [];
if ($('btnKrDraft')) $('btnKrDraft').addEventListener('click', async () => {
  const b = $('btnKrDraft'), res = $('krRes');
  b.disabled = true; res.className = 'result'; res.textContent = '下書きをつくっています…';
  try {
    const r = await api({ api: 'keihiDraft', ym: ($('krYm') || {}).value || '' });
    krFiles4 = r.files || [];
    if ($('krYm') && r.ym) $('krYm').value = r.ym;
    $('krText').value = r.text || '';
    $('krFiles').textContent = '添付：' + (krFiles4.map(f => f.name).join('・') || 'なし') + ((r.warn || []).length ? '　⚠️ ' + r.warn.join('／') : '');
    $('krBox').classList.remove('hidden'); $('btnKrSend').classList.remove('hidden');
    res.textContent = r.label ? r.label + 'の下書きです（直してから送れます・押すまで送りません）' : '';
  } catch (e) { res.className = 'result ng'; res.textContent = e.message; }
  finally { b.disabled = false; }
});
if ($('btnKrSend')) $('btnKrSend').addEventListener('click', async () => {
  const b = $('btnKrSend'), res = $('krRes');
  if (b.disabled) return;
  /* 🧹s86（監査 major-4）：#経費精算 へ Slack 送信＝送ったら取り消せない（PC b199 の krSend と同じ確認・v75 の台帳 keihiSend4） */
  if (!confirm('#経費精算 へ月次報告（本文と PDF）を送ります。送ったら取り消せません。よろしいですか？')) return;
  b.disabled = true; b.textContent = '送信中…';
  try {
    const r = await api({ api: 'keihiSend', text: $('krText').value, files: krFiles4 });
    res.className = 'result ok'; res.textContent = r.msg || '送りました';
    $('krText').value = ''; $('krBox').classList.add('hidden');
  } catch (e) { res.className = 'result ng'; res.textContent = e.message; }
  finally { b.disabled = false; b.textContent = '📤 この内容で送信'; }
});

$('rcTarget').addEventListener('click', ev => {
  const b = ev.target.closest('.seg-btn');
  if (!b) return;
  document.querySelectorAll('#rcTarget .seg-btn').forEach(x => x.classList.toggle('active', x === b));
});

$('rcFile').addEventListener('change', async ev => {
  const f = ev.target.files[0];
  if (!f) return;
  $('rcFileLabel').textContent = '処理中…';
  try {
    const { b64, w, h } = await shrinkImage(f, 1600, 0.8);
    rcB64 = b64;
    rcName = 'receipt_' + new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14) + '.jpg';
    $('rcPreview').src = 'data:image/jpeg;base64,' + b64;
    $('rcPreview').classList.remove('hidden');
    $('rcFileLabel').textContent = `${f.name}（${w}×${h}・${Math.round(b64.length * 0.75 / 1024)}KB）`;
    $('btnSendReceipt').disabled = false;
  } catch (e) {
    $('rcFileLabel').textContent = '📷 撮影 / 画像を選択';
    showErr('画像処理に失敗: ' + e.message);
  }
});

function shrinkImage(file, maxPx, quality) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, maxPx / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
      const cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      cv.getContext('2d').drawImage(img, 0, 0, w, h);
      const dataUrl = cv.toDataURL('image/jpeg', quality);
      resolve({ b64: dataUrl.split(',')[1], w, h });
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('画像を読み込めません')); };
    /* 🔴デコードが返らない日に、経過秒だけが回り続けるのを止める（15秒で正直に諦める） */
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) {} reject(new Error('画像の読み込みに時間がかかりすぎました（別の写真でお試しください）')); }, 15000);
    img.src = url;
  });
}

$('btnSendReceipt').addEventListener('click', async () => {
  if (!rcB64) return;
  const target = document.querySelector('#rcTarget .seg-btn.active').dataset.v;
  const out = $('rcResult');
  out.className = 'result';
  out.textContent = '送信中…';
  $('btnSendReceipt').disabled = true;
  try {
    const d = await api({ api: 'receipt', b64: rcB64, name: rcName, target });
    out.className = 'result ok';
    out.textContent = '送信しました ' + (d.msg || '');
    rcB64 = null;
    $('rcPreview').classList.add('hidden');
    $('rcFileLabel').textContent = '📷 撮影 / 画像を選択';
    $('rcFile').value = '';
  } catch (e) {
    out.className = 'result ng';
    out.textContent = e.message;
    $('btnSendReceipt').disabled = false;
  }
});

/* b157 R7_pwa: daily report */
/* 📔s76（b184・2026-10-29）＝シートの項目が変わっても追従する（PC の npBuild／npDiff と同じ規則）。
 *   ①質問の欄はサーバの qs（番号・見出しの文・列）から毎回作る＝欄の数・文言を焼き込まない
 *   ②前回の構成（タブ名・見出しの行・名前の列・qs）を端末（localStorage npLay）に控え、変わったら1行で知らせる
 *   ③書きかけは見出しの文で端末（npDraft）に控える＝並びが変わっても中身が別の欄に入らない。消えた項目・前の日の書きかけは捨てずに見せる
 *   ④保存は sig（見出しの文字→列）と ans（qs と同じ並び・未編集は null）。サーバが書く直前の見出しと違えば書かない */
let _npState = null, _npStale = false, _npBusy = false, _npOpened = false;

function npMessage(id, text) {
  const node = $(id);
  node.style.display = '';
  node.textContent = text;
  return node;
}
function npLink(node, url, text) {
  if (!url) return;
  try {
    const target = new URL(url);
    if (target.protocol !== 'https:') return;
    const link = pnd('a', '', text);
    link.href = target.href;
    link.target = '_blank';
    link.rel = 'noopener';
    node.appendChild(link);
  } catch (e) {}
}
function npLsG(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
function npLsS(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function npQt(l) { return String(l || '').replace(/^[QqＱｑ] ?[0-9０-９]+[ 　.:：、．]*/, ''); }
/* 前回 a と今回 b の構成の差（PC の npDiff と同じ規則・同じ文言） */
function npDiff(a, b) {
  if (!a || !b || !a.qs || !b.qs) return [];
  const o = [], u = {}, A = a.qs, B = b.qs, rest = [], gone = [];
  if (a.tab && b.tab && a.tab !== b.tab) o.push('タブ名が「' + a.tab + '」→「' + b.tab + '」に変わりました');
  if (a.hdr && b.hdr && a.hdr !== b.hdr) o.push('見出しの行が' + a.hdr + '→' + b.hdr + '行目に移りました');
  if (a.name && b.name && a.name !== b.name) o.push('名前の列が' + a.name + '→' + b.name + 'に移りました');
  for (let i = 0; i < A.length; i++) {
    let h = -1;
    for (let j = 0; j < B.length; j++) if (!u[j] && B[j].label === A[i].label) { h = j; break; }
    if (h < 0) { rest.push(A[i]); continue; }
    u[h] = 1;
    if (B[h].colA !== A[i].colA) o.push('Q' + B[h].n + ' の列が' + A[i].colA + '→' + B[h].colA + 'に移りました');
  }
  for (let i = 0; i < rest.length; i++) {
    let h2 = -1;
    for (let j = 0; j < B.length; j++) if (!u[j] && B[j].n === rest[i].n) { h2 = j; break; }
    if (h2 < 0) { gone.push(rest[i]); continue; }
    u[h2] = 1;
    o.push('Q' + rest[i].n + ' の見出しが『' + npQt(rest[i].label) + '』→『' + npQt(B[h2].label) + '』に変わりました' +
      (B[h2].colA !== rest[i].colA ? '（列も' + rest[i].colA + '→' + B[h2].colA + '）' : ''));
  }
  for (let j = 0; j < B.length; j++) if (!u[j]) o.push('Q' + B[j].n + '『' + npQt(B[j].label) + '』が増えました（' + B[j].colA + '列）');
  for (let i = 0; i < gone.length; i++) o.push('Q' + gone[i].n + '『' + npQt(gone[i].label) + '』が無くなりました');
  return o;
}
/* 書きかけ＝{d:シートの対象日, by:{見出しの文:書きかけ}, ol */
/* 📔s76 r3（軽微-1）：箱へ入れるとき、同じ鍵に違う中身が既にあれ */
function npOldPut(x, k, v) {
  let k2 = k, n = 1;
  while (Object.prototype.hasOwnProperty.call(x.old, k2) && x.old[k2] !== v) k2 = k + '（' + (++n) + '）';
  x.old[k2] = v;
}
function npDraftG(d) {
  const x = npLsG('npDraft') || {};
  if (!x.by) x.by = {};
  if (!x.old) x.old = {};
  if (x.d && x.d !== d) x.by = {};   // 🧰s83（監査A major-2）前の日の書きかけは残さない（第三者の実名が入りうる）
  Object.keys(x.old).forEach(k => { if (k.indexOf(d + '｜') !== 0) delete x.old[k]; });
  x.d = d;
  npLsS('npDraft', x);
  return x;
}
function npDraftPut(label, value, base) {
  const x = npLsG('npDraft') || {};
  if (!x.by) x.by = {};
  if (!x.old) x.old = {};
  if (_npState) x.d = _npState.sheetDate;
  const v = String(value || '').trim();
  if (v && v !== String(base || '').trim()) x.by[label] = value; else delete x.by[label];
  npLsS('npDraft', x);
}
function npDraftDrop(labels) {
  const x = npLsG('npDraft');
  if (!x || !x.by) return;
  (labels || []).forEach(l => { delete x.by[l]; });
  npLsS('npDraft', x);
}
function npOrph(x, used) {
  const box = $('npOrph');
  box.replaceChildren();
  const list = [];
  Object.keys(x.by || {}).forEach(k => { if (!used[k] && String(x.by[k] || '').trim()) list.push([k, x.by[k]]); });
  Object.keys(x.old || {}).forEach(k => { if (String(x.old[k] || '').trim()) list.push([k, x.old[k]]); });
  if (!list.length) { box.style.display = 'none'; return; }
  box.style.display = '';
  box.appendChild(pnd('b', '', '📝 消えた項目・前の日の書きかけ（捨てていません＝必要なら写して使ってください）'));
  list.forEach(([k, v]) => {
    const p = pnd('div', '', '【' + k + '】\n' + v);
    p.style.margin = '6px 0';
    p.style.whiteSpace = 'pre-wrap';
    box.appendChild(p);
  });
  const b = pnd('button', 'btn', 'この書きかけを片づける');
  b.type = 'button';
  b.addEventListener('click', () => {
    const y = npLsG('npDraft') || {};
    const by = {};
    Object.keys(y.by || {}).forEach(q => { if (used[q]) by[q] = y.by[q]; });
    y.by = by;
    y.old = {};
    npLsS('npDraft', y);
    box.style.display = 'none';
  });
  box.appendChild(b);
}
/* 質問の欄をサーバの qs から作る（id は npQ1〜npQN＝並び順・中身の鍵は見出しの文） */
/* 📔s76 r2（重要-1）：シートに値がある欄には書きかけを入れない＝箱へ移し、欄はシートの今の値（PC と同じ文言） */
const NPMV = '📝 シートに値があるので書きかけは下の箱へ移しました／';
function npBuild(r) {
  const box = $('npQs');
  box.replaceChildren();
  const Q = r.qs || [], VA = r.values || [], x = npDraftG(r.sheetDate), used = {};
  Q.forEach((q, i) => {
    const val = String(VA[i] || ''), d = x.by[q.label];
    used[q.label] = 1;
    /* 📔s76 r3（軽微-2）：この画面から書いた欄（✅＝r.mine）は */
    const dd = !!(d != null && String(d).trim() && String(d).trim() !== val.trim()), mvd = dd && !!val.trim() && !(r.mine && r.mine[i]);
    if (mvd) { npOldPut(x, x.d + '｜' + q.label, d); delete x.by[q.label]; }   // 箱へ移す（今日の欄には入れない）
    const L = pnd('label', 'field-label', q.label || ('Q' + q.n));
    L.id = 'npL' + (i + 1);
    L.htmlFor = 'npQ' + (i + 1);
    const t = document.createElement('textarea');
    t.id = 'npQ' + (i + 1);
    t.rows = 3;
    t.value = val;
    t.defaultValue = val;   // 読み込んだ値は「書きかけ」に数えない（新しい版が入ったときの読み直しの判定 swDirty）
    t.setAttribute('aria-describedby', 'npQ' + (i + 1) + 'N');
    const cap = pnd('div', 'edit-note', '');
    cap.id = 'npQ' + (i + 1) + 'N';
    if (dd && !mvd) {
      t.value = d;
      cap.textContent = '📝 書きかけを戻しました（まだシートには書いていません）';
      cap.style.color = 'var(--warn)';
    } else if (val.trim() && r.mine && r.mine[i]) {
      cap.textContent = (mvd ? NPMV : '') + '✅ この画面から書き込み済み＝直すなら書き換えて押すだけ（印は要りません）';
      cap.style.color = 'var(--ok)';
    } else if (val.trim()) {
      cap.textContent = (mvd ? NPMV : '') + '⚠️ 他で書かれた値があります＝このままだと触りません（上書きするなら下の印を入れてください）';
      cap.style.color = 'var(--warn)';
    } else {
      cap.textContent = '未記入＝ここに書けば ' + r.row + '行目の' + q.colA + '列に入ります';
      cap.style.color = 'var(--sub)';
    }
    t.addEventListener('input', () => npDraftPut(q.label, t.value, val));
    box.appendChild(L);
    box.appendChild(t);
    box.appendChild(cap);
  });
  npLsS('npDraft', x);
  npOrph(x, used);
}
function npLock(on) {
  _npBusy = on;
  $('npLoadBtn').disabled = on;
  $('npSaveBtn').disabled = on || !(_npState && _npState.row) || !!(_npState && _npState.ro);   // 📔s76 r2：読み込みだけのタブは押せない
  document.querySelectorAll('#npQs textarea').forEach(t => { t.readOnly = on; });   // 📔s76：欄の数はシート次第
  $('npForce').disabled = on;
}
async function npLoad() {
  if (_npBusy) return;
  npLock(true);
  npMessage('npStat', '今日のシートを読み込み中…');
  try {
    const r = await api({ api: 'nippoSheetLoad' });
    if (!r || !r.ok || !r.row) {
      _npState = null;
      const st = npMessage('npStat', '⚠️ ' + ((r && r.msg) || '読み込めませんでした'));
      npLink(st, r && r.url, ' シートを開く →');
      return;
    }
    _npState = r;
    const sd = String(r.sheetDate || '').replace(/-/g, '/');
    const st = npMessage('npStat', '✅ シートの対象日 ' + (r.sheetDate || '?') + '／あなたの行＝' + r.row + '行目（質問 ' + (r.qs || []).length + '問）' +
      ((sd && r.today && sd !== r.today) ? ('　⚠️ シートの日付が今日(' + r.today + ')と違います。シートの更新前かもしれません') : '') +
      (r.ro ? ('　⚠️ ' + (r.roMsg || '読み込みだけのタブです（書き込みはしません）')) : ''));
    npLink(st, r.url, ' シートで開く →');
    const linkBox = $('npSheetLink');
    linkBox.replaceChildren();
    npLink(linkBox, r.url, 'シートを開く');
    const hint = $('npHint');
    hint.style.display = r.hint && String(r.hint).trim() ? '' : 'none';
    hint.textContent = r.hint ? '📌 参考：前回書いた「今日の一点」＝ ' + r.hint : '';
    const cur = { tab: r.tab, hdr: r.hdrRow, name: r.nameColA, qs: r.qs || [] }, df = npDiff(npLsG('npLay'), cur), cg = $('npChg');
    if (df.length) { cg.style.display = ''; cg.textContent = 'ℹ️ シートの項目が変わりました（自動で合わせました）：' + df.join('／'); }
    else cg.style.display = 'none';
    npLsS('npLay', cur);
    npBuild(r);
    $('npForce').checked = false;
    _npStale = false;
    $('npRes').style.display = 'none';
    $('npForm').style.display = '';
  } catch (e) {
    _npState = null;
    /* 🆕s60：ok:false の理由と、シートを開くリンク（url）は */
    const d = e && e.data;
    const st = npMessage('npStat', d && d.msg ? d.msg : '通信エラー：' + e.message);
    if (d && d.url) npLink(st, d.url, ' シートを開く →');
  } finally {
    npLock(false);
  }
}
async function npSave() {
  if (_npBusy) return;
  if (!_npState || !_npState.row) {
    npMessage('npStat', '先に「📥 今日のシートを読み込む」を押してください');
    return;
  }
  if (_npState.ro) { npMessage('npRes', '⚠️ ' + (_npState.roMsg || '読み込みだけのタブです')); return; }   // 📔s76 r2：総当たりで見つけたタブには書かない
  const Q = _npState.qs || [], base = _npState.base || [], ans = [];
  let changed = 0;
  for (let i = 0; i < Q.length; i++) {
    const el = $('npQ' + (i + 1)), value = el ? String(el.value || '').trim() : '';
    if (el && value !== String(base[i] || '').trim()) { ans.push(value); changed++; } else ans.push(null);
  }
  const payload = { sig: _npState.sig, base, ans, force: !!$('npForce').checked, allowStaleDate: !!_npStale };
  if (!changed) { npMessage('npRes', '直した欄がありません'); return; }
  npLock(true);
  $('npSaveBtn').textContent = '書き込み中…';
  let reload = false;
  try {
    const r = await api({ api: 'nippoSheetSave', payload });
    _npStale = !!(r && r.staleDate);
    const res = npMessage('npRes', (r && r.msg) || '応答なし');
    npLink(res, r && r.url, ' シートで確認する →');
    if (!r || !r.ok) return;
    if (r.written) npDraftDrop(r.written);   // 書けた欄の書きかけは片づける（書けなかった欄は残す）
    reload = !!(r.done && r.done.length);
  } catch (e) {
    /* 🆕s60：サーバが ok:false で返した理由（日付が違う＝sta */
    const d = e && e.data;
    _npStale = !!(d && d.staleDate);
    const res = npMessage('npRes', d && d.msg ? d.msg : '通信エラー：' + e.message);
    if (d && d.url) npLink(res, d.url, ' シートで確認する →');
  } finally {
    $('npSaveBtn').textContent = '今日の日誌シートへ書く';
    npLock(false);
  }
  if (reload) await npLoad();
}
if ($('view-nippo')) {
  const section = $('view-nippo');
  section.classList.add('edit-form');
  /* 🧹s86：見出し（.sec-title）は外した＝初めての読み込みは 📔 のシートを開いたとき（nikkiOpen4） */
  $('npLoadBtn').addEventListener('click', npLoad);
  $('npSaveBtn').addEventListener('click', npSave);
}

/* 🆕カレンダー登録（calParse→下書きカード→承認→calCrea */
let calDraftData = null;

async function copyText(text, btn) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(text);
    else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    if (btn) { const t = btn.textContent; btn.textContent = '✅ コピーしました'; setTimeout(() => { btn.textContent = t; }, 1500); }
  } catch (e) { showErr('コピーに失敗: ' + e.message); }
}

if ($('btnCalParse')) $('btnCalParse').addEventListener('click', async () => {
  const out = $('calResult');
  const text = $('calTx') ? $('calTx').value.trim() : '';
  if (!text) { out.className = 'result ng'; out.textContent = '予定を書いてから解析を押してください'; return; }
  out.className = 'result';
  out.textContent = '解析中…（登録はまだされません）';
  $('btnCalParse').disabled = true;
  $('calDraft').classList.add('hidden');
  $('calDone').classList.add('hidden');
  try {
    const d = await api({ api: 'calParse', text });
    calDraftData = d.draft || null;
    if (!calDraftData) throw new Error('下書きが返りませんでした');
    out.textContent = '';
    $('calDraftBody').innerHTML =
      '<b>' + esc(calDraftData.title || '') + '</b><br>' +
      esc(String(calDraftData.start || '').replace('T', ' ')) + ' 〜 ' + esc(String(calDraftData.end || '').replace(/^.*T/, '')) +
      (calDraftData.online ? '<br><span class="pill">オンライン（Meet発行）</span>' : '') +
      (calDraftData.memo ? '<br><span class="muted">' + esc(calDraftData.memo) + '</span>' : '');
    $('calDraft').classList.remove('hidden');
  } catch (e) {
    out.className = 'result ng';
    out.textContent = e.message;
  } finally {
    $('btnCalParse').disabled = false;
  }
});

if ($('btnCalOk')) $('btnCalOk').addEventListener('click', async () => {
  if (!calDraftData) return;
  const out = $('calResult');
  out.className = 'result';
  out.textContent = '登録中…';
  $('btnCalOk').disabled = true;
  try {
    const dft = Object.assign({}, calDraftData, { buffer: !!($('calBuffer') && $('calBuffer').checked) });
    const d = await api({ api: 'calCreate', draft: dft });   // 🔴doPost契約のキー名は draft（dftでは no_draft になる）
    out.textContent = '';
    $('calDraft').classList.add('hidden');
    $('calTx').value = '';
    $('calDoneMsg').textContent = '✅ ' + (d.msg || '登録しました') + (d.when ? '｜' + d.when : '') +
      (d.needAdv ? '（Meetリンクは保留＝ブラウザ版のCalendar APIサービス追加が必要）' : '');
    const hasMeet = !!(d.meet);
    $('calMeetRow').classList.toggle('hidden', !hasMeet);
    if (hasMeet) {
      $('calMeetUrl').textContent = d.meet;
      $('btnMeetCopy').onclick = () => copyText(d.meet, $('btnMeetCopy'));
    }
    const hasDraft = !!(d.draft);
    $('calMsgDraft').classList.toggle('hidden', !hasDraft);
    $('btnCalMsgCopy').classList.toggle('hidden', !hasDraft);
    if (hasDraft) {
      $('calMsgDraft').textContent = d.draft;
      $('btnCalMsgCopy').onclick = () => copyText(d.draft, $('btnCalMsgCopy'));
    }
    $('calDone').classList.remove('hidden');
    calDraftData = null;
  } catch (e) {
    out.className = 'result ng';
    out.textContent = e.message;
  } finally {
    $('btnCalOk').disabled = false;
  }
});

/* ==== 🆕2026-07-24 任務B：候補日時ファインダー（{api:'slotFind', durMin, periodText}） ====
 * スロット計算はサーバ1箇所（apiSlotFind）＝ここは表示のみ。エラー理由は必ず表示（黙殺しない） */
if ($('btnSlotFind')) $('btnSlotFind').addEventListener('click', async () => {
  const out = $('sfResult'), daysBox = $('sfDays'), msgBox = $('sfMsgBox');
  const p = $('sfPeriod') ? $('sfPeriod').value.trim() : '';
  if (!p) { out.className = 'result ng'; out.textContent = '期間を書いてください（例「来週」「8月第1週」）'; return; }
  const du = parseInt($('sfDur') ? $('sfDur').value : '30', 10) || 30;
  out.className = 'result';
  out.textContent = '洗い出し中…（カレンダー照合）';
  if (daysBox) daysBox.innerHTML = '';
  if (msgBox) msgBox.classList.add('hidden');
  $('btnSlotFind').disabled = true;
  try {
    const d = await api({ api: 'slotFind', durMin: du, periodText: p });
    const days = d.days || [];
    out.className = 'result';
    out.textContent = d.period
      ? '対象期間 ' + (d.period.label || '') + (d.period.how ? '（' + d.period.how + '）' : '') : '';
    if (!days.length) {
      if (daysBox) daysBox.innerHTML = '<div class="muted pad">' + esc(d.note || 'この期間に条件を満たす空き枠がありません') + '</div>';
      return;
    }
    if (daysBox) daysBox.innerHTML = days.map(dd =>
      '<div class="field-label">' + esc(dd.d || '') + '</div><div class="chips">' +
      (dd.ts || []).map(t => '<span class="chip" style="cursor:default">' + esc(t) + '</span>').join('') +
      ((dd.more || 0) > 0 ? '<span class="chip" style="cursor:default;opacity:.6">ほか ' + (+dd.more || 0) + '件</span>' : '') +
      '</div>').join('');
    if (d.msg && $('sfMsg') && msgBox) {
      $('sfMsg').value = d.msg;
      msgBox.classList.remove('hidden');
    }
  } catch (e) {
    out.className = 'result ng';
    out.textContent = e.message;
  } finally {
    $('btnSlotFind').disabled = false;
  }
});
if ($('btnSfCopy')) $('btnSfCopy').addEventListener('click', () =>
  copyText($('sfMsg') ? $('sfMsg').value : '', $('btnSfCopy')));

/* ==== 📖s47 読書（2026-08-26 松原指示＝スマホにもProgress。PC版b142と同じ実体） ====
 * doPostの5口（books/bookSave/bookRead/bookScan/bookDelete）だけを使う。
 * 🔴書名は必ず esc()/textContent で入れる（PC版と同じ約束＝書名に何が入っても崩れない）。
 * 🔴削除・読了は押す前に confirm で書名を出す（PC版 bkDel/bkFinish と同じ文言・同じ厳しさ）。 */
let bkBooks = { now: [], done: [] };
let bkStV = '読書中';

function bkPut(b) {
  if (!b) return;
  const f = a => (a || []).filter(x => String(x.ts) !== String(b.ts));
  bkBooks.now = f(bkBooks.now); bkBooks.done = f(bkBooks.done);
  if (b.status === '読了') bkBooks.done = [b].concat(bkBooks.done || []);
  else bkBooks.now = (bkBooks.now || []).concat([b]);
  (bkBooks.now || []).sort((x, y) => String(x.due || '9999').localeCompare(String(y.due || '9999')));
}

function renderBooks() {
  const box = $('bookList');
  if (!box) return;
  box.innerHTML = '';
  const ns = bkBooks.now || [];
  if (!ns.length) box.innerHTML = '<div class="muted pad">いま読んでいる本はまだありません。下の「➕ 本を追加する」から登録してください</div>';
  ns.forEach(b => {
    const div = document.createElement('div');
    div.className = 'card';
    let due = '';
    if (b.due) due = '｜期限 ' + esc(b.due) + (b.over ? '（超過）' : (b.days != null ? ('（あと' + b.days + '日' + (b.perDay ? '・1日' + b.perDay + 'p' : '') + '）') : ''));
    div.innerHTML =
      '<div><b>' + esc(b.title) + '</b>' + (b.author ? ' <span class="muted" style="font-size:12px">' + esc(b.author) + '</span>' : '') + '</div>' +
      '<div class="muted" style="font-size:12px">' + (b.pages ? (b.read + ' / ' + b.pages + 'p（残り' + b.remain + 'p）') : (b.read + 'p まで')) + due + '</div>' +
      (b.pages ? '<div class="bk-bar"><i style="width:' + (b.pct || 0) + '%"></i></div>' : '') +
      '<div class="bk-row">' +
      '<input type="number" min="0" value="' + (parseInt(b.read, 10) || 0) + '" id="bkR_' + escAttr(b.ts) + '">' +
      /* 📅b144（松原指示③）：期限は**登録のあと**にここで入れる。選ん */
      '<input type="date" value="' + escAttr(b.due || '') + '" id="bkD_' + escAttr(b.ts) + '" title="読み切る期限" data-bk="due" data-ts="' + escAttr(b.ts) + '">' +
      '<button class="btn btn-small" data-bk="go" data-ts="' + escAttr(b.ts) + '">ここまで読んだ</button>' +
      '<button class="btn btn-small" data-bk="fin" data-ts="' + escAttr(b.ts) + '">📗 読了にする</button>' +
      '<button class="btn btn-small" data-bk="del" data-ts="' + escAttr(b.ts) + '">🗑 リセット</button>' +
      '</div>';
    box.appendChild(div);
  });
  const ds = bkBooks.done || [];
  if (ds.length) {
    const det = document.createElement('details');
    const sm = document.createElement('summary');
    sm.className = 'muted';
    sm.textContent = '📚 読み終えた本（' + ds.length + '冊）';
    det.appendChild(sm);
    ds.forEach(b => {
      const r = document.createElement('div');
      r.className = 'bk-done';
      const l = document.createElement('span');
      l.textContent = b.title + (b.author ? '／' + b.author : '') + (b.pages ? '（' + b.pages + 'p）' : '');
      const rt = document.createElement('span');
      rt.className = 'muted';
      rt.textContent = b.finished || '';
      const xb = document.createElement('button');
      xb.className = 'btn btn-small';
      xb.textContent = '🗑';
      xb.dataset.bk = 'del'; xb.dataset.ts = b.ts;
      r.appendChild(l); r.appendChild(rt); r.appendChild(xb);
      det.appendChild(r);
    });
    box.appendChild(det);
  }
}

async function loadBooks() {
  const box = $('bookList');
  if (!box) return;
  box.innerHTML = '<div class="muted pad">読み込み中…</div>';
  try {
    const d = await api({ api: 'books' });
    bkBooks = { now: d.now || [], done: d.done || [] };
    renderBooks();
  } catch (e) {
    box.innerHTML = '<div class="muted pad">取得失敗</div>';
    showErr(e.message);
  }
}
if ($('btnBookReload')) $('btnBookReload').addEventListener('click', loadBooks);

/* ⚡s72（A）：読書の書き込みは押した瞬間に一覧へ描く。サーバの返事の本 */
const bkSnap4 = () => JSON.stringify({ n: bkBooks.now || [], d: bkBooks.done || [] });
const bkBack4 = s => { try { const o = JSON.parse(s); bkBooks.now = o.n; bkBooks.done = o.d; renderBooks(); } catch (e) {} };
const bkFind4 = ts => { const x = (bkBooks.now || []).concat(bkBooks.done || []).find(y => String(y.ts) === String(ts)); return x ? JSON.parse(JSON.stringify(x)) : null; };
const bkCalc4 = b => { const p = +b.pages || 0, r = Math.max(0, parseInt(b.read, 10) || 0); b.read = r; if (p) { b.remain = Math.max(0, p - r); b.pct = Math.min(100, Math.round(r / p * 100)); } return b; };
/* 📅b144：期限は change で拾う（クリックの委譲では日付の確定を拾えない） */
if ($('bookList')) $('bookList').addEventListener('change', async ev => {
  const el = ev.target;
  if (!el || el.dataset.bk !== 'due') return;
  const s9 = bkSnap4(), c9 = bkFind4(el.dataset.ts);
  if (c9) { c9.due = el.value; c9.days = null; c9.over = false; c9.perDay = 0; bkPut(c9); renderBooks(); }
  try {
    const r = await api({ api: 'bookSave', p: { ts: el.dataset.ts, due: el.value } });
    showOk(r.msg || '期限を入れました');
    bkPut(r.book); renderBooks();
  } catch (e) { if (!e.dup) bkBack4(s9); showErr(e.message); }
});
if ($('bookList')) $('bookList').addEventListener('click', async ev => {
  const btn = ev.target.closest('button[data-bk]');
  if (!btn) return;
  const ts = btn.dataset.ts;
  const b = (bkBooks.now || []).concat(bkBooks.done || []).find(x => String(x.ts) === String(ts));
  if (!b) return;
  if (btn.dataset.bk === 'go') {
    const e = $('bkR_' + ts);
    if (!e) return;
    btn.disabled = true;
    const s9 = bkSnap4(), c9 = bkFind4(ts), v9 = e.value;
    if (c9) { c9.read = v9; bkCalc4(c9); bkPut(c9); renderBooks(); }
    try {
      const r = await api({ api: 'bookRead', ts, read: v9 });
      showOk(r.msg || '完了'); bkPut(r.book); renderBooks();
    } catch (er) { if (!er.dup) bkBack4(s9); showErr(er.message); }
    btn.disabled = false;
    return;
  }
  if (btn.dataset.bk === 'fin') {
    /* 🔴読了は戻す口が無い＝押す前に書名を出して1回だけ確かめる（PC版 bkFinish と同じ文言） */
    if (!confirm(b.title + '　を「読了」にします。\n\n読み終えた本の一覧へ移り、進捗は総ページまで進みます。よろしいですか？')) return;
    btn.disabled = true;
    const s9 = bkSnap4(), c9 = bkFind4(ts);
    if (c9) { c9.status = '読了'; c9.finished = todayYmd(); if (+c9.pages) c9.read = +c9.pages; bkCalc4(c9); bkPut(c9); renderBooks(); }
    try {
      const r = await api({ api: 'bookSave', p: { ts, status: '読了' } });
      showOk(r.msg || '完了'); bkPut(r.book); renderBooks();
    } catch (er) { if (!er.dup) bkBack4(s9); showErr(er.message); }
    btn.disabled = false;
    return;
  }
  if (btn.dataset.bk === 'del') {
    /* 🗑b142（2026-08-26 松原決裁「リセット＝行ごと削除」）：サーバ側でも書名を照合してから消す */
    if (!confirm(b.title + '　を削除します。\n\n行ごと消え、元に戻す口はありません（Obsidianの読書ログには「削除」の記録が1行残ります）。よろしいですか？')) return;
    btn.disabled = true;
    try {
      const r = await api({ api: 'bookDelete', ts, title: b.title });
      showOk(r.msg || '削除しました');
      const f = a => (a || []).filter(x => String(x.ts) !== String(ts));
      bkBooks.now = f(bkBooks.now); bkBooks.done = f(bkBooks.done);
      renderBooks();
    } catch (er) { showErr(er.message); btn.disabled = false; }
    return;
  }
});

/* 📷 写真1枚 → 書名・著者（＋写っていれば総ページ）。読めなかったら枠は触らない（打ちかけを消さない） */
/* 📚b144（2026-08-26 松原指示③）＝**何枚でもまとめて**。1枚ずつ順に読み取り、読めたものはその場で登録する。
 * 🔴同時に投げない＝どれが失敗したか分からなくなるうえ、Geminiが詰まる。1冊ずつ順に、終わった本から一覧へ足す。
 * 🔴1枚あたり実測5.2〜9.0秒。枚数ぶんかかるので「N冊目／全M冊・経過N秒」を必ず出す（3秒ルールの正直申告）。
 * 🔴読めなかった写真は**登録しない**（作り話を台帳に入れない）。理由は最後にまとめて見せる。
 * 🔴期限と進捗は登録の**あと**に一覧の各行で入れる（松原指示）。PC版 b144 と同じ作法。 */
if ($('bkPhoto')) $('bkPhoto').addEventListener('change', async ev => {
  const fs = Array.prototype.slice.call(ev.target.files || []);
  if (!fs.length) return;
  const n = $('bkScanNote');
  const t0 = Date.now();
  let cur = 0, done = 0;
  const ng = [];
  const say = () => { if (n) n.textContent = '📷 ' + (cur + 1) + '冊目／全' + fs.length + '冊を読み取っています…（1冊だいたい9秒／経過' + Math.round((Date.now() - t0) / 1000) + '秒）'; };
  say();
  const tm = setInterval(say, 1000);
  try {
    for (cur = 0; cur < fs.length; cur++) {
      say();
      let r;
      try {
        const { b64 } = await shrinkImage(fs[cur], 1600, 0.8);
        r = await api({ api: 'bookScan', b64 });
      } catch (e) { ng.push(e.message); continue; }
      if (!r || !r.title) { ng.push((r && r.msg) || '読み取れませんでした'); continue; }
      /* 🔴1枚だけのときは枠にも入れる＝読めた内容を目で確かめてから直せる（従来の使い方を残す） */
      if (fs.length === 1) {
        $('bkTitle').value = r.title || '';
        if (r.author) $('bkAuthor').value = r.author;
        if (r.pages) $('bkPages').value = r.pages;
      }
      try {
        const sv = await api({ api: 'bookSave', p: { title: r.title, author: r.author, pages: r.pages, status: '読書中' } });
        if (sv && sv.book) { done++; bkPut(sv.book); renderBooks(); }
        else ng.push((sv && sv.msg) || '登録できませんでした');
      } catch (e) { ng.push(e.message); }
    }
  } finally {
    clearInterval(tm);
    ev.target.value = '';
    if (n) n.textContent = (done ? ('📗 ' + done + '冊を登録しました。期限と進捗は上の一覧で入れられます') : '⚠️ 1冊も登録できませんでした')
      + (ng.length ? ('　／読めなかった写真 ' + ng.length + '枚：' + ng.join(' ／ ')) : '');
  }
});

if ($('bkStChips')) $('bkStChips').addEventListener('click', ev => {
  const c = ev.target.closest('.chip');
  if (!c) return;
  bkStV = c.dataset.bkst || '読書中';
  document.querySelectorAll('#bkStChips .chip').forEach(x => x.classList.toggle('on', x === c));
  if ($('bkFinWrap')) $('bkFinWrap').classList.toggle('hidden', bkStV !== '読了');
});

if ($('bkAddBtn')) $('bkAddBtn').addEventListener('click', async () => {
  const t = ($('bkTitle').value || '').trim();
  const out = $('bkAddNote');
  if (!t) { showErr('書籍名を入れてください'); return; }
  const p = { title: t, author: $('bkAuthor').value, pages: $('bkPages').value, due: $('bkDue').value,
              read: $('bkRead').value, note: $('bkNote').value, status: bkStV };
  if (bkStV === '読了') p.finished = $('bkFinD').value;
  const btn = $('bkAddBtn');
  btn.disabled = true; btn.textContent = '登録中…';
  if (out) { out.className = 'result'; out.textContent = ''; }
  /* ⚡s72（A）：押した瞬間に仮の本を一覧へ・欄を空に。失敗＝一覧と欄を戻す */
  const ids9 = ['bkTitle', 'bkAuthor', 'bkPages', 'bkDue', 'bkRead', 'bkNote', 'bkFinD'], kp9 = ids9.map(id => { const e = $(id); return e ? e.value : ''; });
  const tmp9 = bkCalc4({ ts: 'tmp' + Date.now(), title: p.title, author: p.author, pages: +p.pages || 0, read: p.read, due: p.due, note: p.note, status: p.status, finished: p.finished || '' });
  const s9 = bkSnap4(); bkPut(tmp9); renderBooks(); ids9.forEach(id => { const e = $(id); if (e) e.value = ''; });
  try {
    const r = await api({ api: 'bookSave', p });
    if (out) { out.className = 'result ok'; out.textContent = r.msg || '登録しました'; }
    const f9 = a => (a || []).filter(x => x.ts !== tmp9.ts); bkBooks.now = f9(bkBooks.now); bkBooks.done = f9(bkBooks.done);
    bkPut(r.book); renderBooks();
    /* 🔴登録できたら入力は消す（b137の線引き＝送って用が済んだ器は残さない）。案内文も最初の姿へ */
    ['bkTitle', 'bkAuthor', 'bkPages', 'bkDue', 'bkRead', 'bkNote', 'bkFinD', 'bkPhoto'].forEach(id => { const e = $(id); if (e) e.value = ''; });
    const sn = $('bkScanNote'); if (sn) sn.textContent = '写真を入れると、ここに読み取り結果が出ます';
  } catch (e) {
    if (!e.dup) { bkBack4(s9); ids9.forEach((id, i) => { const el = $(id); if (el && !el.value) el.value = kp9[i]; }); }
    if (out) { out.className = 'result ng'; out.textContent = e.message; }
  } finally { btn.disabled = false; btn.textContent = 'この本を登録する'; }
});

/* 🆕学びのアーカイブ（{api:'intel'}一覧＋未読/閲覧済/導入 */
let intelItems = [], intelFilterV = 'all';

function renderIntel() {
  const box = $('intelList');
  if (!box) return;
  const list = intelItems.filter(it => intelFilterV === 'all' || (it.st || '未読') === intelFilterV);
  if (!list.length) { box.innerHTML = '<div class="muted pad">該当する学びはありません</div>'; return; }
  box.innerHTML = '';
  list.forEach(it => {
    const div = document.createElement('div');
    div.className = 'notif';
    const st = it.st || '未読';
    div.innerHTML =
      '<div class="notif-head"><span>' + esc(it.kind || '') + '｜' + esc(it.date || '') + '</span>' +
      '<span class="pill st-' + (st === '導入済' ? 'done' : st === '閲覧済' ? 'seen' : 'new') + '">' + esc(st) + '</span></div>' +
      '<div class="notif-title">' + esc(it.head || '') + '</div>' +
      '<div class="notif-body hidden">' + esc(it.full || '') + '</div>' +
      '<div class="notif-actions">' +
      '<button class="btn btn-small" data-int="open">本文</button>' +
      (st !== '閲覧済' ? '<button class="btn btn-small" data-int="閲覧済" data-ts="' + escAttr(it.ts || '') + '">閲覧済に</button>' : '') +
      (st !== '導入済' ? '<button class="btn btn-small btn-approve" data-int="導入済" data-ts="' + escAttr(it.ts || '') + '">導入済に</button>' : '') +
      '</div>';
    box.appendChild(div);
  });
}

if ($('intelList')) $('intelList').addEventListener('click', async ev => {
  const btn = ev.target.closest('button[data-int]');
  if (!btn) return;
  if (btn.dataset.int === 'open') {
    const body = btn.closest('.notif');
    const full = body ? body.querySelector('.notif-body') : null;
    if (full) full.classList.toggle('hidden');
    return;
  }
  /* ⚡第4手のPWA同格化：チップも一覧も即時反映→失敗なら巻き戻す（disabledで待たせない） */
  const hit = intelItems.find(x => String(x.ts) === String(btn.dataset.ts));
  const old = hit ? hit.st : null;
  if (hit) { hit.st = btn.dataset.int; renderIntel(); }
  try {
    await api({ api: 'intelStatus', ts: btn.dataset.ts, status: btn.dataset.int });
  } catch (e) {
    if (hit && old != null) { hit.st = old; renderIntel(); }
    showErr(e.message);
  }
});

if ($('intelFilter')) $('intelFilter').addEventListener('click', ev => {
  const c = ev.target.closest('.chip');
  if (!c) return;
  intelFilterV = c.dataset.v || 'all';
  document.querySelectorAll('#intelFilter .chip').forEach(x => x.classList.toggle('on', x === c));
  renderIntel();
});

async function loadIntel() {
  const box = $('intelList');
  if (!box) return;
  box.innerHTML = '<div class="muted pad">読み込み中…</div>';
  try {
    const d = await api({ api: 'intel' });
    // 🔴doPost契約は {ts,date,kind,head,body,
    intelItems = (d.items || (d.learn && d.learn.items) || []).map(x => ({
      ts: x.ts, date: x.date, kind: x.kind, head: x.head,
      full: x.body != null ? x.body : (x.full || ''),
      st: x.status != null ? x.status : (x.st || '未読')
    }));
    const cnt = d.cnt || (d.learn && d.learn.cnt) || {};
    const map = { '未読': cnt['未読'] || 0, '閲覧済': cnt['閲覧済'] || 0, '導入済': cnt['導入済'] || 0 };
    document.querySelectorAll('#intelFilter .chip').forEach(c => {
      const v = c.dataset.v;
      if (v && v !== 'all') c.textContent = v + ' ' + map[v];
    });
    renderIntel();
  } catch (e) {
    box.innerHTML = '<div class="muted pad">取得失敗</div>';
    showErr(e.message);
  }
}
if ($('btnIntelReload')) $('btnIntelReload').addEventListener('click', loadIntel);

/* 🔑合鍵の正規化（2026-08-20 s42・iPhone実機「合鍵が */
function normKey(raw) {
  let s = String(raw || '').trim();
  try {
    if (/^https?:\/\//i.test(s)) { const u = new URL(s); const kk = u.searchParams.get('k'); if (kk) s = kk; }
  } catch (e) {}
  if (/%[0-9A-Fa-f]{2}/.test(s)) { try { s = decodeURIComponent(s); } catch (e) {} }
  return s.replace(/[​-‍﻿\s]/g, '');
}

/* ==== 初回セットアップ（合鍵） ==== */
function showSetup(msg) {
  $('setup').classList.remove('hidden');
  $('setupUrl').value = localStorage.getItem(LS.URL) || '';
  if (msg) { $('setupErr').className = 'result ng'; $('setupErr').textContent = msg; }
}
$('setupSave').addEventListener('click', () => {
  const k = normKey($('setupKey').value);   /* s42：URLごと貼ってもOK・空白/不可視文字も吸収 */
  if (!k) { $('setupErr').className = 'result ng'; $('setupErr').textContent = '合鍵（または合鍵付きURL）を貼り付けてください'; return; }
  localStorage.setItem(LS.KEY, k);
  const u = $('setupUrl').value.trim();
  if (u) localStorage.setItem(LS.URL, u); else localStorage.removeItem(LS.URL);
  $('setup').classList.add('hidden');
  loadHome();
});
if ($('btnReSetup')) $('btnReSetup').addEventListener('click', () => showSetup());

/* ==== util ==== */
function esc(s) {
  return String(s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function escAttr(s) { return esc(s); }


/* ==== b157/s56 R4_pwa ①現れ（.rv）＝PC版と同じ意図：IntersectionObserver 1本・.rdy→.in の二段・stagger --rv-i（60ms×n・上限8）
 *   対象＝#main の .card／.notif／.pcard。描画で増えた要素は MutationObserver（childList のみ・rAF で1回にまとめる）が拾う。
 *   scroll イベントは使わない。reduced-motion／IO 非対応なら jsok を外して全部見せる。 ==== */
const RV_SEL = '#main .card, #main .notif, #main .pcard';
let rvIO = null, rvMO = null, rvTick = 0;
function rvBind() {
  const h = document.documentElement;
  if (!('IntersectionObserver' in window) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    h.classList.remove('jsok'); h.setAttribute('data-rvok', '1'); return;
  }
  if (!rvIO) {
    rvIO = new IntersectionObserver(es => {
      let n = 0;
      es.forEach(e => {
        if (!e.isIntersecting) return;
        /* 背の高いカード（通知40件など）は比率が .1 に届かない＝viewport の半分を超える物は最初の1pxで出す */
        if (e.intersectionRatio < .1 && e.boundingClientRect.height <= (window.innerHeight || 0) * .5) return;
        const el = e.target;
        el.style.setProperty('--rv-i', String(Math.min(n++, 8)));
        el.classList.add('in');
        if (el.parentElement) el.parentElement.dataset.rvdone = '1';   /* この器はもう出た＝描き直しは静かに */
        const end = ev => { if (ev.target === el && ev.propertyName === 'opacity') { el.classList.remove('rdy'); el.style.removeProperty('--rv-i'); el.removeEventListener('transitionend', end); } };
        el.addEventListener('transitionend', end);
        setTimeout(() => { el.classList.remove('rdy'); el.style.removeProperty('--rv-i'); el.removeEventListener('transitionend', end); }, 1500);
        rvIO.unobserve(el);
      });
    }, { threshold: [0, .1], rootMargin: '0px 0px -5% 0px' });
  }
  const fresh = [];
  document.querySelectorAll(RV_SEL).forEach(el => {
    if (el.classList.contains('rv')) return;
    /* 控え→本番の描き直し（renderNotifs 等は innerHTML */
    if (el.parentElement && el.parentElement.dataset.rvdone === '1') { el.classList.add('rv', 'in'); return; }
    el.classList.add('rv'); fresh.push(el);
  });
  h.setAttribute('data-rvok', '1');
  if (!fresh.length) return;
  requestAnimationFrame(() => fresh.forEach(el => { el.classList.add('rdy'); rvIO.observe(el); }));
  /* 🔴保険（PC版と同じ）：1.2秒たっても .rdy が付いていない物だけ出す（通常ここに1件も入らない） */
  setTimeout(() => {
    document.querySelectorAll('#main .rv:not(.rdy):not(.in)').forEach(el => el.classList.add('in'));
  }, 1200);
}
function rvWatch() {
  const m = $('main');
  if (!m || rvMO || !('MutationObserver' in window)) return;
  rvMO = new MutationObserver(() => {
    if (rvTick) return;
    rvTick = requestAnimationFrame(() => { rvTick = 0; rvBind(); });
  });
  rvMO.observe(m, { childList: true, subtree: true });
}

/* ==== b157/s56 R4_pwa ③FAB＝右下の💬 → 下から出るシート → 既存の api() で {api:'chatPull', kanri, name}
 *   成功＝r.html（サーバ apiChatPull がマスク済で組んだHTML）を innerHTML に入れる（この1箇所だけ・ユーザ入力は入れない・殻側で本文を加工しない）
 *   失敗＝api() が投げた e.message（'この機能はサーバー側が未開通です…' も含む）を textContent に出す。 ==== */
/*
 *   文体ラボ（#sec-style）と残業報告（#kintaiCard）の器は、開くたびに置き場（#fabPark）から移し、別のシートを開くときに置き場へ戻す（fabPark4）＝
 *   文書の中に居続ける（id で結んだボタン・返事の書き込み先が生きている）・閉じても書きかけが残る */
let sheetFrom = 'fabReport', sheetMode4 = '';
/* 🧹s86（b200・2026-11-25 松原指示④⑤⑥）シートを開く丸ボタン（業務報告のメニューを除く）。📔 日誌・🌅 出勤時間報告・🧾 レシートは
 *   報告タブに在ったカード（#view-nippo／#view-shukkin／#view-receipt）をそのままシートへ移す（中身・送信の口・文言は1つも変えていない）。同じボタンをもう一度押すと閉じる */
const FAB4 = ['fabStyle', 'fabNikki', 'fabShukkin', 'fabReceipt'];
function cardOpen4(from, title, mode, id) {
  const s = $('chatSheet');
  if (s && !s.classList.contains('hidden') && sheetMode4 === mode) { sheetClose(); return false; }
  const box = $('chatSheetBody'); if (!box) return false;
  sheetOpen(from, title, mode);
  box.textContent = '';
  const n = $(id); if (n) box.appendChild(n);
  try { metView('pwa' + mode, 0); } catch (e) {}
  return true;
}
function nikkiOpen4() {
  if (cardOpen4('fabNikki', '📔 日誌（「今日の日誌」シートへ直接反映）', 'nikki', 'view-nippo') && !_npOpened) { _npOpened = true; npLoad(); }   // 初めて開いたときだけ読む（前は見出しを開いたとき）
}
function shukkinOpen4() { cardOpen4('fabShukkin', '🌅 出勤時間報告（フレックス出勤を Slack へ）', 'shukkin', 'view-shukkin'); }
function receiptOpen4() { cardOpen4('fabReceipt', '🧾 レシート報告（写真→OCR転記まで自動）', 'receipt', 'view-receipt'); }
function fabPark4() {
  const pk = $('fabPark'); if (!pk) return;
  ['sec-style', 'kintaiCard', 'view-nippo', 'view-shukkin', 'view-receipt'].forEach(id => { const n = $(id); if (n && n.parentNode !== pk) pk.appendChild(n); });   // 🧹s86 📔・🌅・🧾 の器も
}
function sheetOpen(from, title, mode) {
  const s = $('chatSheet'); if (!s) return;
  if (typeof fabMenu4 === 'function') fabMenu4(false);   // 🧰s95：メニューを閉じてからシート
  fabPark4();
  sheetFrom = FAB4.indexOf(from) >= 0 ? from : 'fabReport';   // 🧹s86 閉じたら押した丸ボタンへ戻る
  sheetMode4 = mode || '';
  const tt = $('chatSheetTitle'); if (tt) tt.textContent = title || '業務報告';
  s.classList.remove('hidden');
  if (typeof document !== 'undefined' && document.body) document.body.classList.add('sheet-open');   // 🧰s95：知らせの箱をシートの上へ（送るボタンを隠さない）
  requestAnimationFrame(() => s.classList.add('on'));
  FAB4.forEach(id => { const f = $(id); if (f && id !== 'fabReport') f.setAttribute('aria-expanded', String(sheetFrom === id)); });   // 🧰s95：#fabReport の aria-expanded はメニューの開閉だけを言う
  const x = $('chatSheetClose'); if (x) x.focus();
}
function sheetClose() {
  const s = $('chatSheet'); if (!s) return;
  s.classList.remove('on'); s.classList.add('hidden');
  if ((sheetMode4 === 'shukkin' || sheetMode4 === 'nippo') && TK4 && (TK4.au || []).length) tkLoad4(false, 1);   // 🔔s98：送った後は自動の行を消す（行が出ている時だけ1往復）
  if (sheetMode4 === 'hand') { HDT4 = null; const hb = $('chatSheetBody'); if (hb) hb.textContent = ''; }   // 🤲s98：閉じたら依頼文を残さない
  if (typeof document !== 'undefined' && document.body) document.body.classList.remove('sheet-open');
  FAB4.forEach(id => { const f = $(id); if (f) f.setAttribute('aria-expanded', 'false'); });
  const f = $('fabReport'); if (f) f.focus();   // 🧰s95：メニューの項目は閉じると見えない＝いつも業務報告の丸ボタンへ戻す
}
/* 🧰s95（2026-12-16 松原指示）右下は「業務報告」1つ＝押すとメニュー（日誌・出勤時間報告・レシート・残業報告／文体ラボは印があるときだけ）。もう一度押す・外を押す・Esc で閉じる */
function fabMenu4(on) {
  const m = $('fabMenu'), b = $('fabReport'); if (!m) return;
  if (on === undefined) on = m.hidden;
  m.hidden = !on;
  if (typeof document !== 'undefined' && document.body) document.body.classList.toggle('fab-open', !!on);   // 🩺s95 監査の直し：メニューの間は知らせの箱を画面の上へ（⏱ 残業報告を覆わない）
  if (b) b.setAttribute('aria-expanded', String(!!on));
  if (on && m.querySelectorAll) { const f = Array.from(m.querySelectorAll('button')).filter(x => !x.getClientRects || x.getClientRects().length)[0]; if (f && f.focus) f.focus(); }
}
function fabPick4(k) {
  fabMenu4(false);
  if (k === 'nippo') nippoOpen();
  else if (k === 'gcal') gcalOpen4();
  else zangyoOpen4();
}
/* 🧰s82 ⏱ 残業報告＝報告タブに在った勤怠報告のカード（#kintaiCard）をそのままシートへ。送信の口（kintai）・残業報告（zangyo）・文言は今のまま */
function zangyoOpen4() {
  const box = $('chatSheetBody'); if (!box) return;
  sheetOpen('fabReport', '⏱ 残業報告（自由記述→転記・残業計算・日報まで自動）', 'zangyo');
  box.textContent = '';
  const n = $('kintaiCard'); if (n) box.appendChild(n);
}
/* 🧰s82 ✍️ 文体ラボ＝下段のタブに在った #sec-style をそのままシートへ。入場の処理（話した内容が空なら送り先・温度感を既定へ・手本を温める＝読むだけ）はタブの時と同じ。
 *   ✍️ をもう一度押すと閉じる */
function styleOpen4() {
  if (!document.body.classList.contains('st-on')) return;   // 🧹s89：畳んでいる間は開かない
  const s = $('chatSheet');
  if (s && !s.classList.contains('hidden') && sheetMode4 === 'style') { sheetClose(); return; }
  const box = $('chatSheetBody'); if (!box) return;
  sheetOpen('fabStyle', '✍️ 文体ラボ（いつもの僕の文章にする）', 'style');
  box.textContent = '';
  const n = $('sec-style'); if (n) box.appendChild(n);
  if (!String(($('stIn') || {}).value || '').trim()) { stCh4Set('line'); stTone4Set('normal'); }
  stWarm4();
  try { metView('pwastyle', 0); } catch (e) {}
}
/* ==== s57 🧠ロビン（第二の脳＝Obsidian Vault）の鮮度と LINE 取込（PC 版 b158 と同格・2026-09-26 b159：②は松原の判断待ちで止める＝r.hold・説明はサーバの文）
 *   Slack→ロビン＝PC が 3時間ごとに自動（鏡・伏字つき）。LINE は API が無い＝書き出しを Drive に置いた分をボタンで即取込。
 *   提携先を🔎で開いていれば、その相手の最近のやり取り（chatPull）も1タップで見られる。 ==== */
/* 🗄s82（b192）ロビンのボタン（#fabChat）は画面から外した（一旦破棄）。chatPull・robinRender・robinPeek・robinSync・partnerPull は戻すときのため残置（どこからも呼ばれない） */
async function chatPull() {
  const box = $('chatSheetBody'); if (!box) return;
  sheetOpen();
  box.textContent = '読込中…';
  try {
    const r = await api({ api: 'robinStatus' });
    robinRender(box, r);
  } catch (e) { box.textContent = e.message; }
}
function robinRender(box, r) {
  box.textContent = '';
  if (!r || !r.ok) { box.textContent = (r && r.msg) || '取得できませんでした'; return; }
  const tb = document.createElement('table'); tb.className = 'robin';
  (r.rows || []).forEach(x => {
    const tr = document.createElement('tr');
    const a = document.createElement('td'); a.textContent = x.label;
    const b = document.createElement('td'); b.className = 'at'; b.textContent = (x.last && x.last.at) ? (x.last.at + (x.ago ? '（' + x.ago + '）' : '')) : ((x.last && x.last.err) ? ('読めず：' + x.last.err) : '—');
    if (x.warn) b.style.color = 'var(--ng)';   // 📝s74（b182）古さの赤（LINE は②を止めている間ずっと）
    const c = document.createElement('td'); c.className = 'sub'; c.textContent = x.how;
    tr.appendChild(a); tr.appendChild(b); tr.appendChild(c); tb.appendChild(tr);
  });
  box.appendChild(tb);
  /* 📝s74（b182）止めているもの（松原さんの判断待ち）＝理由と再開に要る判断（文はサーバの cpRobinHolds_） */
  if (r.holds && r.holds.length) {
    const hb = document.createElement('div'); hb.style.marginTop = '12px';
    const hh = pnd('div', '', '止めているもの（松原さんの判断待ち）'); hh.style.fontWeight = '700'; hb.appendChild(hh);
    r.holds.forEach(h => {
      const d = document.createElement('div'); d.style.cssText = 'padding:6px 0;border-bottom:1px solid var(--line)';
      const a = pnd('div', '', '⏸ ' + h.what + '（' + h.since + '〜）'); a.style.fontWeight = '700'; d.appendChild(a);
      d.appendChild(pnd('div', 'muted', '理由：' + h.why)); d.appendChild(pnd('div', 'muted', '再開に要る判断：' + h.need));
      hb.appendChild(d);
    });
    box.appendChild(hb);
  }
  const pd = r.pending || {};
  const wait = Math.max(0, (pd.n || 0) - (pd.stay || 0));
  const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'btn robinBtn'; bt.id = 'robinPeekBtn';
  bt.textContent = r.peekLabel || ('① LINE の書き出しに何が入るか見る（待ち ' + wait + ' 本' + (pd.stay ? ('・除外して置いたまま ' + pd.stay + ' 本') : '') + '）');
  bt.addEventListener('click', () => robinPeek(box, bt));
  box.appendChild(bt);
  box.appendChild(pnd('div', 'muted', r.note || 'LINE は API が無いため、LINE アプリで書き出したトーク履歴（TXT／HTML）を Drive「レイリー_トーク履歴」に置くと、①で中身を見てから②でロビンへ入ります（話者名は伏字・メール／電話は伏字・患者情報の疑いは入れない）。Slack は PC が 3時間ごとに自動で鏡にします。レイリーはロビンを読むので、ロビンが最新ならレイリーも最新です。'));
  if (pd.err) box.appendChild(pnd('div', 'muted', 'Drive を読めません：' + pd.err));
  if (CTX.kanri || CTX.name) {
    const b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'btn robinBtn';
    b2.textContent = 'この提携先の最近のやり取りを見る（' + (CTX.name || ('【' + CTX.kanri + '】')) + '）';
    b2.addEventListener('click', () => partnerPull(box, b2));
    box.appendChild(b2);
  }
}
/* ① 下見＝PUT もゴミ箱もしない一覧（名前・字数・除外／切れの印・伏字後の先頭）→ ② 取り込む */
async function robinPeek(box, bt) {
  if (bt) { bt.disabled = true; bt.textContent = '見ています…'; }
  const o = $('robinPeekOut') || document.createElement('div'); o.id = 'robinPeekOut'; o.textContent = ''; box.appendChild(o);
  try {
    const r = await api({ api: 'robinSyncLine', dry: true });
    if (bt) { bt.disabled = false; bt.textContent = '① もう一度見る'; }
    if (!r || !r.ok) { o.appendChild(pnd('div', 'muted', (r && r.msg) || '見られませんでした')); return; }
    const L = r.list || [];
    if (!L.length) { o.appendChild(pnd('div', 'muted', r.empty || 'Drive「レイリー_トーク履歴」に書き出しがありません。LINE アプリでトーク履歴を書き出して置いてください。')); return; }
    let ok = 0;
    L.forEach(x => {
      const d = document.createElement('div'); d.style.cssText = 'padding:6px 0;border-bottom:1px solid var(--line)';
      const h = document.createElement('div'); h.style.fontWeight = '700';
      h.textContent = (x.guard ? '🚫 ' : (x.cut ? '⚠️ ' : '✅ ')) + x.name + '（' + Number(x.chars).toLocaleString() + ' 字）' + (x.guard ? '＝患者情報の疑い＝入れずに Drive に残します' : (x.cut ? '＝18万字超＝先頭だけ入り、元は残します' : ''));
      d.appendChild(h);
      if (x.head) { const p = document.createElement('div'); p.className = 'muted'; p.style.cssText = 'white-space:pre-wrap;overflow-wrap:anywhere'; p.textContent = x.head; d.appendChild(p); }
      if (!x.guard) ok++;
      o.appendChild(d);
    });
    if (r.total > L.length) o.appendChild(pnd('div', 'muted', '（' + r.total + ' 本のうち先頭 ' + L.length + ' 本を表示）'));
    const b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'btn robinBtn'; b2.textContent = r.hold || ('② 取り込む（' + Math.min(ok, 8) + ' 本／1回8本まで）');
    b2.disabled = !ok || !!r.hold; b2.addEventListener('click', () => robinSync(box, b2)); o.appendChild(b2);
  } catch (e) { o.appendChild(pnd('div', 'muted', e.message)); if (bt) { bt.disabled = false; bt.textContent = '① もう一度'; } }
}
async function robinSync(box, bt) {
  if (bt) { bt.disabled = true; bt.textContent = '取り込み中…'; }
  const o = $('robinOut') || pnd('div', 'muted', ''); o.id = 'robinOut'; box.appendChild(o);
  try {
    const r = await api({ api: 'robinSyncLine', dry: false });
    if (!r || !r.ok) o.textContent = (r && r.msg) || '取り込めませんでした';
    else o.textContent = '✅ ' + r.at + '：取込 ' + r.made + ' 本／スキップ ' + r.skip + ' 本' + ((r.guarded && r.guarded.length) ? ('／患者情報の疑いで除外 ' + r.guarded.length + ' 本（Drive に残しています）') : '') + ((r.cut && r.cut.length) ? ('／18万字超で先頭だけ入れた ' + r.cut.length + ' 本（元は Drive に残しています）') : '') + (r.remain ? ('／残り ' + r.remain + ' 本＝①からもう一度') : '');
    if (bt) { bt.disabled = true; bt.textContent = (r && r.hold) || '② 取り込みました（続きは①から）'; }
  } catch (e) { o.textContent = e.message; if (bt) { bt.disabled = false; bt.textContent = '② もう一度'; } }
}
async function partnerPull(box, bt) {
  if (bt) bt.disabled = true;
  const o = $('partnerOut') || pnd('div', 'muted', ''); o.id = 'partnerOut'; o.textContent = '読込中…'; box.appendChild(o);
  try {
    const r = await api({ api: 'chatPull', kanri: CTX.kanri, name: CTX.name });
    o.textContent = '';
    if (r.html) o.innerHTML = r.html; else o.textContent = r.msg || '';
  } catch (e) { o.textContent = e.message; }
  if (bt) bt.disabled = false;
}
/* 🗄s82（b192）ロビンのボタンを外したので結びつけも外した。戻すとき＝index.html に #fabChat を戻し、次の1行を戻す：if ($('fabChat')) $('fabChat').addEventListener('click', chatPull); */
/* ==== 📝s74（b182）日報ボタン＝PC の 📋 と同じ口 nippoCoach（日付を選ぶ→空欄だけ書く→読み直しの一致を出す・鍵が無ければ下書き）。
 *   鍵の保存は PC の小窓から（スマホに鍵を打つ欄は置かない）。札は共通の部品（SNDW の c＝送信中…）
 *   📅s80（b189・2026-11-09 松原指示）＝「＋ この日を足す」を撤去→自作カレンダーで複数日を一気に選ぶ。📝 日報／📊 週報の切替（aria-pressed）。
 *   日報＝日をタップで選ぶ／外す（1回に7日まで・未来と60日より前は押せない）。週報＝どの日を押してもその月〜日の週（1回に4週まで・その週の月曜が今日以前・60日以内）。
 *   描画・切替・チップの操作は端末の中だけ（通信0）。送信は {api:'nippoCoach', dates, mode}。返りの slack[] は Slack のリマインドへの ✅ の結果を1行ずつ ==== */
let npDays4 = null, npWeeks4 = null, npMode4 = 'daily', npMon4 = '';
const npJst4 = (ms) => new Date(Date.now() + 9 * 3600e3 - (ms || 0)).toISOString().slice(0, 10);
const npMs4 = (d) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
const npYmd4 = (ms) => new Date(ms).toISOString().slice(0, 10);
const npMd4 = (d) => (+d.slice(5, 7)) + '/' + (+d.slice(8, 10));
const npMonday4 = (d) => { const ms = npMs4(d); return npYmd4(ms - ((new Date(ms).getUTCDay() + 6) % 7) * 864e5); };
const NP_WD4 = '日月火水木金土'.split('');   // PC の WD と同じ文字列（番人 v161 ④が文字列リテラルを突き合わせる）
let npBusy4 = false;   // 送信中は切替を押せない（監査C minor-10）
/* B3（s81・監査C minor-C・minor-2）：送信中の切替は disabled＋aria-disabled／描き直した後は押した日・ボタンへフォーカスを戻す */
const npSwLock4 = (on) => { const s = $('npSw4'); if (s) Array.from(s.children).forEach(b => { b.disabled = on; b.setAttribute('aria-disabled', String(on)); }); };
function npFocus4(k) { const r = $('chatSheetBody'), b = r && r.querySelector ? r.querySelector('[data-k="' + k + '"]') : null; if (b && !b.disabled && b.focus) b.focus(); }
/* 進行中の週＝その週の日曜が今日以降（チップの「（進行中）」と送る前の確認で同じ判定を使う） */
const npLive4 = (m) => npYmd4(npMs4(m) + 6 * 864e5) >= npJst4(0);
/* 日曜＝赤（--bad）・土曜＝青（style.css に在る #2997 */
const npWdColor4 = (w) => w === 0 ? 'var(--bad)' : (w === 6 ? '#2997ff' : '');   // 🧰s95：土曜の青は PC の日報カレンダー（日＝赤・土＝青）と同じに残す（番人 v161）
function nippoOpen() {
  const box = $('chatSheetBody'); if (!box) return;
  sheetOpen('fabReport', '📝 日報・📊 週報（外部コーチの方の Notion）', 'nippo');
  const td = npJst4(0);
  if (!npDays4) npDays4 = [td];
  if (!npWeeks4) npWeeks4 = [];
  if (!npMon4) npMon4 = td.slice(0, 7);
  npPaint4(false);
}
/* keepOut＝切替のときは前の結果を残す（開き直したときは空から）。B3 minor-B：送信中に開き直したら押せない形で描く */
function npPaint4(keepOut) {
  const box = $('chatSheetBody'); if (!box) return;
  const old = keepOut ? $('npOut4') : null;
  box.textContent = '';
  const sw = document.createElement('div'); sw.id = 'npSw4'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', '日報か週報かを選ぶ');
  sw.style.cssText = 'display:flex;gap:8px;margin-bottom:10px';
  [['daily', '📝 日報'], ['weekly', '📊 週報']].forEach(([m, t]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (npMode4 === m ? ' on' : ''); b.textContent = t;
    b.style.cssText = 'flex:1;justify-content:center'; b.setAttribute('aria-pressed', String(npMode4 === m)); b.setAttribute('data-k', m);
    b.addEventListener('click', () => { if (npMode4 === m || npBusy4) return; npMode4 = m; npPaint4(true); npFocus4(m); });
    sw.appendChild(b);
  });
  box.appendChild(sw);
  if (npMode4 === 'daily') {
    box.appendChild(pnd('div', 'muted', 'カレンダーで日付を選んで（複数可）「日報に書く」を押すと、その日の日報の松原さんの行の空欄だけを埋めます（KPI_目標・KPI_実績・KPI_前日比・課題・アクション・振り返り。先に入っている欄・他の方の行は触りません）。アクションは名刺の発注状況（#経費-報告-精算の発注報告の数）です。今日の KPI_実績・前日比・振り返りは19時以降に書きます。書いた後に読み直して一致を数えます。6欄とも埋まった日は、Slack #法人営業室 の翌朝9時の日報リマインド（金曜の分は月曜）に ✅ を付けます。今夜書いた日の✅は翌朝9時（金曜の分は月曜）のリマインドの後にもう一度押すと付きます。1回に7日まで・未来の日は選べません。'));
    box.appendChild(pnd('div', 'muted', 'アクションは押した時点の発注報告で書きます（あとで出た発注は翌日の日報に載ります）'));   // b183r4 軽微-3
  } else {
    box.appendChild(pnd('div', 'muted', 'カレンダーでどの日を押しても、その月〜日の週が選ばれます。「週報に書く」を押すと、外部コーチの方の Notion の週報（週報_yyyy/MM/dd週）の松原さんの節の空いているところだけを、その週の日報（KPI・課題・アクション・振り返り・コミットメント）から写します（AI は使いません）。ページが無ければ型どおりに作ります。他の方の節は触りません。松原さんの節が埋まった週は、翌月曜12時の Slack の週報リマインドに ✅ を付けます。1回に4週まで・60日より前は選べません。'));
  }
  const cal = document.createElement('div'); cal.id = 'npCal4'; cal.style.cssText = 'margin:10px 0';
  const ch = document.createElement('div'); ch.id = 'npChips4'; ch.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px';
  box.appendChild(cal); box.appendChild(ch);
  npCal4(cal, ch); npChips4(ch);
  const go = document.createElement('button'); go.type = 'button'; go.className = 'btn btn-primary robinBtn'; go.id = 'npGo4';
  go.textContent = npMode4 === 'weekly' ? '📊 週報に書く' : '📝 日報に書く';
  go.addEventListener('click', () => npSend4());
  box.appendChild(go);
  if (npBusy4) { npSwLock4(true); go.disabled = true; go.textContent = '書いています…'; }
  const o = old || document.createElement('div'); o.id = 'npOut4'; o.setAttribute('role', 'status'); box.appendChild(o);
}
/* 押せる日か（日報＝今日以前・60日以内／週報＝その週の月曜が今日以前・60日以内）。🗓s81：st＝状態袋（省略＝日報・業務カレンダーは gcSt4） */
function npCan4(d, st) {
  const td = npJst4(0), lo = npJst4(60 * 864e5);
  if (!st && npMode4 === 'weekly') { const m = npMonday4(d); return m <= td && m >= lo; }
  return d <= td && d >= lo;
}
function npPick4(d, cal, ch, st) {
  if (!npCan4(d, st)) return;
  if (st) {
    const a = st.get();
    if (a.indexOf(d) >= 0) st.set(a.filter(x => x !== d));
    else { if (a.length >= st.max) { showErr('1回に7日までです'); return; } st.set(a.concat([d]).sort()); }
  } else if (npMode4 === 'weekly') {
    const m = npMonday4(d);
    if (npWeeks4.indexOf(m) >= 0) npWeeks4 = npWeeks4.filter(x => x !== m);
    else { if (npWeeks4.length >= 4) { showErr('1回に4週までです'); return; } npWeeks4.push(m); npWeeks4.sort(); }
  } else {
    if (npDays4.indexOf(d) >= 0) npDays4 = npDays4.filter(x => x !== d);
    else { if (npDays4.length >= 7) { showErr('1回に7日までです'); return; } npDays4.push(d); npDays4.sort(); }
  }
  npCal4(cal, ch, st); npChips4(ch, st); npFocus4(d);
  if (st && st.chg) st.chg();
}
/* 1つの月を表示（‹ › で前後の月・60日より前の月と来月より先へは行かない）。日のボタンは button 要素・aria-pressed・aria-label。
 *   B3：週報は月曜始まり（1行＝1週・監査C minor-1）／月送りと見出しは作り直さない（aria-live とフォーカス・minor-2） */
function npCal4(cal, ch, st) {
  const td = npJst4(0), lo = npJst4(60 * 864e5), mon = st ? st.mon : npMon4, wk = !st && npMode4 === 'weekly', ws = wk ? 1 : 0;
  const y = +mon.slice(0, 4), mo = +mon.slice(5, 7);
  const first = Date.UTC(y, mo - 1, 1), days = new Date(Date.UTC(y, mo, 0)).getUTCDate(), fd = new Date(first).getUTCDay(), lead = (fd + 7 - ws) % 7;
  if (!cal._hd4) {
    cal.textContent = '';
    const hd = document.createElement('div'); hd.style.cssText = 'display:flex;align-items:center;gap:8px;margin-bottom:6px';
    const mvBtn = (t, lab, dlt) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = t; b.setAttribute('aria-label', lab);
      b.style.cssText = 'min-width:44px;justify-content:center';
      b.addEventListener('click', () => { const m = st ? st.mon : npMon4, nm = npYmd4(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + dlt, 1)).slice(0, 7); if (st) st.mon = nm; else npMon4 = nm; npCal4(cal, ch, st); });
      return b;
    };
    const ttl = pnd('div', '', ''); ttl.style.cssText = 'flex:1;text-align:center;font-weight:700'; ttl.setAttribute('aria-live', 'polite');
    hd.appendChild(mvBtn('‹', '前の月', -1)); hd.appendChild(ttl); hd.appendChild(mvBtn('›', '次の月', 1));
    cal.appendChild(hd); cal._hd4 = hd;
  } else while (cal.children.length > 1) cal.removeChild(cal.children[1]);
  const hc = cal._hd4.children, en = (b, c) => { b.disabled = !c; b.style.opacity = c ? '' : '.35'; };
  en(hc[0], mon > lo.slice(0, 7)); en(hc[2], mon < td.slice(0, 7));
  if (hc[1].textContent !== y + '年' + mo + '月') hc[1].textContent = y + '年' + mo + '月';
  const gr = document.createElement('div'); gr.setAttribute('role', 'group'); gr.setAttribute('aria-label', y + '年' + mo + '月のカレンダー');
  gr.style.cssText = 'display:grid;grid-template-columns:repeat(7,1fr);gap:4px';
  for (let i = 0; i < 7; i++) { const w = (i + ws) % 7, h = pnd('div', 'muted', NP_WD4[w]); h.style.cssText = 'text-align:center;font-size:12px;font-weight:700' + (npWdColor4(w) ? ';color:' + npWdColor4(w) : ''); h.setAttribute('aria-hidden', 'true'); gr.appendChild(h); }
  for (let i = 0; i < lead; i++) gr.appendChild(document.createElement('div'));
  const sel = st ? st.get() : null;
  for (let n = 1; n <= days; n++) {
    const d = npYmd4(Date.UTC(y, mo - 1, n)), w = (fd + n - 1) % 7, can = npCan4(d, st);
    const on = sel ? sel.indexOf(d) >= 0 : wk ? npWeeks4.indexOf(npMonday4(d)) >= 0 : npDays4.indexOf(d) >= 0;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (on ? ' on' : ''); b.textContent = String(n);
    b.style.cssText = 'padding:0;justify-content:center;min-width:0';
    if (!on && npWdColor4(w)) b.style.color = npWdColor4(w);
    if (d === td) { b.setAttribute('aria-current', 'date'); b.style.textDecoration = 'underline'; b.style.fontWeight = '800'; }
    b.setAttribute('aria-pressed', String(on)); b.setAttribute('data-k', d);
    b.setAttribute('aria-label', mo + '月' + n + '日（' + NP_WD4[w] + '）' + (wk ? 'の週' : '') + (on ? 'を外す' : 'を選ぶ'));
    if (!can) { b.disabled = true; b.style.opacity = '.35'; }
    else b.addEventListener('click', () => npPick4(d, cal, ch, st));
    gr.appendChild(b);
  }
  cal.appendChild(gr);
}
function npChips4(ch, st) {
  ch.textContent = '';
  const wk = !st && npMode4 === 'weekly', list = st ? st.get() : wk ? npWeeks4 : npDays4;
  list.forEach(d => {
    const c = document.createElement('button'); c.type = 'button'; c.className = 'btn'; c.style.cssText = 'min-height:36px;padding:2px 12px';
    const live = wk && npLive4(d);
    c.textContent = npMd4(d) + (wk ? '週' + (live ? '（進行中）' : '') : '') + ' ×'; c.setAttribute('aria-label', d + (wk ? 'の週' : '') + ' を外す');
    c.addEventListener('click', () => {
      if (st) st.set(st.get().filter(x => x !== d)); else if (wk) npWeeks4 = npWeeks4.filter(x => x !== d); else npDays4 = npDays4.filter(x => x !== d);
      npChips4(ch, st); const cal = $(st ? st.cal : 'npCal4'); if (cal) npCal4(cal, ch, st); npFocus4(d);
      if (st && st.chg) st.chg();
    });
    ch.appendChild(c);
  });
  if (!list.length) ch.appendChild(pnd('span', 'muted', wk ? '週が選ばれていません' : '日付が選ばれていません'));
}
async function npSend4() {
  let o = $('npOut4'); if (!o) return;
  const mode = npMode4, ds = (mode === 'weekly' ? npWeeks4 : npDays4).slice();
  if (!ds.length) { showErr(mode === 'weekly' ? '週を選んでください' : '日付を選んでください'); return; }
  if (npBusy4) return;
  /* 📅s80 監査C major-2：進行中の週を週報に書くと途中の値で固まる（あとで押しても埋まった節には足さない）＝送る前に確かめる。いいえなら通信しない（PC の npSend と同じ文） */
  const lv = mode === 'weekly' ? ds.filter(npLive4) : [];
  if (lv.length && !window.confirm(npMd4(lv[0]) + '週はまだ途中です。今日までの日報だけを写します。あとで押しても埋まった節には書き足しません。書きますか？')) return;
  const go = $('npGo4');
  const gt = go ? go.textContent : '';
  npBusy4 = true; npSwLock4(true); if (go) { go.disabled = true; go.textContent = '書いています…'; }
  o.textContent = '';
  const out = () => { o = $('npOut4') || o; };   // B3 minor-B：送信中に開き直したら結果は新しい欄へ
  try { const r = await api({ api: 'nippoCoach', dates: ds, mode }); out(); npShow4(o, r, mode); }
  catch (e) { out(); if (e && e.data) npShow4(o, e.data, mode); else { o.textContent = ''; o.appendChild(pnd('div', 'muted', '通信エラー：' + e.message)); } }   // 鍵が無い（ok:false）も下書きを出す
  finally { npBusy4 = false; npSwLock4(false); const g = $('npGo4') || go; if (g) { g.disabled = false; g.textContent = gt; } }
}
/* Slack ✅ の結果1行（PC の npSlk と同じ文言＝番人 v161 ④が文字列リテラルを突き合わせる）。
 *   監査C major-1：日報の ✅ は「その日」ではなく次の平日9時のリマインドに付く（週報は翌月曜12時）＝of（日報の日・週報の月曜）があれば両方の日を出す。notfound でも msg（例：まだリマインドの時刻になっていません）を出す */
function npSlackLine4(s) {
  const md = s && s.d ? npMd4(String(s.d)) : '';
  const st = s && s.status, wk = !!s && s.kind === 'weekly';
  const tag = s && s.of ? npMd4(String(s.of)) + (wk ? '週の週報→' + md + ' 12時のリマインド' : ' の日報→' + md + ' 9時のリマインド') : md;
  const why = s && s.msg ? '：' + String(s.msg).slice(0, 120) : '';
  if (st === 'added') return '✅ Slack の' + (wk ? '週報' : '日報') + 'リマインド（' + tag + '）に反応しました';
  if (st === 'already') return '✅ もう反応済みでした（' + tag + '）';
  if (st === 'notfound') return '⚠️ Slack にその日のリマインドが見つからず、✅は付けていません（まだ投稿されていない等）' + (tag ? '（' + tag + '）' : '') + why;
  return '⚠️ Slack に✅を付けられませんでした（' + tag + '）' + why;
}
function npShow4(o, r, mode) {
  o.textContent = '';
  if (!r) { o.appendChild(pnd('div', 'muted', '返事が空でした')); return; }
  o.appendChild(pnd('div', 'muted', r.msg || ''));
  /* 週報を頼んだのに mode が返らない＝サーバが b189 より古い（週 */
  if (mode === 'weekly' && r.mode !== 'weekly') { const w = pnd('div', 'muted', 'サーバ（ボード）が週報に対応する前の版でした。週報は書いていません（ボードの貼替え後にもう一度押してください）'); w.style.color = 'var(--warn)'; o.appendChild(w); }
  (r.days || []).forEach((x, i) => {
    const d = document.createElement('div'); d.style.cssText = 'padding:8px 0;border-bottom:1px solid var(--line)';
    const h = pnd('div', '', x.head || x.d); h.style.fontWeight = '700'; h.id = 'npH4_' + i; d.appendChild(h);
    (x.lines || []).forEach(L => d.appendChild(pnd('div', 'muted', L)));
    if (x.copy) {
      const ta = document.createElement('textarea'); ta.readOnly = true; ta.value = x.copy; ta.rows = 8; ta.style.cssText = 'width:100%;font-size:15px;margin-top:6px'; ta.setAttribute('aria-labelledby', h.id); d.appendChild(ta);
      const cb = document.createElement('button'); cb.type = 'button'; cb.className = 'btn robinBtn'; cb.textContent = mode === 'weekly' ? '📋 この週の下書きをコピー' : '📋 この日の下書きをコピー';
      cb.addEventListener('click', () => copyText(x.copy, cb)); d.appendChild(cb);
    }
    o.appendChild(d);
  });
  (r.slack || []).forEach(s => o.appendChild(pnd('div', 'muted', npSlackLine4(s))));
  if (r.note) o.appendChild(pnd('div', 'muted', r.note));
  if (r.nokey) o.appendChild(pnd('div', 'muted', '外部コーチの方から連携の鍵が届いたら、PC のボードの同じ小窓（右下の📋）に貼って保存してください。保存すると、同じボタンで実際に書きます。'));
}
/* 🔴s75 r3（b183r3・2026-10-27 松原さんの差し戻し）：アクションの下書き（行ごとのチェック・✍アクションも書く）を撤去。
 *   アクションは名刺の発注状況の数だけになり、同じ口 nippoCoach の「日報に書く」で他の欄と一緒に書く（PC と同じ） */
/* 🧰s82 日報・週報はメニュー（#fabMenu の data-fab="nippo"）から開く（下の結びつけ） */
/* ==== 🗓s75（b183）業務カレンダー＝PC の 🗓 と同じ口（gyomuCalPlan・gyomuCalPut）。札は SNDW の f20／c。
 *   🗓s81（b191・設計 r3 §3-1・§3-4・§3-9-2・§6-2）：日付は npCal4 群を状態袋 gcSt4 で共用。日を押した瞬間に前回の登録案を読むだけで出す（往復0）。
 *     端末の控え cp_gcal_day_<日付>＝伏せた形だけ・直近7日・版が変わったら捨てる・登録したら消す。文は §3-4-9（PC と同じ字） ==== */
let gcDays4 = null;
const gcSt4 = { get: () => gcDays4, set: (a) => { gcDays4 = a; }, mode: 'daily', max: 7, mon: '', cal: 'gcCal4', chg: () => gcPre4() };
try { localStorage.removeItem('cp_gcal_last'); } catch (e) {}   // s80 の控え（題名を丸ごと）を消す
const GC_PK4 = 'cp_gcal_day_';
function gcLsGet4(d) { try { const x = JSON.parse(localStorage.getItem(GC_PK4 + d) || 'null'), b = localStorage.getItem('cp_gcalB4') || ''; return x && x.d === d && Array.isArray(x.rows) && (!b || x.b === b) ? x : null; } catch (e) { return null; } }   // 🧰s83（b191 監査 minor-5）最後に受けた版（cp_gcalB4）と違う控えは出さない
function gcLsGc4(b) {
  const lo = npJst4(6 * 864e5);
  try { for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (!k || k.indexOf(GC_PK4) !== 0) continue; const x = gcLsGet4(k.slice(GC_PK4.length)); if (!x || x.d < lo || (b && x.b !== b)) localStorage.removeItem(k); } } catch (e) {}
}
/* 伏せた形（§6-2）：網の行の題名・名簿一致か社内と分からない相手欄・残業報告の見出しを置かない */
function gcMask4(w, k) {
  let t = String(w.t || '');
  const j = t.indexOf('】'), i = t.indexOf('｜', j);
  if (w.pii) t = '（網に当たった行）';
  else if (j >= 0 && i > j) {
    const who = t.slice(j + 1, i), keep = w.kind === 'slack' || w.kind === 'mail' || w.kind === 'plaud' || w.kind === 'zan' || (w.kind === 'cc' && !w.off) || who === '社内' || who.indexOf('提携先・関係者様') === 0;
    t = t.slice(0, j + 1) + (keep ? who : '…') + '｜' + (w.kind === 'zan' && w.off ? '残業報告の項目 ' + (++k.z) : t.slice(i + 1));
  }
  return { s: w.s, e: w.e, t, why: String(w.why || ''), kind: w.kind, pii: !!w.pii, st: w.st, sr: w.sr || '', ov: w.ov || '', cut: !!w.cut, off: !!w.off, offw: w.offw || '' };
}
function gcLsPut4(r) {
  const lo = npJst4(6 * 864e5);
  try { localStorage.setItem('cp_gcalB4', String(r.build || '')); } catch (e) {}
  gcLsGc4(r.build || '');
  (r.days || []).forEach(x => {
    if (!x || !x.d || x.d < lo || !Array.isArray(x.rows)) return;
    const k = { z: 0 };
    try { localStorage.setItem(GC_PK4 + x.d, JSON.stringify({ d: x.d, at: r.at || '', b: r.build || '', head: String(x.head || ''), notes: (x.notes || []).map(String), rows: x.rows.map(w => gcMask4(w, k)) })); } catch (e) {}
  });
}
function gcalOpen4() {
  const box = $('chatSheetBody'); if (!box) return;
  sheetOpen('fabReport', '🗓 業務カレンダー（記録から Google カレンダーへ）', 'gcal');
  box.textContent = '';
  const td = npJst4(0);
  if (!gcDays4) gcDays4 = [td];
  if (!gcSt4.mon) gcSt4.mon = td.slice(0, 7);
  box.appendChild(pnd('div', 'muted', 'カレンダーで日付を選んで（複数可）「登録案を作る」を押すと、その日の業務の記録（Slack の本人の投稿・会社の送信メール・Claude Code の作業時間・LINE の書き出し・Plaud の録音）から Google カレンダーの登録案を作ります。チェックした行だけ「カレンダーに入れる」で登録し、読み直して一致を数えます。既存の予定は触りません。これから先の時間の行は作りません。1回に7日まで。'));
  const cal = document.createElement('div'); cal.id = 'gcCal4'; cal.style.cssText = 'margin:10px 0';
  const ch = document.createElement('div'); ch.id = 'gcChips4'; ch.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px';
  box.appendChild(cal); box.appendChild(ch);
  npCal4(cal, ch, gcSt4); npChips4(ch, gcSt4);
  const go = document.createElement('button'); go.type = 'button'; go.className = 'btn btn-primary robinBtn'; go.id = 'gcGo4'; go.textContent = '🗓 登録案を作る';
  go.addEventListener('click', () => gcSend4());
  box.appendChild(go);
  const o = document.createElement('div'); o.id = 'gcOut4'; box.appendChild(o);
  gcLsGc4(''); gcPre4();
}
/* 先出し（api を通さない＝往復0） */
function gcPre4(fz) {
  const o = $('gcOut4'); if (!o) return;
  const pb = $('gcPut4');
  if (!fz && pb && !pb.disabled) {   // 🧰s83（b191 監査 minor-4）まだ入れていない登録案（✔ カレンダーに入れる が押せる）は上書きしない
    let n = $('gcChg4'); if (!n) { n = pnd('div', 'muted', ''); n.id = 'gcChg4'; o.insertBefore(n, o.firstChild); }
    n.textContent = '日付を変えました＝作り直すと今のチェックは戻ります'; return;
  }
  o.textContent = '';
  const ds = (gcDays4 || []).map(gcLsGet4).filter(Boolean);
  if (ds.length) gcShow4(o, { days: ds }, true);
}
async function gcSend4() {
  const o = $('gcOut4'); if (!o) return;
  if (!gcDays4 || !gcDays4.length) { showErr('日付を選んでください'); return; }
  gcPre4(true);
  const keep = (r) => { if (r && r.days) gcLsPut4(r); gcShow4($('gcOut4') || o, r, false); };
  try { keep(await api({ api: 'gyomuCalPlan', dates: gcDays4.slice() })); }
  catch (e) { if (e && e.data) keep(e.data); else { o.textContent = ''; o.appendChild(pnd('div', 'muted', e.message)); } }   // 一部読めない（ok:false）も登録案は出す
}
const gcLn4 = (o, a) => (a || []).forEach(L => String(L).split('\n').forEach(s => { if (s) o.appendChild(pnd('div', 'muted', s)); }));
function gcShow4(o, r, ro) {
  o.textContent = '';
  if (!r) { o.appendChild(pnd('div', 'muted', '返事が空でした')); return; }
  if (ro) o.appendChild(pnd('div', 'muted', '前回の登録案です＝読むだけ。入れるときは「登録案を作る」を押してください。'));
  if (r.msg) o.appendChild(pnd('div', 'muted', r.msg));
  gcLn4(o, r.notes);
  const cs = [];
  (r.days || []).forEach(x => {
    const d = document.createElement('div'); d.style.cssText = 'padding:8px 0;border-bottom:1px solid var(--line)';
    const h = pnd('div', '', x.head || x.d); h.style.fontWeight = '700'; d.appendChild(h);
    if (ro && x.at) d.appendChild(pnd('div', 'muted', '前回（' + x.at + '）＝読むだけ'));
    gcLn4(d, x.notes);
    (x.rows || []).forEach(w => {
      const lb = document.createElement('label'); lb.style.cssText = 'display:flex;gap:8px;align-items:flex-start;padding:4px 0' + (w.cut ? ';padding-left:1.5em' : '');
      const c = document.createElement('input'); c.type = 'checkbox'; c.value = w.id || ''; c.checked = w.st === 'new' && !!w.on && !ro; c.disabled = !!ro || w.st !== 'new';
      if (w.pii || w.off) c.checked = false;
      c.setAttribute('aria-label', w.s + '〜' + w.e + ' ' + w.t); if (!c.disabled) cs.push(c);
      const sp = document.createElement('span');
      sp.appendChild(pnd('div', '', (w.cut ? '↳ ' : '') + w.s + '〜' + w.e + '　' + w.t + (w.st === 'dup' ? '（登録済み）' : w.st === 'same' ? (w.sr === 'mtg' ? '（同じ会議の予定があります＝入れません。別の会議なら、Google カレンダーで直接足してください）' : '（同じ記録がレイリー登録済み＝入れません）') : w.cut ? '（既存の予定の外の分だけ足します）' : '') + (w.off && w.offw ? w.offw : '')));
      sp.appendChild(pnd('div', 'muted', '根拠：' + w.why + (w.pii ? '／網に当たった行' : '') + (w.ov === 'mine' ? '／レイリー登録の別の記録と重なる（入れます）' : w.ov === 'busy' ? '／既存の予定と重なる（入れます）' : '')));
      lb.appendChild(c); lb.appendChild(sp); d.appendChild(lb);
    });
    o.appendChild(d);
  });
  if (ro || !r.pid || !cs.length) return;
  o.appendChild(pnd('div', 'muted', '網に当たった行はチェックを外してあります。網で取れない名前があります。名前が分かる行は外してください。'));
  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-primary robinBtn'; b.id = 'gcPut4'; b.textContent = '✔ カレンダーに入れる';
  const res = document.createElement('div');
  b.addEventListener('click', async () => {
    const ids = cs.filter(c => c.checked).map(c => c.value);
    if (!ids.length) { showErr('入れる行にチェックを入れてください'); return; }
    res.textContent = '';
    (r.days || []).forEach(x => { try { localStorage.removeItem(GC_PK4 + x.d); } catch (e) {} });   // 登録する日の先出しは消す（行が登録済みに変わる・入ったか不明のときも）
    const show = (q) => {
      res.textContent = '';
      res.appendChild(pnd('div', 'muted', (q && q.msg) || '返事が空でした'));
      ((q && q.days) || []).forEach(y => { const hh = pnd('div', '', y.head || y.d); hh.style.fontWeight = '700'; res.appendChild(hh); (y.lines || []).forEach(L => res.appendChild(pnd('div', 'muted', L))); });
      if (q && q.ok) { b.disabled = true; b.textContent = '✓ カレンダーに入れました'; }
    };
    try { show(await api({ api: 'gyomuCalPut', pid: r.pid, ids })); }
    catch (e) { if (e && e.data) show(e.data); else { res.textContent = ''; res.appendChild(pnd('div', 'muted', e.message + '（入ったか不明＝カレンダーで確かめてから押し直してください。同じ記録・同じ会議の行は入りません（重なるだけの行は入ります））')); } }
  });
  o.appendChild(b); o.appendChild(res);
}
/* 🧰s82 右下の2つ＝業務報告（メニュー）・文体ラボ。メニューの3項目は今のシート（nippoOpen／zangyoOpen4／gcalOpen4）を開く */
if ($('fabReport')) $('fabReport').addEventListener('click', () => fabMenu4());   // 🧰s95：業務報告＝メニューの開閉だけ
document.querySelectorAll('#fabMenu [data-fab]').forEach(b => b.addEventListener('click', () => fabPick4(b.dataset.fab)));
if ($('fabStyle')) $('fabStyle').addEventListener('click', styleOpen4);
if ($('fabNikki')) $('fabNikki').addEventListener('click', nikkiOpen4);   // 🧹s86
if ($('fabShukkin')) $('fabShukkin').addEventListener('click', shukkinOpen4);
if ($('fabReceipt')) $('fabReceipt').addEventListener('click', receiptOpen4);
document.addEventListener('click', ev => {
  const m = $('fabMenu'), b = $('fabReport');
  if (m && !m.hidden && !m.contains(ev.target) && !(b && b.contains(ev.target))) fabMenu4(false);
});
if ($('chatSheetClose')) $('chatSheetClose').addEventListener('click', sheetClose);
if ($('chatSheetBd')) $('chatSheetBd').addEventListener('click', sheetClose);
document.addEventListener('keydown', ev => {
  const m = $('fabMenu');
  if (m && !m.hidden) {   /* 🧰s82 メニューが出ているときはメニューが先（Esc＝閉じて業務報告のボタンへ・↑↓＝項目を移る） */
    const L = Array.from(m.querySelectorAll('button')).filter(b => b.getClientRects().length), i = L.indexOf(document.activeElement);
    if (ev.key === 'Escape') { ev.preventDefault(); fabMenu4(false); const b = $('fabReport'); if (b) b.focus(); return; }
    if (i >= 0 && (ev.key === 'ArrowDown' || ev.key === 'ArrowUp')) { ev.preventDefault(); const n = L[(i + (ev.key === 'ArrowDown' ? 1 : L.length - 1) + L.length) % L.length]; if (n) n.focus(); return; }
  }
  if (ev.key !== 'Escape') return;
  const s = $('chatSheet'); if (s && !s.classList.contains('hidden')) sheetClose();
});

/* 🙈s99 しまった入口を隠し、開く道を設定の中に並べる */
const OKUN4 = { report: '🗓 予定（予定の登録・空き時間を探す）', zangyo: '⏱ 残業報告', books: '📖 読書', intel: '📚 学びのアーカイブ' };
const okuEl4 = k => k === 'report' ? document.querySelector('.tab[data-view="report"]') : k === 'zangyo' ? document.querySelector('#fabMenu [data-fab="zangyo"]') : $(k === 'books' ? 'okBooks' : 'okIntel');
function okuGo4(k) {
  const n = okuEl4(k); if (!n) return;
  if (k === 'zangyo') { zangyoOpen4(); return; }
  n.classList.remove('hidden');   // 開いた物は、アプリを開き直すまで出しておく
  if (k === 'report') { n.click(); window.scrollTo(0, 0); return; }
  if (k === 'books') loadBooks(); else loadIntel();
  n.scrollIntoView({ block: 'start' });
}
function okuInit4() {
  const box = $('okList'), wrap = $('okWrap'); let c = 0;
  if (!box || !wrap) return;   // 開く道の置き場が無い画面（古い控えとの混在）では、1つも隠さない
  Object.keys(OKUN4).forEach(k => {
    const n = okuEl4(k); if (!OKU4[k] || !n) return;
    n.classList.add('hidden'); c++;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = OKUN4[k];
    b.addEventListener('click', () => okuGo4(k)); box.appendChild(b);
  });
  wrap.classList.toggle('hidden', !c);
}
okuInit4();

/* ==== 起動 ==== */
if ('serviceWorker' in navigator) {
  // 起動毎に更新チェック＋新版が制御を取ったら1回だけ自動リロード＝「開き直し2回」問題の根絶
  navigator.serviceWorker.register('sw.js').then(reg => { try { reg.update().catch(() => {}); } catch (e) {} }).catch(() => {});   // 🆕s62 m-3：オフラインの失敗を握る
  let _swReloaded = false;
  /* 🆕s62（2026-10-04 監査 M-2）：新しい版が入った瞬間に無条件で読み直していた＝書きかけの日報・登録が消えた。
   *   入力欄に文字がある／処理中のボタンがある間は読み直さず、裏に回ったときか、帯を押したときに読み直す */
  /* 🆕s62 監査 major-1：見えていないタブの書きかけも数える（offsetParent を見ない）。処理中＝押せなくなっていて「…」が付いたボタン */
  const swDirty = () => {
    try {
      const bs = document.querySelectorAll('button:disabled');
      for (let i = 0; i < bs.length; i++) { if (/…/.test(bs[i].textContent || '')) return true; }
      const f = document.querySelectorAll('textarea, input[type="text"], input[type="url"], input:not([type])');
      for (let i = 0; i < f.length; i++) { if (f[i].id !== 'setupKey' && f[i].value && f[i].value.trim() && f[i].value !== f[i].defaultValue) return true; }
    } catch (e) {}
    return false;
  };
  const swReload = () => { if (_swReloaded) return; _swReloaded = true; location.reload(); };
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (_swReloaded) return;
    if (!swDirty()) { swReload(); return; }
    /* 🆕s62 監査 major-1：裏に回った瞬間に読み直すと、別アプリへ切り替えただけで書きかけが消えた＝読み直すのは「戻ってきた時に書きかけが無ければ」だけ */
    if (!window._swVisBound) { window._swVisBound = true; document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !swDirty()) swReload(); }); }
    try {
      if (!document.getElementById('swUpd')) {
        const b = document.createElement('button');
        b.id = 'swUpd'; b.type = 'button'; b.className = 'btn';
        b.textContent = '新しい版があります（書きかけを保存したら押して更新）';
        b.style.cssText = 'position:fixed;left:12px;right:12px;top:calc(8px + env(safe-area-inset-top));z-index:9999;width:auto;background:#0071e3;color:#fff;border:0';   /* 🆕監査 minor-1：透明で💬を覆っていた＝上に置き、地を塗る */
        b.onclick = swReload;
        document.body.appendChild(b);
      }
    } catch (e) {}
  });
}
setOffline(!navigator.onLine);
try { metView('pwahome', (window.performance && performance.now) ? performance.now() : 0) } catch (e) {}   // 📊起動＝表示ms
schedApply(schedOpen());   // 🆕起動時にスケジュール開閉状態を復元（既定=開）
if ($('hmLabel')) $('hmLabel').textContent = ymLabel(hmYm) + '（当月）';
if ($('hmNext')) $('hmNext').disabled = true;   // 起動時=当月（未来月へは進めない）
/* 🔑合鍵付きURL（2026-08-20 松原「スマホ再インストール用に合鍵付きURLを発行したい」）：
 *   ?k=（＋任意で&u=）を開いた瞬間に端末へ保存し、**URLバーと履歴から即座に消す**
 *   ＝リンクを誰かに転送しても・履歴に残っても、鍵が露出しない設計。 */
try {
  const q9 = new URLSearchParams(location.search);
  const qk9 = normKey(q9.get('k') || '');
  if (qk9) {
    localStorage.setItem(LS.KEY, qk9);
    const qu9 = (q9.get('u') || '').trim();
    if (qu9) localStorage.setItem(LS.URL, qu9);
    history.replaceState(null, '', location.pathname);
  }
} catch (e) {}
if (!localStorage.getItem(LS.KEY)) showSetup();
else loadHome();
rvWatch(); rvBind();


/* 🗓 予定を登録（4モード・2026-07-29）＝ブラウザ版と同じ決定 */
let calMode4 = 'free', calDrafts4 = null;

function calHM4(x) {
  x = String(x || '').trim().replace(/：/g, ':').replace(/(\d{1,2})時半/, '$1:30')
       .replace(/(\d{1,2})時(\d{1,2})分?/, '$1:$2').replace(/(\d{1,2})時/, '$1:00');
  const m = x.match(/^(\d{1,2}):(\d{2})$/) || x.match(/^(\d{1,2})(\d{2})$/) || x.match(/^(\d{1,2})$/);
  if (!m) return null;
  const hh = +m[1], mi = +(m[2] || 0);
  if (hh > 23 || mi > 59) return null;
  return ('0' + hh).slice(-2) + ':' + ('0' + mi).slice(-2);
}
function calShift4(date, hm, min) {
  const d = new Date(date + 'T' + hm + ':00');
  const e = new Date(d.getTime() + min * 60000);
  return e.getFullYear() + '-' + ('0' + (e.getMonth() + 1)).slice(-2) + '-' + ('0' + e.getDate()).slice(-2) +
         'T' + ('0' + e.getHours()).slice(-2) + ':' + ('0' + e.getMinutes()).slice(-2);
}
function calMShow4(evs) {
  calDrafts4 = evs;
  const b = $('calMBody');
  if (!b) return;
  b.textContent = evs.map(e => '・' + e.title + '\n　' + e.start.replace('T', ' ') + ' 〜 ' + e.end.replace('T', ' ')).join('\n');
  $('calMDraft').classList.remove('hidden');
}
function calErr4(m) { const r = $('calMResult'); if (r) { r.className = 'result ng'; r.textContent = m; r.classList.remove('hidden'); } }

function calBuildTask4() {
  const ti = ($('ctTitle').value || '').trim(), dt = $('ctDate').value;
  if (!ti) return calErr4('内容を書いてください');
  if (!dt) return calErr4('対象日を選んでください');
  const lines = ($('ctTimes').value || '').split(/\n/).map(x => x.trim()).filter(Boolean);
  if (!lines.length) return calErr4('時間帯を1行以上書いてください（例 10:30-11:00）');
  const evs = [], bad = [];
  lines.forEach(ln => {
    const p = ln.split(/[-−~〜]/);
    const s1 = calHM4(p[0]), e1 = calHM4(p[1]);
    if (!s1 || !e1 || s1 >= e1) { bad.push(ln); return; }
    evs.push({ title: '【タスク】' + ti, start: dt + 'T' + s1, end: dt + 'T' + e1 });
  });
  if (bad.length) return calErr4('読めない時間帯があります：' + bad.join(' / '));
  calMShow4(evs);
}
function calBuildMtg4() {
  const how = $('cmHow').value, k = ($('cmKanri').value || '').trim(), sal = ($('cmSalon').value || '').trim();
  const ta = ($('cmTanto').value || '').trim(), dt = $('cmDate').value, st = calHM4($('cmStart').value);
  const du = parseInt($('cmDur').value, 10) || 30;
  if (!k) return calErr4('管理番号を書いてください');
  if (!sal) return calErr4('サロン名が未入力です（番号から自動で入ります）');
  if (!ta) return calErr4('担当者名を書いてください');
  if (!dt || !st) return calErr4('日付と開始時刻を書いてください');
  const base = k + '：' + sal + ' ' + ta + '様｜定期MTG';
  calMShow4([
    { title: '【タスク】' + base + '準備', start: calShift4(dt, st, -30), end: dt + 'T' + st },
    { title: '【' + how + '】' + base, start: dt + 'T' + st, end: calShift4(dt, st, du), online: how === 'オンライン' },
    { title: '【タスク】' + base + '振り返り', start: calShift4(dt, st, du), end: calShift4(dt, st, du + 30) },
  ]);
}
function calBuildAdv4() {
  const how = $('cvHow').value, nm = ($('cvName').value || '').trim(), k = ($('cvKanri').value || '').trim();
  const sal = ($('cvSalon').value || '').trim(), dt = $('cvDate').value, st = calHM4($('cvStart').value);
  const du = parseInt($('cvDur').value, 10) || 60;
  if (!nm) return calErr4('お客様名を書いてください');
  if (!k) return calErr4('紹介元の管理番号を書いてください');
  if (!sal) return calErr4('紹介元サロン名が未入力です（番号から自動で入ります）');
  if (!dt || !st) return calErr4('日付と開始時刻を書いてください');
  const base = nm + '　※紹介元：' + k + '_' + sal + '｜受診アドバイザー対応';
  calMShow4([
    { title: '【タスク】' + base + '準備', start: calShift4(dt, st, -30), end: dt + 'T' + st },
    { title: '【' + how + '】' + base, start: dt + 'T' + st, end: calShift4(dt, st, du), online: how === 'オンライン' },
    { title: '【タスク】' + base + '振り返り', start: calShift4(dt, st, du), end: calShift4(dt, st, du + 30) },
  ]);
}

/* 🔎s84（b194）：打った瞬間に、サロン様の索引（PQM.idx＝端末の控え cpSalIdx1・管理番号とサロン名だけ）からサロン名を入れる＝往復0。
 *   入れた番号は dataset.k に覚え、欄を離れたときの calKanriFill は往復しない。索引に無い番号は今までどおり欄を離れたときにサーバ（kanriName） */
function calKanriNow(kanriId, salonId) {
  const k = ($(kanriId).value || '').trim(), D = $(salonId);
  if (!D) return;
  if (!/^[0-9]{1,6}$/.test(k)) { if (D.dataset.k && D.value === D.dataset.n) { D.value = ''; D.dataset.k = ''; D.dataset.n = ''; } return; }
  if (!PQM.idx) { try { const o = JSON.parse(localStorage.getItem('cpSalIdx1') || 'null'); if (o && o.rows && o.rows.length) PQM.idx = { rows: pqmPrep(o.rows), n: o.rows.length, at: o.at || 0, d: o.d || '' }; } catch (e) {} if (!PQM.idx) { pqmFetch(); return; } }
  const z = k.replace(/^0+/, ''), hit = PQM.idx.rows.find(r => r[0].replace(/^0+/, '') === z);
  if (hit) { D.value = hit[1]; D.dataset.k = k; D.dataset.n = hit[1]; return; }
  if (D.dataset.k && D.value === D.dataset.n) { D.value = ''; D.dataset.k = ''; D.dataset.n = ''; D.placeholder = 'この番号は手元の索引にありません（欄を離れると確かめます）'; }   // 🔎s84 監査A major-1：自分が入れた名前だけ消す
}
/* 管理番号→サロン名の自動補完（手打ちのブレが件名判定を外すのを防ぐ） */
async function calKanriFill(kanriId, salonId) {
  const k = ($(kanriId).value || '').trim();
  if (!/^\d{3,6}$/.test(k)) return;
  if ($(salonId).dataset.k === k && $(salonId).value) return;   // 🔎s84 打った瞬間に索引から入れた番号は往復しない
  try {
    const r = await api({ api: 'kanriName', kanri: k });
    if (r && r.name) $(salonId).value = r.name;
    else $(salonId).placeholder = 'この番号のサロン名が見つかりません（手で入れてください）';   // 🔎s84 監査A major-1：黙らない
  } catch (e) {}
}

function calModeShow(m) {
  calMode4 = m;
  document.querySelectorAll('#calModeChips .chip').forEach(c => c.classList.toggle('on', c.dataset.cal === m));
  ['task', 'mtg', 'adv'].forEach(x => {
    const el = $('calM_' + x);
    if (el) el.classList.toggle('hidden', x !== m);
  });
  // 自由記述もタブの1つ＝他のモードと同じ出し入れにする（欄が別カードに残る食い違いの解消）
  const fr = $('calM_free');
  if (fr) fr.classList.toggle('hidden', m !== 'free');
  const bb = $('btnCalBuild');
  if (bb) bb.classList.toggle('hidden', m === 'free');
  $('calMDraft').classList.add('hidden');
  calDrafts4 = null;
}

async function calMultiGo() {
  if (!calDrafts4 || !calDrafts4.length) return;
  const go = $('btnCalMGo'), res = $('calMResult');
  go.disabled = true; go.textContent = '登録中…';
  try {
    const r = await api({ api: 'calMulti', payload: { events: calDrafts4 } });
    res.className = 'result ' + (r.ok ? 'ok' : 'ng');
    res.textContent = r.msg || (r.ok ? '登録しました' : '登録に失敗しました');
    if (r.ng && r.ng.length) res.textContent += '\n⚠️ ' + r.ng.join('\n');
    res.classList.remove('hidden');
    if (r.ok) {
      // 🔴成功したときだけ消す（失敗して消すと全部打ち直しになる）
      ['ctTitle', 'ctTimes', 'cmKanri', 'cmSalon', 'cmTanto', 'cmStart', 'cvName', 'cvKanri', 'cvSalon', 'cvStart']
        .forEach(id => { const e = $(id); if (e) e.value = ''; });
      $('calMDraft').classList.add('hidden');
      calDrafts4 = null;
    }
  } catch (e) {
    res.className = 'result ng'; res.textContent = e.message; res.classList.remove('hidden');
  }
  go.disabled = false; go.textContent = 'この内容で登録する';
}

/* ════════ ✍️ 文体ラボ（2026-07-29 新設／2026-08-23 s43 でPC版 b131 と同格化）════════
 * 松原指示（2026-08-23）：「文体ラボはスマホアプリ版にも絶対に実装させる」
 *   ＝憲法②（PWA反映の申告なき納品は納品ではない）の格上げ。「PWAには無いので見送り」は選べない。
 *
 * s43で埋めた穴＝**doPostに口はあるのに app.js から誰も呼んでいなかった3つ**：
 *   styleTeach（📚手本を教える）／styleHarvest（📥収穫）／styleRefresh（↻取り直し）
 *   ＋ styleStatus（🗂いまの手本の内訳。PC側も未使用だった口をPWAで初めて使う）
 * これで doPost の style* 5口すべてに呼び手が居る（番人 v95 が機械照合＝口だけの幽霊を二度と作らない）。
 *
 * 通信は全て既存の api()＝同じ doPost に相乗り。外部通信は1本も増やしていない。
 * 🔴PC版が google.script.run で叩く apiStyleTeachMulti（複数欄をまとめて1通信）は
 *   **doPostに口が無い**（＝PWAからは物理的に叩けない）。よってPWAは1欄＋種別選択の
 *   styleTeach で同じ仕事をする（1回の貼り付け＝1通信＝憲法⑬は満たす）。 */

/* ⏱「だいたい何秒」の予告。3秒ルールの例外は生成系だけだが、**例外は黙ってではなく申告して**通す。
 *   数字の出どころは検証ハーネスの実測 speed_baseline.json（coldMs／2026-08-23 perf_probe）：
 *     apiStyleWrite 6,389ms ／ apiStyleHarvest 9,024ms ／ apiStyleRefresh 5,674ms
 *     （styleTeach 843ms・styleStatus 87ms は3秒以内なので予告は要らない）
 *   🔴write の 7 はPC版の予告表 LSEC の "文体" と同値。番人 v95 が
 *     ①LSEC と ②speed_baseline.json の両方に突き合わせるので、実測が動いたら赤くなって直せと言う。 */
const ST_ETA = { write: 7, harvest: 10, refresh: 6 };
const ST_ETA_SEC = ST_ETA.write;
const ST_CHNAME = { slack: 'Slack（社内）', line: 'LINE（社外）', mail: 'メール' };
const stChName = (c) => ST_CHNAME[c] || String(c || '');
const stAtLabel = (ms) => { const d = new Date(ms || Date.now());
  return (d.getMonth() + 1) + '月' + d.getDate() + '日' + d.getHours() + ':' + ('0' + d.getMinutes()).slice(-2); };

/* 🔴2026-08-23 s44：**失敗の原因を取り違えない**（s43の実害＝敵対監査が偽DOMで採った実物の文字列）。
 *   api() は「届かなかった」ときも「サーバが理由を言って断った」ときも同じ throw で落ちてくる。
 *   s43はそれを一括で "🛟 いまは通信できていません（APIエラー: 長すぎます（4000字まで））" と出し、
 *   さらに**今回と無関係の古い控え**を出来上がり欄に置いていた。松原さんは電波を疑って押し直し続け、
 *   本当の直し方（文字数を減らす／Geminiキーを保存する）へは一生たどり着かない。
 *   ＝控えを出してよいのは【通信が届かなかった3系統】だけ。それ以外は**サーバの言い分をそのまま出す**（PC版と同じ）。
 *
 *   3系統＝api() が投げる文言の頭：
 *     '通信できません（オフラインまたはURL不正）: …'  … fetch自体が失敗
 *     '応答がJSONではありません（…）'                  … クォータ死などでHTMLが返る
 *     'サーバー応答エラー HTTP 500'                    … HTTPが2xxでない
 *   これ以外（'APIエラー: …' ＝ ok:false／'合鍵が未設定です'／'この機能はサーバー側が未開通です'）は
 *   通信は成功している＝控えは出さない・「通信が戻ってから」とも言わない。
 *   🔴正規表現を使わずに前方一致で見る（配信の過程でエスケープが食われる系の事故を最初から作らない）。 */
const ST_NETHEAD = ['通信できません', '応答がJSONではありません', 'サーバー応答エラー HTTP'];
function stIsNet4(msg) {
  const m = String(msg || '');
  return ST_NETHEAD.some(h => m.indexOf(h) === 0);
}
/* 画面に出すのはサーバが言った理由だけ。'APIエラー: ' はPWA内部の目印なので剥がす＝PC版の "⚠️ "+r.msg と同じ文面になる。 */
function stReason4(msg) {
  const m = String(msg || ''), h = 'APIエラー: ';
  return m.indexOf(h) === 0 ? m.slice(h.length) : m;
}

let stCh4 = 'line', stTone4 = 'normal';   // ✍️s73：既定は LINE（アプリ版と同じ）
/* 🔴チップの見た目と送信値がズレる事故（PC版 stReset のコメン */
function stCh4Set(v) {
  stCh4 = (['slack', 'line', 'mail'].indexOf(v) >= 0) ? v : 'slack';
  const w = $('stChChips');
  if (w) w.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x.dataset.stch === stCh4));
}
function stTone4Set(v) {
  stTone4 = (['normal', 'polite', 'short'].indexOf(v) >= 0) ? v : 'normal';
  const w = $('stToneChips');
  if (w) w.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x.dataset.sttone === stTone4));
}
function stEta4() {
  const e = $('stEta');
  if (e) e.textContent = '打つのが止まって0.8秒で自動で整え始めます（' + ST_MIN4 + '字から・生成はだいたい' + ST_ETA_SEC + '秒＝AIに1往復）。送り先・温度感を変えるとすぐ作り直し、同じ内容はすぐ出ます';
}
/* 押した瞬間から「だいたい何秒／いま何秒」を出す＝無反応の時間を作らない。 */
function stWait4(el, sec, label) {
  if (!el) return () => {};
  const t0 = Date.now();
  const paint = () => { el.textContent = label + '（だいたい' + sec + '秒／経過' + Math.round((Date.now() - t0) / 1000) + '秒）'; };
  paint();
  const t = setInterval(paint, 1000);
  return () => clearInterval(t);
}

/* ==== 🆕b179／s71（2026-10-22 松原さん）文体ラボの自動生成＝ボタン式をやめ、書いている途中から生成する（PC の styleJs と同じ動き） ====
 *   打つのが止まって ST_WAIT4（0.8秒）で生成（ST_MIN4 字から）／送り先・温度感を変えたら即（stKick4）／走らせるのは同時に1本（stBusy4）。
 *   走っている間に入力が変わったら、戻ってから最新の入力で1回だけ作り直す（stDirty4）＝打鍵ごとには呼ばない。
 *   古い応答は連番（stSeq4）で捨てる＝新しい結果を古い応答が上書きしない。同じ入力は端末の控え（stMemo4・30件）で即答＝往復0。
 *   表示は stLive の5状態（PC と同じ文面）。サーバが上限（1日15回・外部通信の日次予算・Gemini の生成枠切れ＝429）で断ったら off＝「✍️ この内容で作る」（stWrite4）へ戻る。
 *   タブを開いたら stWarm4（{api:'styleWarm'}＝読むだけ）で手本を温め、今日の残り回数を聞く。 */
const ST_MIN4 = 12, ST_WAIT4 = 800, ST_DELTA4 = 6;   // Gemini の無料枠はモデルごとに1日20回＝話した内容だけが6字未満しか変わらない小さな直しは自動で作り直さない
/* r6（最終見直し）：サーバに上限の口（styleWarm）があると分かる */
let stV4 = '', stOffM4 = '自動の準備中（サーバの上限の口を確かめています）', stSeq4 = 0, stBusy4 = 0, stDirty4 = false, stOff4 = true, stKey4 = '', stT4 = 0;
const stMemo4 = new Map();
const ST_LIVE4 = {
  idle: '⌨️ 打つのが止まると自動で整えます（' + ST_MIN4 + '字から）', gen: '✍️ 生成中…', new: '✅ 最新＝いまの入力から作りました',
  old: '⏳ 古い＝下の文はひとつ前の入力から作ったものです（止まると作り直します）', off: '⏸ 自動の生成を止めています＝下の「✍️ この内容で作る」で作れます'
};
const stCtxV4 = () => String(($('stCtx') || {}).value || '');   // ✍️s73 直前のやり取り（任意）
function stKeyNow4() {
  return stCh4 + '|' + stTone4 + '|' + String(($('stTo') || {}).value || '').trim() + '|' + stCtxV4().trim() + '|' + String(($('stIn') || {}).value || '').trim();
}
function stLive4(s, m) {
  const e = $('stLive'), o = $('stOut'), g = $('btnStWrite');
  if (s === 'off') { if (m) stOffM4 = m; else m = stOffM4; }   // 止めた理由（上限・生成枠切れ）は打っても消さない
  if (e) { e.textContent = (ST_LIVE4[s] || '') + (m ? '　' + m : ''); if (e.setAttribute) e.setAttribute('data-st', s); }
  if (o && o.style) o.style.opacity = ((s === 'old' || s === 'gen') && o.value) ? '.55' : '';
  if (g && g.classList) g.classList.toggle('hidden', s !== 'off');
}
function stMemo4Put(k, r) {
  stMemo4.delete(k); stMemo4.set(k, r);
  if (stMemo4.size > 30) stMemo4.delete(stMemo4.keys().next().value);
}
/* できあがりを描く（自動と押したときで共用）。c＝その生成を頼んだときの送 */
function stPaint4(r, c) {
  c = c || stCh4;
  const res = $('stResult');
  $('stOut').value = r.text || '';
  $('stOutWrap').classList.remove('hidden');
  /* 🔴送り先は**サーバが返した r.ch**を出す（手元の選択の写しではない）＝chが効いている証拠を画面に出す。
   *   万一ズレたら黙って直さずに、ズレたことを言う。 */
  const srvCh = r.ch || c;
  $('stOutCh').textContent = stChName(srvCh) + (srvCh !== c ? '　⚠️選んだのは' + stChName(c) + 'でした' : '');
  /* 🔴手本の代用申告。サーバが myvoiceNote を載せてくればそれ */
  const fb = $('stFall');
  if (r.myvoiceFallback) {
    fb.textContent = '📌 ' + (r.myvoiceNote ||
      ('「' + srvCh + '」の手本がコーパスに0件のため、「' + (r.myvoiceScene || '') + '」の手本で書いています'));
    fb.classList.remove('hidden');
  } else { fb.textContent = ''; fb.classList.add('hidden'); }
  let ft = (r.fixes && r.fixes.length) ? ('🔧 整えた箇所：' + r.fixes.join('／')) : '🔧 整える箇所はありませんでした';
  if (r.warns && r.warns.length) ft += '\n⚠️ ' + r.warns.join('／');
  $('stFix').textContent = ft;
  res.className = 'result ok'; res.classList.remove('hidden');
  let s9 = '✅ 整えました（送り先＝' + stChName(srvCh) + '／実データから作った型' + (r.pairs || 0) +
           '件・骨格' + (r.skel || 0) + '件を参照' + (r.shots ? '＋あなたの文' + r.shots + '件' : '') + '）';
  if (!r.taught) s9 += '　💡LINEのトーク履歴を「📚 手本を教える」に貼ると、社外向けの文体がぐっと近づきます';
  if (r.note) s9 += '　※' + r.note;
  res.textContent = s9;
  saveCache(LS.STYLE, { at: Date.now(), ch: srvCh, text: r.text || '' });
}
function stSig4(v) { return (String(v).match(/[0-9０-９]+|[ァ-ヶー]+|[一-龯々]+|[A-Za-zＡ-Ｚａ-ｚ]+/g) || []).join('|'); }
function stIn4() {
  clearTimeout(stT4);
  const o = $('stOut');
  if (stKey4 && stKeyNow4() !== stKey4 && o && o.value) stLive4('old');
  if (stOff4) { stLive4('off'); return; }
  if (String(($('stIn') || {}).value || '').trim().length < ST_MIN4) { if (!stKey4) stLive4('idle'); return; }
  stT4 = setTimeout(() => { stGen4(false); }, ST_WAIT4);
}
function stKick4() {
  clearTimeout(stT4);
  const o = $('stOut');
  if (stKey4 && stKeyNow4() !== stKey4 && o && o.value) stLive4('old');
  stGen4(false);
}
async function stGen4(fresh) {
  if (stOff4) { stLive4('off'); return; }
  const v = String(($('stIn') || {}).value || '').trim();
  if (v.length < ST_MIN4) return;
  const k = stKeyNow4(), o = $('stOut'), c = stCh4;
  if (!fresh && k === stKey4 && o && o.value) { stLive4('new'); return; }
  if (!fresh && stMemo4.has(k)) { stKey4 = k; stPaint4(stMemo4.get(k), c); stLive4('new', '（同じ内容＝すぐ表示）'); return; }
  const pre = (x) => x.slice(0, x.lastIndexOf('|'));
  /* r2（監査 major-1）：字数でなく中身＝数字・カタカナ・漢字・英字 */
  if (!fresh && stKey4 && pre(k) === pre(stKey4) && Math.abs(v.length - stV4.length) < ST_DELTA4 && stSig4(v) === stSig4(stV4)) {
    stLive4('old', '（小さな直しでは自動で作り直しません＝「言い直す」で作れます）'); return;
  }
  if (stBusy4) { stDirty4 = true; return; }
  const q = ++stSeq4; stBusy4 = q; stV4 = v;
  stLive4('gen', '（だいたい' + ST_ETA.write + '秒）');
  let r = null, err = null;
  try { r = await api({ api: 'styleWrite', voice: v, ch: c, tone: stTone4, to: String(($('stTo') || {}).value || ''), context: stCtxV4(), auto: true, fresh: !!fresh }); }
  catch (e) { err = e; }
  if (stBusy4 === q) stBusy4 = 0;
  if (q !== stSeq4) { stAfter4(); return; }          // 古い応答は捨てる
  if (err) { stLive4(stKey4 ? 'old' : 'idle', '⚠️ ' + stReason4(err.message)); stAfter4(); return; }
  if (r && r.capped) { stOff4 = true; stLive4('off', r.msg || ''); return; }   // 上限・予算・生成枠切れ（429）＝ボタン式へ退避
  if (r.auto && r.auto.left != null) r.note = (r.note ? r.note + '　' : '') + '今日はあと' + r.auto.left + '回まで自動';
  stMemo4Put(k, r); stKey4 = k; stPaint4(r, c);
  stLive4(stKeyNow4() === k ? 'new' : 'old', r.cached ? '（同じ内容＝控えから）' : '');
  stAfter4();
}
function stAfter4() { if (stDirty4 && !stBusy4) { stDirty4 = false; stGen4(false); } }
/* ↺リセット＝送り先・温度感を既定（LINE・いつも通り）へ・相手・直前の */
function stClear4() {
  stCh4Set('line'); stTone4Set('normal');
  stWipe4();
}
/* ✍️s73（b181）4欄（話した内容・直前のやり取り・相手・できた文）と結果を空に。走っている生成は連番で捨てる・端末の控え（メモリ）も消す。
 *   送り先・温度感は触らない（📋コピーの後に呼ぶ＝アプリ版 ResetAll と同じ） */
function stWipe4(m) {
  stSeq4++; stBusy4 = 0; stDirty4 = false; stKey4 = ''; stV4 = ''; clearTimeout(stT4); stMemo4.clear();
  ['stIn', 'stTo', 'stCtx', 'stOut'].forEach(i => { const e = $(i); if (e) { e.value = ''; if (e.style) e.style.opacity = ''; } });
  ['stFix', 'stFall', 'stStale', 'stResult'].forEach(i => { const e = $(i); if (e) e.textContent = ''; });
  ['stOutWrap', 'stFall', 'stStale', 'stResult'].forEach(i => { const e = $(i); if (e && e.classList) e.classList.add('hidden'); });
  if (stOff4) stLive4('off'); else stLive4('idle', m || '');
}
async function stWarm4() {
  stLive4(stOff4 ? 'off' : 'idle');
  try {
    const r = await api({ api: 'styleWarm' });
    stOff4 = !!(r && r.off);
    if (stOff4) stLive4('off', (r && r.msg) || '');
    else if (!stKey4) stLive4('idle', (r && r.left != null) ? '今日はあと' + r.left + '回まで自動' : '');
  } catch (e) {
    /* r6：上限の口が無い（古いサーバ＝unknown_api）・届かない＝自動にしない（ボタン式のまま） */
    stOff4 = true; stLive4('off', 'サーバに自動生成の上限の口が無いか、確かめられません＝ボタンで作ります（' + String(e && e.message || e).slice(0, 40) + '）');
  }
}
/* ==== /b179 ==== */

/* 押したときの生成（自動を止めた日の「✍️ この内容で作る」・もっと丁寧に */
async function stWrite4() {
  const fresh = arguments[0];
  const v = ($('stIn').value || '').trim();
  const res = $('stResult');
  if (!v) { res.className = 'result ng'; res.textContent = '話した内容を入れてください'; res.classList.remove('hidden'); return; }
  const b = $('btnStWrite');
  b.disabled = true; b.textContent = '整えています…';
  res.className = 'result'; res.classList.remove('hidden');
  const stop = stWait4(res, ST_ETA.write, '✍️ いつもの言い方に整えています…');
  $('stStale').classList.add('hidden');
  clearTimeout(stT4); stDirty4 = false;
  const q = ++stSeq4, k = stKeyNow4(), c = stCh4; stBusy4 = q; stV4 = v;
  stLive4(stOff4 ? 'off' : 'gen');
  try {
    const r = await api({ api: 'styleWrite', voice: v, ch: stCh4, tone: stTone4, to: ($('stTo').value || ''), context: stCtxV4(), fresh: fresh === true });
    if (stBusy4 === q) stBusy4 = 0;
    if (q !== stSeq4) { stop(); b.disabled = false; b.textContent = '✍️ この内容で作る'; return; }   // 古い応答は捨てる（リセット・次の生成が先に動いた）
    if (!r.ok) throw new Error(r.msg || '整えられませんでした');
    stop();
    stMemo4Put(k, r); stKey4 = k; stPaint4(r, c);
    stLive4(stOff4 ? 'off' : (stKeyNow4() === k ? 'new' : 'old'));
  } catch (e) {
    if (stBusy4 === q) stBusy4 = 0;
    stop();
    if (q !== stSeq4) { b.disabled = false; b.textContent = '✍️ この内容で作る'; return; }
    stLive4(stOff4 ? 'off' : (stKey4 ? 'old' : 'idle'));
    const net = stIsNet4(e.message), why = stReason4(e.message), sd = $('stStale');
    if (!net) {
      /* 🔴サーバが理由を言って断った＝**通信は生きている**。控えは出さない・原因をそのまま出す。
       *   前回の出来上がりが画面に残っているときは「前回のものだ」と明示する（無言で今回の答えに見せない）。 */
      if (!$('stOutWrap').classList.contains('hidden')) {
        const lkg0 = readCache(LS.STYLE);
        sd.textContent = '📌 上に出ているのは' + (lkg0 && lkg0.at ? stAtLabel(lkg0.at) + '時点の' : '前回の') + '文です（今回は作れていません）';
        sd.classList.remove('hidden');
      }
      res.className = 'result ng';
      res.textContent = '⚠️ ' + why + '（入力はそのまま残しています）';
    } else {
      /* 🛟ここから下は**本当に届かなかった**とき（オフライン／クォータ死／HTTPエラー）だけ。
       *   白紙や赤エラーだけにしない＝最後に作れた文を「いつ時点か」を添えて出す。
       *   🔴これは"新しく作れたフリ"ではない（b109の線引き）。控えだと分かる文言を必ず添え、控えが無ければ正直に何も出さない。 */
      const lkg = readCache(LS.STYLE);
      if (lkg && lkg.text) {
        $('stOut').value = lkg.text;
        $('stOutWrap').classList.remove('hidden');
        $('stFall').classList.add('hidden');
        sd.textContent = '🛟 いまは通信できていません（' + why + '）。' +
                         stAtLabel(lkg.at) + '時点で作った控えを表示しています＝これは今回の内容ではありません';
        sd.classList.remove('hidden');
        res.className = 'result ng';
        res.textContent = '⚠️ 今回は作れませんでした。通信が戻ってからもう一度押してください（入力はそのまま残しています）';
      } else if (lkg && lkg.at) {
        /* 🧰s83（監査A major-3）：控えは時刻・送り先・字数だけ（整えた文はお名前が入りうるので端末に残さない）＝控えの時刻だけ言い、本文は出さない */
        sd.textContent = '🛟 いまは通信できていません（' + why + '）。' + stAtLabel(lkg.at) + '時点で作った控えはありますが、本文は端末に残していません';
        sd.classList.remove('hidden');
        res.className = 'result ng';
        res.textContent = '⚠️ 今回は作れませんでした。通信が戻ってからもう一度押してください（入力はそのまま残しています）';
      } else {
        res.className = 'result ng';
        res.textContent = '⚠️ ' + why + '（控えもまだありません。入力はそのまま残しています）';
      }
    }
  }
  b.disabled = false; b.textContent = '✍️ この内容で作る';
}

/* 📚 手本を教える＝doPost 'styleTeach'／'styleTeachMulti'。**書く照会なので控えで偽らない**（失敗は失敗と言い、貼り付けは消さない）
 *
 * 🔴2026-08-23 s44：PC/PWA唯一の機能差だった「複数欄」をPWAにも入れて差をゼロにした。
 *   s43時点は doPost に styleTeachMulti の**口が無かった**＝PWAからは物理的に叩けず1欄だった。
 *   同じ日にサーバ側へ口が生えた（doPost: api === 'styleTeachMulti' → apiStyleTeachMulti(body.items)）ので、
 *   PC版 stTAdd/stTeach と同じ形（欄ごとに種別／送信は1回）をこちらにも実装した。
 *   松原指示「文体ラボはスマホアプリ版にも絶対に実装させる」＝PWAだけ劣る状態を残さない。 */
const ST_TMAX = 10;   // サーバ側 apiStyleTeachMulti の上限と同値。超えたら押す前に止める＝通らない往復を投げない
let stTMore4 = [];    // 2枚目以降の欄（1枚目は index.html の #stTeachIn / #stTeachCh が固定で担当）

/* ＋ 貼り付け欄を足す。新しいCSSは作らず、既存の .chips / . */
function stTAdd4() {
  const box = $('stTeachMore');
  if (!box) return;
  const r9 = $('stTeachRes');
  if (stTMore4.length + 1 >= ST_TMAX) {
    if (r9) { r9.classList.remove('hidden'); r9.className = 'result ng';
      r9.textContent = '⚠️ 貼り付け欄は' + ST_TMAX + '枚までです（分けて送ってください）'; }
    return;
  }
  const row = document.createElement('div');
  const top = document.createElement('div');
  top.className = 'chips';
  const sel = document.createElement('select');
  [['line', 'LINEのトーク履歴'], ['mail', 'メール'], ['slack', 'Slack']].forEach(o => {
    const op = document.createElement('option');
    op.value = o[0]; op.textContent = o[1]; sel.appendChild(op);
  });
  sel.value = 'line';   // 🔴既定値は明示して持つ（「先頭が選ばれているはず」に頼らない＝見た目と送信値のズレを作らない）
  const del = document.createElement('button');
  del.type = 'button'; del.className = 'chip'; del.textContent = '✕ この欄を消す';
  const ta = document.createElement('textarea');
  ta.rows = 5;
  ta.placeholder = 'ここに貼り付け（この欄は左で選んだ種別として覚えます）';
  const rec = { sel: sel, ta: ta, row: row };
  del.addEventListener('click', () => {
    stTMore4 = stTMore4.filter(x => x !== rec);   // 送信の並びは必ずこの配列の順＝画面の並びと同じ
    try { row.remove(); } catch (e) {}
  });
  top.appendChild(sel); top.appendChild(del);
  row.appendChild(top); row.appendChild(ta);
  box.appendChild(row);
  stTMore4.push(rec);
  try { ta.focus(); } catch (e) {}
}

async function stTeach4() {
  const r9 = $('stTeachRes');
  r9.classList.remove('hidden');
  /* 🔴s44：欄を集める。1枚目＝index.htmlの固定欄／2枚目以降 */
  const items = [], els = [];
  const t0 = ($('stTeachIn').value || '').trim();
  if (t0) { items.push({ text: t0, ch: ($('stTeachCh').value || 'line') }); els.push($('stTeachIn')); }
  stTMore4.forEach(x => {
    const v = (x.ta.value || '').trim();
    if (v) { items.push({ text: v, ch: (x.sel.value || 'line') }); els.push(x.ta); }
  });
  if (!items.length) { r9.className = 'result ng'; r9.textContent = '貼り付けてから押してください'; return; }
  if (items.length > ST_TMAX) {   // 押す前に止める＝通らないと分かっている往復を投げない
    r9.className = 'result ng';
    r9.textContent = '⚠️ 一度に送れるのは' + ST_TMAX + '欄までです（' + items.length + '欄あります／分けて送ってください）';
    return;
  }
  const b = $('btnStTeach');
  b.disabled = true; b.textContent = '読み取っています…';
  r9.className = 'result'; r9.textContent = '📚 読み取っています…（' + items.length + '欄）';
  try {
    /* 🔴何欄でも**送信は1回**（憲法⑬）。1欄は従来どおり styleTeach、2欄以上は styleTeachMulti。
     *   口を2つとも生かしておく＝どちらかが「呼び手の居ない幽霊の口」になったら番人v95が赤くする。 */
    const r = (items.length === 1)
      ? await api({ api: 'styleTeach', text: items[0].text, ch: items[0].ch })
      : await api({ api: 'styleTeachMulti', items: items });
    if (!r.ok) throw new Error(r.msg || '取り込めませんでした');
    r9.className = 'result ok';
    let t2 = r.msg || ('✅ ' + (r.added || 0) + '件を手本に加えました');
    if (r.rows && r.rows.length) {
      /* 欄ごとの結果を隠さず出す（どの欄が採れて、どの欄がなぜ駄目だったか）。 */
      r.rows.forEach(w => {
        t2 += '\n　欄' + w.n + '：' + (w.ok ? '✅ ' : '⚠️ ') + (w.msg || '');
        // 🔴消してよいのは保存できた欄だけ（失敗した欄を消すと「分けて出し直して」と言いながら元ネタを奪う）
        if (w.ok && els[w.n - 1]) els[w.n - 1].value = '';
      });
    } else if (r.added) {
      els[0].value = '';   // 🔴消してよいのは保存できたときだけ（added:0＝重複や1200字超は残す＝分割元を奪わない）
    }
    r9.textContent = t2;
    /* 🔴内訳の取り直しをここで自動で走らせない＝**往復を増やさない**（合計件数はサーバのmsgが既に言っている）。
     *   次に🗂を開いたときに読み直すよう、初回フラグだけ倒す。 */
    stStatus4._once = 0;
  } catch (e) {
    /* 🔴s44：ここも原因を取り違えない。サーバが理由を言って断ったのに「通信が戻ってから」と言うと、
     *   直しようのある失敗（1200字超・種別違い）を電波のせいにしてしまう＝押し直すだけの人にする。 */
    r9.className = 'result ng';
    r9.textContent = '⚠️ ' + stReason4(e.message) + (stIsNet4(e.message)
      ? '（貼り付けた内容は消していません。通信が戻ってからもう一度押してください）'
      : '（貼り付けた内容は消していません。上の理由を直してからもう一度押してください）');
  }
  b.disabled = false; b.textContent = '📚 手本に加える';
}

/* 📥 収穫＝doPost 'styleHarvest'（Slack＋CRM→Obsidian）。書く照会＝控えで偽らない */
async function stHarvest4() {
  const st = $('stStat');
  const b = $('btnStHarvest');
  b.disabled = true;
  /* ⏱実測 cold 9.0秒（Slack×8＋GitHub×2＋Notio */
  const stop = stWait4(st, ST_ETA.harvest, '📥 SlackとCRMから手本を集め直しています…');
  try {
    const r = await api({ api: 'styleHarvest' });
    stop();
    st.textContent = r.ok ? (r.msg || '✅ 収穫しました') : ('⚠️ ' + (r.msg || '収穫できませんでした'));
    if (r.ok) stStatus4._once = 0;   // 🔴ここでも自動の取り直しはしない（往復を増やさない）
    /* 🔴s44：'APIエラー: ' はPWA内部の目印なので剥がしてサーバ */
  } catch (e) { stop(); st.textContent = '⚠️ ' + stReason4(e.message) + '（収穫はしていません）'; }
  b.disabled = false;
}

/* ↻ 取り直し＝doPost 'styleRefresh'（コーパスを取り直して件数を言う）。書く照会＝控えで偽らない */
async function stRefresh4() {
  const st = $('stStat');
  const b = $('btnStRefresh');
  b.disabled = true;
  /* ⏱実測 cold 5.7秒（GitHub×1＋Slack×6）。ここも秒数を言う */
  const stop = stWait4(st, ST_ETA.refresh, '↻ 手本を取り直しています…');
  try {
    const r = await api({ api: 'styleRefresh' });
    stop();
    st.textContent = r.ok ? ('✅ ' + (r.msg || '')) : ('⚠️ ' + (r.msg || '取り直せませんでした'));
    /* 🔴s44：同上＝目印を剥がしてサーバの言い分だけを出す */
  } catch (e) { stop(); st.textContent = '⚠️ ' + stReason4(e.message) + '（取り直しはできていません）'; }
  b.disabled = false;
}

/* 🗂 いまの手本の内訳＝doPost 'styleStatus'。**読む照会**なので控えを持つ（オフラインでも白紙にしない）。
 *   force=false なら控えを即描いてから読みに行く（home/notifと同じ型）。 */
async function stStatus4(force) {
  const st = $('stStat');
  if (!st) return;
  const cached = readCache(LS.STYLEST);
  if (cached && !force) st.textContent = stStatText4(cached) + '（' + stAtLabel(cached.at) + '時点の控え）';
  try {
    const r = await api({ api: 'styleStatus' });
    if (!r.ok) throw new Error(r.msg || '読めませんでした');
    const d = { at: Date.now(), taught: r.taught || 0, byCh: r.byCh || {}, vault: r.vault || 0, slack: r.slack || 0, note: r.note || '' };
    saveCache(LS.STYLEST, d);
    st.textContent = stStatText4(d);
  } catch (e) {
    /* 🔴s44：読む照会なので控え自体は出してよい。ただし**理由の名札を間違えない**＝
     *   サーバが理由を言って断ったのに「いまは通信できていません」と書くと、直せる失敗が電波のせいになる。 */
    const net = stIsNet4(e.message), why = stReason4(e.message);
    if (cached) st.textContent = stStatText4(cached) + '（🛟' + stAtLabel(cached.at) + '時点の控え／' +
      (net ? 'いまは通信できていません' : '読み直せません：' + why) + '）';
    else st.textContent = '⚠️ ' + why;
  }
}
function stStatText4(d) {
  const b = d.byCh || {};
  return '教えた手本 ' + (d.taught || 0) + '件（Slack ' + (b.slack || 0) + '／LINE ' + (b.line || 0) + '／メール ' + (b.mail || 0) + '）' +
         '・Obsidianの蓄積 ' + (d.vault || 0) + '件・Slack直取り ' + (d.slack || 0) + '件' + (d.note ? '　※' + d.note : '');
}

function wireCal4AndStyle() {
  const chips = $('calModeChips');
  if (chips) chips.addEventListener('click', ev => {
    const c = ev.target.closest('button[data-cal]');
    if (c) calModeShow(c.dataset.cal);
  });
  const bb = $('btnCalBuild');
  if (bb) bb.addEventListener('click', () => {
    $('calMResult').classList.add('hidden');
    if (calMode4 === 'task') calBuildTask4();
    else if (calMode4 === 'mtg') calBuildMtg4();
    else if (calMode4 === 'adv') calBuildAdv4();
  });
  const gg = $('btnCalMGo');
  if (gg) gg.addEventListener('click', calMultiGo);
  const ck = $('cmKanri'); if (ck) { ck.addEventListener('blur', () => calKanriFill('cmKanri', 'cmSalon')); ck.addEventListener('input', () => calKanriNow('cmKanri', 'cmSalon')); }
  const vk = $('cvKanri'); if (vk) { vk.addEventListener('blur', () => calKanriFill('cvKanri', 'cvSalon')); vk.addEventListener('input', () => calKanriNow('cvKanri', 'cvSalon')); }
  // 日付の初期値は開くたびに入れ直す（開きっぱなしで日を跨いでも前日にならない）
  ['ctDate', 'cmDate', 'cvDate'].forEach(id => {
    const e = $(id);
    if (e && !e.value) { const d = new Date(); e.value = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  });

  /* ✍️s43：チップは必ず setter を通す（状態と塗りを1本にする＝見た目Slackなのにmailで送る事故の封じ） */
  const cc = $('stChChips');
  if (cc) cc.addEventListener('click', ev => {
    const c = ev.target.closest('button[data-stch]');
    if (c) { stCh4Set(c.dataset.stch); stKick4(); }   // 🆕s71：送り先を変えたら即作り直す
  });
  const tc = $('stToneChips');
  if (tc) tc.addEventListener('click', ev => {
    const c = ev.target.closest('button[data-sttone]');
    if (c) { stTone4Set(c.dataset.sttone); stKick4(); }   // 🆕s71：温度感を変えたら即作り直す
  });
  const sw = $('btnStWrite'); if (sw) sw.addEventListener('click', stWrite4);
  const sc = $('btnStCopy');
  /* r2（監査 major-1）：下の文が今の入力より前の内容から作ったもの（古い）なら、確かめてから写す */
  /* ✍️s73（b181）：写せたら、話した内容・直前のやり取り・相手・できた文を空に（送り先と温度感はそのまま）。写せなかったら消さない */
  if (sc) sc.addEventListener('click', () => { if (stKey4 && stKeyNow4() !== stKey4 && !window.confirm('下の文は、いまの入力より前の内容から作ったものです（古い）。このままコピーしますか？')) return; const t = $('stOut').value; Promise.resolve().then(() => navigator.clipboard.writeText(t)).then(() => { showOk('コピーしました'); stWipe4('（コピーしたので消しました）'); }, () => showErr('コピーできませんでした（文はそのまま残しています）')); });
  const sp = $('btnStPolite'); if (sp) sp.addEventListener('click', () => { stTone4Set('polite'); stWrite4(); });
  const ss = $('btnStShort'); if (ss) ss.addEventListener('click', () => { stTone4Set('short'); stWrite4(); });
  const sa = $('btnStAgain'); if (sa) sa.addEventListener('click', () => stWrite4(true));   // 言い直す＝サーバの控えを使わない
  /* 🆕s71：打ちながら自動で作る（入力が止まって0.8秒）・↺リセット */
  /* r2（監査 minor-1）：日本語の変換中（isComposing）は数えず、変換が決まったら（compositionend）数える */
  const stInEv4 = (ev) => { if (ev && ev.isComposing) return; stIn4(); };
  const si4 = $('stIn'); if (si4) { si4.addEventListener('input', stInEv4); si4.addEventListener('compositionend', stIn4); }
  const sto4 = $('stTo'); if (sto4) { sto4.addEventListener('input', stInEv4); sto4.addEventListener('compositionend', stIn4); }
  const stc4 = $('stCtx'); if (stc4) { stc4.addEventListener('input', stInEv4); stc4.addEventListener('compositionend', stIn4); }   // ✍️s73 直前のやり取り
  const sr4 = $('btnStReset'); if (sr4) sr4.addEventListener('click', stClear4);
  /* 📚手本を教える／📥収穫／↻取り直し／🗂いまの手本＝s43で新たに配線した doPost 4口 */
  const st9 = $('btnStTeach'); if (st9) st9.addEventListener('click', stTeach4);
  const sta9 = $('btnStTeachAdd'); if (sta9) sta9.addEventListener('click', stTAdd4);   // 🔴s44：＋貼り付け欄（PC同格）
  const sh9 = $('btnStHarvest'); if (sh9) sh9.addEventListener('click', stHarvest4);
  const sr9 = $('btnStRefresh'); if (sr9) sr9.addEventListener('click', stRefresh4);
  const sq9 = $('btnStStatus'); if (sq9) sq9.addEventListener('click', () => stStatus4(true));
  /* 副次の2枚は既定=閉（レイアウト恒久ルール）。🗂は初めて開いたときだけ読みに行く＝タブ入場の往復を増やさない */
  const th9 = $('stTeachHead'), ts9 = $('stTeachSec');
  const stTeachTgl = () => ts9.classList.toggle('cls');
  if (th9 && ts9) {
    th9.addEventListener('click', stTeachTgl);
    th9.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); stTeachTgl(); } });
  }
  const kh9 = $('stKeepHead'), ks9 = $('stKeepSec');
  const stKeepTgl = () => {
    const opening = ks9.classList.contains('cls');
    ks9.classList.toggle('cls');
    if (opening && !stStatus4._once) { stStatus4._once = 1; stStatus4(false); }
  };
  if (kh9 && ks9) {
    kh9.addEventListener('click', stKeepTgl);
    kh9.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); stKeepTgl(); } });
  }
  stEta4();   // ⏱予告は押す前から出す
  stLive4('idle');
  calModeShow('free');
}
document.addEventListener('DOMContentLoaded', wireCal4AndStyle);

/* ════════ 🔴2026-08-02 松原指示（スマホアプリ版）════════
 *   ① タスクの一覧・追加・編集・ステータス・削除（ブラウザ版と同じシートを触る）
 *   ② 今日の予定にMeetがあればその場から入れる（表示はrenderHome側で対応）
 *   ③ 日ごとのスケジュール確認＋カレンダー本体を開く
 *   通信はすべて既存の api()。合鍵はローカルのまま。 */

/* ── ③ 日ごとのスケジュール ── */
/* ════════ 🗑 撤廃済み（2026-08-20 b120 / sw v40） ════════
 * ここに 🌅修身レイヤー（素読 → 🧭6ニーズ → 今日の1問）のPWA実装が在った：
 *   SODOKU4 / CREDO4 / NEEDS4 / shushin4() / nd4Cnt() / nd4Load() / nd4Tgl() /
 *   oq4Render() / oq4Load() / oq4Save() / oq4Done()
 * 松原「添付スクショのコンテンツも撤廃してほしい。素晴らしい内容だが、機能していないから」。
 * 🔴PC版（rayly_cockpit.gs b120）と**同時**に撤去した。素読はapi非依存の定数ベタ持ちだったため、
 *   PC側だけ消すとスマホにだけ生き残る＝いちばん質の悪い不整合になるところだった。
 * 🔴叩いていたサーバ口（doPost needsGet/needsToggle/oneqGet/oneqSave/oneqDone）も同時に撤去済み。
 * 🔴データは1バイトも消していない（needs / oneq シート・Vaultのジャーナリング記録は健在）。
 * 🔴復活には意図的な変更が要る＝verify_v59_pwa_shushin.js が不在を機械固定している。 */

function scYmd4() {
  const e = $('scD'); if (!e) return '';
  if (!e.value) e.value = todayYmd();
  return e.value;
}
function scCalLink4() {
  const a = $('scCal'); if (!a) return;
  const p = scYmd4().split('-');
  if (p.length === 3) a.href = 'https://calendar.google.com/calendar/u/0/r/month/' + p[0] + '/' + (+p[1]) + '/' + (+p[2]);
}
/* 📆b67：日⇄週セグメント（ブラウザ版b63と同格）。‹›は週表示で±7日・読み直しは表示中の方だけ */
function scGo4() {
  scCalLink4();
  if (_scv4 === 'week' && schedOpen()) scWkLoad4();
  else {
    if (_scv4 === 'week') { scDayKey4 = scYmd4(); scView4('day'); }
    scLoad4();
  }
}
function scView4(m) {
  _scv4 = (m === 'week') ? 'week' : 'day';
  const wk = _scv4 === 'week';
  const d9 = $('schedList'), w9 = $('scWk'), vd = $('scVd4'), vw = $('scVw4');
  if (!d9 || !w9) return;
  if (!wk && scDayKey4) $('scD').value = scDayKey4;
  if (wk && w9.dataset.done && scWeekKey4) {
    const inWeek = Array.from(w9.querySelectorAll('.wkh')).some(b => b.dataset.ymd === scYmd4());
    if (inWeek) scWeekKey4 = scYmd4();
    else $('scD').value = scWeekKey4;
  }
  scCalLink4();
  schedApply(schedOpen());
  if (vd) vd.classList.toggle('on', !wk);
  if (vw) vw.classList.toggle('on', wk);
  try { localStorage.setItem('cpScV4', _scv4); } catch (e) {}
  if (wk && !w9.dataset.done) scWkLoad4();
}
function scDay4(n) {
  const e = $('scD'); if (!e) return;
  const p = scYmd4().split('-');
  e.value = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]) + n * (_scv4 === 'week' ? 7 : 1) * 86400000).toISOString().slice(0, 10);
  scGo4();
}
async function scLoad4() {
  const ul = $('schedList'); if (!ul) return;
  scCalLink4();
  const ymd = scYmd4(), seq = ++scSeq4;
  scPending4 = seq;
  scDayKey4 = ymd;
  scReady4 = false;
  lastSched = [];
  $('scLinkWarn').classList.add('hidden');
  const pre = scDayGet4(ymd);
  if (pre) {   // 🧰s95：持っている週・見た日は往復0で描く（会議のリンクが要る日だけ、リンクを裏で1回）
    lastSched = pre; scReady4 = true; scPending4 = 0;
    if (!pre.length) ul.innerHTML = '<li class="muted">' + esc(scLabelL4(ymd)) + 'の予定はありません</li>';
    else { ul.innerHTML = ''; pre.forEach(s => ul.appendChild(schedLi4(s))); }
    schedApply(schedOpen());
    if (pre.some(s => !s.meet && String(s.title || '').indexOf('【オンライン】') >= 0)) scFillLinks4(ymd);
    if (Date.now() - scAt4(ymd) > 3000) scRe4(ymd, seq);   // 🩺s95 監査の直し（major）：控えで先に描き、3秒より古ければ裏で1回読み直す（PC・Slack・カレンダーで足した予定を日送りで出す＝PC b229 と同じ）
    return;
  }
  ul.innerHTML = '<li class="muted">読み込み中…</li>';
  schedApply(schedOpen());
  try {
    const g0 = SCG4, r = await api({ api: 'schedDay', ymd });
    if (seq !== scSeq4) return;
    if (!r || !r.ok) { ul.innerHTML = '<li class="muted">⚠️ ' + esc((r && r.msg) || '読めませんでした') + '</li>'; return; }
    if (g0 === SCG4) SCD4[ymd] = { items: r.items || [], at: Date.now(), g: g0 };   // 🧰s95：読んでいる間に書いたら置かない
    lastSched = r.items || [];
    scReady4 = true;
    if (!lastSched.length) { ul.innerHTML = '<li class="muted">' + esc(r.label) + 'の予定はありません</li>'; return; }
    ul.innerHTML = '';
    lastSched.forEach(s => ul.appendChild(schedLi4(s)));
  } catch (e) {
    if (seq === scSeq4) ul.replaceChildren(pnd('li', 'muted', '⚠️ ' + e.message));
  } finally {
    if (seq === scSeq4) { scPending4 = 0; if (ymd === todayYmd()) DLB4 = !scReady4; schedApply(schedOpen()); }
  }
}
/* ②Meet つきの1行（renderHomeからも使う＝表示の作り方を1つにする） */
function schedLi4(s) {
  const li = document.createElement('li');
  if (s.routine) li.classList.add('routine');
  const tag = s.tag
    ? `<span class="tag" style="background:${escAttr(s.tagColor || '#8e8e93')}">${esc(s.tag)}</span>` : '';
  /* 🔴2026-08-04 松原指示：カレンダーを開きに行かず、ここから会議に入る。
     件名が【オンライン】なのにURLが無いときは、先方の発行漏れを静かに知らせる。 */
  const meet = s.meet
    ? `<a class="mt" href="${escAttr(s.meet)}" target="_blank" rel="noopener">📹 オンライン開始</a>`
    : (s.noLink ? '<i class="mtn">リンク未発行</i>' : '');
  /* 🔴2026-08-04 松原指示：ここから直せるようにする。
     自分のカレンダーの予定だけ（s.who＝メンバーの予定は読むだけ・触らない）。 */
  const canEdit = !!s.id && !s.who;
  li.innerHTML = `<span class="t">${esc(s.t || '')}</span><span class="title">${esc(s.title || '')}${meet}</span>${tag}` +
    (canEdit ? '<button class="evx" aria-label="この予定を直す">✏️</button>' : '');
  if (canEdit) {
    li.dataset.eid = s.id;
    li.querySelector('.evx').addEventListener('click', () => scEdit4(li));
  }
  /* 💬b70（sw v38）：受診後FB行＝スケジュールの中でFB案（薬機 */
  const t9 = String(s.title || '').trim();
  if (/^【タスク】/.test(t9) && /受診後FB$/.test(t9)) {
    const fb = document.createElement('button');
    fb.className = 'evx'; fb.textContent = '💬'; fb.setAttribute('aria-label', '受診後FB案');
    fb.addEventListener('click', () => fbSc4(li, t9));
    li.appendChild(fb);
  }
  return li;
}
async function fbSc4(li, title) {
  const ex = li.querySelector('.evp'); if (ex) { ex.remove(); return; }
  document.querySelectorAll('.evp').forEach(x => x.remove());
  const p = document.createElement('div'); p.className = 'evp';
  p.innerHTML = '<div class="muted">🩺 所見を確認してFB案を作っています…</div>';
  li.appendChild(p);
  try {
    const r = await api({ api: 'fbSched', title });
    p.textContent = '';
    if (!(r && r.ok)) { p.innerHTML = '<div class="note bad"></div>'; p.firstChild.textContent = (r && r.msg) || '生成できませんでした'; return; }
    if (r.pending) { p.innerHTML = '<div class="note bad"></div>'; p.firstChild.textContent = r.msg; return; }
    const h = document.createElement('div'); h.className = 'evp-h';
    h.textContent = '💬 ' + (r.name || 'お客様') + 'の受診後FB案';   // r7：名前はサーバの伏せ字（最初の1字＋＊＊ 様／お客様）
    const ta = document.createElement('textarea'); ta.readOnly = true; ta.value = r.text;
    ta.style.minHeight = '180px';
    const cp = document.createElement('button'); cp.className = 'chip'; cp.textContent = '📋 コピー';
    cp.addEventListener('click', () => { try { navigator.clipboard.writeText(r.text); showOk('コピーしました'); } catch (e) {} });
    p.appendChild(h);
    if (r.pre) { const cf = document.createElement('div'); cf.className = 'note bad'; cf.textContent = r.pre; p.appendChild(cf); }   // 🆕b179 r6：同意の確認（コピーには入れない）
    p.appendChild(ta); p.appendChild(cp);
  } catch (e) { p.innerHTML = '<div class="note bad"></div>'; p.firstChild.textContent = e.message; }
}
/* 📹2026-08-04：GoogleのUIから付けたMeetは説明文に入らない（conferenceDataに入る）。
   ホームの一覧はそれを知らずに描かれるので、あとからリンクだけを取りに行って埋める。
   一覧を作り直さないので、ちらつかない。 */
async function scFillLinks4(ymd) {
  const ul = $('schedList'); if (!ul) return;
  const rows = ul.querySelectorAll('li[data-eid]'); if (!rows.length) return;
  /* 🔴読めなかったときは黙らない（「発行済なのに何も出ない」を二度と起こさない・2026-08-04 実害） */
  const note = (h) => { const w = $('scLinkWarn'); if (!w) return;
    if (!h) { w.classList.add('hidden'); w.textContent = ''; return; }
    w.classList.remove('hidden'); w.textContent = h; };
  try {
    const r = await api({ api: 'schedLinks', ymd: ymd || todayYmd(), force: false });
    if (!rows[0].isConnected || ymd !== scDayKey4) return;
    if (!(r && r.ok)) { note('⚠️ オンライン会議のリンクを読めませんでした'); return; }
    if (r.err) { note('⚠️ オンライン会議のリンクを読めませんでした。' +
      'GASエディタの左「サービス」＋から Calendar API を追加してください'); return; }
    note('');
    ul.querySelectorAll('li[data-eid]').forEach(li => {
      const n = li.querySelector('.title'); if (!n) return;
      if (n.querySelector('.mt') || n.querySelector('.mtn')) return;
      const u = r.by[(li.dataset.eid || '').split('@')[0]] || '';
      if (u) {
        const a = document.createElement('a');
        a.className = 'mt'; a.href = u; a.target = '_blank'; a.rel = 'noopener';
        a.textContent = '📹 オンライン開始'; n.appendChild(a); return;
      }
      /* 確かめたうえで無かったときだけ「未発行」と言う */
      if (n.textContent.indexOf('【オンライン】') >= 0) {
        const i = document.createElement('i'); i.className = 'mtn'; i.textContent = 'リンク未発行';
        n.appendChild(i);
      }
    });
    if (!schedOpen()) scPreview4(scUpcoming4(scYmd4()));
  } catch (e) {
    if (rows[0].isConnected && ymd === scDayKey4) note('⚠️ オンライン会議のリンクを読めませんでした：' + e.message);
  }
}
/* 📆週表示（b67全面リビルド＝ブラウザ版b63と同格）：曜日ヘッダタッ */
async function scWkLoad4() {
  const w = $('scWk'); if (!w) return;
  const seq = ++scWeekSeq4;
  scWeekKey4 = scYmd4();
  schedApply(schedOpen());
  delete w.dataset.done;
  const pre = scWkGet4(scYmd4());
  if (pre) {   // 🧰s95：先に持っている週は往復0。🩺s95 監査の直し：3秒より古ければ裏で1回読み直し、違えば描き直す
    scWkDraw4(w, pre);
    const e0 = SCW4[scYmd4()], y0 = scYmd4();
    if (e0 && Date.now() - e0.at > 3000) { const g0 = SCG4; api({ api: 'schedWeek', ymd: y0 }, { quiet: 1, pre: 1 }).then(r => { if (!(r && r.ok) || g0 !== SCG4) return; scWkPut4(r); if (seq === scWeekSeq4 && JSON.stringify(r.days) !== JSON.stringify(pre.days)) scWkDraw4(w, r); }).catch(() => {}); }
    return;
  }
  w.innerHTML = '<div class="muted">読み込み中…</div>';
  try {
    const g0 = SCG4, r = await api({ api: 'schedWeek', ymd: scYmd4() });
    if (seq !== scWeekSeq4) return;
    if (!(r && r.ok)) { w.innerHTML = '<div class="muted">⚠️ ' + esc((r && r.msg) || '読み込めませんでした') + '</div>'; return; }
    if (g0 === SCG4) scWkPut4(r);
    scWkDraw4(w, r);
  } catch (e) { if (seq === scWeekSeq4) w.replaceChildren(pnd('div', 'muted', '⚠️ ' + e.message)); }
}
function scWkDraw4(w, r) {
  {
    w.innerHTML = (r.warn && r.warn.length ? '<div class="note bad">⚠️ ' + esc(r.warn.join(' ／ ')) + '</div>' : '') +
      '<div class="wkg">' + r.days.map(d =>
        '<div class="wkd' + (d.today ? ' cur' : '') + ((d.wk === 0 || d.wk === 6) ? ' end' : '') + '">' +
        '<button class="wkh" type="button" data-ymd="' + escAttr(d.ymd) + '" title="タップでこの日の日表示">' +
        esc(d.label) + (d.today ? '・今日' : '') + '</button>' +
        (d.items.length ? d.items.map(e =>
          '<div class="wki' + (e.routine ? ' rt' : '') + '"><b>' +
          esc(e.t === '終日' ? '終日' : String(e.t).split('–')[0]) + '</b><span>' + esc(e.title) + '</span>' +
          (e.who ? '<i class="tag">' + esc(e.who) + '</i>' : '') + '</div>').join('')
          : '<div class="wke">予定なし</div>') +
        (d.more ? '<div class="wke">ほか' + d.more + '件（日表示で全部見る）</div>' : '') +
        '</div>').join('') + '</div>';
    w.dataset.done = '1';
    /* 曜日ヘッダタップ＝その日の日表示へ（日⇄週の行き来を1タップに） */
    w.querySelectorAll('.wkh').forEach(b2 => b2.addEventListener('click', () => {
      const d = $('scD'); if (!d) return;
      scDayKey4 = d.value = b2.dataset.ymd; scView4('day'); scLoad4();
      const c = $('schedCard'); if (c && c.scrollIntoView) c.scrollIntoView({ behavior: 'smooth' });
    }));
    const cu = w.querySelector('.wkd.cur');
    if (cu && cu.scrollIntoView) try { cu.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {}
  }
}
/* 🧰s95（PC b229 と同じ考え）：予定の週と日を先に持っておき、「週」・日送り（‹ › 今日）を往復0で切り替える。メモリだけ（件名にお名前が入ることがある＝端末に置かない）。
 *   SCW4＝その週の各日 → 週の返事／SCD4＝見た日 → その日の一覧。10分で古い扱い。週の控えが40件で切れている日（more）は控えから描かない。
 *   予定を足す・直す・消す・元に戻す（書く口）を送る前に全部捨てる（SCG4 の番号を進める＝捨てた後に届いた古い週・日は置かない） */
function scDrop4() { SCW4 = {}; SCD4 = {}; SCG4++; }
function scWr4(p) { const a = String(p && p.api === 'pair' ? ((p.w && p.w.api) || '') : ((p && p.api) || '')); if (SC_WR4.test(a)) scDrop4(); }
function scWkPut4(r) { const at = Date.now(); (r.days || []).forEach(d => { if (d && d.ymd) SCW4[d.ymd] = { r, at }; }); }
function scWkGet4(ymd) { const e = SCW4[ymd]; return e && Date.now() - e.at < SC_TTL4 ? e.r : null; }
function scDayGet4(ymd) {
  const e = SCD4[ymd]; if (e && Date.now() - e.at < SC_TTL4) return e.items;
  const w = scWkGet4(ymd), d = w && (w.days || []).filter(x => x.ymd === ymd)[0];
  return d && !d.more ? (d.items || []) : null;
}
/* 🩺s95：控えの時刻（日の控え・無ければ週の控え）と、裏の読み直し＝seq と世代 SCG4 が同じで中身が違うときだけ描き直す（会議のリンクは描き直した後に足す） */
function scAt4(ymd) { const e = SCD4[ymd]; if (e && Date.now() - e.at < SC_TTL4) return e.at; const w = SCW4[ymd]; return w ? w.at : 0; }
function scRe4(ymd, seq) {
  const g0 = SCG4;
  api({ api: 'schedDay', ymd }, { quiet: 1, pre: 1 }).then(r => {
    if (!(r && r.ok) || g0 !== SCG4) return;
    const it = r.items || [];
    SCD4[ymd] = { items: it, at: Date.now(), g: g0 };
    if (seq !== scSeq4 || ymd !== scDayKey4) return;
    if (JSON.stringify(it.map(s => [s.id, s.t, s.title, s.meet || '', s.tag || ''])) === JSON.stringify(lastSched.map(s => [s.id, s.t, s.title, s.meet || '', s.tag || '']))) return;
    const ul = $('schedList'); if (!ul) return;
    lastSched = it;
    if (!it.length) ul.innerHTML = '<li class="muted">' + esc(r.label || scLabelL4(ymd)) + 'の予定はありません</li>';
    else { ul.innerHTML = ''; it.forEach(s => ul.appendChild(schedLi4(s))); }
    schedApply(schedOpen());
    if (it.some(s => !s.meet && String(s.title || '').indexOf('【オンライン】') >= 0)) scFillLinks4(ymd);
  }).catch(() => {});
}
function scLabelL4(ymd) { const p = String(ymd).split('-').map(Number); return p[1] + '月' + p[2] + '日（' + '日月火水木金土'[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()] + '）'; }
/* ホームの本物が届いて手が空いたら1回だけ（1日1回・この画面の間）：今週の予定と前の月の数字を先に取る（どちらも読むだけ・既に持っていれば取らない） */
function scPre4Go() {
  const day = todayYmd(); if (scPre4 === day) return; scPre4 = day;
  const go = () => {
    if (!scWkGet4(day)) { const g0 = SCG4; api({ api: 'schedWeek', ymd: day }, { quiet: 1, pre: 1 }).then(r => { if (r && r.ok && g0 === SCG4) scWkPut4(r); }).catch(() => {}); }
    moPre4();
    ptPre4();   // 🧰s95 患者様タブの机（初回の約8秒を待たせない）
  };
  setTimeout(() => { if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 3000 }); else go(); }, 1500);
}
/* ✏️予定をその場で直す（Googleカレンダー本体を書き換える）。ブラウザ版と同じ門番・同じ言い方。
   🔴開いた時点で「直せるか」「ゲストに通知が飛ぶか」を先に出す。押してから知るのでは遅い。 */
function scEdit4(li) {
  const ex = li.querySelector('.evp');
  if (ex) { ex.remove(); return; }
  document.querySelectorAll('.evp').forEach(x => x.remove());
  const eid = li.dataset.eid || ''; if (!eid) return;
  const p = document.createElement('div'); p.className = 'evp';
  p.innerHTML = '<div class="muted">読み込み中…</div>';
  li.appendChild(p);
  api({ api: 'schedEvGet', id: eid }).then(r => {
    if (!(r && r.ok)) { p.innerHTML = '<div class="muted">⚠️ ' + esc((r && r.msg) || '読み込めませんでした') + '</div>'; return; }
    scForm4(p, r);
  }).catch(e => { p.innerHTML = '<div class="muted">⚠️ ' + esc(e.message) + '</div>'; });
}
function scForm4(p, r) {
  p.innerHTML = '<div class="evp-h">✏️ この予定を直す</div>' +
    '<div class="note s0" style="display:none"></div>' +
    '<label>内容</label><input class="s1">' +
    '<div class="g2b"><div><label>日</label><input type="date" class="s2"></div>' +
    '<div><label>開始</label><input type="time" class="s3"></div>' +
    '<div><label>終了</label><input type="time" class="s4"></div></div>' +
    '<label class="s9w"><input type="checkbox" class="s9">終日にする</label>' +
    '<label>場所</label><input class="s5">' +
    '<label>メモ</label><textarea class="s6" rows="2"></textarea>' +
    '<div class="evp-b"><button class="btn s7">この内容で直す</button>' +
    '<button class="chip s8">🗑 この予定を消す</button></div>' +
    '<div class="note s10" style="display:none"></div>';
  const q = c => p.querySelector(c);
  q('.s1').value = r.title || ''; q('.s2').value = r.date || '';
  q('.s3').value = r.start || ''; q('.s4').value = r.end || '';
  q('.s5').value = r.loc || ''; q('.s6').value = r.desc || '';
  q('.s9').checked = !!r.allday;
  const syncAll = () => { const a = q('.s9').checked; q('.s3').disabled = a; q('.s4').disabled = a; };
  q('.s9').addEventListener('change', syncAll); syncAll();
  const head = [];
  if (r.lock) head.push('🔴 ' + r.lock);
  if (r.guests) head.push('👥 ゲスト' + r.guests + '名。日時や内容を直すと全員に通知が飛びます');
  if (head.length) {
    const h = q('.s0'); h.style.display = 'block'; h.textContent = '';
    head.forEach((t, i) => { if (i) h.appendChild(document.createElement('br')); h.appendChild(document.createTextNode(t)); });
    if (r.lock) h.className = 'note s0 bad';
  }
  if (r.lock) { ['.s1', '.s2', '.s3', '.s4', '.s5', '.s6', '.s7', '.s8', '.s9'].forEach(c => { q(c).disabled = true; }); return; }
  const say = (s, ng) => { const m = q('.s10'); m.style.display = 'block'; m.textContent = s; m.className = 'note s10' + (ng ? ' bad' : ''); };
  q('.s7').addEventListener('click', async () => {
    const ti = (q('.s1').value || '').trim(), dt = q('.s2').value, ad = q('.s9').checked;
    if (!ti) { say('内容を入れてください', true); return; }
    if (!dt) { say('日を選んでください', true); return; }
    if (!ad && (!q('.s3').value || !q('.s4').value)) { say('開始と終了の時刻を入れてください', true); return; }
    if (!ad && q('.s3').value >= q('.s4').value) { say('終了は開始より後にしてください', true); return; }
    if (r.guests && !confirm('ゲスト' + r.guests + '名に変更の通知が飛びます。よろしいですか？')) return;
    const b = q('.s7'); b.disabled = true; b.textContent = '保存中…';
    try {
      const x = await api({ api: 'schedEvSave', t: { id: r.id, title: ti, date: dt, allday: ad,
        start: q('.s3').value, end: q('.s4').value, loc: q('.s5').value, desc: q('.s6').value } });
      b.disabled = false; b.textContent = 'この内容で直す';
      if (!(x && x.ok)) { say((x && x.msg) || '直せませんでした', true); return; }
      showOk(x.msg || '直しました');
      setTimeout(() => { scLoad4(); tkLoad4(false); }, 1000);
    } catch (e) { b.disabled = false; b.textContent = 'この内容で直す'; say('通信エラー：' + e.message, true); }
  });
  q('.s8').addEventListener('click', async () => {
    if (!confirm('「' + (r.title || '(無題)') + '」をGoogleカレンダーから消します。元に戻せません。' +
      (r.guests ? 'ゲスト' + r.guests + '名に取消が通知されます。' : '') + 'よろしいですか？')) return;
    const b = q('.s8'); b.disabled = true; b.textContent = '削除中…';
    try {
      const x = await api({ api: 'schedEvDelete', t: { id: r.id, confirm: true } });
      b.disabled = false; b.textContent = '🗑 この予定を消す';
      if (!(x && x.ok)) { say((x && x.msg) || '消せませんでした', true); return; }
      showOk(x.msg || '消しました');
      setTimeout(() => { scLoad4(); tkLoad4(false); }, 800);
    } catch (e) { b.disabled = false; b.textContent = '🗑 この予定を消す'; say('通信エラー：' + e.message, true); }
  });
  setTimeout(() => q('.s1').focus(), 60);
}

/* ── ① タスク ── */
let TK4 = null, TKDone4 = false, TKBrain4 = false;
async function tkLoad4(loud, q) {   // q＝裏の読み直し（直している欄が開いていれば、一覧だけ描き直さない）
  if (!$('tkList')) return;
  try {
    const r = await api({ api: 'tasks', done: TKDone4 });
    if (!r || !r.ok) { if (loud) showErr((r && r.msg) || '読み込めませんでした'); return; }
    TK4 = r; TKD4 = todayYmd();
    if (q && document.querySelector('#tkList .tk-panel')) { tkCnt4(); auDraw4(); tkPreview4(); return; }
    tkDraw4();
  } catch (e) { if (loud) showErr(e.message); }
}
/* 🧠2026-08-04 松原の定義：「残タスク＝脳のリソース（スペース・余裕）を奪っていくもの」。
 *   奪うのは件数ではなく“まだ頭で持ち続けている数”。理想は0件
 *   （やることが無い、ではなく「覚えておく必要が無い」状態）。
 *   ・4を基準線に置く＝同時に保持できるのは約4チャンク（Cowan 2001）
 *   ・予定に入れた時点で頭から降りる（Masicampo & Baumeister 2011）＝📅が唯一のレバー */
function tkBrain4() {
  const n = $('tkBn'); if (!n || !TK4) return;
  /* 🔴2026-08-05 再定義：未着手(yet)は予定に入れても頭から降りない。降ろせた=進行中×予定あり */
  const c = TK4.count || {}, ye = c.yet || 0, mi = c.mid || 0, he = c.held || 0;
  const b = ye + mi, t = b + he;
  n.textContent = b;
  n.style.color = b > 4 ? 'var(--warn)' : (b ? 'var(--ink)' : 'var(--ok)');
  const l = $('tkBl');
  if (l) l.textContent = b ? 'を、まだ頭が抱えています' : 'いま、頭は空いています';   // 🧰s95：PC（b226）と同じ言葉
  const bb = $('tkBb'); if (bb) bb.hidden = !t;
  const w = (x) => t ? ((Math.round(x / t * 1000) / 10) + '%') : '0%';
  [['tkB1', ye, 'var(--warn)'], ['tkB2', mi, 'var(--sub)'], ['tkB3', he, 'var(--ok)']].forEach(x => {
    const e = $(x[0]); if (e) { e.style.width = w(x[1]); e.style.background = x[2]; }
  });
  const k = $('tkBk');
  if (k) {
    k.innerHTML = '';
    [['var(--warn)', '未着手のまま', ye], ['var(--sub)', '進行中・予定なし', mi],
     ['var(--ok)', '進行中×予定あり＝降ろせた', he]].forEach(x => {
      const s = document.createElement('span');
      const i = document.createElement('em'); i.style.background = x[0]; s.appendChild(i);
      s.appendChild(document.createTextNode(x[1] + ' ' + x[2]));
      k.appendChild(s);
    });
  }
  const q = $('tkBs'); if (!q) return;
  q.textContent = b === 0
    ? (t ? '理想の状態です。動いているものは予定に載り、覚えておく必要はありません。' : 'タスクはありません。')
    : (ye > 0
      ? 'このまま残れば——未着手' + ye + '件は開いたループとして回り続け（ツァイガルニク効果）、「決めたのに動いていない」記録が自己効力感を目減りさせます。特効薬は最初の5分だけの着手＝進行中に変わった瞬間、ループは閉じ始めます。'
      : '同時に抱えられるのは4つ前後。進行中' + mi + '件は📅で置き場所を決めると頭から降ります。');
}
/* ════════ 🕰s98 ホームの新しい1画面目（PC b244〜b247 と同じ中身・スマホの形） ════════
 *   文字盤＝8時〜20時が時計の1周。もう届いている今日の予定（lastSched）から描く＝往復0。1分に1回・隠れている間は止める。
 *   別の日を見ている間は、今日の最後の中身（DLE4）で描き続ける。 */
var DLT4 = 0, DLE4 = null, DLB4 = false, DCK4 = todayYmd(), DHM4 = DCK4, DAT4 = 0, TKD4 = '';   // 🔴var のまま＝起動の時、控えの表示がこの行より先に走る（let だと止まる）
function dlSet4(y, list) {
    const E = [];
    E.z = list.some(s => !s.who) ? 1 : 0;
    list.forEach(s => {
      if (s.who || s.routine) return;
      const m = String(s.t || '').match(/(\d+):(\d+)(?:\D+(\d+):(\d+))?/); if (!m) return;
      const a = +m[1] * 60 + +m[2]; let b = m[3] ? +m[3] * 60 + +m[4] : a + 30; if (b <= a) b = 1440;
      E.push([a, b]);
    });
    E.sort((a, b) => a[0] - b[0]);
    DLE4 = { y, E };
}
function dlEv4(y) {
  if (scReady4 && scDayKey4 === y) dlSet4(y, lastSched);
  return DLE4 && DLE4.y === y ? DLE4.E : null;
}
function dlDraw4() {
  const h = $('dl4'); clearTimeout(DLT4); if (!h || document.hidden) return;
  const d = new Date(Date.now() + 9 * 3600e3), c = d.getUTCHours() * 60 + d.getUTCMinutes(), E = dlEv4(d.toISOString().slice(0, 10));
  let o = '';
  const P = (r, t) => { const a = t * Math.PI / 360; return (180 + r * Math.sin(a)).toFixed(1) + ' ' + (180 - r * Math.cos(a)).toFixed(1); };
  const L = (a, b, t, k, w) => { o += `<path d="M${P(a, t)}L${P(b, t)}" stroke="var(--${k})" stroke-width="${w}"/>`; };
  const A = (s, t, k, w) => { t = Math.min(t, s + 719); o += `<path d="M${P(148, s)}A148 148 0 ${t - s > 360 ? 1 : 0} 1 ${P(148, t)}" fill="none" stroke="var(--${k})" stroke-width="${w}"/>`; };
  for (let i = 0; i < 60; i++) { const m = 480 + i * 12; L(i % 5 ? 168 : 162, 174, m, m < c ? 'mute' : 'silver', i % 5 ? 1 : 2.4); }
  o += '<circle cx="180" cy="180" r="148" fill="none" stroke="var(--line)" stroke-width="1.6"/>';
  let nx = null, nw = null;
  (E || []).forEach(e => { if (!nw && e[0] <= c && c < e[1]) nw = e; if (!nx && e[0] > c) nx = e; });
  (E || []).forEach(e => { const s = Math.max(e[0], 480), t = Math.min(e[1], 1200); if (t > s) A(s, t, e[1] <= c ? 'mute' : e === (nw || nx) ? 'accent' : 'silver', e[1] <= c ? 6 : 14); });
  L(104, 160, c, 'accent', 3.4);
  const f = x => Math.floor(x / 60) + ':' + ('0' + x % 60).slice(-2);
  const a = nw ? 'いまの予定が終わるまで' : nx ? '次の予定まで' : E ? (E.length ? '今日の予定は終わりました' : E.z ? '時刻の決まった予定はなし' : '今日の予定はありません') : DLB4 ? '予定を読めませんでした' : '予定を読んでいます';
  const b = nw ? f(nw[1] - c) : nx ? f(nx[0] - c) : f(c), g = nw ? f(nw[1]) + ' まで' : nx ? f(nx[0]) + ' から' : 'いまの時刻';
  h.innerHTML = `<svg viewBox="0 0 360 360" role="img" aria-label="${a} ${b}（${g}）">${o}<text x="180" y="206">${b}</text></svg><div><p>${a}</p><p class="g">${g}</p><p class="d">${d.getUTCMonth() + 1}月${d.getUTCDate()}日（${'日月火水木金土'.charAt(d.getUTCDay())}）　<span>いま ${f(c)}</span></p></div>`;
  DLT4 = setTimeout(dlTick4, 6e4 - Date.now() % 6e4 + 200);
}
/* 日付が替わったら（夜から朝へ開きっぱなし）、先頭を読み直す。DCK4＝予定の欄の「今日」・DHM4＝文字盤と数の「今日」・TKD4＝一覧を最後に読めた日。
 *   替わり目に1回。読めなかった分だけ、画面に戻った時か電波が戻った時にもう1回（1分ごとの刻みでは読まない） */
function dayChk4(back) {
  if (document.hidden) return;
  const y = todayYmd(), was = DCK4, mv = was !== y && !document.querySelector('#schedList .evp'), nw = DHM4 !== y, re = back && (back === 'online' || Date.now() - DAT4 > 3000);   // 電波が戻った合図は間引かない
  if (mv) {   // 予定を直している間は、予定の欄の日を動かさない（閉じた後の刻みで動く）
    DCK4 = y;
    const e = $('scD'); if (e && e.value === was) e.value = y;
    if (scDayKey4 === was) { scSeq4++; scPending4 = 0; scDayKey4 = y; scReady4 = false; lastSched = []; const u = $('schedList'); if (u) u.innerHTML = '<li class="muted">読み込み中…</li>'; schedApply(schedOpen()); }
    if (was.slice(0, 7) !== y.slice(0, 7)) { if (hmYm === was.slice(0, 7)) hmYm = y.slice(0, 7); const o = $('hmSel'); if (o) o.textContent = ''; hmSelSync(); }   // 月をまたいだら計器も新しい月へ
  }
  if (nw) { DHM4 = y; tkCnt4(); auDraw4(); }
  const tk = (nw || re) && TKD4 !== y, hm = mv || nw || (re && DLB4);
  if (tk || hm) DAT4 = Date.now();
  if (tk) tkLoad4(false, 1);
  if (hm) loadHome();
}
function dlTick4(ev) { dayChk4(ev && ev.type); dlDraw4(); }
document.addEventListener('visibilitychange', dlTick4);
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('online', dlTick4);
/* 見出しの数を、押した瞬間に動かす差分。終えた数を減らすのは今日終えた物だけ（PC の tkNum と同じ） */
function tkDelta4(t, from, to) {
  const y = todayYmd(), d = { tdone: to === '完了' ? 1 : from === '完了' && t.updated === y ? -1 : 0 };
  d[from] = -1; d[to] = 1;
  if (t.due && t.due < y) d.over = (from === '完了' ? 1 : 0) - (to === '完了' ? 1 : 0);
  return d;
}
function tkMove4(c, d, k) { if (!c || !TK4 || TK4.count !== c) return; Object.keys(d).forEach(x => { if (c[x] != null) c[x] += d[x] * k; }); tkCnt4(); }   // 一覧が入れ替わっていたら触らない（新しい数が正しい）
/* 入口＝患者様の一覧の決まった所へ（PC の hmJump と同じ行き先） */
function hmJump4(id) {
  const s = $('plKind'), t = document.querySelector('.tab[data-view="pipe"]'); if (!s || !t) return;
  s.value = 'Patient'; t.click();
  const n = $(id); if (n && n.scrollIntoView) n.scrollIntoView({ block: 'center' });
}
function npDay4(d) { if (!npBusy4) { npMode4 = 'daily'; npDays4 = [d]; npMon4 = d.slice(0, 7); } nippoOpen(); }
/* 🔔自動のやる事（PC b246）＝行はサーバが {api:'tasks'} に載せる au（{k,d,t,w}）。日付が替わった一覧の行は出さない */
function auDraw4() {
  const h = $('tkAu'); if (!h) return;
  h.textContent = '';
  if (!TK4 || TK4.today !== todayYmd()) return;
  (TK4.au || []).forEach(x => {
    const r = pnd('div', 'tk-row tk-au'), m = pnd('div', 'tk-main'), a = pnd('button', 'au-t', x.t), b = pnd('button', 'chip', '今日は出さない');
    a.type = b.type = 'button';
    a.addEventListener('click', () => { if (x.k === 'sk') shukkinOpen4(); else npDay4(x.d); });
    b.addEventListener('click', () => auOff4(x, r));
    m.append(a, pnd('div', 'tk-meta', x.w)); r.append(m, b); h.appendChild(r);
  });
}
async function auOff4(x, r) {
  r.style.display = 'none';
  try { const j = await api({ api: 'autoOff', key: x.k, d: x.d }); if (TK4) TK4.au = (TK4.au || []).filter(y => y.k !== x.k); showOk(j.msg || '今日は出しません'); auDraw4(); }
  catch (e) { r.style.display = ''; showErr(e.message); }
}
/* 「残す」＝60日より長く動いていない「進行中」を続ける（PC の tkKeep） */
async function tkKeep4(t, b) {
  b.disabled = true;
  try { const j = await api({ api: 'taskStatus', id: t.id, status: '残す' }); t.old = ''; showOk(j.msg); tkDraw4(); }
  catch (e) { b.disabled = false; showErr(e.message); }
}
/* ════════ 🤲人に渡す（PC b247 と同じ文・同じ口）＝依頼文を型から組んで、直して、コピーするまで。送る口は無い ════════ */
var HDT4 = null;
function hdDay4(d) { return d.replace(/-/g, '/') + '（' + '日月火水木金土'[new Date(d + 'T00:00:00Z').getUTCDay()] + '）'; }
function hdText4(r, to, why, due) {
  const L = []; if (to) L.push(to);
  L.push('お疲れ様です！', 'いつも有り難うございます🍀', '', why, '', '▼お願いしたいこと', r.title);
  if (r.salon) L.push('（提携先：' + r.salon + (r.salon.slice(-1) === '様' ? '' : ' 様') + '）');
  L.push('', '▼期限', due ? hdDay4(due) : 'ご都合のよい日を教えてください', '', '▼最初の1つ', 'このメッセージに「受け取りました」とだけ返信をお願いします。', '', '▼終わったら', '「完了」と一言お願いします🤝', '迷う所があれば、そこは私が引き取りますので遠慮なく教えてください。');
  return L.join('\n');
}
function hdN4(L) { return '渡した数：' + ((L || []).map(x => +x[0].slice(5) + '月 ' + x[1] + '件').join('　') || 'まだありません'); }
async function hdOpen4(t) {
  const box = $('chatSheetBody'); if (!box) return;
  sheetOpen('fabReport', '🤲 人に渡す（依頼文をつくる）', 'hand');
  HDT4 = t; box.textContent = '';
  const nt = pnd('div', 'note', '患者様のお名前が入っていないか確かめています（数秒）'); box.appendChild(nt);
  try { const r = await api({ api: 'taskHand', id: t.id, step: '' }); if (HDT4 === t && nt.isConnected) hdDraw4(box, t, r, nt); }
  catch (e) { if (nt.isConnected) { nt.className = 'note bad'; nt.textContent = e.message; } }
}
function hdDraw4(box, t, r, nt) {
  let ed = 0;
  const td = todayYmd(), g = pnd('div', 'hd-g'); box.appendChild(g);
  const fd = (l, e, w) => { const b = pnd('label', w ? 'w' : '', l); b.appendChild(e); g.appendChild(b); return e; };
  const md = /受診|初診|再診|来院|診察|通院|治療|患者|フォロー|カウンセリング|相談|夫妻|紹介|問診|検査|予約/.test(t.title.replace(/受診アドバイザー/g, ''));
  nt.className = r.nm && !md ? 'note' : 'note bad';
  nt.textContent = (md ? '患者様の件のようです。敬称のないお名前は自動で伏せられません。' : '') + (r.nm ? (r.cut ? 'お名前らしい所を伏せました（元の件名：' + t.title + '）。' : '') : '患者様の名簿が読めないか古いため、照らし合わせができていません。') + '患者様のお名前が入っていないか、コピーの前に見てください。送るのは松原さんです';
  const to = fd('誰に渡しますか', document.createElement('input')); to.type = 'text'; to.placeholder = '例：◯◯さん';
  const du = fd('いつまでに', document.createElement('input')); du.type = 'date'; du.min = td; du.value = r.due >= td ? r.due : '';
  const wh = fd('その方にお願いする理由', document.createElement('select'), 1);
  ['この件で、お力を貸して頂きたくご連絡しました。', 'この件を一番よく知っている方にお願いしたく、ご連絡しました。', '安心してお任せできる方にお願いしたく、ご連絡しました。', '違う目で見て頂くと、もっと良くなると思いご連絡しました。'].forEach(x => wh.appendChild(pnd('option', '', x)));
  const ta = fd('依頼文（ここで直せます）', document.createElement('textarea'), 1);
  const mk = () => { ta.value = hdText4(r, to.value.trim(), wh.value, du.value); }, up = () => { if (!ed) mk(); };
  const bx = pnd('div', 'row-wrap'), cp = pnd('button', 'btn btn-primary', 'コピーする'), re = pnd('button', 'btn hidden', '上の欄から作り直す'), ct = pnd('div', 'note', hdN4(r.last));
  to.addEventListener('input', up); wh.addEventListener('change', up); du.addEventListener('change', up);
  ta.addEventListener('input', () => { ed = 1; re.classList.remove('hidden'); });
  re.addEventListener('click', () => { ed = 0; re.classList.add('hidden'); mk(); });
  cp.addEventListener('click', async () => {
    if (!ta.value.trim() || !(await hdCopy4(ta))) { showErr('コピーできませんでした'); return; }
    showOk('コピーしました'); hdDone4(t, ct);
  });
  bx.append(cp, re); box.append(bx, ct); mk();
}
/** コピーできた時だけ true（できていないのに「渡した」と数えない） */
async function hdCopy4(ta) {
  try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(ta.value); return true; } } catch (e) {}
  try { ta.focus(); ta.select(); return document.execCommand('copy') === true; } catch (e) { return false; }
}
async function hdDone4(t, ct) {
  try { const x = await api({ api: 'taskHand', id: t.id, step: 'done' }); ct.className = 'note'; ct.textContent = hdN4(x.last) + (x.already ? '（この件は今日もう数えています）' : ''); tkLoad4(false); }
  catch (e) { ct.className = 'note bad'; ct.textContent = 'コピーはできています。渡した記録は残せませんでした：' + e.message; if (!ct.isConnected) showErr(ct.textContent); }
}
const tkFlips4 = new WeakMap();
function tkPreview4() {
  const host = $('tkPreview');
  if (!host || !TK4) return;
  host.innerHTML = '';
  const today = TK4.today || todayYmd();
  const due = t => [t.due, t.due2].filter(Boolean).sort()[0];
  const rows = (TK4.rows || []).filter(t => t.status !== '完了' && due(t) && due(t) <= today)
    .sort((a, b) => due(a).localeCompare(due(b))).slice(0, 3);
  for (const t of rows) {
    const row = pnd('div', 'tk-row'), main = pnd('div', 'tk-main');
    const date = due(t);
    main.append(pnd('div', 'tk-title', t.title), pnd('div', 'tk-meta' + (date < today ? ' over' : ''),
      (date === t.due ? 'アクション ' : 'アライメント ') + date));
    const done = pnd('button', 'chip', '完了');
    done.type = 'button';
    done.addEventListener('click', () => tkStatus4(t, '完了', row));
    row.append(main, done);
    host.appendChild(row);
  }
}
async function tkStatus4(t, s, row) {
  if (t.status === s) return;
  const flip4 = v => {
    const flip = tkFlips4.get(t);
    if (flip) flip(v);
    if (go) { t.updated = up; tkMove4(c0, dl, -1); if (row) row.classList.remove('tk-fin'); tkPreview4(); }   // 失敗＝数も線も元へ
    else if (v === '完了' && row) { row.classList.add('tk-fin'); setTimeout(tkPreview4, 700); } else { if (row) row.classList.remove('tk-fin'); tkPreview4(); }   // 🕰s98：閉じた一覧でも、線が引かれるのを見せてから消す
  };
  let go = 0;
  const ok = t.ok4 || (t.ok4 = { s: t.status, u: t.updated }), old = ok.s, up = ok.u, c0 = TK4 && TK4.count, dl = tkDelta4(t, t.status, s);   // 戻し先＝サーバが最後に認めた状態（続けて押して両方失敗しても、嘘の「完了」を残さない）
  if (s === '完了') t.updated = todayYmd();
  tkMove4(c0, dl, 1); t.status = s; flip4(s); go = 1;   // 即時の反映は await より前（番人 v43）
  try {
    const r = await api({ api: 'taskStatus', id: t.id, status: s });
    t.ok4 = { s, u: t.updated };
    if (s === '完了' && r.undo) showUndo(r.msg, r.undo, () => tkLoad4(false));
    tkLoad4(false);
  } catch (e) { t.status = old; flip4(old); showErr(e.message); }
}
/* 🕰s98：見出しの数。今日終えた数は、押した瞬間に1進む */
function tkCnt4() {
  const cnt = $('tkCnt'), c = TK4 && TK4.count; if (!cnt || !c) return;
  cnt.innerHTML = ''; cnt.appendChild(pnd('span', 'tk-summary', (c.tdone > 0 && TK4.today === todayYmd() ? '今日 終えた数 ' + c.tdone + '／' : '') + '未着手 ' + (c['未着手'] || 0) + '／進行中 ' + (c['進行中'] || 0)));
  if (c.over) cnt.appendChild(pnd('span', 'tk-over', '　期限切れ ' + c.over));
}
function tkDraw4() {
  const host = $('tkList');
  if (!host || !TK4) return;
  host.innerHTML = '';
  tkCnt4(); auDraw4();
  tkPreview4();
  tkBrain4();
  const bt = $('tkBrainTgl'); if (bt) bt.className = 'chip' + (TKBrain4 ? ' on' : '');
  /* 🧠絞り込みは画面側だけで完結（サーバを往復しない＝押した瞬間に切り替わる） */
  let rows = TK4.rows || [];
  if (TKBrain4) rows = rows.filter(t => t.status === '未着手' || (t.status !== '完了' && !(TK4.ev && TK4.ev[t.id])));
  if (!rows.length) {
    host.innerHTML = '<div class="muted" style="padding:8px 0">' +
      (TKBrain4 ? '頭に残っているものはありません' : (TKDone4 ? 'タスクはありません' : '未完了のタスクはありません')) + '</div>';
    return;
  }
  rows.forEach(t => host.appendChild(tkRow4(t)));
}
function tkRow4(t) {
  const d = document.createElement('div');
  d.className = 'tk-row' + (t.status === '完了' ? ' tk-done' : '');
  const m = document.createElement('div'); m.className = 'tk-main';
  const ti = document.createElement('div'); ti.className = 'tk-title'; ti.textContent = t.title; m.appendChild(ti);
  const meta = [], ev9 = (TK4 && TK4.ev) ? TK4.ev[t.id] : null;
  /* 🧠2026-08-04：置き場所が決まっていないものだけに印を付ける。 */
  if (t.status === '未着手' || (t.status !== '完了' && !ev9)) meta.push('まだ頭の中');   /* 🧰s95：PC（b226）と同じ言葉 */
  if (ev9 && ev9.t) meta.push('📅 ' + ev9.t);
  if (t.due) meta.push('アクション ' + t.due);
  if (t.due2) meta.push('アライメント ' + t.due2);
  const od = t.old && t.status === '進行中';   // 🔔s98（PC b246）：60日より長く動きなし
  if (od) meta.unshift(t.old + 'から動きなし');
  if (t.h) meta.unshift('渡した ' + t.h);   // 🤲s98（PC b247）
  if (t.salon) meta.push(t.salon); else if (t.kanri) meta.push('#' + t.kanri);
  if (meta.length) {
    const mm = document.createElement('div');
    /* 🔴どちらの期限でも、割っていれば赤 */
    mm.className = 'tk-meta' + (t.status !== '完了' && TK4 &&
      ((t.due && t.due < TK4.today) || (t.due2 && t.due2 < TK4.today)) ? ' over' : '');
    mm.textContent = meta.join('　/　'); m.appendChild(mm);
  }
  d.appendChild(m);
  const b = document.createElement('div'); b.className = 'tk-btns';
  /* ⚡第4手のPWA同格化（2026-08-07）：押した瞬間に色が変わる。 */
  if (od) { const kp = pnd('button', 'chip', '残す'); kp.type = 'button'; kp.addEventListener('click', () => tkKeep4(t, kp)); b.appendChild(kp); }
  if (t.status !== '完了') { const hd = pnd('button', 'chip', '渡す'); hd.type = 'button'; hd.addEventListener('click', () => hdOpen4(t)); b.appendChild(hd); }
  const flip4 = v => b.querySelectorAll('.chip').forEach(x => {
    if (x.textContent === '未着手' || x.textContent === '進行中' || x.textContent === '完了')
      x.classList.toggle('on', x.textContent === v);
  });
  tkFlips4.set(t, v => { flip4(v); d.classList.toggle('tk-fin', v === '完了'); });
  ['未着手', '進行中', '完了'].forEach(s => {
    const c = document.createElement('button');
    c.className = 'chip' + (t.status === s ? ' on' : ''); c.textContent = s;
    c.addEventListener('click', () => tkStatus4(t, s));
    b.appendChild(c);
  });
  /* 🔴2026-08-04：📅で予定に入れる／入れてあれば直す。頭から降ろす唯一のレバーなので、
     数字（脳の空きメーター）と同じ画面・同じ行に置く。ブラウザ版と同じサーバを叩く。 */
  const hasEv = !!(TK4 && TK4.ev && TK4.ev[t.id]);
  const cal = document.createElement('button');
  cal.className = 'chip'; cal.textContent = hasEv ? '📅 予定を編集' : '📅 予定に入れる';
  cal.addEventListener('click', () => tkCal4(t, d, cal));
  b.appendChild(cal);
  /* 🔴編集（松原指示①）。行の中で開く＝一覧に戻らずに直せる */
  const ed = document.createElement('button');
  ed.className = 'chip'; ed.textContent = '✏️ 直す';
  ed.addEventListener('click', () => tkEdit4(t, d));
  b.appendChild(ed);
  const del = document.createElement('button');
  del.className = 'chip'; del.textContent = '消す';
  /* ↩️confirm廃止＝消してから「元に戻す」（2026-08-05 第1手） */
  /* ⚡s72（B＋E）：押した瞬間に行を隠してボタンを止める。消すと一覧は1往復（{api:'pair'}）。失敗＝行を戻して理由。元に戻すの切符は r.w.undo */
  del.addEventListener('click', async () => {
    if (del.disabled) return;
    del.disabled = true; const sd = d.style.display; d.style.display = 'none';
    try { const r = await apiPair4({ api: 'taskDelete', id: t.id }, { api: 'tasks', done: TKDone4 });
      showUndo(r.msg || '消しました', r.w && r.w.undo, () => tkLoad4(false));
      if (r.r && r.r.ok) { TK4 = r.r; tkDraw4(); } else tkLoad4(false);
    } catch (e) { if (!e.dup) { d.style.display = sd; del.disabled = false; } showErr(e.message); }
  });
  b.appendChild(del);
  d.appendChild(b);
  return d;
}
function tkEdit4(t, row) {
  /* 🔴同じボタンなら閉じる／違うボタンなら差し替える。 */
  const ex = row.querySelector('.tk-panel');
  if (ex && ex.dataset.k === 'edit') { ex.remove(); return; }
  document.querySelectorAll('.tk-panel').forEach(x => x.remove());
  const p = document.createElement('div'); p.className = 'tk-panel'; p.dataset.k = 'edit';
  p.innerHTML = '<label>やること</label><input class="e1">' +
    '<label>アクション期限（必須）</label><input type="date" class="e2">' +
    '<label>アライメント期限（任意）</label><input type="date" class="e7">' +
    '<label>管理番号</label><input class="e3" inputmode="numeric">' +
    '<label>メモ</label><textarea class="e4" rows="2"></textarea>' +
    '<button class="btn e5" style="margin-top:10px">この内容で直す</button>' +
    '<div class="note e6" style="display:none"></div>';
  p.querySelector('.e1').value = t.title || '';
  p.querySelector('.e2').value = t.due || '';
  p.querySelector('.e7').value = t.due2 || '';
  p.querySelector('.e3').value = t.kanri || '';
  p.querySelector('.e4').value = t.note || '';
  /* 🧰s95（PC b226 と同じ）：b0＝この欄を開いた時の値。保存で一緒に送り、別の所で先に直された欄を黙って上書きしない（サーバ apiTaskSave が欄ごとに比べる）。
   *   先に直されていたら＝触っていない欄はいまの値に入れ替え、b0 をいまの値にする（もう一度押すと、この画面の内容で上書き） */
  const K9 = ['title', 'due', 'due2', 'kanri', 'note'], E9 = ['.e1', '.e2', '.e7', '.e3', '.e4'];
  let b0 = {}; K9.forEach(k => { b0[k] = String(t[k] == null ? '' : t[k]); });
  p.querySelector('.e5').addEventListener('click', async () => {
    const ti = (p.querySelector('.e1').value || '').trim();
    const note = p.querySelector('.e6');
    const say = (s) => { note.style.display = 'block'; note.className = 'note e6 bad'; note.textContent = s; };
    if (!ti) { say('やることを入れてください'); return; }
    if (!p.querySelector('.e2').value) { say('アクション期限（自分が動く日）を入れてください'); return; }
    const b = p.querySelector('.e5'); b.disabled = true; b.textContent = '保存中…';
    /* ⚡s72（A＋E）：押した瞬間に行の件名を差し替える。保存と一覧は1往復。失敗＝件名を戻して理由 */
    const ti0 = row.querySelector('.tk-title'), old0 = ti0 ? ti0.textContent : '';
    if (ti0) ti0.textContent = ti;
    try {
      /* 🔴idを必ず渡す＝新規追加にならない。ステータスとサロンはそのまま持ち越す */
      const r = await apiPair4({ api: 'taskSave', t: { id: t.id, title: ti, status: t.status,
        due: p.querySelector('.e2').value, due2: p.querySelector('.e7').value,
        kanri: (p.querySelector('.e3').value || '').trim(),
        salon: t.salon || '', note: p.querySelector('.e4').value || '', base: b0 } }, { api: 'tasks', done: TKDone4 });
      b.disabled = false; b.textContent = 'この内容で直す';
      showOk(r.msg || '直しました'); p.remove();
      if (r.r && r.r.ok) { TK4 = r.r; tkDraw4(); } else tkLoad4(false);
    } catch (e) {
      if (ti0) ti0.textContent = old0; b.disabled = false; b.textContent = 'この内容で直す';
      const nw = e && e.data && (e.data.now || (e.data.w && e.data.w.now));
      if (nw && typeof nw === 'object') {   // 🧰s95：先に直されていた＝触っていない欄をいまの値へ・b0 もいまの値へ
        K9.forEach((k, i) => { const el = p.querySelector(E9[i]), v = String(nw[k] == null ? '' : nw[k]); if (el.value === b0[k]) el.value = v; });
        b0 = {}; K9.forEach(k => { b0[k] = String(nw[k] == null ? '' : nw[k]); });
        say(e.message); return;
      }
      say(e.dup ? e.message : '直せませんでした：' + e.message);
    }
  });
  row.appendChild(p);
  setTimeout(() => p.querySelector('.e1').focus(), 60);
}
/* 🔴時間帯を読む（ブラウザ版 calHM と同じ約束：10:30 / 10時半 / 1030 を受ける） */
function tkHM4(s) {
  s = String(s == null ? '' : s).trim();
  if (!s) return '';
  let m = s.match(/^(\d{1,2})\s*[:：]\s*(\d{1,2})$/);
  if (m) return ('0' + m[1]).slice(-2) + ':' + ('0' + m[2]).slice(-2);
  m = s.match(/^(\d{1,2})\s*時\s*(半|\d{1,2}分?)?$/);
  if (m) {
    const mi = !m[2] ? 0 : (m[2] === '半' ? 30 : parseInt(m[2], 10));
    if (isNaN(mi) || mi > 59) return '';
    return ('0' + m[1]).slice(-2) + ':' + ('0' + mi).slice(-2);
  }
  m = s.match(/^(\d{1,2})(\d{2})$/);
  if (m) return ('0' + m[1]).slice(-2) + ':' + m[2];
  return '';
}
/* 🔴2026-08-04：タスクをその場で予定に入れる／入れてあれば直す（ブラウザ版と同じ作法）。
 *   一覧に戻らずに済ませる＝頭から降ろす操作を1タップの距離に置く。 */
function tkCal4(t, row, btn) {
  const ex = row.querySelector('.tk-panel');
  if (ex && ex.dataset.k === 'cal') { ex.remove(); return; }
  document.querySelectorAll('.tk-panel').forEach(x => x.remove());
  const p = document.createElement('div'); p.className = 'tk-panel'; p.dataset.k = 'cal';
  p.innerHTML = '<div class="bxl q0" style="margin-bottom:2px">📅 この場で予定にする</div>' +
    '<label>内容</label><input class="q1">' +
    '<label>対象日</label><input type="date" class="q2">' +
    '<label>時間帯（1行に1枠＝そのまま複数登録できます）</label>' +
    '<textarea class="q3" rows="2" placeholder="10:30-11:00&#10;14:00-15:30"></textarea>' +
    '<button class="btn q5" style="margin-top:10px">この内容で登録する</button>' +
    '<div class="note q4" style="display:none"></div>';
  p.querySelector('.q1').value = t.title || '';
  p.querySelector('.q2').value = t.due || todayYmd();
  const say = (s, ng) => { const m = p.querySelector('.q4');
    m.style.display = 'block'; m.className = 'note q4' + (ng ? ' bad' : ''); m.textContent = s; };
  const label = () => p.dataset.edit === '1' ? 'この内容で直す' : 'この内容で登録する';
  p.querySelector('.q5').addEventListener('click', async () => {
    const ti = (p.querySelector('.q1').value || '').trim(), dt = p.querySelector('.q2').value;
    if (!ti) { say('内容を入れてください', true); return; }
    if (!dt) { say('対象日を選んでください', true); return; }
    const lines = (p.querySelector('.q3').value || '').split(/\n/).map(x => x.trim()).filter(Boolean);
    if (!lines.length) { say('時間帯を1行以上書いてください（例 10:30-11:00）', true); return; }
    const slots = [], bad = [];
    lines.forEach(ln => {
      const q = ln.split(/[-〜~～]/), a = tkHM4(q[0]), b2 = tkHM4(q[1]);
      if (!a || !b2 || a >= b2) { bad.push(ln); return; }
      slots.push({ start: a, end: b2 });
    });
    if (bad.length) { say('読めない時間帯があります：' + bad.join(' / '), true); return; }
    const b = p.querySelector('.q5'); b.disabled = true; b.textContent = '保存中…';
    const ob = btn ? btn.textContent : ''; if (btn) btn.textContent = '📅 予定を編集';   // ⚡s72（A）：押した瞬間に行のボタンを変える・失敗で戻す
    try {
      const r = await api({ api: 'taskEvSave', t: { taskId: t.id, title: ti, date: dt, slots } });
      b.disabled = false; b.textContent = label();
      if (!(r && r.ok)) { if (btn) btn.textContent = ob; say((r && r.msg) || '保存できませんでした', true); return; }
      say(r.msg || '保存しました'); showOk(r.msg || '保存しました');
      if (TK4 && TK4.ev) TK4.ev[t.id] = { t: '' };
      if (btn) btn.textContent = '📅 予定を編集';
      setTimeout(() => { p.remove(); tkLoad4(false); }, 1500);
    } catch (e) { if (btn && !e.dup) btn.textContent = ob; b.disabled = false; b.textContent = label(); say('通信エラー：' + e.message, true); }
  });
  row.appendChild(p);
  /* 🔴既に予定があるなら中身を出して「直す」画面にする（作り直しにならない） */
  api({ api: 'taskEvGet', id: t.id }).then(r => {
    if (!(r && r.ok && r.has)) return;
    p.dataset.edit = '1';
    const h = p.querySelector('.q0'); if (h) h.textContent = '📅 この予定を直す';
    const b = p.querySelector('.q5'); if (b) b.textContent = 'この内容で直す';
    p.querySelector('.q1').value = String(r.events[0].title || '').replace(/^【タスク】/, '');
    p.querySelector('.q2').value = r.events[0].date;
    p.querySelector('.q3').value = r.events.map(e => e.time).join('\n');
  }).catch(() => {});
  setTimeout(() => p.querySelector('.q3').focus(), 60);
}
async function tkAdd4() {
  const t = ($('tkT').value || '').trim();
  if (!t) { showErr('やることを入れてください'); return; }
  /* 🔴2026-08-05：アクション期限は必須（いつ動くかの無いタスクを作らない） */
  if (!$('tkD').value) { showErr('アクション期限（自分が動く日）を入れてください'); return; }
  /* ⚡s72（A＋E・ついでの不具合③）：押した瞬間に欄を空にし、仮の行（薄い・押せない）を一覧の先頭へ＝Enter の連打は空の欄で止まる。
   *   保存と一覧は1往復（{api:'pair'}）。失敗＝仮の行を消して欄を戻す */
  const due = $('tkD').value, due2 = $('tkD2') ? $('tkD2').value : '';
  $('tkT').value = ''; $('tkD').value = ''; if ($('tkD2')) $('tkD2').value = '';
  const host = $('tkList');
  let tmp = null;
  if (host) {
    const mu = host.querySelector('.muted'); if (mu && mu.parentNode === host) mu.remove();
    tmp = tkRow4({ id: '', title: t, status: '未着手', due, due2, kanri: '', salon: '' });
    tmp.classList.add('cpTmp'); host.insertBefore(tmp, host.firstChild);
  }
  try {
    const r = await apiPair4({ api: 'taskSave', t: { title: t, due, due2 } }, { api: 'tasks', done: TKDone4 });
    showOk(r.msg || '追加しました');
    if (r.r && r.r.ok) { TK4 = r.r; tkDraw4(); } else tkLoad4(false);
  } catch (e) {
    if (tmp && tmp.parentNode) tmp.remove();
    if (!$('tkT').value) $('tkT').value = t; if (!$('tkD').value) $('tkD').value = due; if ($('tkD2') && !$('tkD2').value) $('tkD2').value = due2;
    showErr(e.message);
  }
}

/* 起動時の配線（1回だけ・PWAは再初期化ループが無いので二重化しない） */
document.addEventListener('DOMContentLoaded', () => {
  const d = $('scD'); if (d) d.value = todayYmd();
  scCalLink4();
  const on = (id, f) => { const e = $(id); if (e) e.addEventListener('click', f); };
  on('scPrev', () => scDay4(-1));
  on('scNext', () => scDay4(1));
  on('scToday', () => { const e = $('scD'); if (e) e.value = todayYmd(); scGo4(); });
  const dd = $('scD'); if (dd) dd.addEventListener('change', scGo4);
  /* 📆b67：日⇄週セグメント＋前回表示の復元 */
  on('scVd4', () => scView4('day'));
  on('scVw4', () => scView4('week'));
  try { if (localStorage.getItem('cpScV4') === 'week') scView4('week'); } catch (e) {}
  /* 🗑b120：ここに `shushin4(); nd4Load(); oq4Load();` が在った（修身レイヤーの起動）。
   *   2026-08-20 松原「機能していないから」＝カードごと撤廃したので起動点も撤去。 */
  on('hmM4', () => { const n = $('nz4'), o = n.classList.contains('hidden'); n.classList.toggle('hidden', !o); $('hmM4').setAttribute('aria-expanded', String(o)); });   // 🕰s98
  document.querySelectorAll('#hmIn4 [data-in]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.in;
    if (k === 'moushi') hmJump4('msbHost'); else if (k === 'shokai') hmJump4('plRegUrl'); else if (k === 'shukkin') shukkinOpen4(); else if (k === 'nippo') nippoOpen(); else receiptOpen4(); }));
  on('tkAddBtn', tkAdd4);
  const ti = $('tkT');
  if (ti) ti.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.isComposing && ev.keyCode !== 229) tkAdd4(); });   // ⚡s72：日本語変換の確定の Enter では送らない
  on('tkDoneTgl', () => { TKDone4 = !TKDone4;
    const b = $('tkDoneTgl'); if (b) b.textContent = TKDone4 ? '✔ 未完了だけ' : '✔ 完了も見る';
    tkLoad4(true); });
  /* 🧠2026-08-04：脳を占めているものだけに絞る（画面側だけで完結＝即座に切り替わる） */
  on('tkBrainTgl', () => { TKBrain4 = !TKBrain4; tkDraw4(); });
  /* 🧠「なぜ？」＝既定は開。閉じたらその状態を覚える（毎日の画面を重くしない） */
  const wy = $('tkWhy'), wb = $('tkWhyB');
  const wSet = (open) => {
    if (wy) wy.hidden = !open;
    if (wb) wb.textContent = open ? '閉じる' : 'なぜ？';
  };
  let wOpen = false;   /* b157/s56：既定閉（PC と同じ） */
  try { const g = localStorage.getItem('cpTkWhy'); if (g !== null) wOpen = g === '1'; } catch (e) {}
  wSet(wOpen);
  on('tkWhyB', () => { wOpen = !wOpen; wSet(wOpen);
    try { localStorage.setItem('cpTkWhy', wOpen ? '1' : '0'); } catch (e) {} });
  const th = $('tkHead');
  const tkApply = open => {
    $('tkBody').style.display = open ? '' : 'none';
    if ($('tkPreview')) $('tkPreview').classList.toggle('hidden', open);
    th.setAttribute('aria-expanded', String(open));
    const c = $('tkChev'); if (c) c.style.transform = open ? '' : 'rotate(-90deg)';
  };
  if (th) {
    let open = false;
    try { open = localStorage.getItem('cp_tk_open') === '1'; } catch (e) {}
    tkApply(open);
    th.addEventListener('click', () => {
      open = !open;
      tkApply(open);
      try { localStorage.setItem('cp_tk_open', open ? '1' : '0'); } catch (e) {}
    });
    th.addEventListener('keydown', ev => {
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); th.click(); }
    });
  }
  tkLoad4(false);
});

/* 🗑s69（2026-10-17 b174 松原指示「Slack タブを丸ごと削除」）：Slack タブ（view-slack・R14_slack_pwa の即時関数＝要返信・チャンネル・スレッド・書く欄・絵文字・予約）を撤去 */
