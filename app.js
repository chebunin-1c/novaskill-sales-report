(() => {
  'use strict';

  const PERIODS = {
    june: {
      key: 'june',
      label: 'Июнь',
      inMonth: 'в июне',
      titleGenitive: 'июнь 2026',
      warm: 92,
      hot: 9,
      warmDelta: 'Базовый месяц (92/день)',
      hotDelta: 'Базовый месяц (9/день)',
      growthBadge: 'Базовый месяц'
    },
    july: {
      key: 'july',
      label: 'Июль',
      inMonth: 'в июле',
      titleGenitive: 'июль 2026',
      warm: 127,
      hot: 14,
      warmDelta: '+38% к июню (92/день)',
      hotDelta: '+56% к июню (9/день)',
      growthBadge: '+38% к июню'
    },
    august: {
      key: 'august',
      label: 'Август',
      inMonth: 'в августе',
      titleGenitive: 'август 2026',
      warm: 176,
      hot: 18,
      warmDelta: '+91% к июню (92/день)',
      hotDelta: '+100% к июню (9/день)',
      growthBadge: '+91% к июню'
    }
  };

  const FUNNELS = {
    warm: {
      key: 'warm',
      title: 'Тёплые контакты · базовый сценарий на 100 обращений',
      color: '#1D4ED8',
      stages: [
        { name: 'Входящие обращения', per100: 100 },
        { name: 'Начали диалог', per100: 64 },
        { name: 'Оформили заказ / внесли деньги', per100: 18 },
        { name: 'Полностью оплатили за 14 дней', per100: 7 }
      ]
    },
    hot: {
      key: 'hot',
      title: 'Горячие заявки · целевой сценарий на 100 обращений',
      color: '#C2410C',
      stages: [
        { name: 'Входящие горячие заявки', per100: 100 },
        { name: 'Начали диалог', per100: 82 },
        { name: 'Оформили заказ / внесли деньги', per100: 61 },
        { name: 'Полностью оплатили за 14 дней', per100: 43 }
      ]
    }
  };

  const DAILY_USEFUL_HOURS = 48;
  const SHIFT_CAPACITY_HOURS = 7;

  const state = {
    period: 'august',
    funnel: 'warm',
    shiftCount: 7
  };

  const fmtNum = (val, decimals = 1) =>
    val.toLocaleString('ru-RU', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });

  function renderSummary() {
    const p = PERIODS[state.period];
    const ratio = p.warm / p.hot;
    const hotShare = (p.hot / p.warm) * 100;
    const paidFromWarm = p.warm * 0.07;
    const paidFromHot = p.hot * 0.43;
    const paidTotal = paidFromWarm + paidFromHot;

    document.getElementById('summary-period-name').textContent = p.titleGenitive;
    document.getElementById('summary-growth-badge').textContent = p.growthBadge;
    document.getElementById('kpi-warm').textContent = String(p.warm);
    document.getElementById('kpi-warm-delta').textContent = p.warmDelta;
    document.getElementById('kpi-hot').textContent = String(p.hot);
    document.getElementById('kpi-hot-delta').textContent = p.hotDelta;
    document.getElementById('kpi-ratio').textContent = fmtNum(ratio, 1);
    document.getElementById('kpi-ratio-note').textContent = `Доля горячих: ${fmtNum(hotShare, 1)}%`;
    document.getElementById('kpi-paid').textContent = fmtNum(paidTotal, 1);
    document.getElementById('kpi-paid-note').textContent =
      `${fmtNum(paidFromWarm, 1)} с тёплых + ${fmtNum(paidFromHot, 1)} с горячих`;

    document.querySelectorAll('[data-period]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.period === state.period));
    });
  }

  function renderDynamicsChart() {
    const svg = document.getElementById('dynamics-chart');
    const items = [PERIODS.june, PERIODS.july, PERIODS.august];
    const maxVal = 200;
    const chartBottom = 186;
    const chartHeight = 148;
    const gridSteps = [0, 50, 100, 150, 200];

    let markup = '';
    gridSteps.forEach((step) => {
      const y = chartBottom - (step / maxVal) * chartHeight;
      markup += `
        <line x1="42" y1="${y}" x2="540" y2="${y}" stroke="#E2E6ED" stroke-width="1"/>
        <text x="34" y="${y + 4}" text-anchor="end" fill="#667085" font-size="11">${step}</text>
      `;
    });

    items.forEach((item, index) => {
      const isSelected = item.key === state.period;
      const groupX = 88 + index * 158;
      const warmH = (item.warm / maxVal) * chartHeight;
      const hotH = Math.max(8, (item.hot / maxVal) * chartHeight);
      const warmY = chartBottom - warmH;
      const hotY = chartBottom - hotH;

      const bgOpacity = isSelected ? '1' : '0';
      const warmFill = isSelected ? '#1D4ED8' : '#93C5FD';
      const hotFill = isSelected ? '#C2410C' : '#FDBA74';
      const labelColor = isSelected ? '#0F2942' : '#475467';
      const labelWeight = isSelected ? '700' : '500';

      markup += `
        <g class="chart-group" data-chart-period="${item.key}" tabindex="0" role="button" aria-label="Выбрать период: ${item.label}">
          <rect x="${groupX - 18}" y="22" width="124" height="196" rx="8" fill="#EEF2F7" opacity="${bgOpacity}"/>
          <rect x="${groupX}" y="${warmY}" width="38" height="${warmH}" rx="4" fill="${warmFill}"/>
          <text x="${groupX + 19}" y="${warmY - 6}" text-anchor="middle" fill="${labelColor}" font-size="12" font-weight="700">${item.warm}</text>
          <rect x="${groupX + 48}" y="${hotY}" width="38" height="${hotH}" rx="4" fill="${hotFill}"/>
          <text x="${groupX + 67}" y="${hotY - 6}" text-anchor="middle" fill="${isSelected ? '#C2410C' : '#475467'}" font-size="12" font-weight="700">${item.hot}</text>
          <text x="${groupX + 43}" y="208" text-anchor="middle" fill="${labelColor}" font-size="13" font-weight="${labelWeight}">${item.label}</text>
        </g>
      `;
    });

    svg.innerHTML = markup;

    svg.querySelectorAll('[data-chart-period]').forEach((node) => {
      const select = () => {
        state.period = node.dataset.chartPeriod;
        updateAll();
      };
      node.addEventListener('click', select);
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          select();
        }
      });
    });
  }

  function renderFunnel() {
    const p = PERIODS[state.period];
    const f = FUNNELS[state.funnel];
    const baseVolume = state.funnel === 'warm' ? p.warm : p.hot;
    const baseLabel = state.funnel === 'warm' ? 'контактов/день' : 'горячих заявок/день';

    document.getElementById('funnel-mode-title').textContent = f.title;
    document.getElementById('funnel-daily-context').textContent =
      `Поток ${p.inMonth}: ${baseVolume} ${baseLabel}`;

    const rowsEl = document.getElementById('funnel-rows');
    rowsEl.innerHTML = f.stages
      .map((stage) => {
        const dailyForecast = (baseVolume * stage.per100) / 100;
        const dailyText = stage.per100 === 100 ? `${baseVolume}` : fmtNum(dailyForecast, 1);
        return `
          <div class="funnel-row">
            <div class="funnel-stage-name">${stage.name}</div>
            <div class="funnel-bar-track">
              <div class="funnel-bar-fill" style="width: ${stage.per100}%; background-color: ${f.color};">
                ${stage.per100}%
              </div>
            </div>
            <div class="funnel-daily-val">
              <strong>${dailyText}</strong> в день
            </div>
          </div>
        `;
      })
      .join('');

    document.querySelectorAll('[data-funnel]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.funnel === state.funnel));
    });
  }

  function renderSimulator() {
    const n = state.shiftCount;
    const p = PERIODS[state.period];
    const hoursPerMgr = DAILY_USEFUL_HOURS / n;
    const loadPct = (hoursPerMgr / SHIFT_CAPACITY_HOURS) * 100;
    const headcount61 = Math.ceil((n * 7) / 6);
    const headcount52 = Math.ceil((n * 7) / 5);

    const statusBadge = document.getElementById('sim-status-badge');
    const statusText = document.getElementById('sim-status-text');
    const loadBar = document.getElementById('sim-load-bar');

    statusBadge.className = 'status-pill';
    let barColor = '#047857';

    if (n <= 6) {
      statusBadge.classList.add('status-deficit');
      statusBadge.textContent = 'Дефицит';
      statusText.textContent =
        `Нехватка ресурса: каждый менеджер перерабатывает норму 7 ч (${fmtNum(hoursPerMgr, 2)} ч/смену). Вечерние заявки снова уйдут в очередь.`;
      barColor = '#B91C1C';
    } else if (n <= 8) {
      statusBadge.classList.add('status-balance');
      statusBadge.textContent = 'Баланс';
      statusText.textContent =
        'Рабочая норма выдержана: 48 полезных часов закрываются без систематических переработок, но пики запусков требуют резерва.';
      barColor = '#047857';
    } else {
      statusBadge.classList.add('status-reserve');
      statusBadge.textContent = 'Резерв';
      statusText.textContent =
        'Есть запас мощности на отпуска, болезни и 2-дневные живые запуски с ростом потока до 420–690 контактов.';
      barColor = '#0369A1';
    }

    // 100% нормы (7 ч) соответствует отметке 80% на шкале, чтобы перегрузка >100% была видна наглядно
    const barWidth = Math.min(100, Math.round(loadPct * 0.8));

    document.getElementById('shift-count-display').textContent = String(n);
    document.getElementById('shift-slider').value = String(n);
    document.getElementById('sim-load-hours').textContent =
      `${fmtNum(hoursPerMgr, 2)} ч/смену (${Math.round(loadPct)}% от нормы 7 ч)`;
    loadBar.style.width = `${barWidth}%`;
    loadBar.style.backgroundColor = barColor;

    document.getElementById('sim-contacts-per-mgr').textContent =
      `${fmtNum(p.warm / n, 1)} тёплых + ${fmtNum(p.hot / n, 1)} горячих`;
    document.getElementById('sim-headcount-61').textContent = `${headcount61} чел.`;
    document.getElementById('sim-headcount-52').textContent = `${headcount52} чел.`;

    document.querySelectorAll('.preset-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.shift) === n));
    });
  }

  function updateAll() {
    renderSummary();
    renderDynamicsChart();
    renderFunnel();
    renderSimulator();
  }

  function initEvents() {
    document.querySelectorAll('[data-period]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.period = btn.dataset.period;
        updateAll();
      });
    });

    document.querySelectorAll('[data-funnel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.funnel = btn.dataset.funnel;
        renderFunnel();
      });
    });

    const slider = document.getElementById('shift-slider');
    slider.addEventListener('input', (e) => {
      state.shiftCount = Number(e.target.value);
      renderSimulator();
    });

    document.querySelectorAll('.preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.shiftCount = Number(btn.dataset.shift);
        renderSimulator();
      });
    });

    const dialog = document.getElementById('recommendation-dialog');
    const closeBtn = document.getElementById('close-rec-dialog');
    const confirmCloseBtn = document.getElementById('confirm-close-rec');
    const copyBtn = document.getElementById('copy-rec-btn');

    document.querySelectorAll('.js-open-recommendation').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.getSelection?.()?.removeAllRanges();
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
        } else {
          dialog.setAttribute('open', 'open');
        }
        closeBtn.focus();
      });
    });

    const closeDialog = () => {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    };

    closeBtn.addEventListener('click', closeDialog);
    confirmCloseBtn.addEventListener('click', closeDialog);
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) closeDialog();
    });

    copyBtn.addEventListener('click', async () => {
      const text = document.getElementById('rec-copy-source').textContent.trim().replace(/\s+/g, ' ');
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = 'Скопировано';
      } catch {
        copyBtn.textContent = 'Скопируйте текст вручную';
      }
      setTimeout(() => {
        copyBtn.textContent = 'Скопировать вывод для таблицы';
      }, 2200);
    });
  }

  initEvents();
  updateAll();
})();
