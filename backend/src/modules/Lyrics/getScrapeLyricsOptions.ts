function getScrapeLyricsOptions(url: string) {
  return {
    method: 'POST',
    url: 'https://production-sfo.browserless.io/stealth/bql',
    params: {
      token: process.env.BROWSERLESS_TOKEN,
      proxy: 'residential',
      blockConsentModals: true,
    },
    headers: {
      'Content-Type': 'application/json',
    },
    data: {
      query: `
mutation ScrapeLyrics {
  viewport(width: 1366, height: 768) {
        width
        height
        time
      }
  goto(url: "${url}", waitUntil: firstContentfulPaint) {
    status
  }
  solve(type: cloudflare) {
    found
    solved
    time
  }
  html {
    html
  }
}
      `,
      operationName: 'ScrapeLyrics',
    },
  };
};

export { getScrapeLyricsOptions };
