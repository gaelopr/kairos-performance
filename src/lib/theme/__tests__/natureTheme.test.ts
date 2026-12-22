import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_NATURE_THEME,
  getNatureThemeMetaColor,
  getNextNatureTheme,
  isNatureTheme,
  NATURE_THEME_IDS,
  NATURE_THEME_PRESETS,
  resolveNatureTheme,
} from '../natureTheme.ts';
import { TRANSLATIONS } from '../../i18n/translations.ts';

test('NATURE_THEME_IDS exposes forest_green, deep_ocean, and sunset_desert', () => {
  assert.deepEqual([...NATURE_THEME_IDS], ['forest_green', 'deep_ocean', 'sunset_desert']);
  assert.equal(DEFAULT_NATURE_THEME, 'forest_green');
});

test('resolveNatureTheme handles valid, missing, and unknown inputs safely', () => {
  assert.equal(resolveNatureTheme('forest_green'), 'forest_green');
  assert.equal(resolveNatureTheme('deep_ocean'), 'deep_ocean');
  assert.equal(resolveNatureTheme('sunset_desert'), 'sunset_desert');
  assert.equal(resolveNatureTheme(undefined), 'forest_green');
  assert.equal(resolveNatureTheme('invalid_theme'), 'forest_green');
  assert.equal(isNatureTheme('deep_ocean'), true);
  assert.equal(isNatureTheme('neon_cyber'), false);
});

test('getNextNatureTheme cycles seamlessly through all 3 botanical themes', () => {
  assert.equal(getNextNatureTheme('forest_green'), 'deep_ocean');
  assert.equal(getNextNatureTheme('deep_ocean'), 'sunset_desert');
  assert.equal(getNextNatureTheme('sunset_desert'), 'forest_green');
});

test('every nature theme defines distinct light/dark swatches and valid meta theme colors', () => {
  for (const id of NATURE_THEME_IDS) {
    const preset = NATURE_THEME_PRESETS[id];
    assert.equal(preset.swatchHex.light.length, 3);
    assert.equal(preset.swatchHex.dark.length, 3);
    assert.match(getNatureThemeMetaColor(id, 'light'), /^#[0-9A-F]{6}$/i);
    assert.match(getNatureThemeMetaColor(id, 'dark'), /^#[0-9A-F]{6}$/i);
    assert.notEqual(
      getNatureThemeMetaColor(id, 'light'),
      getNatureThemeMetaColor(id, 'dark')
    );
  }
});

test('all 6 UI languages define localized labels for all 3 botanical nature themes', () => {
  const langs = ['es', 'en', 'pt', 'fr', 'de', 'it'] as const;
  for (const lang of langs) {
    const settings = TRANSLATIONS[lang].settings;
    assert.ok(settings.natureThemeTitle.trim().length > 0);
    assert.ok(settings.natureSwitcherLabel.trim().length > 0);
    for (const id of NATURE_THEME_IDS) {
      assert.ok(settings.natureThemes[id].name.trim().length > 0);
      assert.ok(settings.natureThemes[id].tagline.trim().length > 0);
      assert.ok(settings.natureThemes[id].flora.trim().length > 0);
    }
  }
});
