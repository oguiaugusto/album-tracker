import axios from 'axios';
import rescue from 'express-rescue';
import stringSimilarity from 'string-similarity';
import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import * as cheerio from 'cheerio';
import { Request, Response, Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { GeniusLyricsResponse } from './types';

const API_URL = 'https://api.genius.com';
const SEARCH_ENDPOINT = '/search';

class LyricsController {
  public router() {
    const router = Router();

    router.get('/:artist/:track', rescue(this.search));

    return router;
  }

  private normalize(str: string) {
    return str
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private normalizeArtist(str: string) {
    return this.normalize(str.replace(/\(.*?\)/g, ''));
  }
  
  private normalizeTrack(str: string, justStrip?: boolean) {
    const stripped = str
      .replace(/\(feat\.?.*?\)/gi, '')
      .replace(/\(remastered.*?\)/gi, '')
      .replace(/-\s*(single|album|live).*$/gi, '');

    if (justStrip) return stripped;
    return this.normalize(stripped);
  }

  private findTrackMatch(
    hits: GeniusLyricsResponse['response']['hits'],
    rawArtist: string,
    rawTrack: string,
  ) {
    let url: string | null = null;

    for (const x of hits) {
      if (x.type !== 'song') continue;

      const artist = this.normalizeArtist(rawArtist);
      const track = this.normalizeTrack(rawTrack);

      const resArtist = this.normalizeArtist(x.result.primary_artist_names);
      const resTrack = this.normalizeTrack(x.result.title);

      if (resArtist === artist && resTrack === track) {
        url = x.result.url;
      }

      const artistScore = stringSimilarity.compareTwoStrings(resArtist, artist);
      const trackScore = stringSimilarity.compareTwoStrings(resTrack, track);

      if (artistScore > .5 && trackScore > .8) {
        url = x.result.url;
      }
    }

    return url;
  }

  private async scrapeLyrics(url: string | null) {
    if (url === null) return null;

    puppeteer.use(StealthPlugin());
    const browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
      ],
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH,
    });
    console.log('browser:', !!browser);

    const page = await browser.newPage();

    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36');
    await page.goto(url, { waitUntil: 'domcontentloaded' });

    const content = await page.content();
    await browser.close();

    console.log('content:', content);

    const $ = cheerio.load(content);

    $('[data-exclude-from-selection="true"]').remove();
    $('br').replaceWith('\n');

    let lyrics = '';

    $('[data-lyrics-container="true"]').map((_, el) => {
      const html = $(el).html();

      if (html && lyrics && !lyrics.endsWith('\n\n')) lyrics += '\n';
      lyrics += $(el).text(); 
    });

    console.log('lyrics:', lyrics);

    if (lyrics === '') return null;
    return lyrics;
  }

  private search = async (req: Request, res: Response) => {
    const { artist, track } = req.params;
    const q = `${this.normalizeTrack(String(track), true)} by ${artist}`;

    const { data } = await axios.get<GeniusLyricsResponse>(
      API_URL + SEARCH_ENDPOINT,
      {
        params: { q },
        headers: { Authorization: `Bearer ${process.env.GENIUS_ACCESS_TOKEN}` },
      },
    );

    const hits = data?.response?.hits || [];
    const url = this.findTrackMatch(hits, String(artist), String(track));

    console.log('url:', url);

    let lyrics = await this.scrapeLyrics(url);
    if (url === null || lyrics === null) {
      lyrics = 'No lyrics found for this song :(';
    }

    res.status(StatusCodes.OK).json({ lyrics });
  };
}

export default LyricsController;
