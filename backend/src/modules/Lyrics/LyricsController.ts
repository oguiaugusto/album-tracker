import axios from 'axios';
import rescue from 'express-rescue';
import stringSimilarity from 'string-similarity';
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
  
  private normalizeTrack(str: string) {
    return this.normalize(
      str
        .replace(/\(feat\.?.*?\)/gi, '')
        .replace(/\(remastered.*?\)/gi, '')
        .replace(/-\s*(single|album|live).*$/gi, ''),
    );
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

      if (artistScore > .8 && trackScore > .8) {
        url = x.result.url;
      }
    }

    return url;
  }

  private async scrapeLyrics(url: string | null) {
    if (url === null) return null;

    const { data } = await axios.get(
      url,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
        },
      },
    );
    const $ = cheerio.load(data);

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
    const { artist, track } = req.params;
    const q = `${artist} by ${track}`;

    const { data } = await axios.get<GeniusLyricsResponse>(
      API_URL + SEARCH_ENDPOINT,
      {
        params: { q },
        headers: { Authorization: `Bearer ${process.env.GENIUS_ACCESS_TOKEN}` },
      },
    );

    const hits = data?.response?.hits || [];
    const url = this.findTrackMatch(hits, String(artist), String(track));

    let lyrics = await this.scrapeLyrics(url);
    if (url === null || lyrics === null) {
      lyrics = 'No lyrics found for this song :(';
    }

    res.status(StatusCodes.OK).json({ lyrics });
  };
}

export default LyricsController;
