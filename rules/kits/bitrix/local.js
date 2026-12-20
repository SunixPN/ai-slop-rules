// Run in shared tools. No project dependencies, persistent browser profile or credential logs.
const { createReadStream } = require('node:fs');
const { spawnSync, spawn } = require('node:child_process');
const { pipeline } = require('node:stream/promises');
const { once } = require('node:events');
const fail = code => { throw Object.assign(new Error(code), { codeName: code }); };

function localOrigin(value) {
  const url = new URL(value);
  if (url.origin !== value || url.protocol !== 'http:' || url.hostname !== '127.0.0.1' || !url.port) fail('local-origin-required');
  return url.origin;
}
function check(body) {
  if (/срок работы пробной версии.{0,40}ист[её]к|trial.{0,50}expired/i.test(body)) fail('trial-expired');
  if (/fatal error|ошибка подключения к базе|access denied for user/i.test(body)) fail('server-error');
}
async function unpack([zip, container, directory, user]) {
  if (!/^[\w][\w.-]+$/.test(container || '') || !/^\/[\w/-]+$/.test(directory || '') || !/^\w[\w-]*$/.test(user || '') || user === 'root' || user === '0')
    fail('invalid-arguments');
  const mounts = spawnSync('docker', ['inspect', '--format', '{{json .Mounts}}', container], { encoding: 'utf8', windowsHide: true });
  if (mounts.status || !JSON.parse(mounts.stdout).some(m => m.Type === 'volume' && m.RW && m.Destination === directory))
    fail('named-volume-required');
  // Decode the verified vendor ZIP once on Linux, as the PHP worker. Never merge with partial files.
  const php = [
    '$root=getcwd(); if (count(scandir($root))!==2 || !is_writable($root)) exit(2);',
    '$f=tmpfile(); stream_copy_to_stream(STDIN,$f); fflush($f);',
    '$z=new ZipArchive(); if ($z->open(stream_get_meta_data($f)["uri"])!==true || $z->locateName("index.php")===false) exit(3);',
    'for($i=0;$i<$z->numFiles;$i++){ $n=str_replace(chr(92),"/",$z->getNameIndex($i));',
    'if(str_starts_with($n,"/") || in_array("..",explode("/",$n),true)) exit(4); }',
    'if(!$z->extractTo($root)) exit(5);'
  ].join(' ');
  const child = spawn('docker', ['exec', '-i', '-u', user, '-w', directory, container, 'php', '-r', php],
    { windowsHide: true, stdio: ['pipe', 'ignore', 'ignore'] });
  const [[status]] = await Promise.all([once(child, 'close'), pipeline(createReadStream(zip), child.stdin)]);
  if (status !== 0) fail('unpack-failed');
  console.log('unpacked');
}

// The bundled solution the wizard installs: the services demo («Старт» and up) or the shop («Малый бизнес» and up, with
// the catalog and sale modules). Its settings steps take the wizard's defaults; the template is the solution's own.
const SOLUTIONS = {
  services: { label: 'Корпоративный сайт услуг', template: /^corp_services/, steps: [] },
  eshop: { label: 'Интернет-магазин', template: /^eshop/, steps: ['catalog_settings', 'shop_settings', 'person_type', 'pay_system'] },
};
const solution = env => SOLUTIONS[env.BX_SOLUTION || 'services'] || fail('unknown-solution');

async function install(page, env, consent) {
  if (!consent) fail('license-consent-required');
  if (!env.SLOP_ADMIN_PASSWORD || !env.SLOP_DB_PASSWORD || !env.BX_DB || !env.BX_USER) fail('missing-config');
  solution(env);
  const input = name => page.locator('input[name="' + name + '"]');
  const next = () => input('StepNext').click();
  const body = () => page.locator('body').innerText();
  await page.goto('/');
  check(await body());
  if (!(await input('StepNext').isVisible())) fail('expected-fresh-wizard');
  await next();
  await page.locator('#agree_license_id').check();
  await next();
  await page.locator('#lic_key_variant').uncheck();
  await next();
  await next();
  await input('__wiz_host').fill(env.BX_HOST || 'db');
  await page.locator('#create_user_N').check();
  await input('__wiz_user').fill(env.BX_USER);
  await input('__wiz_password').fill(env.SLOP_DB_PASSWORD);
  await page.locator('#create_db_N').check();
  await input('__wiz_database').fill(env.BX_DB);
  await next();
  return continueWizard(page, env, consent);
}

// Accept an already open wizard page, without replaying consent or DB creation.
// A step is seen (observed), busy (the server works: modules, a progress bar, a disabled Next), ready (Next can be
// pressed) and acted (we pressed Next once). Only an acted step that stays ready without moving is "did not advance";
// watching a busy step never counts as acting on it. Next is pressed at most once per step.
async function continueWizard(page, env, consent, { stepWait = 30000 } = {}) {
  if (!consent) fail('license-consent-required');
  const input = name => page.locator('input[name="' + name + '"]');
  const seen = new Set(), acted = new Map();
  let previous = '', since = Date.now();
  const deadline = since + 12 * 60_000;
  while (Date.now() < deadline) {
    await page.waitForTimeout(600);
    const text = await page.locator('body').innerText();
    check(text);
    const step = await input('CurrentStepID').first().getAttribute('value', { timeout: 1200 }).catch(() => null);
    if (!step && seen.has('data_install') && !await input('StepNext').count()) return;
    if (!step || !/^[a-z_]+$/i.test(step)) fail('unknown-step');
    if (await page.locator('.errortext:visible,.wizard-error:visible,#error_skip_button:visible').count()) fail('wizard-error');
    const percent = text.match(/\b\d{1,3}%/g)?.at(-1) || '';
    const progress = step + ' ' + percent;
    if (progress !== previous) { console.log(progress); previous = progress; since = Date.now(); }
    if (Date.now() - since > 120000) fail('no-progress');
    seen.add(step);
    const button = input('StepNext');
    const ready = await button.isVisible().catch(() => false) && await button.isEnabled().catch(() => false);
    if (step === 'create_modules' || step === 'update_modules' ||
        (!ready && (step === 'data_install' || percent || await page.locator('progress:visible,[role=progressbar]:visible').count()))) continue;
    if (/^(finish|complete|success|end)$/.test(step) && seen.has('data_install')) {
      if (ready) await button.click();
      return;
    }
    if (acted.has(step)) {
      // pressed already: wait for the server to move on, never press twice (a second submit can replay a step)
      if (Date.now() - acted.get(step) > stepWait) fail('step-did-not-advance');
      continue;
    }
    if (!ready) continue; // no action offered yet; no-progress bounds the wait
    if (step === 'create_admin') {
      if (!env.SLOP_ADMIN_PASSWORD) fail('missing-admin-secret');
      for (const [name, value] of Object.entries({
        login: env.BX_LOGIN || 'site_admin', admin_password: env.SLOP_ADMIN_PASSWORD,
        admin_password_confirm: env.SLOP_ADMIN_PASSWORD, email: env.BX_EMAIL || 'admin@localhost.local',
        user_name: 'Local', user_surname: 'Administrator',
      })) await input('__wiz_' + name).fill(value);
    } else if (step === 'select_wizard') {
      const radios = page.locator('input[name=redio][type=radio]');
      const index = await radios.evaluateAll((items, label) => items.findIndex(item =>
        [...(item.labels || []), item.parentElement].some(el => el?.innerText?.trim().startsWith(label))), solution(env).label);
      if (index < 0) fail('bundled-solution-missing');
      await radios.nth(index).check();
    } else if (step === 'select_template' || step === 'select_theme' || step === 'select_site') {
      // a choice with nothing chosen: the first option, as the wizard's own default (select_site: the existing s1)
      const radios = page.locator('input[type=radio]');
      if (await radios.count() && !await page.locator('input[type=radio]:checked').count()) await radios.first().check({ force: true });
    } else if (!['site_settings', 'data_install', ...solution(env).steps].includes(step)) {
      console.error('Inspect this step with Playwright. Preserve the installation. Do not replay setup.');
      fail('unexpected-step');
    }
    acted.set(step, Date.now());
    await button.click();
  }
  fail('wizard-timeout');
}

// The public page wears a site template of its own, not the bare .default: CSS under /bitrix/templates/<id>/ or the
// merged cache /bitrix/cache/css/<site>/<id>/. A demo finished without it shows unstyled sample text.
const TEMPLATE = /\/bitrix\/(?:templates|cache\/css\/[\w-]+)\/(?!\.default\/)[\w.-]+\//;
const styled = async page => TEMPLATE.test(await page.content());

async function login(page, env) {
  await page.goto('/bitrix/admin/');
  await page.locator('input[name=USER_LOGIN]:visible').first().fill(env.BX_LOGIN || 'site_admin');
  await page.locator('input[name=USER_PASSWORD]:visible').first().fill(env.SLOP_ADMIN_PASSWORD);
  // the form signs in by AJAX and #bx-admin-prefix is on the login page too: wait for the answer, then reopen the panel
  // (2026-12-21: leaving at once cancelled the sign-in, and the template step failed as «site-template-missing»)
  await Promise.all([page.waitForResponse(r => r.request().method() === 'POST' && /[?&]login=yes/.test(r.url())),
    page.locator('input[name=Login]:visible').first().click()]);
  await page.goto('/bitrix/admin/');
  if (await page.locator('input[name=USER_LOGIN]:visible').count()) fail('admin-login-failed');
  await page.locator('.adm-workarea:visible, #adm-workarea:visible').first().waitFor();
}

// After the wizard: the bundled solution's template bound to site s1 (site settings, as an administrator would).
async function ensureTemplate(page, env) {
  if (!env.SLOP_ADMIN_PASSWORD) fail('missing-admin-secret');
  const response = await page.goto('/');
  if (!response?.ok()) fail('http-error');
  check(await page.locator('body').innerText());
  if (await styled(page)) return;
  await login(page, env);
  await page.goto('/bitrix/admin/site_edit.php?LID=s1');
  const select = page.locator('select[name^="SITE_TEMPLATE["][name$="[TEMPLATE]"]').first();
  const pick = (await select.locator('option').evaluateAll(os => os.map(o => o.value))).find(v => solution(env).template.test(v));
  if (!pick) fail('site-template-missing');
  await select.selectOption(pick);
  await page.locator('input[name=apply]').first().click();
  await page.waitForLoadState('load');
  await page.goto('/');
  if (!await styled(page)) fail('site-template-missing');
  console.log('site-template-set');
}

async function verify(page, env) {
  if (!env.SLOP_ADMIN_PASSWORD) fail('missing-admin-secret');
  const visit = async path => {
    const response = await page.goto(path);
    if (!response?.ok()) fail('http-error');
    const text = await page.locator('body').innerText();
    check(text);
    if (!text.trim() || await page.locator('[name=CurrentStepID]').count()) fail('not-installed');
  };
  await visit('/');
  if (!await styled(page)) fail('site-template-missing');
  await visit('/bitrix/admin/');
  await login(page, env);
  await visit('/bitrix/admin/');
  if (await page.locator('input[name=USER_LOGIN]:visible').count() || !await page.locator('.adm-workarea:visible,#adm-workarea:visible,#bx-admin-prefix:visible').count()) fail('admin-unconfirmed');
  console.log('public-and-dashboard-open');
  await visit('/bitrix/admin/site_checker.php');
  await page.locator('#test_start').click();
  const until = Date.now() + 120000;
  while (Date.now() < until) {
    await page.waitForTimeout(2500);
    const text = await page.locator('body').innerText();
    check(text);
    if (/Ошибка!|проверка не пройдена/i.test(text)) fail('checker-findings');
    if (/тестирование завершено|проверка завершена|все тесты успешно пройдены/i.test(text)) {
      console.log(/замечание!|предупреждение!/i.test(text) ? 'checker-warnings' : 'checker-complete');
      return;
    }
  }
  fail('checker-inconclusive');
}

// No HTML, cookies, field values, error text or URLs in diagnostics.
async function diagnostic(page) {
  return page.evaluate(() => {
    const step = document.querySelector('[name=CurrentStepID]')?.value || '';
    const next = document.querySelector('[name=StepNext]');
    return {
      step: /^[a-z_]{1,48}$/i.test(step) ? step : 'unknown',
      progress: document.body?.innerText.match(/\b\d{1,3}%/g)?.at(-1),
      next: !next ? 'absent' : next.disabled ? 'disabled' : 'present',
      inputs: document.querySelectorAll('input:not([type=hidden])').length,
    };
  });
}

// The core is installed (the admin signs in) but the solution is not: the installer at / starts over and must never run
// again over the filled database. The solution's own wizard from the admin panel (Настройки → Мастера) finishes it.
async function solutionWizard(page, env, consent) {
  if (!consent) fail('license-consent-required');
  const id = { services: 'corp_services', eshop: 'eshop' }[env.BX_SOLUTION || 'services'] || fail('unknown-solution');
  await login(page, env);
  await page.goto('/bitrix/admin/wizard_list.php?lang=ru');
  const sessid = await page.evaluate(() => window.BX?.bitrix_sessid?.() || '');
  if (!/^\w+$/.test(sessid)) fail('admin-session-missing');
  await page.goto('/bitrix/admin/wizard_install.php?lang=ru&wizardName=bitrix:' + id + '&sessid=' + sessid);
  if (!await page.locator('[name=CurrentStepID]').count()) fail('solution-wizard-missing');
  return continueWizard(page, env, consent);
}

// Resume only a post-DB step the server still exposes. Never replay a fresh installation here.
async function resume(page, env, consent) {
  if (!consent) fail('license-consent-required');
  const response = await page.goto('/');
  if (!response?.ok()) fail('http-error');
  check(await page.locator('body').innerText());
  const { step } = await diagnostic(page);
  if (!['create_modules', 'update_modules', 'create_admin', 'select_wizard', 'select_template',
    'select_theme', 'site_settings', 'data_install'].includes(step)) fail('no-resumable-step');
  return continueWizard(page, env, consent);
}

async function main([mode, origin, ...args]) {
  if (mode === 'unpack') return unpack([origin, ...args]);
  if (!['install', 'resume', 'solution', 'verify'].includes(mode)) fail('expected-install-resume-solution-or-verify');
  const baseURL = localOrigin(origin);
  const { chromium } = require(require.resolve('playwright', { paths: [process.cwd()] }));
  const browser = await chromium.launch({ headless: true });
  try {
    for (const stage of mode === 'verify' ? ['verify'] : [mode, 'template', 'verify']) {
      const context = await browser.newContext({ baseURL, serviceWorkers: 'block' });
      await context.route('**/*', route => new URL(route.request().url()).origin === baseURL ? route.continue() : route.abort());
      const page = await context.newPage();
      page.setDefaultTimeout(12000);
      try {
        if (stage === 'verify') await verify(page, process.env);
        else if (stage === 'template') await ensureTemplate(page, process.env);
        else await ({ resume, solution: solutionWizard }[stage] || install)(page, process.env, args.includes('--license-accepted'));
      } catch (error) {
        if (stage !== 'verify' && stage !== 'template') console.error('wizard-state', JSON.stringify(await diagnostic(page).catch(() => ({}))));
        throw error;
      } finally {
        const logout = page.locator('a[href*="logout=yes"]:visible').first();
        if (await logout.count().catch(() => 0)) await logout.click({ timeout: 2000 }).catch(() => {});
        await context.close();
      }
    }
  } finally { await browser.close(); }
}
if (require.main === module) main(process.argv.slice(2)).catch(e => {
  console.error(e.codeName || 'check-local-wizard-and-environment');
  process.exitCode = 1;
});
module.exports = { localOrigin, install, continueWizard, resume, solutionWizard, diagnostic, ensureTemplate, verify, check };
