import * as ar from './ar.ts';
import * as az from './az.ts';
import * as ca from './ca.ts';
import * as cs from './cs.ts';
import * as de from './de.ts';
import * as el from './el.ts';
import * as es from './es.ts';
import * as fa from './fa.ts';
import * as fi from './fi.ts';
import * as fr from './fr.ts';
import * as hu from './hu.ts';
import * as id from './id.ts';
import { type MessageRegistry, registerLocale } from './index.ts';
import * as it from './it.ts';
import * as ja from './ja.ts';
import * as ko from './ko.ts';
import * as mn from './mn.ts';
import * as nb from './nb.ts';
import * as nl from './nl.ts';
import * as nn from './nn.ts';
import * as pl from './pl.ts';
import * as pt from './pt.ts';
import * as ro from './ro.ts';
import * as ru from './ru.ts';
import * as rw from './rw.ts';
import * as sk from './sk.ts';
import * as sl from './sl.ts';
import * as sv from './sv.ts';
import * as tr from './tr.ts';
import * as uk from './uk.ts';
import * as uz from './uz.ts';
import * as vi from './vi.ts';
import * as zhCN from './zh-CN.ts';
import * as zhTW from './zh-TW.ts';

/**
 * Register all non-English locales. Valibot provides English messages by default.
 * @param registry The Valibot instance used for validation.
 */
export function registerAll(registry?: MessageRegistry): void {
  for (const locale of [
    ar,
    az,
    ca,
    cs,
    de,
    el,
    es,
    fa,
    fi,
    fr,
    hu,
    id,
    it,
    ja,
    ko,
    mn,
    nb,
    nl,
    nn,
    pl,
    pt,
    ro,
    ru,
    rw,
    sk,
    sl,
    sv,
    tr,
    uk,
    uz,
    vi,
    zhCN,
    zhTW,
  ]) {
    registerLocale(locale, registry);
  }
}
