(function () {
  const KEY = 'placas-bazar-v1';
  const KEY_LAYOUT = 'placas-bazar-por-folha';
  // quantidade -> [colunas, linhas]
  const LAYOUTS = { 1: [1, 1], 2: [1, 2], 3: [1, 3], 4: [2, 2], 6: [2, 3], 8: [2, 4], 10: [2, 5], 12: [2, 6], 16: [2, 8], 24: [3, 8] };
  // área útil da folha A4 (210 x 297 mm menos 5 mm de margem de cada lado)
  const UTIL_L = 200, UTIL_A = 287;

  let porFolha = 12;
  try { const v = Number(localStorage.getItem(KEY_LAYOUT)); if (LAYOUTS[v]) porFolha = v; } catch (e) {}

  const $ = (s) => document.querySelector(s);
  const form = $('#form'), nomeEl = $('#nome'), precoEl = $('#preco');
  const btnSalvar = $('#btnSalvar'), btnCancelar = $('#btnCancelar');
  const lista = $('#lista'), folhasEl = $('#folhas'), statusEl = $('#status');
  const deEl = $('#de'), seloEl = $('#selo'), unidEl = $('#unid'), maisEl = $('#mais'), deErro = $('#deErro');

  const SELOS = ['PROMOÇÃO', 'OFERTA', 'ÚLTIMAS UNIDADES', 'LEVE 3 PAGUE 2', 'NOVIDADE', 'QUEIMA DE ESTOQUE'];
  const UNIDS = ['cada', '/kg', '/100g', '/m', '/par', '/pct'];
  const CORES = {
    vermelho: { nome: 'Vermelha', hex: '#d0021b', txt: '#fff' },
    laranja:  { nome: 'Laranja',  hex: '#f57c00', txt: '#fff' },
    amarelo:  { nome: 'Amarela',  hex: '#f5c400', txt: '#000' },
    verde:    { nome: 'Verde',    hex: '#1e9e4a', txt: '#fff' },
    azul:     { nome: 'Azul',     hex: '#1565c0', txt: '#fff' },
    roxo:     { nome: 'Roxa',     hex: '#7b1fa2', txt: '#fff' },
    rosa:     { nome: 'Rosa',     hex: '#e91e63', txt: '#fff' },
    preto:    { nome: 'Preta',    hex: '#111111', txt: '#fff' },
  };
  const KEY_COR = 'placas-bazar-cor';

  let placas = carregar();
  let editando = -1;
  // cor memorizada para as próximas placas (editar uma placa não muda essa escolha)
  function corMemorizada() {
    try { const v = localStorage.getItem(KEY_COR); if (v && CORES[v]) return v; } catch (e) {}
    return '';
  }
  let corAtual = corMemorizada();

  function carregar() {
    try { const d = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(d) ? d : []; }
    catch (e) { return []; }
  }
  function salvar() {
    try { localStorage.setItem(KEY, JSON.stringify(placas)); } catch (e) {}
  }

  // Aceita "16,99", "16.99", "16", "R$ 1.234,50"
  function lerPreco(txt) {
    let t = String(txt).replace(/[^\d,.]/g, '');
    if (!t) return null;
    if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
    const n = Number(t);
    if (!isFinite(n) || n < 0) return null;
    return Math.round(n * 100);
  }
  function partes(c) {
    return { int: Math.floor(c / 100).toLocaleString('pt-BR'), cent: String(c % 100).padStart(2, '0') };
  }
  function precoTexto(c) { const p = partes(c); return 'R$ ' + p.int + ',' + p.cent; }
  function precoCampo(c) { const p = partes(c); return p.int.replace(/\./g, '') + ',' + p.cent; }

  function el(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  // ---------- Renderização ----------
  function render() {
    renderLista();
    renderFolhas();
    renderStatus();
    ajustarZoom();
    ajustarTextos();
  }

  function renderStatus() {
    const n = placas.length;
    const folhas = Math.max(1, Math.ceil(n / porFolha));
    const naUltima = n % porFolha === 0 && n > 0 ? porFolha : n % porFolha;
    const faltam = porFolha - naUltima;
    statusEl.classList.toggle('pronta', n > 0 && faltam === 0);
    if (n === 0) {
      statusEl.innerHTML = 'Nenhuma placa ainda. Comece adicionando acima.';
    } else if (faltam === 0) {
      statusEl.innerHTML = '<b>✓ ' + (folhas > 1 ? folhas + ' folhas completas' : 'Folha completa') + '</b><br>' + n + ' placas — pronto para imprimir.';
    } else {
      statusEl.innerHTML = '<b>' + n + ' placa' + (n > 1 ? 's' : '') + '</b> · ' +
        (folhas > 1 ? 'folha ' + folhas + ': ' : '') + 'faltam ' + faltam + ' para completar a folha.<br>' +
        '<span style="color:var(--muted);font-size:13px">Pode imprimir mesmo assim — os espaços vazios saem em branco.</span>';
    }
  }

  function renderLista() {
    lista.innerHTML = '';
    if (!placas.length) { lista.appendChild(el('p', 'vazio', 'As placas adicionadas aparecem aqui.')); return; }
    placas.forEach((p, i) => {
      const li = el('li');
      if (i === editando) li.classList.add('ativo');
      if (i > 0 && i % porFolha === 0) li.classList.add('quebra');
      li.title = 'Clique para editar';
      li.appendChild(el('span', 'num', (i + 1) + '.'));
      const info = el('span', 'info');
      info.appendChild(el('span', 'n', p.nome));
      const extras = [];
      if (p.de) extras.push('De ' + precoTexto(p.de));
      if (p.selo) extras.push(p.selo);
      if (p.cor && CORES[p.cor]) extras.push('borda ' + CORES[p.cor].nome.toLowerCase());
      if (extras.length) info.appendChild(el('span', 'x', extras.join(' · ')));
      li.appendChild(info);
      if (p.cor && CORES[p.cor]) li.style.boxShadow = 'inset 3px 0 0 ' + CORES[p.cor].hex;
      li.appendChild(el('span', 'p', precoTexto(p.c) + (p.unid ? ' ' + p.unid : '')));
      const acoes = el('span', 'acoes');
      const dup = el('button', '', '⧉'); dup.type = 'button'; dup.title = 'Duplicar';
      dup.onclick = (e) => { e.stopPropagation(); placas.splice(i + 1, 0, { ...p }); if (editando > i) editando++; salvar(); render(); };
      const del = el('button', '', '✕'); del.type = 'button'; del.title = 'Excluir';
      del.onclick = (e) => { e.stopPropagation(); excluir(i); };
      acoes.append(dup, del);
      li.appendChild(acoes);
      li.onclick = () => editar(i);
      lista.appendChild(li);
    });
  }

  function renderFolhas() {
    folhasEl.innerHTML = '';
    const total = Math.max(1, Math.ceil(placas.length / porFolha));
    const [cols, rows] = LAYOUTS[porFolha];
    for (let f = 0; f < total; f++) {
      const wrap = el('div', 'folha-wrap');
      const folha = el('div', 'folha');
      folha.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
      folha.style.gridTemplateRows = 'repeat(' + rows + ', 1fr)';
      folha.style.setProperty('--vazia', Math.min(UTIL_A / rows * 0.2, 40) + 'mm');
      folha.style.setProperty('--bw', Math.min(3, Math.max(1, UTIL_A / rows * 0.022)).toFixed(2) + 'mm');
      for (let k = 0; k < porFolha; k++) {
        const i = f * porFolha + k;
        const p = placas[i];
        const placa = el('div', 'placa');
        if (k % cols < cols - 1) placa.classList.add('br');
        if (Math.floor(k / cols) < rows - 1) placa.classList.add('bb');
        if (p) {
          const cor = CORES[p.cor];
          if (cor) {
            placa.classList.add('borda');
            placa.style.setProperty('--cor', cor.hex);
            placa.style.setProperty('--cor-txt', cor.txt);
          }
          if (p.selo) {
            const selo = el('div', 'selo'); selo.appendChild(el('span', '', p.selo));
            placa.appendChild(selo);
          }
          const nome = el('div', 'nome'); nome.appendChild(el('span', '', p.nome));
          placa.appendChild(nome);
          if (p.de) {
            const de = el('div', 'de'); const s = el('span');
            s.append('DE ', el('s', '', precoTexto(p.de)), ' POR');
            de.appendChild(s);
            placa.appendChild(de);
          }
          const pr = partes(p.c);
          const preco = el('div', 'preco');
          const inner = el('span');
          inner.append(el('span', 'rs', 'R$'), el('span', 'int', pr.int), el('span', 'cent', ',' + pr.cent));
          if (p.unid) inner.appendChild(el('span', 'unid', p.unid.startsWith('/') ? p.unid : ' ' + p.unid));
          preco.appendChild(inner);
          placa.appendChild(preco);
          if (i === editando) placa.classList.add('ativo');
          placa.onclick = () => editar(i);
          placa.title = 'Clique para editar';
        } else {
          placa.classList.add('vazia');
          placa.dataset.n = i + 1;
          placa.onclick = () => { cancelarEdicao(); nomeEl.focus(); };
        }
        folha.appendChild(placa);
      }
      const label = el('div', 'folha-label', total > 1 ? 'Folha ' + (f + 1) + ' de ' + total : 'Pré-visualização da folha A4');
      folhasEl.appendChild(label);
      wrap.appendChild(folha);
      folhasEl.appendChild(wrap);
    }
  }

  // Diminui a fonte até o texto caber na largura da placa
  function caber(box, max, min) {
    const inner = box.firstElementChild;
    let s = max;
    box.style.fontSize = s + 'mm';
    const cs = getComputedStyle(box);
    const largura = () => box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    // folga de 4%: a impressão mede o texto um pouco diferente da tela
    while (inner.offsetWidth > largura() * 0.96 && s > min) {
      s -= 0.25;
      box.style.fontSize = s + 'mm';
    }
  }
  // Nome: tenta em 1 linha; em placas grandes, se ficar pequeno demais, usa até 2 linhas
  function caberNome(box, max, podeQuebrar) {
    box.style.whiteSpace = 'nowrap';
    caber(box, max, 3.5);
    const s1 = parseFloat(box.style.fontSize);
    if (!podeQuebrar || s1 >= max * 0.7) return;
    box.style.whiteSpace = 'normal';
    let s = max;
    const cabe = () => {
      box.style.fontSize = s + 'mm';
      const linhaPx = parseFloat(getComputedStyle(box).lineHeight);
      const linhas = Math.round(box.offsetHeight / linhaPx);
      return linhas <= 2 && box.scrollWidth <= box.clientWidth;
    };
    while (!cabe() && s > s1) s -= 0.25;
    s = s * 0.95;   // folga para a impressão não jogar uma palavra para a 3ª linha
    if (s <= s1) { box.style.whiteSpace = 'nowrap'; box.style.fontSize = s1 + 'mm'; }
    else box.style.fontSize = s + 'mm';
  }

  function ajustarTextos() {
    const [, rows] = LAYOUTS[porFolha];
    const alt = UTIL_A / rows;               // altura de cada placa em mm
    const mmPx = 96 / 25.4;
    const precoMax = alt * 0.62;
    document.querySelectorAll('.placa').forEach((placa) => {
      const nome = placa.querySelector('.nome'), preco = placa.querySelector('.preco');
      if (!nome) return;
      const selo = placa.querySelector('.selo'), de = placa.querySelector('.de');
      if (selo) caber(selo, alt * 0.1, 2.5);
      if (de) caber(de, alt * 0.13, 2.5);
      caberNome(nome, alt * (selo || de ? 0.14 : 0.17), true);
      // o preço usa só a altura que sobra depois dos outros textos
      const cs = getComputedStyle(placa);
      const sobraPx = placa.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)
        - nome.offsetHeight - (selo ? selo.offsetHeight : 0) - (de ? de.offsetHeight : 0);
      const max = Math.min(precoMax, (sobraPx / mmPx) * 0.92);
      caber(preco, max, Math.min(10, max));
    });
  }

  function renderSeletor() {
    const box = $('#porFolha');
    box.innerHTML = '';
    Object.keys(LAYOUTS).map(Number).forEach((q) => {
      const b = el('button', q === porFolha ? 'on' : '', String(q));
      b.type = 'button';
      b.title = q + ' placa' + (q > 1 ? 's' : '') + ' por folha';
      b.onclick = () => {
        porFolha = q;
        try { localStorage.setItem(KEY_LAYOUT, String(q)); } catch (e) {}
        renderSeletor(); render();
      };
      box.appendChild(b);
    });
    $('#subtitulo').textContent = porFolha + ' placa' + (porFolha > 1 ? 's' : '') + ' por folha A4';
  }

  function ajustarZoom() {
    const mmPx = 96 / 25.4;
    const disponivel = folhasEl.clientWidth - 48;
    const z = Math.min(1, Math.max(0.3, disponivel / (210 * mmPx)));
    document.documentElement.style.setProperty('--z', z.toFixed(4));
  }

  // ---------- Mais opções (De/Por, etiqueta, unidade, cor) ----------
  function montarChips(box, valores, input) {
    const atualizar = () => box.querySelectorAll('button').forEach((b) =>
      b.classList.toggle('on', b.dataset.v.toUpperCase() === input.value.trim().toUpperCase()));
    valores.forEach((v) => {
      const b = el('button', '', v); b.type = 'button'; b.dataset.v = v;
      b.onclick = () => {
        input.value = input.value.trim().toUpperCase() === v.toUpperCase() ? '' : v;
        atualizar(); atualizarResumo();
      };
      box.appendChild(b);
    });
    input.addEventListener('input', () => { atualizar(); atualizarResumo(); });
    return atualizar;
  }
  const atualizarChipsSelo = montarChips($('#chipsSelo'), SELOS, seloEl);
  const atualizarChipsUnid = montarChips($('#chipsUnid'), UNIDS, unidEl);

  function renderCores() {
    const box = $('#cores');
    box.innerHTML = '';
    const nenhuma = el('button', 'cor nenhuma' + (corAtual === '' ? ' on' : ''));
    nenhuma.type = 'button'; nenhuma.title = 'Sem borda';
    nenhuma.onclick = () => escolherCor('');
    box.appendChild(nenhuma);
    Object.entries(CORES).forEach(([k, c]) => {
      const b = el('button', 'cor' + (k === corAtual ? ' on' : ''));
      b.type = 'button'; b.title = c.nome;
      b.style.setProperty('--c', c.hex);
      b.onclick = () => escolherCor(k);
      box.appendChild(b);
    });
    const aplicar = el('button', 'aplicar', 'Aplicar a todas');
    aplicar.type = 'button';
    aplicar.title = 'Usar esta cor de borda em todas as placas';
    aplicar.onclick = () => {
      if (!placas.length) return;
      const txt = corAtual ? 'borda ' + CORES[corAtual].nome.toLowerCase() : 'nenhuma borda';
      if (confirm('Aplicar ' + txt + ' em todas as ' + placas.length + ' placas?')) {
        placas.forEach((p) => { p.cor = corAtual; });
        salvar(); render();
      }
    };
    box.appendChild(aplicar);
  }
  function escolherCor(k) {
    corAtual = k;
    if (editando < 0) { try { localStorage.setItem(KEY_COR, k); } catch (e) {} }
    renderCores(); atualizarResumo();
  }

  function atualizarResumo() {
    const r = [];
    if (deEl.value.trim()) r.push('De');
    if (seloEl.value.trim()) r.push(seloEl.value.trim().toUpperCase());
    if (unidEl.value.trim()) r.push(unidEl.value.trim());
    if (corAtual) r.push('borda ' + CORES[corAtual].nome.toLowerCase());
    $('#maisResumo').textContent = r.length ? '· ' + r.join(', ') : '(promoção, etiqueta, unidade, cor)';
  }
  function sincronizarOpcoes() {
    atualizarChipsSelo(); atualizarChipsUnid(); renderCores(); atualizarResumo();
    deEl.classList.remove('erro'); deErro.hidden = true;
  }
  deEl.addEventListener('input', () => { deEl.classList.remove('erro'); deErro.hidden = true; atualizarResumo(); });

  // ---------- Ações ----------
  function editar(i) {
    editando = i;
    const p = placas[i];
    nomeEl.value = p.nome;
    precoEl.value = precoCampo(p.c);
    deEl.value = p.de ? precoCampo(p.de) : '';
    seloEl.value = p.selo || '';
    unidEl.value = p.unid || '';
    corAtual = CORES[p.cor] ? p.cor : '';
    if (p.de || p.selo || p.unid || p.cor) maisEl.open = true;
    sincronizarOpcoes();
    form.classList.add('editando');
    btnSalvar.textContent = 'Salvar alteração';
    btnCancelar.hidden = false;
    render();
    nomeEl.focus(); nomeEl.select();
  }
  function cancelarEdicao() {
    editando = -1;
    form.reset();
    form.classList.remove('editando');
    btnSalvar.textContent = 'Adicionar placa';
    btnCancelar.hidden = true;
    nomeEl.classList.remove('erro'); precoEl.classList.remove('erro');
    corAtual = corMemorizada();
    sincronizarOpcoes();
    render();
  }
  function excluir(i) {
    placas.splice(i, 1);
    if (editando === i) { salvar(); cancelarEdicao(); return; }
    if (editando > i) editando--;
    salvar(); render();
  }

  nomeEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); if (nomeEl.value.trim()) precoEl.focus(); }
  });
  nomeEl.addEventListener('input', () => nomeEl.classList.remove('erro'));
  precoEl.addEventListener('input', () => precoEl.classList.remove('erro'));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && editando >= 0) cancelarEdicao(); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = nomeEl.value.trim().replace(/\s+/g, ' ').toUpperCase();
    const c = lerPreco(precoEl.value);
    if (!nome) { nomeEl.classList.add('erro'); nomeEl.focus(); return; }
    if (c === null) { precoEl.classList.add('erro'); precoEl.focus(); return; }
    let de = null;
    if (deEl.value.trim()) {
      de = lerPreco(deEl.value);
      if (de === null || de <= c) {
        maisEl.open = true; deEl.classList.add('erro'); deErro.hidden = false; deEl.focus();
        return;
      }
    }
    const dados = {
      nome, c, de,
      selo: seloEl.value.trim().replace(/\s+/g, ' ').toUpperCase(),
      unid: unidEl.value.trim(),
      cor: corAtual,
    };
    if (editando >= 0) {
      placas[editando] = dados;
      salvar();
      cancelarEdicao();
    } else {
      placas.push(dados);
      salvar();
      form.reset();
      sincronizarOpcoes();
      render();
    }
    nomeEl.focus();
  });
  btnCancelar.onclick = () => { cancelarEdicao(); nomeEl.focus(); };

  $('#btnImprimir').onclick = () => {
    if (!placas.length) { alert('Adicione pelo menos uma placa antes de imprimir.'); return; }
    window.print();
  };
  $('#btnLimpar').onclick = () => {
    if (!placas.length) return;
    if (confirm('Apagar todas as ' + placas.length + ' placas e começar uma folha nova?')) {
      placas = []; salvar(); cancelarEdicao(); nomeEl.focus();
    }
  };

  window.addEventListener('resize', ajustarZoom);

  renderSeletor();
  sincronizarOpcoes();
  render();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustarTextos);
  nomeEl.focus();
})();
