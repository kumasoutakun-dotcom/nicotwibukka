/* =============================================================
 * polls.js — nicoArea背景投票
 * Realtime Database: /polls/{pollId}, /pollVotes/{pollId}/{uid}
 * ============================================================= */
(() => {
  const area = document.getElementById('nicoArea');
  if (!area) return;

  const style = document.createElement('style');
  style.textContent = `
    #pollBackground {
      position: absolute;
      inset: 0;
      z-index: 1;
      display: grid;
      grid-template-columns: 1fr;
      grid-template-rows: 1fr;
      gap: 6px;
      padding: 6px;
      box-sizing: border-box;
      pointer-events: none;
      overflow: hidden;
    }
    #pollBackground.poll-count-2 { grid-template-columns: 1fr 1fr; }
    #pollBackground.poll-count-3,
    #pollBackground.poll-count-4 {
      grid-template-columns: 1fr 1fr;
      grid-template-rows: 1fr 1fr;
    }

    .nico-poll {
      min-width: 0;
      min-height: 0;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 4px;
      padding: clamp(7px, 1.4vw, 14px);
      box-sizing: border-box;
      border: 1px solid var(--m3-outline-variant);
      border-radius: 16px;
      background: var(--m3-surface-container-high);
      color: var(--m3-on-surface);
      pointer-events: auto;
      font-family: 'k8x12S', sans-serif;
      text-shadow: none;
      box-shadow: none;
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
    .nico-poll-number {
      align-self: flex-start;
      border: 0;
      border-radius: 9999px;
      padding: 0;
      background: transparent;
      color: var(--m3-primary);
      font-family: 'k8x12S', sans-serif;
      font-size: clamp(10px, 1.35vw, 12px);
      line-height: 1;
      cursor: pointer;
      text-align: left;
    }
    .nico-poll-requote,
    .poll-tab-requote {
      border: 1px solid var(--m3-outline-variant);
      border-radius: 9999px;
      padding: 4px 10px;
      background: var(--m3-secondary-container);
      color: var(--m3-on-secondary-container);
      cursor: pointer;
      font: inherit;
      font-size: 12px;
      box-shadow: none;
    }
    .nico-poll-requote {
      align-self: flex-end;
      min-height: 28px;
    }
    .poll-tab-quote-actions {
      display: flex;
      justify-content: flex-end;
      margin-top: 8px;
    }
    .nico-poll-title,
    .nico-poll-creator,
    .nico-poll-option .poll-option-name,
    .poll-tab-card .poll-tab-title,
    .poll-tab-card .poll-tab-option-name,
    .nico-poll-announcement-winner {
      font-family: 'Akshar', 'GenZenGothicKaiC', sans-serif;
    }
    .nico-poll-title {
      font-size: clamp(11px, 2.1vw, 19px);
      font-weight: bold;
      line-height: 1.25;
      overflow-wrap: anywhere;
    }
    .nico-poll-creator {
      font-size: clamp(9px, 1.35vw, 11px);
      overflow-wrap: anywhere;
    }
    .nico-poll-meta,
    .poll-multi-hint,
    .nico-poll-announcement-detail {
      color: var(--m3-on-surface-variant);
      font-size: clamp(9px, 1.4vw, 12px);
      line-height: 1.25;
    }
    .nico-poll-options {
      display: grid;
      grid-template-columns: 1fr;
      gap: 4px;
      overflow: auto;
    }
    .nico-poll-option {
      position: relative;
      display: block;
      width: 100%;
      min-height: 36px;
      overflow: hidden;
      isolation: isolate;
      border: 1px solid var(--m3-outline-variant);
      border-radius: 9999px;
      padding: 6px 10px 12px;
      background: var(--m3-surface-container-highest);
      color: var(--m3-on-surface);
      text-align: left;
      font: inherit;
      font-size: clamp(10px, 1.7vw, 15px);
      line-height: 1.2;
      cursor: pointer;
      box-shadow: none;
      transition:
        background-color 180ms var(--m3-motion-standard),
        border-color 180ms var(--m3-motion-standard),
        transform 180ms var(--m3-motion-emphasized);
    }
    .nico-poll-option:disabled {
      opacity: 0.72;
      cursor: default;
    }
    .nico-poll-option.selected {
      border-color: var(--m3-primary);
      background: var(--m3-primary-container);
      color: var(--m3-on-primary-container);
    }
    .nico-poll-option:active:not(:disabled) { transform: scale(0.985); }
    .poll-wavy-progress {
      position: absolute;
      left: 9px;
      right: 9px;
      bottom: 1px;
      z-index: 0;
      width: calc(100% - 18px);
      height: 14px;
      overflow: hidden;
      pointer-events: none;
    }
    .poll-wave-motion { }
    .poll-wave-shape {
      transform-box: fill-box;
      transform-origin: center;
      transition: transform 300ms var(--m3-motion-standard);
    }
    .poll-wave-shape.amplitude-on { transform: scaleY(1); }
    .poll-wave-shape.amplitude-off { transform: scaleY(0); }
    @media (prefers-reduced-motion: reduce) {
      .poll-wave-motion { animation: none; }
      .poll-wave-shape { transition: none; }
    }
    .nico-poll-option .poll-option-label {
      position: relative;
      z-index: 1;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 5px;
      min-height: 16px;
    }
    .nico-poll-option .poll-option-result {
      flex-shrink: 0;
      color: var(--m3-on-surface-variant);
      font-family: 'k8x12S', sans-serif;
      font-size: 1.02em;
      white-space: nowrap;
    }
    .poll-multi-hint { opacity: 1; }
    .poll-submit-vote {
      min-height: 36px;
      border: 1px solid var(--m3-primary);
      border-radius: 9999px;
      padding: 7px 16px;
      background: var(--m3-primary);
      color: var(--m3-on-primary);
      font: inherit;
      font-size: clamp(10px, 1.5vw, 13px);
      font-weight: bold;
      cursor: pointer;
      box-shadow: none;
    }
    .poll-submit-vote:disabled { opacity: 0.48; cursor: not-allowed; }
    .poll-empty,
    .poll-tab-empty {
      border: 1px dashed var(--m3-outline-variant);
      border-radius: 16px;
      padding: 14px;
      background: var(--m3-surface-container-low);
      color: var(--m3-on-surface-variant);
      font-size: 13px;
      text-align: center;
    }

    #pollTabContent {
      color: var(--m3-on-surface);
      font-family: 'k8x12S', sans-serif;
    }
    #pollTabContent[hidden] { display: none !important; }
    #twiArea.polls-tab-active #allUsers,
    #twiArea.polls-tab-active #replayPanel,
    #twiArea.polls-tab-active #adminPanel { display: none !important; }
    .poll-tab-section { margin: 0 0 20px; }
    .poll-tab-heading {
      margin: 12px 0 8px;
      color: var(--m3-primary);
      font-size: clamp(15px, 2vw, 22px);
      font-weight: 700;
    }
    .poll-tab-card {
      display: grid;
      /* 通常投稿(.tweet)の auto 1fr を投票カード内で安全な2列に上書き。
         日時欄の長い文字列が列の最小幅を押し広げるのを防ぐ。 */
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      min-width: 0;
      box-sizing: border-box;
    }
    .poll-tab-card .tweet-meta-timestamp {
      min-width: 0;
      max-width: 100%;
      justify-self: stretch;
      white-space: normal;
      overflow-wrap: anywhere;
      text-align: right;
    }
    .poll-tab-card .poll-tab-content {
      min-width: 0;
      max-width: 100%;
      box-sizing: border-box;
    }
    .poll-tab-card .poll-tab-options {
      width: 100%;
      min-width: 0;
      max-width: 100%;
      box-sizing: border-box;
    }
    .poll-tab-card .poll-tab-option {
      min-width: 0;
      grid-template-columns: minmax(0, 1fr) auto;
    }
    .poll-tab-card .poll-tab-bar {
      width: 100%;
      min-width: 0;
      box-sizing: border-box;
    }
    .poll-tab-card .tweet-meta-namegroup { min-width: 0; }
    .poll-tab-card .poll-tab-number {
      display: inline-block;
      margin-right: 6px;
      color: var(--m3-on-surface-variant);
      font-family: 'k8x12S', sans-serif;
      font-size: 0.9em;
      cursor: pointer;
    }
    .poll-tab-card .poll-tab-title {
      display: block;
      min-width: 0;
      font-weight: bold;
      overflow-wrap: anywhere;
    }
    .poll-tab-card .poll-tab-options {
      display: grid;
      gap: 7px;
      min-width: 0;
      margin-top: 8px;
    }
    .poll-tab-card .poll-tab-option {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 3px 10px;
      font-size: 0.72em;
    }
    .poll-tab-card .poll-tab-option-name {
      min-width: 0;
      overflow-wrap: anywhere;
    }
    .poll-tab-card .poll-tab-option-count {
      color: var(--m3-tertiary);
      font-family: 'k8x12S', sans-serif;
      white-space: nowrap;
    }
    .poll-tab-card .poll-tab-bar {
      grid-column: 1 / -1;
      height: 6px;
      overflow: hidden;
      border-radius: 9999px;
      background: var(--m3-surface-container-highest);
    }
    .poll-tab-card .poll-tab-bar-fill {
      height: 100%;
      border-radius: inherit;
      background: var(--m3-primary);
    }
    .poll-tab-card .poll-tab-no-votes {
      margin-top: 6px;
      color: var(--m3-on-surface-variant);
      font-size: 0.7em;
    }
    .poll-tab-card .poll-tab-requote {
      min-height: 28px;
      font-size: 0.82em;
      line-height: 1;
    }
    .poll-tab-card .poll-tab-requote:hover {
      background: var(--m3-state-hover);
      color: var(--m3-on-surface);
    }

    .nico-poll-announcement {
      align-items: center;
      gap: 7px;
      border-color: var(--m3-outline);
      background: var(--m3-surface-container-high);
      text-align: center;
    }
    .nico-poll-announcement-label {
      color: var(--m3-tertiary);
      font-size: clamp(13px, 2.5vw, 22px);
      font-weight: bold;
    }
    .nico-poll-announcement-winner {
      font-size: clamp(12px, 2vw, 18px);
      font-weight: bold;
      overflow-wrap: anywhere;
    }
    .nico-poll-announcement-detail { font-size: clamp(9px, 1.4vw, 12px); }

    #pollCreatorButton {
      position: relative;
      z-index: 8;
      box-sizing: border-box;
      width: auto;
      min-width: 0;
      min-height: 42px;
      margin: 0 7px 0 0;
      padding: 8px 16px;
      border: 1px solid var(--m3-outline-variant);
      border-radius: 9999px;
      background: var(--m3-secondary-container);
      color: var(--m3-on-secondary-container);
      font-family: 'k8x12S', sans-serif;
      font-size: 24px;
      font-weight: 700;
      line-height: normal;
      cursor: pointer;
      white-space: nowrap;
      flex: 0 0 auto;
      box-shadow: none;
    }
    #pollCreatorButton:disabled { opacity: 0.48; cursor: not-allowed; }

    #pollCreatorModal {
      position: fixed;
      inset: 0;
      z-index: 10000;
      display: none;
      align-items: center;
      justify-content: center;
      width: 100vw;
      height: 100vh;
      height: 100dvh;
      min-height: 100vh;
      min-height: 100dvh;
      box-sizing: border-box;
      padding: 14px;
      background: var(--m3-surface-dim);
    }
    #pollCreatorModal.open { display: flex; }
    #pollCreatorBox {
      width: min(520px, 100%);
      max-height: 90dvh;
      overflow: auto;
      box-sizing: border-box;
      padding: 22px;
      border: 1px solid var(--m3-outline-variant);
      border-radius: 16px;
      background: var(--m3-surface-container-high);
      color: var(--m3-on-surface);
      box-shadow: none;
      font-family: 'k8x12S', sans-serif;
    }
    #pollCreatorBox h3 {
      margin: 0 0 12px;
      color: var(--m3-on-surface);
      font-family: 'k8x12S', sans-serif;
      font-size: 20px;
      font-weight: 700;
    }
    #pollCreatorBox label {
      display: block;
      margin: 8px 0 4px;
      color: var(--m3-on-surface-variant);
      font-size: 13px;
    }
    #pollCreatorBox input[type="text"],
    #pollCreatorBox select {
      box-sizing: border-box;
      width: 100%;
      min-height: 42px;
      padding: 9px 12px;
      border: 1px solid var(--m3-outline-variant);
      border-radius: 12px;
      background: var(--m3-surface-container-highest);
      color: var(--m3-on-surface);
      font: inherit;
    }
    #pollCreatorBox #pollTitle,
    #pollCreatorBox .poll-choice-row md-outlined-text-field {
      font-family: 'Akshar', 'GenZenGothicKaiC', sans-serif;
    }
    #pollCreatorBox input[type="text"]:focus,
    #pollCreatorBox select:focus {
      outline: none;
      border-color: var(--m3-primary);
      box-shadow: none;
    }
    #pollCreatorBox .poll-choice-row {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 5px;
    }
    #pollCreatorBox .poll-choice-row md-outlined-text-field { flex: 1; min-width: 0; }
    #pollCreatorBox .poll-choice-remove {
      flex: 0 0 36px;
      width: 36px;
      min-width: 36px;
      min-height: 36px;
      padding: 0;
      --md-outlined-button-container-shape: var(--md-sys-shape-corner-full);
      --md-outlined-button-outline-color: var(--md-sys-color-error);
      --md-outlined-button-label-text-color: var(--md-sys-color-error);
      --md-outlined-button-label-text-font: var(--md-sys-typescale-label-large-font);
      --md-outlined-button-label-text-size: 18px;
    }
    #pollCreatorBox .poll-choice-remove:disabled { opacity: 0.35; cursor: not-allowed; }
    #pollCreatorBox .poll-creator-actions {
      display: flex;
      gap: 8px;
      margin-top: 14px;
    }
    #pollCreatorBox button {
      min-height: 48px;
      padding: 8px 16px;
      border: 1px solid var(--m3-primary);
      border-radius: 9999px;
      background: var(--m3-primary);
      color: var(--m3-on-primary);
      font: inherit;
      cursor: pointer;
      box-shadow: none;
    }
    #pollCreatorBox button.secondary {
      border-color: var(--m3-outline-variant);
      background: var(--m3-secondary-container);
      color: var(--m3-on-secondary-container);
    }
    #pollCreatorBox button:active { transform: scale(0.97); }
    #pollCreatorBox .poll-check {
      display: flex;
      align-items: center;
      gap: 7px;
    }
    #pollCreatorBox .poll-check input {
      width: auto;
      accent-color: var(--m3-primary);
    }
    #pollCreatorStatus {
      min-height: 18px;
      margin-top: 7px;
      color: var(--m3-tertiary);
      font-size: 12px;
    }
    @media (max-width: 520px) {
      #pollCreatorBox { padding: 13px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .nico-poll-option,
      #pollCreatorBox button { transition: none !important; }
    }
  `;
  document.head.appendChild(style);

  const layer = document.createElement('div');
  layer.id = 'pollBackground';
  layer.setAttribute('aria-label', '投票エリア');
  area.insertBefore(layer, area.firstChild);

  const modal = document.createElement('div');
  modal.id = 'pollCreatorModal';
  modal.innerHTML = `
    <div id="pollCreatorBox" role="dialog" aria-modal="true" aria-labelledby="pollCreatorTitle">
      <h3 id="pollCreatorTitle">投票を作成</h3>
      <md-outlined-text-field id="pollTitle" label="質問・投票タイトル" aria-label="質問・投票タイトル" maxlength="80" placeholder="例：次の企画は何がいい？"></md-outlined-text-field>
      <label>選択肢（2〜6個）</label>
      <div id="pollChoiceFields"></div>
      <div class="poll-creator-actions"><md-outlined-button type="button" id="pollAddChoice" class="secondary">＋ 選択肢を追加</md-outlined-button></div>
      <md-outlined-select id="pollDuration" label="投票期間" aria-label="投票期間">
        <md-select-option value="10"><div slot="headline">10秒</div></md-select-option>
        <md-select-option value="15"><div slot="headline">15秒</div></md-select-option>
        <md-select-option value="30" selected><div slot="headline">30秒</div></md-select-option>
        <md-select-option value="60"><div slot="headline">1分</div></md-select-option>
        <md-select-option value="120"><div slot="headline">2分</div></md-select-option>
        <md-select-option value="180"><div slot="headline">3分</div></md-select-option>
        <md-select-option value="240"><div slot="headline">4分</div></md-select-option>
        <md-select-option value="300"><div slot="headline">5分</div></md-select-option>
      </md-outlined-select>
      <label class="poll-check"><md-checkbox id="pollMultiple" aria-label="複数選択を許可" touch-target="wrapper"></md-checkbox> 複数選択を許可</label>
      <label class="poll-check"><md-checkbox id="pollShowResults" checked aria-label="投票前でも途中経過を表示" touch-target="wrapper"></md-checkbox> 投票前でも途中経過を表示</label>
      <label class="poll-check"><md-checkbox id="pollShowVoters" aria-label="選択肢ごとの票数を表示" touch-target="wrapper"></md-checkbox> 選択肢ごとの票数を表示</label>
      <div id="pollCreatorStatus" role="status"></div>
      <div class="poll-creator-actions"><md-filled-button type="button" id="pollCreateSubmit">作成して表示</md-filled-button><md-outlined-button type="button" id="pollCreateCancel" class="secondary">キャンセル</md-outlined-button></div>
    </div>`;
  document.documentElement.appendChild(modal);

  const createButton = document.createElement('md-filled-tonal-button');
  createButton.type = 'button';
  createButton.id = 'pollCreatorButton';
  createButton.textContent = '＋ 投票を作成';

  // 実際の投稿フォーム（#tweetForm）の操作列で、クリアボタンの直前に配置する。
  const composerActions = document.querySelector('#tweetForm .button-group');
  const clearButton = document.getElementById('clearInputBtn');
  if (composerActions && clearButton && clearButton.parentElement === composerActions) {
    composerActions.insertBefore(createButton, clearButton);
  } else {
    // DOM構造が変更されていても、投稿フォーム内にボタンを残す。
    const form = document.getElementById('tweetForm');
    if (form) {
      const actions = form.querySelector('.button-group') || form;
      actions.appendChild(createButton);
    } else {
      console.error('投票作成ボタンの配置先が見つかりませんでした。');
    }
  }

  const choicesBox = modal.querySelector('#pollChoiceFields');
  const status = modal.querySelector('#pollCreatorStatus');
  const nicknameInput = document.getElementById('nickname');

  let dbRef = null;
  let uid = null;
  let polls = {};
  let votes = {};
  let pollListener = null;
  let voteListeners = new Map();
  let timer = null;
  let waveId = 0;
  let creatingPoll = false;
  let migratingLegacyPolls = false;
  const pendingSelections = new Map();
  const submittingVotes = new Set();
  const knownActivePollIds = new Set();
  const endedAnnouncements = new Map();
  const ANNOUNCEMENT_DURATION = 10000;

  const remaining = poll => Math.max(0, Math.ceil((Number(poll.endsAt) - Date.now()) / 1000));
  const active = poll => !!poll && Number(poll.endsAt) > Date.now();
  const activeEntries = () => Object.entries(polls || {}).filter(([, poll]) => active(poll));
  const getCreatorName = () => nicknameInput ? nicknameInput.value.trim() : '';

  function updateCreateButton() {
    const full = activeEntries().length >= 4;
    const firebaseReady =
        document.documentElement.dataset.firebaseReady === 'true';

    createButton.disabled =
        !firebaseReady || full || creatingPoll;

    createButton.textContent =
        full ? '進行中の投票は最大4件です' : '＋ 投票を作成';

    createButton.title = !firebaseReady
        ? 'Firebaseの準備が完了するまでお待ちください'
        : full
            ? '投票が終了すると新しい投票を作成できます'
            : '新しい投票を作成';
}

// firebase.jsから状態を更新できるようにする
window.updatePollCreatorButtonState = updateCreateButton;

// 初期状態を反映
updateCreateButton();

  function addChoiceField(value) {
    const row = document.createElement('div');
    row.className = 'poll-choice-row';
    const input = document.createElement('md-outlined-text-field');
    input.type = 'text';
    input.maxLength = 40;
    input.setAttribute('aria-label', '投票の選択肢' + (choicesBox.children.length + 1));
    input.placeholder = '選択肢' + (choicesBox.children.length + 1);
    input.value = value || '';
    const remove = document.createElement('md-outlined-button');
    remove.type = 'button';
    remove.className = 'poll-choice-remove';
    remove.textContent = '×';
    remove.setAttribute('aria-label', 'この選択肢を削除');
    remove.addEventListener('click', () => {
      if (choicesBox.children.length <= 2) return;
      row.remove();
      refreshChoiceControls();
    });
    row.append(input, remove);
    choicesBox.appendChild(row);
    refreshChoiceControls();
  }

  function refreshChoiceControls() {
    const rows = [...choicesBox.querySelectorAll('.poll-choice-row')];
    const count = rows.length;
    rows.forEach((row, index) => {
      const input = row.querySelector('md-outlined-text-field');
      const remove = row.querySelector('.poll-choice-remove');
      input.placeholder = '選択肢' + (index + 1);
      remove.disabled = count <= 2;
    });
    const add = modal.querySelector('#pollAddChoice');
    add.disabled = count >= 6;
    add.textContent = count >= 6 ? '選択肢は最大6個です' : '＋ 選択肢を追加';
  }

  function resetChoiceFields() {
    choicesBox.replaceChildren();
    addChoiceField('');
    addChoiceField('');
  }

  function openModal() {
    if (activeEntries().length >= 4) {
      window.alert('進行中の投票は最大4件です。投票が終了してから作成してください。');
      return;
    }
    if (!getCreatorName()) {
      window.alert('先に投稿フォームの「名前」を入力してください。入力した名前が投票の作成者として表示されます。');
      nicknameInput?.focus();
      return;
    }
    status.textContent = '';
    modal.classList.add('open');
    modal.querySelector('#pollTitle').focus();
  }

  function closeModal() {
    modal.classList.remove('open');
  }

  createButton.addEventListener('click', openModal);
  modal.querySelector('#pollCreateCancel').addEventListener('click', closeModal);
  modal.addEventListener('click', event => {
    if (event.target === modal) closeModal();
  });
  modal.querySelector('#pollAddChoice').addEventListener('click', () => {
    if (choicesBox.children.length < 6) addChoiceField('');
  });
  resetChoiceFields();

  function createWavyProgress(percent) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const progress = Math.max(0, Math.min(100, Number(percent) || 0)) / 100;

    // Android Open Source Project / AndroidX WavyProgressIndicator.kt
    // https://android.googlesource.com/platform/frameworks/support/+/b53e8b678a01262be55a336961e4182b75fa0867/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/WavyProgressIndicator.kt
    // Algorithm port based on Apache-2.0-licensed source.
    // AndroidX LinearProgressDrawingCache の線形確定形式を SVG に移植。
    // 公式の波形生成（交互の二次ベジェ）、PathMeasure 相当の区間切り出し、
    // 進捗ヘッド周辺のトラックギャップ、終端ストップインジケーターを再現する。
    const width = 240;
    const height = 20;
    const strokeWidth = 4;
    const wavelength = 8;
    const halfWavelength = wavelength / 2;
    const cap = strokeWidth / 2;
    const amplitude = 1;
    const head = progress * width;
    const gapSize = 4;

    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'poll-wavy-progress');
    svg.setAttribute('viewBox', '0 0 240 20');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');

    const defs = document.createElementNS(svgNS, 'defs');
    const clip = document.createElementNS(svgNS, 'clipPath');
    const clipName = 'pollWaveClip' + (++waveId);
    clip.setAttribute('id', clipName);
    const clipRect = document.createElementNS(svgNS, 'rect');
    clipRect.setAttribute('x', '0');
    clipRect.setAttribute('y', '0');
    clipRect.setAttribute('width', String(head));
    clipRect.setAttribute('height', String(height));
    clip.appendChild(clipRect);
    defs.appendChild(clip);
    svg.appendChild(defs);

    // 波長単位の曲線を個別に並べず、全幅をひと続きの正弦波パスとして生成。
    // 十分細かくサンプリングし、位相移動しても波のつなぎ目が見えないようにする。
    const waveAmplitude = height - strokeWidth * 3;
    const sampleStep = 0.5;
    const waveSpeed = 24; // SVG座標単位/秒
    const waveStart = performance.now();
    const makeWavePath = phase => {
      let d = '';
      for (let x = -80; x <= width + 80; x += sampleStep) {
        const y = Math.sin(((x + phase) / wavelength) * Math.PI * 2) * waveAmplitude;
        d += (d ? ' L ' : 'M ') + x.toFixed(2) + ' ' + y.toFixed(3);
      }
      return d;
    };

    const motion = document.createElementNS(svgNS, 'g');
    motion.setAttribute('class', 'poll-wave-motion');
    motion.setAttribute('clip-path', 'url(#' + clipName + ')');

    const centered = document.createElementNS(svgNS, 'g');
    centered.setAttribute('transform', 'translate(0 10)');
    const shape = document.createElementNS(svgNS, 'g');
    shape.setAttribute('class', 'poll-wave-shape ' + (amplitude ? 'amplitude-on' : 'amplitude-off'));

    const progressPath = document.createElementNS(svgNS, 'path');
    progressPath.setAttribute('d', makeWavePath(0));
    progressPath.setAttribute('fill', 'none');
    progressPath.setAttribute('stroke', '#B8D5FF');
    progressPath.setAttribute('stroke-width', String(strokeWidth));
    progressPath.setAttribute('stroke-linecap', 'round');
    progressPath.setAttribute('vector-effect', 'non-scaling-stroke');
    shape.appendChild(progressPath);
    centered.appendChild(shape);
    motion.appendChild(centered);
    svg.appendChild(motion);

    // 1波長単位のパーツをループさせず、毎フレーム、全幅の一本の波形を再生成する。
    // 位相だけを連続的に進めるため、生成端も常に同じ波形につながり、継ぎ目が発生しない。
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduceMotion) {
      let frameId = 0;
      const animateWave = now => {
        if (!svg.isConnected) {
          cancelAnimationFrame(frameId);
          return;
        }
        const elapsed = (now - waveStart) / 1000;
        const phase = (elapsed * waveSpeed) % wavelength;
        progressPath.setAttribute('d', makeWavePath(phase));
        frameId = requestAnimationFrame(animateWave);
      };
      frameId = requestAnimationFrame(animateWave);
    }

    // Track は進捗ヘッドの前後に公式と同じ gap + 丸端分の余白を確保して描画。
    const adjustedGap = head < cap ? 0 : Math.min(head - cap, gapSize);
    const activeVisible = head >= cap;
    const trackSpacing = activeVisible ? adjustedGap + cap * 2 : adjustedGap;
    const trackStart = Math.max(cap, head + trackSpacing);
    const trackEnd = width - cap;
    if (trackEnd > trackStart) {
      const track = document.createElementNS(svgNS, 'path');
      track.setAttribute('d', 'M ' + trackEnd + ' 10 H ' + trackStart);
      track.setAttribute('fill', 'none');
      track.setAttribute('stroke', 'rgba(220,235,255,.42)');
      track.setAttribute('stroke-width', String(strokeWidth));
      track.setAttribute('stroke-linecap', 'round');
      svg.appendChild(track);
    }

    // 公式 drawStopIndicator と同様、右端の丸い停止マーカーは進捗が近づくと縮小。
    let stopSize = Math.min(strokeWidth, 4);
    let stopX = width - stopSize;
    const progressX = head + cap;
    if (stopX <= progressX) {
      stopSize = Math.max(0, stopSize - (progressX - stopX));
      stopX = progressX;
    }
    if (stopSize > 0) {
      const stop = document.createElementNS(svgNS, 'circle');
      stop.setAttribute('cx', String(stopX + stopSize / 2));
      stop.setAttribute('cy', '10');
      stop.setAttribute('r', String(stopSize / 2));
      stop.setAttribute('fill', '#B8D5FF');
      svg.appendChild(stop);
    }

    return svg;
  }
  function voteIndexes(value) {
    if (Array.isArray(value)) return value.map(Number).filter(Number.isInteger);
    if (typeof value === 'number' && Number.isInteger(value)) return [value];
    if (value && typeof value === 'object') {
      return Object.keys(value).filter(key => /^\d+$/.test(key) && value[key] !== null && value[key] !== false).map(key => Number(value[key]));
    }
    return [];
  }

  function tick() {
    const now = Date.now();
    let announcementChanged = false;
    Object.entries(polls || {}).forEach(([id, poll]) => {
      if (active(poll)) {
        knownActivePollIds.add(id);
      } else if (knownActivePollIds.has(id)) {
        knownActivePollIds.delete(id);
        const pollVotes = votes[id] || {};
        if (Object.keys(pollVotes).length > 0) {
          endedAnnouncements.set(id, now + ANNOUNCEMENT_DURATION);
          announcementChanged = true;
        }
      }
    });
    for (const [id, until] of endedAnnouncements) {
      if (until <= now) {
        endedAnnouncements.delete(id);
        announcementChanged = true;
      }
    }
    if (announcementChanged) {
      render();
      return;
    }

    const expected = [...activeEntries(), ...[...endedAnnouncements.keys()]
      .filter(id => endedAnnouncements.get(id) > Date.now() && polls[id])
      .map(id => [id, polls[id]])]
      .sort((a, b) => Number(a[1].createdAt) - Number(b[1].createdAt))
      .slice(-4);
    const cards = [...layer.querySelectorAll('.nico-poll')];
    const visibleIds = cards.map(card => card.dataset.pollId);
    const expectedIds = expected.map(([id]) => id);

    // カウントダウンだけを差分更新し、波形アニメーションを毎秒作り直さない。
    if (visibleIds.join('|') !== expectedIds.join('|')) {
      render();
      return;
    }

    cards.forEach(card => {
      const poll = polls[card.dataset.pollId];
      const meta = card.querySelector('.nico-poll-meta');
      if (!poll || !meta) return;
      const left = remaining(poll);
      meta.textContent = left > 0 ? '投票受付中 · 残り' + left + '秒' : '投票終了';
    });
  }

  function renderPollTab() {
    const panel = document.getElementById('pollTabContent');
    if (!panel) return;
    const entries = Object.entries(polls || {}).sort((a, b) => Number(b[1].createdAt) - Number(a[1].createdAt));
    const activePolls = entries.filter(([, poll]) => active(poll));
    const finishedPolls = entries.filter(([, poll]) => !active(poll));
    panel.replaceChildren();

    const makeSection = (headingText, items, isActive) => {
      const section = document.createElement('section');
      section.className = 'poll-tab-section';
      const heading = document.createElement('h3');
      heading.className = 'poll-tab-heading';
      heading.textContent = headingText + '（' + items.length + '）';
      section.appendChild(heading);
      if (!items.length) {
        const empty = document.createElement('div');
        empty.className = 'poll-tab-empty';
        empty.textContent = isActive ? '進行中の投票はありません。' : '過去の投票はありません。';
        section.appendChild(empty);
        panel.appendChild(section);
        return;
      }

      items.forEach(([id, poll]) => {
        // 新着投稿と同じ .tweet のDOMスロットを使用し、カードの外観・余白・文字サイズを共有する。
        const card = document.createElement('article');
        card.className = 'tweet poll-tab-card';

        const namegroup = document.createElement('span');
        namegroup.className = 'tweet-meta-namegroup';
        if (poll.tweetNumber) {
          const number = document.createElement('span');
          number.className = 'poll-tab-number';
          number.textContent = '#' + poll.tweetNumber;
          number.title = 'この投票を引用';
          number.addEventListener('click', () => insertQuoteIntoForm(poll.tweetNumber));
          namegroup.appendChild(number);
        }
        const creator = document.createElement('span');
        creator.className = 'tweet-username';
        creator.textContent = '@' + (poll.creatorName || '不明');
        namegroup.appendChild(creator);

        const timestamp = document.createElement('span');
        timestamp.className = 'tweet-meta-timestamp';
        const date = poll.createdAt ? formatPollTimestamp(poll.createdAt) : '';
        const pollVotes = votes[id] || {};
        const allVotes = Object.values(pollVotes);
        timestamp.textContent = (date ? date + ' · ' : '') +
          (isActive ? '投票受付中' : '投票終了') + ' · ' + allVotes.length + '票';

        const content = document.createElement('div');
        content.className = 'tweet-text-content size-medium poll-tab-content no-toggle';
        const title = document.createElement('div');
        title.className = 'poll-tab-title';
        title.textContent = poll.title || '（タイトルなし）';
        content.appendChild(title);

        const options = document.createElement('div');
        options.className = 'poll-tab-options';
        const choices = Array.isArray(poll.choices) ? poll.choices : Object.values(poll.choices || {});
        const counts = choices.map((choice, index) => allVotes.reduce((sum, value) =>
          sum + (voteIndexes(value).includes(index) ? 1 : 0), 0));
        choices.forEach((choice, index) => {
          const percent = allVotes.length ? Math.round(counts[index] / allVotes.length * 100) : 0;
          const row = document.createElement('div');
          row.className = 'poll-tab-option';
          const name = document.createElement('span');
          name.className = 'poll-tab-option-name';
          name.textContent = choice;
          const count = document.createElement('span');
          count.className = 'poll-tab-option-count';
          count.textContent = counts[index] + '票 · ' + percent + '%';
          const bar = document.createElement('div');
          bar.className = 'poll-tab-bar';
          const fill = document.createElement('div');
          fill.className = 'poll-tab-bar-fill';
          fill.style.width = percent + '%';
          bar.appendChild(fill);
          row.append(name, count, bar);
          options.appendChild(row);
        });
        if (!allVotes.length) {
          const noVotes = document.createElement('div');
          noVotes.className = 'poll-tab-no-votes';
          noVotes.textContent = 'まだ投票はありません。';
          options.appendChild(noVotes);
        }
        content.appendChild(options);

        const actions = document.createElement('span');
        actions.className = 'tweet-meta-actions';
        if (poll.tweetNumber) {
          const requote = document.createElement('button');
          requote.type = 'button';
          requote.className = 'poll-tab-requote';
          requote.textContent = '🔄';
          requote.title = 'この投票を引用';
          requote.addEventListener('click', () => insertQuoteIntoForm(poll.tweetNumber));
          actions.appendChild(requote);
        }

        card.append(namegroup, timestamp, content, actions);
        section.appendChild(card);
      });
      panel.appendChild(section);
    };
    makeSection('進行中の投票', activePolls, true);
    makeSection('過去の投票結果', finishedPolls, false);
  }

  function formatPollTimestamp(timestamp) {
    return new Date(Number(timestamp)).toLocaleString('ja-JP');
  }

  function render() {
    const now = Date.now();
    const activeList = activeEntries();
    const announcementList = [...endedAnnouncements.keys()]
      .filter(id => endedAnnouncements.get(id) > now && polls[id])
      .map(id => [id, polls[id]]);
    const list = [...activeList, ...announcementList]
      .sort((a, b) => Number(a[1].createdAt) - Number(b[1].createdAt))
      .slice(-4);
    layer.className = '';
    layer.classList.add('poll-count-' + list.length);
    layer.replaceChildren();
    updateCreateButton();

    const slots = list.length === 3 ? [...list, null] : list;
    slots.forEach(entry => {
      if (!entry) {
        const empty = document.createElement('div');
        empty.className = 'poll-empty';
        layer.appendChild(empty);
        return;
      }
      const [id, poll] = entry;
      const card = document.createElement('section');
      card.className = 'nico-poll';
      if (endedAnnouncements.has(id) && endedAnnouncements.get(id) > Date.now()) {
        card.classList.add('nico-poll-announcement');
        const pollVotes = votes[id] || {};
        const allVotes = Object.values(pollVotes);
        const choices = Array.isArray(poll.choices) ? poll.choices : Object.values(poll.choices || {});
        const counts = choices.map((choice, index) => allVotes.reduce((sum, value) => sum + (voteIndexes(value).includes(index) ? 1 : 0), 0));
        const maxVotes = Math.max(0, ...counts);
        const winners = choices.filter((choice, index) => counts[index] === maxVotes && maxVotes > 0);
        const label = document.createElement('div');
        label.className = 'nico-poll-announcement-label';
        label.textContent = '🎉 投票結果発表';
        const question = document.createElement('div');
        question.className = 'nico-poll-title';
        question.textContent = poll.title || '投票';
        const winner = document.createElement('div');
        winner.className = 'nico-poll-announcement-winner';
        winner.textContent = winners.length > 1 ? '同率1位：' + winners.join('・') : '1位：' + (winners[0] || '');
        const detail = document.createElement('div');
        detail.className = 'nico-poll-announcement-detail';
        detail.textContent = '総投票数 ' + allVotes.length + '票';
        card.append(label, question, winner, detail);
        layer.appendChild(card);
        return;
      }
      card.dataset.pollId = id;

      const number = document.createElement('button');
      number.type = 'button';
      number.className = 'nico-poll-number';
      number.textContent = poll.tweetNumber ? '#' + poll.tweetNumber : '';
      number.title = 'この投票を引用';
      number.addEventListener('click', () => insertQuoteIntoForm(poll.tweetNumber));
      const title = document.createElement('div');
      title.className = 'nico-poll-title';
      title.textContent = poll.title || '（タイトルなし）';

      const creator = document.createElement('div');
      creator.className = 'nico-poll-creator';
      creator.textContent = '作成者：' + (poll.creatorName || '旧投票・名前未登録');

      const meta = document.createElement('div');
      meta.className = 'nico-poll-meta';
      const left = remaining(poll);
      meta.textContent = left > 0 ? '投票受付中 · 残り' + left + '秒' : '投票終了';
      card.append(number, title, creator, meta);
      if (poll.tweetNumber) {
        const requote = document.createElement('button');
        requote.type = 'button';
        requote.className = 'nico-poll-requote';
        requote.textContent = '🔄 引用';
        requote.title = 'この投票を引用';
        requote.addEventListener('click', () => insertQuoteIntoForm(poll.tweetNumber));
        card.appendChild(requote);
      }

      const optionList = document.createElement('div');
      optionList.className = 'nico-poll-options';
      const pollVotes = votes[id] || {};
      const allVotes = Object.values(pollVotes);
      const totalVoters = allVotes.length;
      const choices = Array.isArray(poll.choices) ? poll.choices : Object.values(poll.choices || {});
      const counts = choices.map((choice, index) => allVotes.reduce((sum, value) => {
        return sum + (voteIndexes(value).includes(index) ? 1 : 0);
      }, 0));
      const myVote = uid ? pollVotes[uid] : undefined;
      const hasVoted = myVote !== undefined && myVote !== null;
      const savedIndexes = voteIndexes(myVote);
      const pending = pendingSelections.get(id) || new Set(savedIndexes);
      const show = !!poll.showResults || !active(poll) || hasVoted;

      choices.forEach((choice, index) => {
        const count = counts[index] || 0;
        const percent = totalVoters ? Math.round(count / totalVoters * 100) : 0;
        const selected = (poll.allowMultiple && active(poll) ? pending : hasVoted ? new Set(savedIndexes) : pending).has(index);
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'nico-poll-option' + (selected ? ' selected' : '');
        if (show) button.appendChild(createWavyProgress(percent));

        const label = document.createElement('span');
        label.className = 'poll-option-label';
        const name = document.createElement('span');
        name.className = 'poll-option-name';
        name.textContent = choice;
        const result = document.createElement('span');
        result.className = 'poll-option-result';
        result.textContent = show ? percent + '%' + (poll.showVoters ? ' · ' + count + '票' : '') : '';
        label.append(name, result);
        button.appendChild(label);

        button.disabled = !active(poll) || submittingVotes.has(id);
        button.addEventListener('click', () => {
          if (poll.allowMultiple) {
            if (!active(poll) || submittingVotes.has(id)) return;
            const next = new Set(pendingSelections.get(id) || []);
            if (next.has(index)) next.delete(index);
            else next.add(index);
            pendingSelections.set(id, next);
            render();
          } else {
            castVote(id, index, poll);
          }
        });
        optionList.appendChild(button);
      });
      card.appendChild(optionList);

      if (poll.allowMultiple && active(poll)) {
        const hint = document.createElement('div');
        hint.className = 'poll-multi-hint';
        hint.textContent = '複数選択できます。選択後に投票を確定してください。';
        const submit = document.createElement('button');
        submit.type = 'button';
        submit.className = 'poll-submit-vote';
        const selected = [...pending];
        submit.textContent = '選択した' + selected.length + '件に投票';
        submit.disabled = selected.length === 0 || submittingVotes.has(id);
        submit.addEventListener('click', () => castVote(id, selected.sort((a, b) => a - b), poll));
        card.append(hint, submit);
      }

      layer.appendChild(card);
    });
    renderPollTab();
  }

  async function castVote(id, value, poll) {
    if (!uid || !active(poll) || submittingVotes.has(id)) return;
    submittingVotes.add(id);
    render();
    const voteRef = db.ref('pollVotes/' + id + '/' + uid);
    try {
      await voteRef.set(value);
      pendingSelections.delete(id);
    } catch (error) {
      console.error('投票に失敗しました', error);
      window.alert('投票を保存できませんでした。通信状態とFirebaseルールを確認してください。');
    } finally {
      submittingVotes.delete(id);
      render();
    }
  }

  function attachVoteListener(id) {
    if (voteListeners.has(id)) return;
    const ref = db.ref('pollVotes/' + id);
    const handler = ref.on('value', snapshot => {
      votes[id] = snapshot.val() || {};
      render();
    }, error => console.error('投票集計取得失敗', error));
    voteListeners.set(id, { ref, handler });
  }

  async function migrateLegacyPollNumbers() {
    if (migratingLegacyPolls || !db || !totalTweetCountRef) return;
    const missing = Object.entries(polls || {})
      .filter(([, poll]) => poll && !Number(poll.tweetNumber))
      .sort((a, b) => Number(a[1].createdAt) - Number(b[1].createdAt));
    if (!missing.length) return;

    migratingLegacyPolls = true;
    try {
      for (const [id] of missing) {
        let candidate = 1;
        const countResult = await totalTweetCountRef.transaction(current => {
          candidate = (Number(current) || 0) + 1;
          return candidate;
        });
        if (!countResult.committed) continue;
        candidate = Number(countResult.snapshot.val()) || candidate;

        const numberResult = await db.ref('polls/' + id + '/tweetNumber').transaction(current =>
          current == null || Number(current) === 0 ? candidate : current
        );
        const assignedNumber = Number(numberResult.snapshot.val());
        if (assignedNumber > 0) {
          await db.ref('quoteIndex/' + assignedNumber).set('poll:' + id);
          if (polls[id]) polls[id].tweetNumber = assignedNumber;
        }
      }
    } catch (error) {
      console.error('既存投票の投稿番号移行に失敗しました', error);
    } finally {
      migratingLegacyPolls = false;
      renderPollTab();
    }
  }

  function start() {
    if (!db || !uid || pollListener) return;
    dbRef = db.ref('polls');
    pollListener = dbRef.on('value', snapshot => {
      polls = snapshot.val() || {};
      window.pollTweetNumbers = new Set(
        Object.values(polls).map(poll => Number(poll && poll.tweetNumber))
          .filter(number => Number.isFinite(number) && number > 0)
      );
      if (typeof removePollCardsFromTweetStream === 'function') {
        removePollCardsFromTweetStream();
      }
      migrateLegacyPollNumbers();
      Object.entries(polls).forEach(([id, poll]) => {
        if (active(poll)) knownActivePollIds.add(id);
        attachVoteListener(id);
      });
      render();
    }, error => console.error('投票データ取得失敗', error));
    timer = setInterval(tick, 1000);
  }

  modal.querySelector('#pollCreateSubmit').addEventListener('click', async () => {
    const title = modal.querySelector('#pollTitle').value.trim();
    const creatorName = getCreatorName();
    const choiceInputs = [...choicesBox.querySelectorAll('md-outlined-text-field')];
    const choices = choiceInputs.map(input => input.value.trim());
    const duration = Number(modal.querySelector('#pollDuration').value);

    if (!creatorName) {
      status.textContent = '投稿フォームの「名前」を入力してください。';
      return;
    }
    if (creatorName.length > 15) {
      status.textContent = '作成者名は15文字以内にしてください。';
      return;
    }
    if (!title || choices.length < 2 || choices.length > 6 || choices.some(choice => !choice)) {
      status.textContent = 'タイトルと、空欄のない2〜6個の選択肢を入力してください。';
      return;
    }
    if (!uid || !db) {
      status.textContent = 'Firebase接続を準備中です。';
      return;
    }
    if (activeEntries().length >= 4) {
      status.textContent = '進行中の投票は最大4件です。投票が終了してから作成してください。';
      updateCreateButton();
      return;
    }
    if (creatingPoll) return;

    creatingPoll = true;
    updateCreateButton();
    const now = Date.now();
    const ref = db.ref('polls').push();
    try {
      let pollNumber = 1;
      const numberTransaction = await totalTweetCountRef.transaction(current => {
        pollNumber = (Number(current) || 0) + 1;
        return pollNumber;
      });
      if (!numberTransaction.committed) {
        throw new Error('投稿番号を取得できませんでした。');
      }
      pollNumber = Number(numberTransaction.snapshot.val()) || pollNumber;
      const data = {
        tweetNumber: pollNumber,
        title,
        creatorName,
        choices,
        durationSeconds: duration,
        createdAt: now,
        endsAt: now + duration * 1000,
        creatorUid: uid,
        allowMultiple: modal.querySelector('#pollMultiple').checked,
        showResults: modal.querySelector('#pollShowResults').checked,
        showVoters: modal.querySelector('#pollShowVoters').checked
      };

      await ref.set(data);
      await db.ref('quoteIndex/' + pollNumber).set('poll:' + ref.key);
      polls[ref.key] = data;
      attachVoteListener(ref.key);
      modal.querySelector('#pollTitle').value = '';
      resetChoiceFields();
      modal.querySelector('#pollMultiple').checked = false;
      modal.querySelector('#pollShowResults').checked = true;
      modal.querySelector('#pollShowVoters').checked = false;
      closeModal();
      render();
    } catch (error) {
      status.textContent = '保存できませんでした（' + (error.code || error.message || 'Firebaseエラー') + '）。Firebaseルールを確認してください。';
      console.error('投票の作成に失敗しました', error);
    } finally {
      creatingPoll = false;
      updateCreateButton();
    }
  });

  if (typeof authReady !== 'undefined') {
    authReady.then(userId => {
      uid = userId;
      start();
    }).catch(console.error);
  } else {
    console.error('投票機能: Firebase初期化後に polls.js を読み込んでください。');
  }

  window.addEventListener('beforeunload', () => {
    if (pollListener && dbRef) dbRef.off('value', pollListener);
    voteListeners.forEach(listener => listener.ref.off('value', listener.handler));
    if (timer) clearInterval(timer);
  });
})();
