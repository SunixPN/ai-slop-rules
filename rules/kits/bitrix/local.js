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
  if (!/^[\w][\w.-]+$/.test(container || '') || !/^\/[\w/-]+$/.test(directory || '') || !/^\w+$/.test(user || '') || user === 'root' || user === '0')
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

async function install(page, env, consent) {
  if (!consent) fail('license-consent-required');
  if (!env.SLOP_ADMIN_PASSWORD || !env.SLOP_DB_PASSWORD || !env.BX_DB || !env.BX_USER) fail('missing-config');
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
  const visited = new Set();
  let previous = '', since = Date.now();
  const deadline = since + 12 * 60_000;
  while (Date.now() < deadline) {
    await page.waitForTimeout(600);
    const text = await body();
    check(text);
    const step = await input('CurrentStepID').first().getAttribute('value', { timeout: 1200 }).catch(() => null);
    if (!step && visited.has('data_install') && !await input('StepNext').count()) return;
    if (!step || !/^[a-z_]+$/i.test(step)) fail('unknown-step');
    if (await page.locator('.errortext:visible,.wizard-error:visible,#error_skip_button:visible').count()) fail('wizard-error');
    const progress = step + ' ' + (text.match(/\b\d{1,3}%/g)?.at(-1) || '');
    if (progress !== previous) { console.log(progress); previous = progress; since = Date.now(); }
    if (Date.now() - since > 120000) fail('no-progress');
    if (step === 'create_modules' || (step === 'data_install' && (!await input('StepNext').isVisible() || !await input('StepNext').isEnabled()))) {
      visited.add(step);
      continue;
    }
    if (visited.has(step) && step !== 'data_install') fail('step-did-not-advance');
    if (step === 'create_admin') {
      for (const [name, value] of Object.entries({
        login: env.BX_LOGIN || 'site_admin', admin_password: env.SLOP_ADMIN_PASSWORD,
        admin_password_confirm: env.SLOP_ADMIN_PASSWORD, email: env.BX_EMAIL || 'admin@localhost.local',
        user_name: 'Local', user_surname: 'Administrator',
      })) await input('__wiz_' + name).fill(value);
    } else if (step === 'select_wizard') {
      const radios = page.locator('input[name=redio][type=radio]');
      const index = await radios.evaluateAll(items => items.findIndex(item =>
        [...(item.labels || []), item.parentElement].some(el => el?.innerText?.trim().startsWith('Корпоративный сайт услуг'))));
      if (index < 0) fail('bundled-solution-missing');
      await radios.nth(index).check();
    } else if (step === 'data_install') {
      visited.add(step);
      if (visited.has('finish-clicked')) fail('step-did-not-advance');
      visited.add('finish-clicked');
    } else if (/^(finish|complete|success|end)$/.test(step) && visited.has('data_install')) {
      if (await input('StepNext').isVisible()) await next();
      return;
    } else if (!['select_template', 'select_theme', 'site_settings'].includes(step)) fail('unexpected-step');
    visited.add(step);
    await next();
  }
  fail('wizard-timeout');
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
  await visit('/bitrix/admin/');
  await page.locator('input[name=USER_LOGIN]:visible').first().fill(env.BX_LOGIN || 'site_admin');
  await page.locator('input[name=USER_PASSWORD]:visible').first().fill(env.SLOP_ADMIN_PASSWORD);
  await page.locator('input[name=Login]:visible').first().click();
  await page.locator('.adm-workarea:visible, #adm-workarea:visible, #bx-admin-prefix:visible').first().waitFor();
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

async function main([mode, origin, ...args]) {
  if (mode === 'unpack') return unpack([origin, ...args]);
  if (!['install', 'verify'].includes(mode)) fail('expected-install-or-verify');
  const baseURL = localOrigin(origin);
  const { chromium } = require(require.resolve('playwright', { paths: [process.cwd()] }));
  const browser = await chromium.launch({ headless: true });
  try {
    for (const stage of mode === 'install' ? ['install', 'verify'] : ['verify']) {
      const context = await browser.newContext({ baseURL, serviceWorkers: 'block' });
      await context.route('**/*', route => new URL(route.request().url()).origin === baseURL ? route.continue() : route.abort());
      const page = await context.newPage();
      page.setDefaultTimeout(12000);
      try {
        if (stage === 'install') await install(page, process.env, args.includes('--license-accepted'));
        else await verify(page, process.env);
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
module.exports = { localOrigin, install, verify, check };
