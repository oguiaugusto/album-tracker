import axios from 'axios';
import rescue from 'express-rescue';
import stringSimilarity from 'string-similarity';
import * as cheerio from 'cheerio';
import { Request, Response, Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { GeniusLyricsResponse } from './types';
import { getScrapeLyricsOptions } from './getScrapeLyricsOptions';
import LyricsRepository from './LyricsRepository';
import z from 'zod';
import RequestError from '../../shared/RequestError';

const API_URL = 'https://api.genius.com';
const SEARCH_ENDPOINT = '/search';

const NO_LYRICS = 'No lyrics found for this song';

class LyricsController {
  constructor(private repo: LyricsRepository) {}

  public router() {
    const router = Router();

    router.post('/search', rescue(this.search));

    return router;
  }

  private get schema() {
    return {
      search: z.object({
        albumId: z.number(),
        trackId: z.number(),
        artist: z.string().min(1),
        track: z.string().min(1),
      }),
    };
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

    let html: any;

    if (process.env.NODE_ENV === 'production') {
      const response = await axios.request(getScrapeLyricsOptions(url));
      html = response.data.data.html.html;
    } else {
      const response = await axios.get(url);
      html = response.data;
    }

    const $ = cheerio.load(html);
    $('[data-exclude-from-selection="true"]').remove();
    $('br').replaceWith('\n');

    let lyrics = '';

    $('[data-lyrics-container="true"]').map((_, el) => {
      const html = $(el).html();

      if (html && lyrics && !lyrics.endsWith('\n\n')) lyrics += '\n';
      lyrics += $(el).text(); 
    });

    if (lyrics === '') return null;
    return lyrics;
  }

  private search = async (req: Request, res: Response) => {
    const x = this.schema.search.parse(req.body);

    const exLyrics = await this.repo.findById(x.albumId, x.trackId);
    if (exLyrics) {
      res.status(StatusCodes.OK).json({ lyrics: exLyrics.content });
      return;
    }

    if (!String(x.artist).trim() || !String(x.track).trim()) {
      throw new RequestError(StatusCodes.NOT_FOUND, NO_LYRICS);
    }

    const q = `${this.normalizeTrack(String(x.track), true)} ${x.artist}`;

    const { data } = await axios.get<GeniusLyricsResponse>(
      API_URL + SEARCH_ENDPOINT,
      {
        params: { q },
        headers: { Authorization: `Bearer ${process.env.GENIUS_ACCESS_TOKEN}` },
      },
    );

    const hits = data?.response?.hits || [];
    const url = this.findTrackMatch(hits, String(x.artist), String(x.track));
    const lyrics = await this.scrapeLyrics(url);

    if (lyrics === null) {
      throw new RequestError(StatusCodes.NOT_FOUND, NO_LYRICS);
    }

    await this.repo.upsert({
      albumId: x.albumId,
      trackId: x.trackId,
      content: lyrics,
      url,
    });

    res.status(StatusCodes.OK).json({ lyrics });
  };
}

export default LyricsController;
