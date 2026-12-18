/**
 * Well-known link shorteners. Short links hide the real destination, so they
 * raise suspicion but are not a strong signal by themselves.
 */
export const URL_SHORTENER_HOSTS: readonly string[] = [
  "bit.ly",
  "t.co",
  "tinyurl.com",
  "goo.gl",
  "cutt.ly",
  "rb.gy",
  "shorturl.at",
  "is.gd",
  "v.gd",
  "ow.ly",
  "buff.ly",
  "rebrand.ly",
  "s.id",
  "bit.do",
  "t.ly",
  "clck.ru",
  "shorturl.gg",
  "tiny.cc",
  "lnkd.in",
  "tr.im",
  "adf.ly",
  "shrtco.de",
  "tiny.one",
  "bl.ink",
  "snip.ly",
  "shorte.st",
  "soo.gd",
  "cli.gs",
  "u.to",
  "x.co",
];

export function isUrlShortenerHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return URL_SHORTENER_HOSTS.some(
    (shortener) => host === shortener || host.endsWith(`.${shortener}`),
  );
}
