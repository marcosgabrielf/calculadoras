// scripts.js — fetch + tratar resultado + render bonito
(() => {
  'use strict';

  const API = 'http://localhost:3000/api/calculadoras/juroscompostos';
  const TIMEOUT = 10000;

  const form = document.getElementById('form');
  const out = document.getElementById('output');
  const status = document.getElementById('status');
  const submitBtn = document.getElementById('submitBtn');
  const resetBtn = document.getElementById('resetBtn');

  const fmtCurrency = (v) => {
    if (!Number.isFinite(v)) return String(v);
    return new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(v);
  };
  const fmtPercent = (v, digits = 3) => {
    if (!Number.isFinite(v)) return String(v);
    return new Intl.NumberFormat('pt-BR',{style:'percent', minimumFractionDigits:digits, maximumFractionDigits:digits}).format(v);
  };
  const fmtNumber = (v, digits = 6) => {
    if (!Number.isFinite(v)) return String(v);
    return Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: digits });
  };

  function setStatus(txt = '') { status.textContent = txt; }
  function clearOutput(){ out.innerHTML = ''; }

  function safeTextNode(text){
    return document.createTextNode(text ?? '');
  }

  // fetch wrapper with timeout
  async function fetchWithTimeout(url, opts = {}, ms = TIMEOUT){
    const controller = new AbortController();
    const id = setTimeout(()=>controller.abort(), ms);
    try {
      const r = await fetch(url, {...opts, signal: controller.signal});
      clearTimeout(id);
      return r;
    } catch (err) {
      clearTimeout(id);
      throw err;
    }
  }

  // Render the specific expected result (top look) and fallback to generic render
  function renderResult(res){
    clearOutput();

    // title
    const title = document.createElement('div');
    title.className = 'row';
    const tcard = document.createElement('div');
    tcard.className = 'card';
    const th = document.createElement('h3');
    th.textContent = 'Resumo';
    tcard.appendChild(th);

    // purchasingPower (currency?) and valuationFactor
    if (res.purchasingPower != null) {
      const kv = document.createElement('div'); kv.className = 'kv';
      const k = document.createElement('span'); k.textContent = 'Poder de compra';
      const v = document.createElement('span'); v.appendChild(safeTextNode(fmtCurrency(res.purchasingPower)));
      kv.appendChild(k); kv.appendChild(v); tcard.appendChild(kv);
    }
    if (res.valuationFactor != null) {
      const kv = document.createElement('div'); kv.className = 'kv';
      const k = document.createElement('span'); k.textContent = 'Fator de valorização';
      const v = document.createElement('span'); v.appendChild(safeTextNode(fmtNumber(res.valuationFactor, 6)));
      kv.appendChild(k); kv.appendChild(v); tcard.appendChild(kv);
    }
    title.appendChild(tcard);
    out.appendChild(title);

    // CDI card
    if (res.cdi && typeof res.cdi === 'object') {
      const ccard = document.createElement('div'); ccard.className = 'card';
      const ch = document.createElement('h3'); ch.textContent = 'CDI';
      ccard.appendChild(ch);

      if (res.cdi.annualPercent != null) {
        const kv = document.createElement('div'); kv.className = 'kv';
        kv.appendChild(Object.assign(document.createElement('span'), { textContent: 'CDI (anual)' }));
        kv.appendChild(Object.assign(document.createElement('span'), { textContent: fmtPercent(res.cdi.annualPercent / 100, 2) }));
        ccard.appendChild(kv);
      }
      if (res.cdi.monthlyRate != null) {
        const kv = document.createElement('div'); kv.className = 'kv';
        kv.appendChild(Object.assign(document.createElement('span'), { textContent: 'CDI (mensal)' }));
        kv.appendChild(Object.assign(document.createElement('span'), { textContent: fmtPercent(res.cdi.monthlyRate, 3) }));
        ccard.appendChild(kv);
      }
      out.appendChild(ccard);
    }

    // Invested card
    if (res.invested && typeof res.invested === 'object') {
      const icard = document.createElement('div'); icard.className = 'card';
      const ih = document.createElement('h3'); ih.textContent = 'Investimento';
      icard.appendChild(ih);

      if (res.invested.total != null) {
        const kv = document.createElement('div'); kv.className = 'kv';
        kv.appendChild(Object.assign(document.createElement('span'), { textContent: 'Total aportado' }));
        kv.appendChild(Object.assign(document.createElement('span'), { textContent: fmtCurrency(res.invested.total) }));
        icard.appendChild(kv);
      }
      if (res.invested.grossProfit != null) {
        const kv = document.createElement('div'); kv.className = 'kv';
        kv.appendChild(Object.assign(document.createElement('span'), { textContent: 'Lucro bruto' }));
        kv.appendChild(Object.assign(document.createElement('span'), { textContent: fmtCurrency(res.invested.grossProfit) }));
        icard.appendChild(kv);
      }
      if (res.invested.incomeTax != null) {
        const kv = document.createElement('div'); kv.className = 'kv';
        kv.appendChild(Object.assign(document.createElement('span'), { textContent: 'Imposto de renda' }));
        kv.appendChild(Object.assign(document.createElement('span'), { textContent: fmtCurrency(res.invested.incomeTax) }));
        icard.appendChild(kv);
      }
      if (res.invested.netValue != null) {
        const kv = document.createElement('div'); kv.className = 'kv';
        kv.appendChild(Object.assign(document.createElement('span'), { textContent: 'Montante líquido' }));
        kv.appendChild(Object.assign(document.createElement('span'), { textContent: fmtCurrency(res.invested.netValue) }));
        icard.appendChild(kv);
      }
      out.appendChild(icard);
    }

    // If there are extra fields, show raw JSON collapsible (safe)
    const knownKeys = new Set(['purchasingPower','valuationFactor','cdi','invested']);
    const extras = Object.keys(res || {}).filter(k => !knownKeys.has(k));
    if (extras.length) {
      const rawWrap = document.createElement('div');
      rawWrap.className = 'raw';
      rawWrap.textContent = JSON.stringify(res, null, 2);
      out.appendChild(rawWrap);
    }

    // If no known values found, show entire JSON
    if (!res || (Object.keys(res).length === 0)) {
      out.textContent = 'Resposta vazia.';
    }
  }

  // validate form inputs and return payload (initialValue optional)
  function buildPayload(formEl){
    const monthly = Number(formEl.monthlyValue.value);
    const initial = formEl.initialValue.value === '' ? 0 : Number(formEl.initialValue.value);
    const months = Number(formEl.months.value);

    if (!Number.isFinite(monthly) || monthly < 0) throw new Error('Valor mensal inválido.');
    if (!Number.isFinite(initial) || initial < 0) throw new Error('Valor inicial inválido.');
    if (!Number.isFinite(months) || months < 1) throw new Error('Meses inválidos.');

    return { monthlyValue: monthly, initialValue: initial, months: Math.trunc(months) };
  }

  // submit handler
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    clearOutput();
    setStatus('');
    submitBtn.disabled = true;

    let payload;
    try {
      payload = buildPayload(form);
    } catch (err) {
      setStatus(err.message);
      submitBtn.disabled = false;
      return;
    }

    setStatus('Enviando para API...');
    out.textContent = 'Aguardando resposta...';

    try {
      const res = await fetchWithTimeout(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }, TIMEOUT);

      if (!res.ok) {
        const txt = await res.text().catch(()=>null);
        throw new Error(`API erro ${res.status} ${txt ? '- ' + txt : ''}`);
      }

      const json = await res.json();
      setStatus('Resposta recebida.');
      renderResult(json);

    } catch (err) {
      console.error(err);
      setStatus('Falha ao obter resultado. Verifique backend ou rede.');
      out.textContent = `Erro: ${err.name === 'AbortError' ? 'Tempo esgotado' : err.message}`;
    } finally {
      submitBtn.disabled = false;
    }
  });

  resetBtn.addEventListener('click', () => {
    form.reset();
    clearOutput();
    setStatus('');
  });

})();