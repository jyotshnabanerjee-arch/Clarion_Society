import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const read = path => readFile(new URL(path, import.meta.url), 'utf8')

test('the current interface no longer contains retired palette tokens', async () => {
  const paths = [
    '../src/styles.css',
    '../src/clarion-theme.css',
    '../src/components/AdminConsole.css',
    '../src/components/ClarionLibrary.css',
    '../src/components/CommunityHub.css',
    '../src/components/FounderDashboard.css',
    '../src/components/HomeExperience.css',
    '../src/components/OfflineHub.css',
    '../src/components/PracticeLab.css',
    '../src/components/SimulationSuite.css',
    '../src/components/HomeExperience.jsx',
  ]
  const source = (await Promise.all(paths.map(read))).join('\n')
  for (const retired of ['#B5BC4F', '#F0D9E4', '#806C79', '#C1A0AC', '#4A3F4B', '#16131F', '#BFCFDE', '#940400', '#FFF8E6', '#2D120D', '#0B0B0B', '#D3968C', '#839958', '#105666', '#0A3323', '#F7F4D5']) {
    assert.equal(source.toLowerCase().includes(retired.toLowerCase()), false, `retired palette token remains: ${retired}`)
  }
  assert.equal(source.includes('--gold'), false, 'legacy gold design token should not return')
  for (const retired of ['#2D2C4A', '#710927', '#92643E', '#D9C3A6']) {
    assert.equal(source.toLowerCase().includes(retired.toLowerCase()), false, `previous Clarion palette token remains: ${retired}`)
  }
  for (const current of ['#F3EEB6', '#D4DB74', '#9ABF17', '#84BF93', '#AED9C5', '#DDECF1']) {
    assert.equal(source.toLowerCase().includes(current.toLowerCase()), true, `new Clarion palette token missing: ${current}`)
  }
  for (const retiredRgb of ['191,207,222', '148,4,0', '255,248,230', '45,18,13', '11,11,11', '240,217,228', '193,160,172', '74,63,75', '128,108,121', '10,51,35', '247,244,213']) {
    assert.equal(source.includes(retiredRgb), false, `retired RGB palette token remains: ${retiredRgb}`)
  }
})

test('homepage opening is skippable, animated and reduced-motion aware', async () => {
  const [home, styles] = await Promise.all([
    read('../src/components/HomeExperience.jsx'),
    read('../src/components/HomeExperience.css'),
  ])
  assert.match(home, /function HomeIntro\(\)/)
  assert.match(home, /Skip introduction/)
  assert.match(home, /Lady Justice|Lady Justice holding balanced scales|Illustration of Lady Justice/)
  assert.match(home, /scene-underwater/)
  assert.match(home, /Tranquility/)
  assert.match(styles, /justice-beam-sway/)
  assert.match(styles, /underwater-fish-one/)
  assert.match(styles, /prefers-reduced-motion:reduce/)
})

test('navigation avoids duplicated category menus and leaves home on the logo', async () => {
  const app = await read('../src/App.jsx')
  assert.match(app, /nav-sections-menu/)
  assert.match(app, /aria-label="Clarion home"/)
  assert.doesNotMatch(app, /navGroups/)
  assert.doesNotMatch(app, /footer-links/)
  assert.match(app, /className="mobile-nav"/)
})

test('founders and administrators can search, read and review complete submissions', async () => {
  const [founder, admin] = await Promise.all([
    read('../src/components/FounderDashboard.jsx'),
    read('../src/components/AdminConsole.jsx'),
  ])
  for (const source of [founder, admin]) {
    assert.match(source, /Read full written submission/)
    assert.match(source, /submissionQuery/)
    assert.match(source, /submissionStatus/)
    assert.match(source, /Private reviewer notes/)
    assert.match(source, /copySubmission/)
  }
  assert.match(founder, /\.select\('id,status'\)\.single\(\)/)
  assert.match(admin, /\.select\('id'\)\.single\(\)/)
})

test('only main can deploy the production GitHub Pages site', async () => {
  const workflow = await read('../.github/workflows/animation-preview.yml')
  assert.match(workflow, /branches:\s*\n\s*- main/)
  assert.match(workflow, /if: github\.ref == 'refs\/heads\/main'/)
  assert.doesNotMatch(workflow, /feature\/clarion-illustrated-motion-identity/)
})
